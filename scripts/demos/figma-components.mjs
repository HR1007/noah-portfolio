/*
  文章「元件與實例」的示範影片。   執行：npm run demo:record -- figma-components

  錄的是 scripts/demos/figma-sim/ 的示意介面（不是 Figma 本身，畫面右上角有標），
  步驟照文章的四步：建立元件 → 複製出實例 → 改主元件 → 覆寫實例。
  ⌥⌘K、按住 ⌥ 拖曳這兩個組合鍵錄影工具按不了，改由示範台自己觸發（畫面上方會浮出按鍵提示）。
*/
const start = new URL('./figma-sim/index.html?demo=components', import.meta.url).href;

export default {
  device: 'desktop',
  start,
  minSeconds: 25,
  async run(d) {
    await d.caption('舞台上只有一顆普通按鈕，還不是元件', 'A plain button on the stage, not a component yet');
    await d.wait(1800);

    await d.caption('步驟 1：選取按鈕，按 ⌥⌘K 建立元件', 'Step 1: select the button and press ⌥⌘K to create a component');
    await d.click('[data-id="btn"]', { pause: 600 });
    await d.eval('(sim.press("Alt+Meta+K"), true)');
    await d.wait(1600);

    await d.caption('步驟 2：按住 ⌥ 拖曳主元件，複製出三個實例', 'Step 2: hold ⌥ and drag the main component to make three instances');
    await d.eval('(sim.alt = true, true)');
    // 實例放在主元件右邊一排：舞台座標 416、672、928（間距 64），換算成螢幕上的拖曳距離
    const scale = await d.eval('(() => { const a = sim.point(0, 0), b = sim.point(100, 0); return (b.x - a.x) / 100; })()');
    for (const x of [416, 672, 928]) {
      await d.drag('[data-id="btn"]', { dx: (x - 160) * scale, ms: 750 });
      await d.wait(300);
    }
    await d.eval('(sim.alt = false, true)');
    await d.wait(800);

    await d.caption('步驟 3：改主元件的底色，三個實例一起跟著變', 'Step 3: change the main component’s fill and every instance follows');
    await d.click('[data-layer="btn"]');
    await d.type('#f-fill', '6C63FF');
    await d.wait(1600);

    await d.caption('步驟 4：覆寫其中一個實例的文字', 'Step 4: override the text on one instance');
    await d.click('[data-id="i1"]', { pause: 400 });
    await d.type('[data-id="i1"] .txt', '立即試用', { delay: 110 });
    await d.key('Escape');
    await d.wait(900);

    await d.caption('再改一次主元件，覆寫的文字會保留下來', 'Change the main component again and the override stays');
    await d.click('[data-layer="btn"]');
    await d.type('#f-fill', '2EC4B6');
    await d.wait(1000);
    await d.focus('#stage', { pad: 24 });
    await d.wait(2000);
    await d.unfocus();
    await d.caption(null);
  },
};
