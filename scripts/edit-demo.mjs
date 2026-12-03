#!/usr/bin/env node
/*
  手動錄影的示範影片後製（文章的 Figma 錄影用）：npm run demo:edit -- scripts/edits/<名稱>.json

  record-demo.mjs 是「Chrome 自己操作網頁＋錄影」，但 Figma 要登入，錄影改由設計師自己在
  Figma 裡錄（示範影片製作手冊第 13 節的手動流程）。這支只負責錄完之後的部分：
    1. 依設定剪出幾段，每段可以有鏡頭對焦
    2. 段與段之間接轉場：blur（模糊溶接）、black（淡入黑場）、cut（直接切）
    3. 疊上中英雙字幕（樣式跟 record-demo.mjs、手冊第 05 節同一套 token）
    4. 最後接結尾卡：文章主圖＋標題，慢慢推近

  鏡頭跟 record-demo.mjs 不同的地方（讓縮放更有質感）：
    - 緩動改用「臨界阻尼彈簧」：起步快、收尾長，像攝影機停穩，而不是兩頭一樣慢
    - 鏡頭移動時有動態模糊（用 4 倍格率算鏡頭、每 4 格混成 1 格），停住之後畫面是清楚的
    - 對焦停留期間再慢慢推近 3.5%，畫面不會死板地停著

  設定檔格式（時間都是秒；rect 是 0–1 的比例，跟錄影解析度無關）：
  {
    "output": ".demo-out/figma-3d-transform.mp4",
    "segments": [
      { "src": "~/Desktop/3d.mov", "from": 2.0, "to": 9.5,           // 或 { "image": "x.png", "duration": 5 }
        "zooms": [{ "at": 1.0, "until": 4.0, "rect": [0.3, 0.3, 0.4, 0.4] }],
        "captions": [{ "at": 0.3, "zh": "…", "en": "…" }],
        "transition": "blur" }                                        // 接到下一段的方式，最後一段不用寫
    ],
    "ending": { "image": "src/assets/articles/figma-3d-transform/00.png", "title": "…", "subtitle": "…" }
  }
*/
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_W = 1920;
const OUT_H = 1200;
const FPS = 60;
const WORK_W = 2880; // 錄影先統一縮放到輸出的 1.5 倍，放大 1.5 倍以內不會糊（手冊第 02 節）
const WORK_H = 1800;
const SPRING = 7.5; // 彈簧的角頻率：約 0.9 秒停穩
const PUSH = 0.035; // 對焦停留期間額外推近的比例
const CAPTION_BAND = 0.15; // 桌機畫面下方留給字幕的高度
const TRANSITION = { blur: 0.6, black: 0.8, cut: 0 };

const expand = (p) => path.resolve(ROOT, p.replace(/^~(?=\/)/, os.homedir()));
const cfgPath = process.argv[2];
if (!cfgPath) {
  console.error('用法：npm run demo:edit -- scripts/edits/<名稱>.json');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(expand(cfgPath), 'utf-8'));
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-edit-'));

