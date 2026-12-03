/*
  文章「自動版面」的示範影片。   執行：npm run demo:record -- figma-autolayout

  錄的是 scripts/demos/figma-sim/ 的示意介面（不是 Figma 本身，畫面右上角有標），
  步驟照文章的四步：標籤排成一列 → 名片自動排版 → 跟著內容變寬 → 放不下就換行。
  ⇧A 與 shift 加選錄影工具按不了，改由示範台自己觸發（畫面上方會浮出按鍵提示）。
*/
const start = new URL('./figma-sim/index.html?demo=autolayout', import.meta.url).href;

export default {
  device: 'desktop',
  start,
  minSeconds: 25,
  async run(d) {
    await d.caption('名片裡的元素是手動擺的，間距不一', 'The card’s elements are placed by hand, with uneven spacing');
    await d.focus('[data-id="card"]', { pad: 48 });
    await d.wait(1800);
    await d.unfocus();

    await d.caption('步驟 1：選取三個標籤，按 ⇧A 排成一列', 'Step 1: select the three tags and press ⇧A to put them in a row');
    await d.eval('(sim.shift = true, true)');
    for (const t of ['t0', 't1', 't2']) await d.click(`[data-layer="${t}"]`, { pause: 250 });
    await d.eval('(sim.shift = false, true)');
    await d.eval('(sim.press("Shift+A"), true)');
    await d.wait(1600);

    await d.caption('步驟 2：選取名片，按 ⇧A 改成直向的自動版面', 'Step 2: select the card and press ⇧A for a vertical auto layout');
    await d.click('[data-layer="card"]');
    await d.eval('(sim.press("Shift+A"), true)');
    await d.wait(800);
    await d.focus('[data-id="card"]', { pad: 48 });
    await d.wait(1600);
    await d.unfocus();

    await d.caption('步驟 3：寬度改成 Hug，名字打長一點，名片跟著變寬', 'Step 3: set the width to Hug, lengthen the name, and the card grows');
    await d.click('#w-card');
    await d.click('[data-mode="hug"]', { pause: 700 });
    await d.click('[data-id="name"]', { pause: 300 });
    await d.type('[data-id="name"]', ' Lin Hsiao-Mei', { delay: 90 });
    await d.key('Escape');
    await d.wait(1200);

    await d.caption('步驟 4：改回固定寬度並縮窄，標籤列設成 Fill、開啟換行', 'Step 4: fix the width narrower, set the tag row to Fill and turn on Wrap');
    await d.click('[data-layer="card"]');
    await d.click('#w-card');
    await d.click('[data-mode="fixed"]', { pause: 400 });
    await d.type('#w-card-v', '280');
    await d.key('Enter');
    await d.wait(700);
    await d.click('[data-layer="row"]');
    await d.click('#w-row');
    await d.click('[data-mode="fill"]', { pause: 500 });
    await d.click('#al-wrap', { pause: 900 });
    await d.focus('[data-id="card"]', { pad: 48 });
    await d.wait(2200);
    await d.unfocus();
    await d.caption(null);
  },
};
