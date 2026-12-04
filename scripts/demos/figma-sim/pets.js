/*
  示範影片裡的像素寵物：錄影時游標每點一下，就有一隻寵物從點擊的地方跳出來回應。

  角色跟「像素寵物角色表」是同一批（https://claude.ai/artifact/53jV7yCATi8Hsf8mBZ4kLn），
  這裡只帶影片用得到的三格：待機、落地（壓扁或踏步）、開心，加上愛心和閃光兩個小圖示。
  點陣資料一個字元一格：. 透明、o 墨色外框、f 主色，其餘見 BASE 與 PAL。

  出場規則（index.html 呼叫 pets.start({ main })）：
  - 每支影片用對應的那隻當主角：3D → 方方、元件 → 元元、自動版面 → 疊疊；每點第三下換點點（貓）撲過來。
  - 一次點擊約 1.3 秒：主角從點擊處彈出、落在點擊處右上方（太靠右改左邊、太靠上改下方），
    落地壓扁一下、換開心的臉冒出愛心，再跳回點擊處縮小消失。點點則是從旁邊撲過來、再跑回去。
  - 畫面上同時只有一隻：牠還沒走、下一次點擊又來了，就直接跳到新位置，不會疊出第二隻。
  - 拖曳（按下到放開移動超過 6px）不算點擊，不會跳出來。

  疊在畫面最上層，但在錄影工具的游標與點擊放射線底下（那兩個的 z-index 是 2147483647、2147483646）。
  為什麼要寫 JS：出場時間跟著真正的滑鼠事件走，錄影腳本不用另外安排。
*/
(() => {
  const CELL = 3; // 一格點陣在畫面上是 3px，跟示範台 1440×900 的介面比例差不多

  const SPRITES = {
    cubo: {
      idle: [
        '...ooooooooooo',
        '..otttttttttoo',
        '.otttttttttoso',
        'ooooooooooosso',
        'owwfffffffosso',
        'offfffffffosso',
        'offofffoffosso',
        'offofffoffosso',
        'ofcfffffcfosso',
        'offfofofffosso',
        'offffoffffoso.',
        'offfffffffoo..',
        'ooooooooooo...',
        '..oo...oo.....',
      ],
      land: [
        '...ooooooooooo',
        '..otttttttttoo',
        '.otttttttttoso',
        'ooooooooooosso',
        'owwfffffffosso',
        'offfffffffosso',
        'offofffoffosso',
        'offofffoffosso',
        'ofcfffffcfosso',
        'offfofofffosso',
        'offffoffffoso.',
        'offfffffffoo..',
        'ooooooooooo...',
        '.oo.....oo....',
      ],
      happy: [
        '...ooooooooooo',
        '..otttttttttoo',
        '.otttttttttoso',
        'ooooooooooosso',
        'owwfffffffosso',
        'offfffffffosso',
        'offofffoffosso',
        'ofofofofofosso',
        'ocfffffffcosso',
        'offforofffosso',
        'offffoffffoso.',
        'offfffffffoo..',
        'ooooooooooo...',
        '..oo...oo.....',
      ],
    },
    compo: {
      idle: [
        '.......o.......',
        '......oao......',
        '.....oaaao.....',
        '......oao......',
        '...ooooooooo...',
        '.oofffffffffoo.',
        'offllfffffffffo',
        'offfffffffffffo',
        'offfofffffofffo',
        'offfofffffofffo',
        'ofccfffffffccfo',
        'offfffofofffffo',
        'offffffoffffffo',
        '.offfffffffffo.',
        '..ooooooooooo..',
        '....oo...oo....',
      ],
      land: [
        '...............',
        '.......o.......',
        '......oao......',
        '.....oaaao.....',
        '......oao......',
        '...ooooooooo...',
        '.oofffffffffoo.',
        'offllfffffffffo',
        'offfofffffofffo',
        'offfofffffofffo',
        'ofccfffffffccfo',
        'offfffofofffffo',
        'offffffoffffffo',
        '.offfffffffffo.',
        '..ooooooooooo..',
        '....oo...oo....',
      ],
      happy: [
        '.......o.......',
        '......oao......',
        '.....oaaao.....',
        '......oao......',
        '...ooooooooo...',
        '.oofffffffffoo.',
        'offllfffffffffo',
        'offfffffffffffo',
        'offfofffffofffo',
        'offofofffofoffo',
        'occfffffffffcco',
        'offffforofffffo',
        'offffffoffffffo',
        '.offfffffffffo.',
        '..ooooooooooo..',
        '....oo...oo....',
      ],
    },
    stacky: {
      idle: [
        '.............a.....a.',
        '.............o.....o.',
        '..............ooooo..',
        '.............olffffo.',
        '............offfffffo',
        '............ofofffofo',
        '.ooo...ooo..ofofffofo',
        'olffo.olffo.ocfffffco',
        'offfo.offfo.offofoffo',
        'offfo.offfo..offoffo.',
        '.ooo...ooo....ooooo..',
        '.o.o...o.o....o...o..',
      ],
      land: [
        '.............a.....a.',
        '.............o.....o.',
        '..............ooooo..',
        '.............olffffo.',
        '............offfffffo',
        '.......ooo..ofofffofo',
        '..ooo.olffo.ofofffofo',
        '.olffoofffo.ocfffffco',
        '.offfoofffo.offofoffo',
        '.offfo.ooo...offoffo.',
        '..ooo..o.o....ooooo..',
        '..o.o.........o...o..',
      ],
      happy: [
        '.............a.....a.',
        '.............o.....o.',
        '..............ooooo..',
        '.............olffffo.',
        '............offfffffo',
        '............ofofffofo',
        '.ooo...ooo..oofofofoo',
        'olffo.olffo.ocfffffco',
        'offfo.offfo.offoroffo',
        'offfo.offfo..offoffo.',
        '.ooo...ooo....ooooo..',
        '.o.o...o.o....o...o..',
      ],
    },
    clicky: {
      idle: [
        '.o........o.....',
        '.oo......oo.....',
        '.oco....oco...o.',
        '.offooooffo..ofo',
        'offffffffffo.ofo',
        'offoffffoffo.ofo',
        'offoffffoffo.ofo',
        'occffnnffccoofo.',
        'offfoffofffofo..',
        'offffffffffoo...',
        '.offffffffo.....',
        '..oooooooo......',
        '..oo....oo......',
      ],
      land: [
        '.o........o.....',
        '.oo......oo.....',
        '.oco....oco..o..',
        '.offooooffo.ofo.',
        'offffffffffo.ofo',
        'offoffffoffo.ofo',
        'offoffffoffo.ofo',
        'occffnnffccoofo.',
        'offfoffofffofo..',
        'offffffffffoo...',
        '.offffffffo.....',
        '..oooooooo......',
        '.oo......oo.....',
      ],
      happy: [
        '.o........o.....',
        '.oo......oo.....',
        '.oco....oco...o.',
        '.offooooffo..ofo',
        'offffffffffo.ofo',
        'offoffffoffo.ofo',
        'ofofoffofofo.ofo',
        'occffnnffccoofo.',
        'offfoffofffofo..',
        'offffffffffoo...',
        '.offffffffo.....',
        '..oooooooo......',
        '..oo....oo......',
      ],
    },
  };
  const ICONS = {
    heart: [
      '.oo.oo.',
      'oaaoaao',
      'oaaaaao',
      '.oaaao.',
      '..oao..',
      '...o...',
    ],
    sparkle: [
      '..o..',
      '..o..',
      'oo.oo',
      '..o..',
      '..o..',
    ],
  };

  // 每隻自己的顏色；o 墨色、c 腮紅、w 白、r 嘴巴裡是大家共用的（BASE），方方的 w 是亮面
  const PAL = {
    cubo: { f: '#ff7a5c', t: '#ffb39f', s: '#d9533a', w: '#ffd9cf' },
    compo: { f: '#9747ff', l: '#c9a6ff', a: '#efe4ff' },
    stacky: { f: '#2ec4b6', l: '#a6ece4', a: '#ffc24b' },
    clicky: { f: '#ffc24b', n: '#ff7a8a' },
  };

  const BASE = { o: '#2a2540', c: '#ff9fc0', w: '#ffffff', r: '#e8505b' };
  const ICON_PAL = { heart: { o: '#2a2540', a: '#ff5c8a' }, sparkle: { o: '#ffc24b' } };
  // 素材本來面向哪邊：1 朝右、-1 朝左、0 左右對稱；要面向游標時依這個決定翻不翻
  const NATIVE = { cubo: 1, stacky: 1, clicky: -1, compo: 0 };

  // 點陣 → SVG：每個顏色一條 path，每格一個 1×1 的方塊，放大後邊緣保持銳利
  function toSvg(rows, pal) {
    const paths = {};
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== '.') (paths[ch] ??= []).push(`M${x} ${y}h1v1h-1z`);
    }));
    const w = rows[0].length;
    const h = rows.length;
    return `<svg width="${w * CELL}" height="${h * CELL}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${
      Object.entries(paths).map(([ch, d]) => `<path fill="${pal[ch]}" d="${d.join('')}"/>`).join('')
    }</svg>`;
  }

  const style = document.createElement('style');
  style.textContent = `
    #pets { position: fixed; inset: 0; z-index: 2147483645; overflow: hidden; pointer-events: none; }
    #pets .pet {
      position: absolute; left: 0; top: 0; transform-origin: 50% 100%; will-change: transform, opacity;
      /* 一圈白邊像貼紙，深色舞台和白色面板上都看得清楚 */
      filter: drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)
        drop-shadow(0 3px 4px rgba(0, 0, 0, 0.28));
    }
    #pets .pet > svg { display: block; }
    #pets .pet.flip > svg { transform: scaleX(-1); }
    #pets .icon { position: absolute; left: 50%; bottom: calc(100% + 6px); }
    #pets .icon svg { display: block; }
  `;
  const layer = document.createElement('div');
  layer.id = 'pets';

  let main = 'cubo';
  let clicks = 0;
  let cur = null;

  function make(kind) {
    const frames = Object.fromEntries(Object.entries(SPRITES[kind]).map(([k, rows]) => [k, toSvg(rows, { ...BASE, ...PAL[kind] })]));
    const el = document.createElement('div');
    el.className = 'pet';
    layer.append(el);
    const idle = SPRITES[kind].idle;
    return { kind, el, frames, w: idle[0].length * CELL, h: idle.length * CELL, x: 0, y: 0, s: 1, o: 0, raf: 0, timers: [], run: 0 };
  }
  function show(p, frame) {
    p.el.querySelector(':scope > svg')?.remove();
    p.el.insertAdjacentHTML('afterbegin', p.frames[frame]);
  }
  function apply(p) {
    p.el.style.transform = `translate(${p.x - p.w / 2}px, ${p.y - p.h}px) scale(${p.s})`;
    p.el.style.opacity = p.o;
  }
  function halt(p) {
    cancelAnimationFrame(p.raf);
    p.timers.forEach(clearTimeout);
    p.timers = [];
  }
  const wait = (p, ms) => new Promise((resolve) => p.timers.push(setTimeout(resolve, ms)));

  /*
    跳躍：水平減速移動，垂直加一段拋物線（一半時間到最高點），大小與透明度一起補到目標。
    fadeLate：離場時透明度在後半段才淡掉；進場則在前三分之一就完全出現。
  */
  function jump(p, to, ms, arc, { fadeLate = false } = {}) {
    cancelAnimationFrame(p.raf);
    const from = { x: p.x, y: p.y, s: p.s, o: p.o };
    const start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const t = Math.min(1, (now - start) / ms);
        const k = 1 - (1 - t) ** 3;
        p.x = from.x + (to.x - from.x) * k;
        p.y = from.y + (to.y - from.y) * k - arc * 4 * t * (1 - t);
        p.s = from.s + (to.s - from.s) * k;
        const ko = fadeLate ? Math.max(0, (t - 0.45) / 0.55) : Math.min(1, t * 3);
        p.o = from.o + (to.o - from.o) * ko;
        apply(p);
        if (t < 1) p.raf = requestAnimationFrame(step);
        else resolve();
      };
      p.raf = requestAnimationFrame(step);
    });
  }

  // 落點：點擊處右上方（腳在游標尖端右邊 20px、上面 12px），太靠右改左上，太靠上改右下（避開游標本體）
  function landing(p, cx, cy) {
    let x = cx + 20 + p.w / 2;
    let y = cy - 12;
    if (x + p.w / 2 > innerWidth - 12) x = cx - 20 - p.w / 2;
    if (y - p.h < 56) {
      y = cy + 30 + p.h;
      x = cx + 40 + p.w / 2;
    }
    return { x, y };
  }
  function icon(p, name) {
    const el = document.createElement('div');
    el.className = 'icon';
    el.innerHTML = toSvg(ICONS[name], ICON_PAL[name]);
    p.el.append(el);
    el.animate(
      [
        { transform: 'translate(-50%, 6px) scale(0.6)', opacity: 0 },
        { transform: 'translate(-50%, -2px) scale(1)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%, -14px) scale(1)', opacity: 0 },
      ],
      { duration: 700, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    ).onfinish = () => el.remove();
  }
  function gone(p) {
    halt(p);
    p.el.remove();
    if (cur === p) cur = null;
  }

  // 主角：從點擊處彈出 → 落地 → 開心冒愛心 → 跳回點擊處消失。已經在畫面上時直接從目前位置跳過去
  async function pop(p, cx, cy) {
    const run = ++p.run;
    halt(p);
    const spot = landing(p, cx, cy);
    const home = { x: cx, y: cy + p.h * 0.35, s: 0.35, o: 0 };
    if (p.o === 0) Object.assign(p, home);
    show(p, 'idle');
    // 面向點擊處
    p.el.classList.toggle('flip', NATIVE[p.kind] !== 0 && (cx < spot.x ? -1 : 1) !== NATIVE[p.kind]);
    apply(p);
    await jump(p, { ...spot, s: 1, o: 1 }, 320, 30);
    if (p.run !== run) return;
    show(p, 'land');
    await wait(p, 100);
    if (p.run !== run) return;
    show(p, 'happy');
    icon(p, 'heart');
    await wait(p, 640);
    if (p.run !== run) return;
    show(p, 'idle');
    await jump(p, home, 260, 16, { fadeLate: true });
    if (p.run !== run) return;
    gone(p);
  }

  // 點點：從落點旁邊 80px 撲過來（面向點擊處），開心冒閃光，再跑回原來那一側
  async function pounce(p, cx, cy) {
    const run = ++p.run;
    halt(p);
    const spot = landing(p, cx, cy);
    const side = spot.x >= cx ? 1 : -1;
    const away = { x: spot.x + side * 80, y: spot.y, s: 1, o: 0 };
    if (p.o === 0) Object.assign(p, away);
    p.el.classList.toggle('flip', (cx < spot.x ? -1 : 1) !== NATIVE.clicky);
    show(p, 'land');
    apply(p);
    await jump(p, { ...spot, s: 1, o: 1 }, 340, 34);
    if (p.run !== run) return;
    show(p, 'idle');
    await wait(p, 90);
    if (p.run !== run) return;
    show(p, 'happy');
    icon(p, 'sparkle');
    await wait(p, 620);
    if (p.run !== run) return;
    p.el.classList.toggle('flip', !p.el.classList.contains('flip'));
    show(p, 'land');
    await jump(p, away, 300, 20, { fadeLate: true });
    if (p.run !== run) return;
    gone(p);
  }

  // 換角色時，原本那隻縮小淡出
  async function leave(p) {
    p.run += 1;
    halt(p);
    await jump(p, { x: p.x, y: p.y, s: 0.4, o: 0 }, 160, 0, { fadeLate: true });
    p.el.remove();
  }

  function onClick(cx, cy) {
    clicks += 1;
    const kind = clicks % 3 === 0 ? 'clicky' : main;
    if (cur && cur.kind !== kind) {
      leave(cur);
      cur = null;
    }
    if (!cur) cur = make(kind);
    (kind === 'clicky' ? pounce : pop)(cur, cx, cy);
  }

  let down = null;
  window.pets = {
    /* 點陣資料與配色也開放出來：文章分享圖（scripts/share-card/card.html）用同一批角色，畫面才一致 */
    sprites: SPRITES,
    palettes: Object.fromEntries(Object.keys(PAL).map((kind) => [kind, { ...BASE, ...PAL[kind] }])),
    start(options = {}) {
      main = options.main ?? main;
      document.head.append(style);
      document.documentElement.append(layer);
      addEventListener('mousedown', (e) => { down = { x: e.clientX, y: e.clientY }; }, true);
      addEventListener('mouseup', (e) => {
        const d = down;
        down = null;
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 6) onClick(e.clientX, e.clientY);
      }, true);
    },
  };
})();