function run(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg 失敗（${r.status}）`);
}
const probeDuration = (file) =>
  Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout.toString().trim());

// ---------- 鏡頭：彈簧緩動寫成 ffmpeg 運算式 ----------
const spring = (t0) => `if(gt(it-${t0},0),1-(1+${SPRING}*(it-${t0}))*exp(-${SPRING}*(it-${t0})),0)`;

function cameraPlan(zooms) {
  if (!zooms?.length) return null;
  const parts = zooms.map(({ at, until, rect: [x, y, w, h] }) => {
    const pad = 0.02;
    const z = Math.min(1 / (w + pad * 2), (1 - CAPTION_BAND) / (h + pad * 3), 2);
    const cx = x + w / 2;
    const cy = y + h / 2 + CAPTION_BAND / 2 / z; // 往下讓一點，區塊落在字幕上方那塊空間的中央
    const weight = `(${spring(at)}-${spring(until)})`;
    const push = `(1+${PUSH}*clip((it-${at})/${until - at},0,1))`;
    return { z, cx, cy, weight, push };
  });
  const z = `1${parts.map((p) => `+${p.weight}*(${p.z.toFixed(4)}*${p.push}-1)`).join('')}`;
  const cx = `0.5${parts.map((p) => `+${p.weight}*(${(p.cx - 0.5).toFixed(4)})`).join('')}`;
  const cy = `0.5${parts.map((p) => `+${p.weight}*(${(p.cy - 0.5).toFixed(4)})`).join('')}`;
  return { z, cx, cy };
}

// ---------- 1. 每一段剪成統一規格的片段 ----------
const segments = cfg.segments.map((seg, i) => {
  const out = path.join(workDir, `seg${i}.mp4`);
  const input = seg.image
    ? ['-loop', '1', '-t', String(seg.duration), '-i', expand(seg.image)]
    : ['-ss', String(seg.from ?? 0), ...(seg.to ? ['-to', String(seg.to)] : []), '-i', expand(seg.src)];
  const duration = seg.image ? seg.duration : (seg.to ?? probeDuration(expand(seg.src))) - (seg.from ?? 0);
  const cam = cameraPlan(seg.zooms);
  /*
    動態模糊：鏡頭用 4 倍格率（240fps）算，每 4 格混成 1 格再回到 60fps，等於攝影機快門
    開著的那段時間裡鏡頭的移動軌跡。畫面沒在動時 4 格一模一樣，混出來還是清楚的，
    所以只有鏡頭移動的瞬間才會糊——不用另外判斷哪一段在動（用 enable 開關 tmix 會混進
    很久以前的舊影格，出現殘影和偏色）。
  */
  const SUB = cam ? 4 : 1;
  const filters = [
    `fps=${FPS * SUB}`,
    `scale=${WORK_W}:${WORK_H}:force_original_aspect_ratio=increase:flags=lanczos`,
    `crop=${WORK_W}:${WORK_H}`,
    'setsar=1',
    'format=yuv420p',
  ];
  if (cam) {
    filters.push(
      `zoompan=z='${cam.z}':x='clip(iw*(${cam.cx})-iw/zoom/2,0,iw-iw/zoom)':y='clip(ih*(${cam.cy})-ih/zoom/2,0,ih-ih/zoom)':d=1:s=${OUT_W}x${OUT_H}:fps=${FPS * SUB}`,
      `tmix=frames=${SUB}`,
      `fps=${FPS}`,
    );
  } else {
    filters.push(`scale=${OUT_W}:${OUT_H}:flags=lanczos`);
  }
  // 模糊溶接：這一段的尾巴、下一段的開頭分三級加模糊，跟淡入淡出疊在一起看起來是逐漸失焦
  const prev = cfg.segments[i - 1]?.transition;
  if (seg.transition === 'blur') {
    [[4, 0.6], [9, 0.4], [16, 0.2]].forEach(([s, w]) => filters.push(`gblur=sigma=${s}:enable='gte(t,${(duration - w).toFixed(3)})'`));
  }
  if (prev === 'blur') {
    [[16, 0.2], [9, 0.4], [4, 0.6]].forEach(([s, w]) => filters.push(`gblur=sigma=${s}:enable='lte(t,${w})'`));
  }
  filters.push('format=yuv420p');
  run([...input, '-vf', filters.join(','), '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', out]);
  return { file: out, duration, transition: seg.transition ?? 'cut', captions: seg.captions ?? [] };
});

// ---------- 2. 字幕卡與結尾卡用 Chrome 畫成 PNG（跟作品集同一套 token） ----------
function readTokens() {
  const css = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf-8');
  const block = (selector) => {
    const start = css.indexOf('{', css.indexOf(selector));
    return css.slice(start + 1, css.indexOf('\n}', start));
  };
  const vars = (text) => [...text.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => `${k}: ${v.replace(/\s+/g, ' ').trim()};`).join('\n');
  return `:root {\n${vars(block(':root {'))}\n${vars(block(":root[data-theme='dark'] {"))}\n}`;
}
const dataUri = (file) => {
  const ext = path.extname(file).slice(1).toLowerCase();
  const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2' }[ext];
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
};
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const BASE_CSS = `
  @font-face { font-family: 'Inter Variable'; font-weight: 100 900;
    src: url(${dataUri(path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'))}) format('woff2'); }
  ${readTokens()}
  html, body { margin: 0; height: 100%; overflow: hidden; font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }`;

const captionHtml = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  html, body { background: transparent; }
  .cap { position: fixed; left: 50%; bottom: 3.5%; transform: translateX(-50%); width: max-content; max-width: 68%;
    padding: var(--sp-2) var(--sp-4); border-radius: var(--radius); text-align: center; color: var(--color-ink);
    background: color-mix(in srgb, var(--color-surface) 90%, transparent); border: 1px solid var(--color-border);
    box-shadow: 0 var(--sp-1) var(--sp-3) color-mix(in srgb, var(--color-bg) 60%, transparent); }
  .zh { font-size: var(--font-size-body-lg); font-weight: var(--font-weight-medium); line-height: 1.45; }
  .en { font-size: var(--font-size-label); color: var(--color-muted); line-height: 1.4; margin-top: 2px; }
</style></head><body><div class="cap"><div class="zh">${escapeHtml(c.zh)}</div>${c.en ? `<div class="en">${escapeHtml(c.en)}</div>` : ''}</div></body></html>`;

const endingHtml = (e) => `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
  body { background: var(--color-bg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--sp-4); }
  img { width: 62%; border-radius: var(--radius); border: 1px solid var(--color-border); }
  .t { font-size: var(--font-size-h2); font-weight: var(--font-weight-light); color: var(--color-ink); }
  .s { font-size: var(--font-size-body-lg); color: var(--color-muted); margin-top: calc(var(--sp-1) * -2); }
</style></head><body><img src="${dataUri(expand(e.image))}"><div class="t">${escapeHtml(e.title)}</div>${e.subtitle ? `<div class="s">${escapeHtml(e.subtitle)}</div>` : ''}</body></html>`;

async function renderPngs(pages) {
  const port = 9600 + Math.floor(Math.random() * 300);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-edit-chrome-'));
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  try {
    let target;
    for (let i = 0; i < 75 && !target; i++) {
      try {
        target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
      } catch {}
      if (!target) await new Promise((r) => setTimeout(r, 200));
    }
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    const pending = new Map();
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (pending.has(msg.id)) pending.get(msg.id)(msg.result), pending.delete(msg.id);
    };
    const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    // 用 1440 寬的版面畫、輸出 1920 寬：字級直接是作品集的 token，跟網站上看到的比例一樣
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: OUT_W / 1440, mobile: false });
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const { frameTree } = await send('Page.getFrameTree');
    for (const { html, file } of pages) {
      await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
      await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))', awaitPromise: true });
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    }
    ws.close();
  } finally {
    // 等 Chrome 真的結束再刪設定檔資料夾，不然它還在寫檔、刪到一半會失敗
    const exited = new Promise((r) => chrome.once('exit', r));
    chrome.kill();
    await exited;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// 每段在成品時間軸上的起點：前面累積的長度扣掉轉場重疊的部分
let length = 0;
const starts = segments.map((seg, i) => {
  const start = i === 0 ? 0 : length - TRANSITION[segments[i - 1].transition];
  length = start + seg.duration;
  return start;
});
const captions = segments.flatMap((seg, i) =>
  seg.captions.map((c, j) => ({ ...c, start: starts[i] + c.at, end: starts[i] + (seg.captions[j + 1]?.at ?? seg.duration - 0.3) })));
const pages = captions.map((c, i) => ({ html: captionHtml(c), file: path.join(workDir, `cap${i}.png`) }));
if (cfg.ending) pages.push({ html: endingHtml(cfg.ending), file: path.join(workDir, 'ending.png') });
await renderPngs(pages);

// 結尾卡：靜態畫面慢慢推近 4%，3.6 秒（跟 record-demo 的結尾一樣長）
const ENDING = 3.6;
if (cfg.ending) {
  const out = path.join(workDir, 'ending.mp4');
  run(['-loop', '1', '-t', String(ENDING), '-i', path.join(workDir, 'ending.png'), '-vf',
    // 靜態圖重複播放時預設是每秒 25 格，先補到 60 格，zoompan 才會輸出完整的 3.6 秒
    `fps=${FPS},scale=${WORK_W}:${WORK_H},zoompan=z='1+0.04*${spring(0)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=${OUT_W}x${OUT_H}:fps=${FPS},format=yuv420p`,
    '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', out]);
  segments.push({ file: out, duration: ENDING, transition: 'cut', captions: [] });
  segments[segments.length - 2].transition = 'black';
}

// ---------- 3. 串接、轉場、疊字幕，輸出成品 ----------
const inputs = [];
segments.forEach((s) => inputs.push('-i', s.file));
captions.forEach((c, i) => inputs.push('-loop', '1', '-t', (c.end - c.start).toFixed(3), '-i', pages[i].file));
const graph = [];
let last = '[0:v]';
let acc = segments[0].duration;
segments.slice(1).forEach((seg, k) => {
  const kind = segments[k].transition;
  const d = TRANSITION[kind];
  const label = `[j${k}]`;
  if (d > 0) {
    const transition = kind === 'black' ? 'fadeblack' : 'fade';
    graph.push(`${last}[${k + 1}:v]xfade=transition=${transition}:duration=${d}:offset=${(acc - d).toFixed(3)}${label}`);
  } else {
    graph.push(`${last}[${k + 1}:v]concat=n=2:v=1:a=0${label}`);
  }
  acc = acc - d + seg.duration;
  last = label;
});
captions.forEach((c, i) => {
  const input = segments.length + i;
  const dur = c.end - c.start;
  graph.push(`[${input}:v]format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st=${(dur - 0.25).toFixed(3)}:d=0.25:alpha=1,setpts=PTS-STARTPTS+${c.start.toFixed(3)}/TB[c${i}]`);
  graph.push(`${last}[c${i}]overlay=eof_action=pass:enable='between(t,${c.start.toFixed(3)},${c.end.toFixed(3)})'[o${i}]`);
  last = `[o${i}]`;
});
const output = expand(cfg.output);
fs.mkdirSync(path.dirname(output), { recursive: true });
run([...inputs, '-filter_complex', graph.join(';'), '-map', last, '-an', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow',
  '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', output]);
fs.rmSync(workDir, { recursive: true, force: true });
console.log(`完成：${path.relative(ROOT, output)}（${acc.toFixed(1)} 秒）`);
