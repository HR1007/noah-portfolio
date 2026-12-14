/*
  文章「毛玻璃」的示範影片。   執行：npm run demo:record -- figma-glass

  錄的是 scripts/demos/figma-sim/ 的示意介面（不是 Figma 本身，畫面右上角有標），
  步驟照文章的五步：底下的背景 → 填色降到 15% → 背景模糊 → 描邊 → 陰影，
  最後把填色改回 100% 再改回來，對照文章「降的是填色透明度」那一段。
*/
const start = new URL('./figma-sim/index.html?demo=glass', import.meta.url).href;
// 畫布上舞台下方的空白處（1440×900 的版面座標）：點這裡取消選取，特寫時選取框才不會蓋住描邊
const EMPTY = { x: 700, y: 780 };

// 欄位：點進去、打數字、按 Enter（示範台的欄位一打字就即時套用）
async function setField(d, id, value) {
  await d.type(id, value, { delay: 110 });
  await d.key('Enter');
}

export default {
  device: 'desktop',
  start,
  minSeconds: 25,
  async run(d) {
    await d.caption('步驟 1：底下要有東西，先鋪一張彩色的背景', 'Step 1: put something underneath, like this colourful background');
    await d.click('[data-layer="bg"]');
    await d.wait(1400);

    await d.caption('上面放一個白色的框，現在填色是 100%', 'On top sits a white frame, its fill at 100%');
    await d.click('[data-layer="pane"]');
    await d.wait(1200);

    await d.caption('步驟 2：填色透明度改成 15%，變成一塊淡淡的白片', 'Step 2: set the fill opacity to 15%, and it turns into a pale sheet');
    await setField(d, '#f-fill', '15');
    await d.wait(1400);

    await d.caption('步驟 3：效果加上 Background blur，數值 32', 'Step 3: add a Background blur of 32 in Effects');
    await d.click('#effects-add');
    await d.click('[data-menu="bblur"]', { pause: 500 });
    await setField(d, '#f-bblur', '32');
    await d.wait(400);
    await d.focus('[data-id="pane"]', { pad: 96 });
    await d.wait(1800);
    await d.unfocus();

    await d.caption('步驟 4：加一條 1px 的白色內描邊，透明度 40%', 'Step 4: add a 1px white inside stroke at 40%');
    await d.click('#stroke-add', { pause: 500 });
    await setField(d, '#f-strokeop', '40');
    await d.wait(800);

    await d.caption('步驟 5：再加一個淡淡的 Drop shadow：Y 12、模糊 32、黑色 12%', 'Step 5: add a soft drop shadow: Y 12, blur 32, black at 12%');
    await d.click('#effects-add');
    await d.click('[data-menu="shadow"]', { pause: 500 });
    await setField(d, '#f-sy', '12');
    await setField(d, '#f-sb', '32');
    await setField(d, '#f-shop', '12');
    await d.click(EMPTY, { pause: 200 });
    await d.focus('[data-id="pane"]', { pad: 96 });
    await d.wait(2000);
    await d.unfocus();

    await d.caption('填色改回 100%，模糊就整個被蓋住了', 'Set the fill back to 100% and the blur is covered completely');
    await d.click('[data-layer="pane"]');
    await setField(d, '#f-fill', '100');
    await d.wait(1800);

    await d.caption('要降的是填色透明度：改回 15%，玻璃又出現了', 'It’s the fill’s opacity you lower: back to 15%, and the glass is back');
    await setField(d, '#f-fill', '15');
    await d.click(EMPTY, { pause: 200 });
    await d.focus('[data-id="pane"]', { pad: 96 });
    await d.wait(2400);
    await d.unfocus();
    await d.caption(null);
  },
};
