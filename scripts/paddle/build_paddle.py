"""NF 自家拍：Blender 從零建模＋算圖（背景透明）。

用 Blender 背景模式執行：
    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        -P scripts/paddle/build_paddle.py -- red face_red.png out.png [--preview] [--blend out.blend]

face_red.png 由 face_texture.py 產生。輸出 1600×2980（商品插槽 800×1490 的兩倍），
球拍上下貼齊畫面、左右置中；陰影由 Figma 底圖的「商品陰影」負責，這裡不畫地面。
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "variants.json").read_text(encoding="utf-8"))

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("variant", choices=list(CFG["variants"]))
ap.add_argument("texture")
ap.add_argument("out")
ap.add_argument("--preview", action="store_true", help="半解析度、低取樣，快速看造型")
ap.add_argument("--yaw", type=float, default=-22.0, help="繞垂直軸轉幾度")
ap.add_argument("--blend", default=None, help="另存 .blend，方便在 Blender 裡打開調整")
args = ap.parse_args(argv)

D = CFG["dims"]
V = CFG["variants"][args.variant]


def lin(hex_):
    """sRGB hex → Blender 用的線性 RGBA"""
    h = hex_.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


# ---------------------------------------------------------------- 場景
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
coll = scene.collection


def link(obj):
    coll.objects.link(obj)
    return obj


rig = link(bpy.data.objects.new("paddle", None))  # 所有零件掛在這裡，一起轉角度

# ---------------------------------------------------------------- 外框
FW, FH, T = D["faceW"], D["faceH"], D["thickness"]
HW = FW / 2
NECK = D["neckW"] / 2
SH_Z = D["shoulderZ"]
TR = D["topRadius"]


def bezier(p0, p1, p2, p3, n):
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1 - t
        pts.append(
            tuple(
                mt**3 * p0[k] + 3 * mt * mt * t * p1[k] + 3 * mt * t * t * p2[k] + t**3 * p3[k]
                for k in (0, 1)
            )
        )
    return pts


def outline():
    """拍面外框 (x, z)：從右邊頸部往上繞過頂端，再沿左邊回到左邊頸部。"""
    right = bezier((NECK, 0), (NECK + 0.004, 0.035), (HW, 0.028), (HW, SH_Z), 40)
    n = 24
    right += [(HW, SH_Z + (FH - TR - SH_Z) * i / n) for i in range(1, n + 1)]
    right += [
        (HW - TR + TR * math.cos(math.radians(90 * i / 24)), FH - TR + TR * math.sin(math.radians(90 * i / 24)))
        for i in range(1, 25)
    ]
    right.append((0.0, FH))
    left = [(-x, z) for x, z in reversed(right[:-1])]
    return right + left


OUTLINE = outline()

# ---------------------------------------------------------------- 材質


def principled(name, color, rough=0.5, coat=0.0):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = lin(color)
    bsdf.inputs["Roughness"].default_value = rough
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.2
    return m, nt, bsdf


def add_grit(nt, bsdf, scale, strength):
    """碳纖面、握把布紋的細顆粒，用 bump 做"""
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = 0.0002
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


# 拍面：貼圖＋淡淡的亮面塗層
face_mat, nt, bsdf = principled("face", V["face"], rough=0.5, coat=0.12)
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(str(Path(args.texture).resolve()))
tex.interpolation = "Cubic"
nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
add_grit(nt, bsdf, 2500, 0.04)

# 拍緣（肩部沒有護邊的地方會露出來）用拍面色壓暗，不要用護邊色，免得像一圈黑描邊
side_mat, nt, bsdf = principled("side", V["face"], rough=0.5)
bsdf.inputs["Base Color"].default_value = tuple(c * 0.55 for c in lin(V["face"])[:3]) + (1.0,)
guard_mat, nt, bsdf = principled("guard", V["guard"], rough=0.55)
collar_mat, *_ = principled("collar", V["collar"], rough=0.45, coat=0.1)
cap_mat, *_ = principled("cap", V["cap"], rough=0.5)

# 握把：斜纏的帶子，用鋸齒波 bump 做出一圈圈重疊
grip_mat, nt, bsdf = principled("grip", V["grip"], rough=0.75)
coord = nt.nodes.new("ShaderNodeTexCoord")
mapping = nt.nodes.new("ShaderNodeMapping")
mapping.inputs["Rotation"].default_value = (0, math.radians(14), 0)
wave = nt.nodes.new("ShaderNodeTexWave")
wave.wave_type = "BANDS"
wave.bands_direction = "Z"
wave.wave_profile = "SAW"
wave.inputs["Scale"].default_value = 26
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.9
bump.inputs["Distance"].default_value = 0.0008
nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
ramp = nt.nodes.new("ShaderNodeValToRGB")  # 纏帶重疊的凹處顏色深一點
ramp.color_ramp.elements[0].color = tuple(c * 0.4 for c in lin(V["grip"])[:3]) + (1.0,)
ramp.color_ramp.elements[1].color = lin(V["grip"])
nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 1800
bump2 = nt.nodes.new("ShaderNodeBump")
bump2.inputs["Strength"].default_value = 0.08
bump2.inputs["Distance"].default_value = 0.0002
nt.links.new(noise.outputs["Fac"], bump2.inputs["Height"])
nt.links.new(bump.outputs["Normal"], bump2.inputs["Normal"])
nt.links.new(bump2.outputs["Normal"], bsdf.inputs["Normal"])

# ---------------------------------------------------------------- 拍身


def build_body():
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    verts = [bm.verts.new((x, -T / 2, z)) for x, z in OUTLINE]
    face = bm.faces.new(verts)
    ret = bmesh.ops.extrude_face_region(bm, geom=[face])
    moved = [g for g in ret["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=moved, vec=(0, T, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        front_or_back = abs(f.normal.y) > 0.9
        f.material_index = 0 if front_or_back else 1
        f.smooth = True
        for loop in f.loops:
            x, _, z = loop.vert.co
            loop[uv].uv = ((x + HW) / FW, z / FH)
    me = bpy.data.meshes.new("body")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(face_mat)
    me.materials.append(side_mat)
    obj = link(bpy.data.objects.new("body", me))
    bev = obj.modifiers.new("bevel", "BEVEL")
    bev.width = 0.0022
    bev.segments = 4
    bev.limit_method = "ANGLE"
    bev.angle_limit = math.radians(30)
    bev.harden_normals = True
    obj.parent = rig
    return obj


def build_guard():
    pts = [(x, z) for x, z in OUTLINE if z >= D["guardStartZ"]]
    cu = bpy.data.curves.new("guard", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = D["guardR"]
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    taper = 14  # 兩端漸細收進肩部，不要平切
    for i, (p, (x, z)) in enumerate(zip(sp.points, pts)):
        p.co = (x, 0, z, 1)
        k = min(i, len(pts) - 1 - i)
        p.radius = 0.25 + 0.75 * min(k / taper, 1.0)
    sp.use_smooth = True
    cu.materials.append(guard_mat)
    obj = link(bpy.data.objects.new("guard", cu))
    obj.parent = rig
    return obj


def rounded_cylinder(name, mat, rx, ry, z_top, z_bottom, bevel, top_rx=None, top_ry=None):
    """橢圓柱；給 top_rx/top_ry 就變成上窄下寬的錐形"""
    bm = bmesh.new()
    h = z_top - z_bottom
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=64, radius1=1, radius2=1, depth=h
    )
    for v in bm.verts:
        is_top = v.co.z > 0
        v.co.x *= top_rx if (is_top and top_rx) else rx
        v.co.y *= top_ry if (is_top and top_ry) else ry
        v.co.z += (z_top + z_bottom) / 2
    for f in bm.faces:
        f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    obj = link(bpy.data.objects.new(name, me))
    if bevel:
        b = obj.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.limit_method = "ANGLE"
        b.angle_limit = math.radians(40)
        b.harden_normals = True
    obj.parent = rig
    return obj


build_body()
build_guard()
L = D["handleLen"]
hx, hy = D["handleW"] / 2, D["handleD"] / 2
rounded_cylinder("grip", grip_mat, hx, hy, 0.0, -L, 0.003)  # 頂端藏在套環裡
# 拍頸套環：下面包住握把、上面收窄接進拍身，不要像一塊方盒
rounded_cylinder("collar", collar_mat, hx * 1.1, hy * 1.1, 0.032, -0.004, 0.002, top_rx=NECK * 1.04, top_ry=T / 2 + 0.0012)
rounded_cylinder("cap", cap_mat, hx * 1.14, hy * 1.14, -L + 0.004, -L - 0.008, 0.003)

rig.rotation_euler = (0, 0, math.radians(args.yaw))

# ---------------------------------------------------------------- 鏡頭與燈光
top = FH + D["guardR"]
bottom = -L - 0.008
zc = (top + bottom) / 2
height = (top - bottom) * 1.02  # 上下各留 1%

cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 100
cam_data.sensor_fit = "VERTICAL"
cam_data.sensor_height = 36
dist = (height / 2) / math.tan(math.atan(18 / 100))
cam = link(bpy.data.objects.new("cam", cam_data))
cam.location = (0, -dist, zc)
cam.rotation_euler = (math.radians(90), 0, 0)
scene.camera = cam

target = link(bpy.data.objects.new("target", None))
target.location = (0, 0, zc)


def area_light(name, loc, size, energy):
    ld = bpy.data.lights.new(name, "AREA")
    ld.size = size
    ld.energy = energy
    ob = link(bpy.data.objects.new(name, ld))
    ob.location = loc
    c = ob.constraints.new("TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    return ob


area_light("key", (-0.9, -1.0, 0.9), 1.2, 45)
area_light("fill", (1.0, -0.9, 0.2), 1.0, 14)
area_light("rim", (0.7, 0.8, 0.8), 0.8, 70)
area_light("top", (0.0, -0.2, 1.3), 0.8, 12)

world = bpy.data.worlds.new("world")
world.color = (0.02, 0.02, 0.02)
scene.world = world

# ---------------------------------------------------------------- 算圖設定
r = scene.render
r.engine = "CYCLES"
r.film_transparent = True
r.resolution_x, r.resolution_y = 1600, 2980
r.resolution_percentage = 50 if args.preview else 100
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.image_settings.color_depth = "8"
scene.cycles.samples = 48 if args.preview else 160
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = 0.02
try:
    scene.view_settings.view_transform = "Khronos PBR Neutral"  # 品牌紅比較不會偏色
except TypeError:
    scene.view_settings.view_transform = "Standard"

try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for dev in prefs.devices:
        dev.use = True
    scene.cycles.device = "GPU"
    print("cycles devices:", [(d.name, d.type, d.use) for d in prefs.devices])
except Exception as e:  # 沒有 GPU 就用 CPU
    print("GPU unavailable, using CPU:", e)

if args.blend:
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.blend).resolve()))

r.filepath = str(Path(args.out).resolve())
bpy.ops.render.render(write_still=True)
print("rendered", r.filepath)
