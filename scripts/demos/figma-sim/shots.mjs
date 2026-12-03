/*
  示範台每一步的截圖。   執行：node scripts/demos/figma-sim/shots.mjs

  三篇 × 5 張（0 是起始畫面，1–4 是做完第幾步），用 headless Chrome 開 index.html?demo=…&step=…，
  1440×900、2 倍解析度，輸出到 .demo-out/figma-sim/<demo>-<step>.png（不進版控）。
  跟 record-demo.mjs 一樣用 Node 內建的 WebSocket 走 DevTools Protocol，不裝套件。
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const OUT = path.join(ROOT, '.demo-out/figma-sim');
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGE = pathToFileURL(path.join(HERE, 'index.html')).href;
const DEMOS = ['3d', 'components', 'autolayout'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'figma-sim-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars',
  '--force-device-scale-factor=2', '--window-size=1440,900', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });

let ws, id = 0;
const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id;
  pending.set(i, (d) => (d.error ? rej(new Error(`${method}: ${d.error.message}`)) : res(d.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});

try {
  let port, target;
  for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf-8').split('\n')[0]; } catch {} }
  for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await sleep(200); } }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });

  for (const demo of DEMOS) {
    for (let step = 0; step <= 4; step++) {
      await send('Page.navigate', { url: `${PAGE}?demo=${demo}&step=${step}` });
      await sleep(1400); // 等 3D 與顏色的過場動畫跑完
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const file = path.join(OUT, `${demo}-${step}.png`);
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      console.log(path.relative(ROOT, file));
    }
  }
} finally {
  chrome.kill();
}
process.exit(0);
