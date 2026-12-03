/*
  文章「3D transform：用四個步驟排出前後層次」的示範影片。   執行：npm run demo:record -- figma-3d

  錄的是 scripts/demos/figma-sim/ 的示意介面（不是 Figma 本身，畫面右上角有標），
  步驟照文章的四步：場景開啟 3D → 卡片前後錯開 → 轉動場景 → 調整距離感。
  文章不是案例，所以沒有 project、不接結尾。
*/
const start = new URL('./figma-sim/index.html?demo=3d', import.meta.url).href;

export default {
  device: 'desktop',
  start,
  minSeconds: 25,
  async run(d) {
    await d.caption('三張平面卡片放在「場景」框裡', 'Three flat cards sit inside a Scene frame');
    await d.wait(1800);

    await d.caption('步驟 1：場景加上 3D transform，開啟 Keep nested layers 3D', 'Step 1: add 3D transform to the Scene and turn on Keep nested layers 3D');
    await d.click('[data-layer="scene"]');
    await d.focus('#props', { pad: 24 });
    await d.click('#effects-add');
    await d.click('[data-menu="3d"]');
    await d.click('#t-keep3d', { pause: 900 });
    await d.unfocus();

    await d.caption('步驟 2：三張卡片各設不同的 Depth，這時畫面還不會變', 'Step 2: give each card its own Depth. Nothing changes on screen yet');
    await d.click('[data-layer="c0"]');
    await d.type('#f-depth', '160');
    await d.wait(500);
    await d.click('[data-layer="c2"]');
    await d.type('#f-depth', '-160');
    await d.wait(1200);

    await d.caption('步驟 3：轉動場景，前後層次就出現了', 'Step 3: rotate the Scene and the cards separate in depth');
    await d.click('[data-layer="scene"]');
    await d.type('#f-rotx', '16');
    await d.wait(500);
    await d.type('#f-roty', '-32');
    await d.wait(900);
    await d.focus('#stage', { pad: 24 });
    await d.wait(1600);
    await d.unfocus();

    await d.caption('步驟 4：設定 Perspective，距離感更明顯', 'Step 4: set Perspective for a stronger sense of distance');
    await d.type('#f-persp', '1400');
    await d.wait(900);
    await d.focus('#stage', { pad: 24 });
    await d.wait(2200);
    await d.unfocus();
    await d.caption(null);
  },
};
