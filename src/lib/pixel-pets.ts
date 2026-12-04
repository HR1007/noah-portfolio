/*
  像素寵物「方方」的點陣資料，給文章的互動示範用（像素畫布的範例、電子寵物）。
  角色跟示範影片裡跳出來的是同一隻（scripts/demos/figma-sim/pets.js），這裡只帶示範用得到的臉：
  平常、開心，以及電子寵物要用的「餓了」（張大嘴）。

  一個字元一格，「.」是透明，其餘字元對應到 pixelColors 的 token（顏色一律走 tokens.css）。
*/
export const pixelColors = {
  o: '--pixel-ink',
  f: '--demo-coral',
  t: '--pixel-coral-light',
  s: '--pixel-coral-dark',
  w: '--pixel-blush',
  c: '--pixel-cheek',
  r: '--pixel-mouth',
  y: '--demo-yellow',
  g: '--demo-teal',
  p: '--demo-purple',
  e: '--pixel-paper',
} as const;

export type PixelColor = keyof typeof pixelColors;

const rows = (art: string) => art.trim().split('\n').map((row) => row.trim());

/* 方方：14 × 14 */
export const cubo = {
  normal: rows(`
    ...ooooooooooo
    ..otttttttttoo
    .otttttttttoso
    ooooooooooosso
    owwfffffffosso
    offfffffffosso
    offofffoffosso
    offofffoffosso
    ofcfffffcfosso
    offfofofffosso
    offffoffffoso.
    offfffffffoo..
    ooooooooooo...
    ..oo...oo.....
  `),
  happy: rows(`
    ...ooooooooooo
    ..otttttttttoo
    .otttttttttoso
    ooooooooooosso
    owwfffffffosso
    offfffffffosso
    offofffoffosso
    ofofofofofosso
    ocfffffffcosso
    offforofffosso
    offffoffffoso.
    offfffffffoo..
    ooooooooooo...
    ..oo...oo.....
  `),
  hungry: rows(`
    ...ooooooooooo
    ..otttttttttoo
    .otttttttttoso
    ooooooooooosso
    owwfffffffosso
    offfffffffosso
    offfffffffosso
    offofffoffosso
    ofcfffffcfosso
    offfooofffosso
    offforofffoso.
    offfooofffoo..
    ooooooooooo...
    ..oo...oo.....
  `),
};

export type CuboMood = keyof typeof cubo;

/*
  點陣 → SVG：每個顏色一條 path，每格是一個 1 × 1 的方塊（viewBox 用格數，放多大都銳利）。
  fill 寫成 tokens.css 的 CSS 變數，給 <path style={fill}> 用。
*/
export function pixelPaths(rows: string[]): { fill: string; d: string }[] {
  const paths: Partial<Record<PixelColor, string[]>> = {};
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== '.') (paths[ch as PixelColor] ??= []).push(`M${x} ${y}h1v1h-1z`);
    })
  );
  return Object.entries(paths).map(([ch, d]) => ({
    fill: `fill: var(${pixelColors[ch as PixelColor]})`,
    d: (d ?? []).join(''),
  }));
}
