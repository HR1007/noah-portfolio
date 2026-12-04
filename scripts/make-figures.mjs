/*
  文章說明段落的圖解：把 scripts/figures/<slug>/<段落序號>.html 截成中、英文兩張 1440 × 900 的圖，
  存到 src/assets/articles/<slug>/fig-<段落序號>-<locale>.png。文章 md 對應的段落要寫 figure（替代文字與圖說），
  頁面才會顯示（見 content.config.ts 的 articles、lib/media.ts 的 getArticleFigure）。

  用法：npm run figures              全部重畫
        npm run figures -- <slug>    只畫指定文章的圖解（可以給好幾個）

  需要本機的 Google Chrome（路徑可用 CHROME_PATH 改）；中文用系統字型（macOS 的蘋方）。
  為什麼不在建置時產生：理由同 make-share-cards.mjs——Vercel 的建置環境沒有 Chrome。
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1440;
const H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const figuresDir = path.join(root, 'scripts/figures');
const only = process.argv.slice(2);
const jobs = fs
  .readdirSync(figuresDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && (only.length === 0 || only.includes(d.name)))
  .flatMap((d) =>
    fs
      .readdirSync(path.join(figuresDir, d.name))
      .filter((f) => /^\d+\.html$/.test(f))
      .map((f) => ({ slug: d.name, n: f.replace('.html', ''), file: path.join(figuresDir, d.name, f) }))
  );
if (jobs.length === 0) throw new Error(`找不到圖解：${only.join(', ') || 'scripts/figures 是空的'}`);

// ---------- Chrome（DevTools Protocol，走 Node 內建的 WebSocket，不裝套件） ----------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'figures-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
let ws;
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, (d) => (d.error ? reject(new Error(`${method}: ${d.error.message}`)) : resolve(d.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'eval error');
  return r.result.value;
};

let port;
let target;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  try {
    port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf-8').split('\n')[0];
  } catch {}
}
for (let i = 0; i < 50 && port && !target; i++) {
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  } catch {
    await sleep(200);
  }
}
if (!target) throw new Error('Chrome 沒有啟動成功（可以用 CHROME_PATH 指定 Chrome 的位置）');
ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d);
    pending.delete(d.id);
  }
});

try {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  for (const { slug, n, file } of jobs) {
    for (const lang of ['zh', 'en']) {
      await send('Page.navigate', { url: `${pathToFileURL(file).href}?lang=${lang}` });
      for (let i = 0; i < 50 && !(await ev('window.ready === true').catch(() => false)); i++) await sleep(100);
      await sleep(150);
      const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
      const out = path.join(root, 'src/assets/articles', slug, `fig-${n}-${lang}.png`);
      fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
      console.log(`✓ ${path.relative(root, out)}`);
    }
  }
} finally {
  ws.close();
  const exited = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await exited;
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    /* 暫存資料夾刪不掉也無妨 */
  }
}
