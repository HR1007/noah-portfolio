#!/usr/bin/env python3
"""NF 自家拍的拍面貼圖（Pillow）。

用系統的 python3 執行（Blender 內建的 Python 沒有 Pillow）：
    python3 scripts/paddle/face_texture.py red /path/to/face_red.png

貼圖尺寸是 variants.json 的 dims.texW × texH，剛好對應拍面外框
faceW × faceH 的包圍框；拍面以外、護邊蓋住的部分不會被看到。
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "variants.json").read_text(encoding="utf-8"))

# Noto Sans（OFL 授權），可自由用於產出的圖片
FONT_CANDIDATES = [
    Path.home() / "Library/Fonts/NotoSans-VariableFont_wdth,wght.ttf",
    Path("/Library/Fonts/NotoSans-VariableFont_wdth,wght.ttf"),
]


def rgba(hex_, alpha=1.0):
    h = hex_.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4)) + (round(255 * alpha),)


def load_font(size, wght=800, wdth=75):
    for p in FONT_CANDIDATES:
        if not p.exists():
            continue
        font = ImageFont.truetype(str(p), size)
        try:
            vals = []
            for ax in font.get_variation_axes():
                name = ax.get("name", b"")
                name = name.decode() if isinstance(name, bytes) else str(name)
                if "eight" in name:
                    vals.append(wght)
                elif "idth" in name:
                    vals.append(wdth)
                else:
                    vals.append(ax["default"])
            font.set_variation_by_axes(vals)
        except (OSError, AttributeError):
            pass
        return font
    return ImageFont.load_default(size)


def tracked_text(text, font, fill, tracking):
    """Pillow 沒有字距設定，逐字畫出來。回傳透明底的橫向文字圖。"""
    widths = [font.getlength(ch) for ch in text]
    total = int(sum(widths) + tracking * (len(text) - 1)) + 4
    ascent, descent = font.getmetrics()
    im = Image.new("RGBA", (total, ascent + descent + 4), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    x = 2
    for ch, w in zip(text, widths):
        dr.text((x, 2), ch, font=font, fill=fill)
        x += w + tracking
    return im.crop(im.getbbox())


def stripe(draw, bx, by, width, span, angle_deg, fill):
    """水平切口的斜條：左下角 (bx, by)，往右上延伸 span 的垂直高度。"""
    a = math.radians(angle_deg)
    wh = width / math.sin(a)  # 水平方向的寬度
    dx = span / math.tan(a)
    draw.polygon(
        [(bx, by), (bx + wh, by), (bx + wh + dx, by - span), (bx + dx, by - span)],
        fill=fill,
    )
    return wh


def main(variant, out):
    d = CFG["dims"]
    v = CFG["variants"][variant]
    W, H = d["texW"], d["texH"]

    img = Image.new("RGBA", (W, H), rgba(v["face"]))

    # 上亮下暗的淡漸層，平面才不會死板
    shade = Image.linear_gradient("L").resize((W, H)).point(lambda p: int(p * 0.10))
    img = Image.composite(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, shade)

    # 斜線：角度跟 NF 標誌的斜筆畫同方向，由左下往右上掃
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(layer)
    angle = 60
    bx, by = W * 0.06, H * 0.98
    specs = [  # (寬, 垂直長度, 起點往上移, 透明度)
        (120, 1100, 0, 1.0),
        (64, 950, 60, 1.0),
        (26, 760, 160, 0.55),
    ]
    for (w, span, lift, alpha), col in zip(specs, v["stripes"]):
        wh = stripe(dr, bx, by - lift, w, span, angle, rgba(col, alpha))
        bx += wh + 72
    img = Image.alpha_composite(img, layer)

    # NF 標誌
    mark = Image.open(HERE / "assets" / f"mark_{v['mark']}.png").convert("RGBA")
    mw = int(W * 0.40)
    mark = mark.resize((mw, round(mark.height * mw / mark.width)), Image.LANCZOS)
    img.alpha_composite(mark, ((W - mw) // 2, int(H * 0.125)))

    # 沿右緣直排的品牌名（由下往上讀），學真實 NF 自家拍的做法
    txt = tracked_text("NEW FORMOSA SPORT", load_font(50), rgba(v["text"], 0.9), 10)
    txt = txt.rotate(90, expand=True)
    tx = W - 125 - txt.width
    ty = int(H * 0.40 - txt.height / 2)
    img.alpha_composite(txt, (tx, ty))

    img.convert("RGB").save(out)
    print(out)


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in CFG["variants"]:
        sys.exit(f"usage: face_texture.py <{'|'.join(CFG['variants'])}> <out.png>")
    main(sys.argv[1], sys.argv[2])
