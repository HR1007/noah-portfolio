/*
  文章分享圖：每篇文章兩種尺寸 × 兩種語言，存到 src/assets/articles/<slug>/。

    share-<locale>.jpg   1200 × 630    LINE、Facebook 的連結預覽（文章頁的 og:image）
    story-<locale>.jpg   1080 × 1920   Instagram 限時動態（文章頁的 Instagram 按鈕分享這張）

  版面在 scripts/share-card/card.html：卡牌——上面是文章主圖（00 號圖），下面是分類・日期與標題，
  微微傾斜、帶陰影，四周站著像素寵物（跟示範影片同一批）。文字一律從文章 md 與 main-*.json 讀，
  跟網站上顯示的一樣。

  用法：npm run share-cards              全部重畫
        npm run share-cards -- <slug>    只畫指定的文章（可以給好幾個）

  需要本機的 Google Chrome（路徑可用 CHROME_PATH 改）；中文用系統字型（macOS 的蘋方）。
  為什麼不在建置時自動產生：Vercel 的建置環境沒有 Chrome，要在那裡畫就得另外裝套件和
  好幾 MB 的中文字型。新增文章後在本機跑一次就好；還沒畫的文章，連結預覽會改用主圖。
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import matter from 'gray-matter';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SITE = 'noah-portfolio-tawny.vercel.app';
const SIZES = { share: { size: 'og', w: 1200, h: 630 }, story: { size: 'story', w: 1080, h: 1920 } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const only = process.argv.slice(2);
const articleDir = path.join(root, 'src/content/articles');
const articles = fs
  .readdirSync(articleDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ slug: f.replace(/\.md$/, ''), data: matter(fs.readFileSync(path.join(articleDir, f), 'utf-8')).data }))
  .filter((a) => only.length === 0 || only.includes(a.slug))
  .sort((a, b) => a.slug.localeCompare(b.slug));
if (articles.length === 0) throw new Error(`找不到文章：${only.join(', ')}`);

const site = Object.fromEntries(
  ['zh', 'en'].map((locale) => [locale, JSON.parse(fs.readFileSync(path.join(root, `src/content/site/main-${locale}.json`), 'utf-8')).blog])
);
const text = (value, locale) => (typeof value === 'string' ? value : value[locale] ?? value.en);
const pad = (n) => String(n).padStart(2, '0');
const dateOf = (d) => {
  const date = new Date(d);
  return `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
};

// ---------- Chrome（DevTools Protocol，走 Node 內建的 WebSocket，不裝套件） ----------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'share-card-'));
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

const cardPage = pathToFileURL(path.join(root, 'scripts/share-card/card.html')).href;
let turn = 0;
try {
  for (const { slug, data } of articles) {
    const folder = path.join(root, 'src/assets/articles', slug);
    const cover = fs.readdirSync(folder).find((f) => /^00\.(png|jpe?g|webp)$/.test(f));
    if (!cover) {
      console.log(`略過 ${slug}：沒有主圖 00.*`);
      continue;
    }
    for (const locale of ['zh', 'en']) {
      for (const [kind, { size, w, h }] of Object.entries(SIZES)) {
        await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
        await send('Page.navigate', { url: cardPage });
        await sleep(500);
        const props = {
          size,
          cover: pathToFileURL(path.join(folder, cover)).href,
          meta: `${site[locale].categories[data.category]} · ${dateOf(data.published)}`,
          title: text(data.title, locale),
          site: `Noah Wen · ${site[locale].masthead}`,
          url: `${SITE}/${locale}/blog/${slug}`,
          turn,
        };
        await ev(`window.render(${JSON.stringify(props)})`);
        await sleep(150);
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
        const out = path.join(folder, `${kind}-${locale}.jpg`);
        fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
        console.log(`✓ ${path.relative(root, out)}`);
      }
    }
    turn += 1;
  }
} finally {
  ws.close();
  // 等 Chrome 真的結束再刪暫存設定檔，不然它還在寫檔、刪不乾淨
  const exited = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await exited;
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    /* 暫存資料夾刪不掉也無妨，系統之後會清 */
  }
}
