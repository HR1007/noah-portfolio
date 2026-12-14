---
title:
  en: 'Pixel art: start with a frame full of tiny squares'
  zh: 像素插圖：從一個畫滿小格子的 frame 開始
category: tutorials
published: 2026-12-04
order: 4
imageAlt:
  en: The word PIXEL built from square blocks on a red layout guide grid, with a cursor placing the last block and a small colour palette
  zh: PIXEL 這個字用方塊拼在紅色的 layout guide 格線上，游標正放下最後一格，旁邊是一排色票
intro:
  - en: >-
      You don't need a separate pixel-art app to draw pixel art. In Figma,
      start with a frame divided into tiny squares, fill it in one square at a
      time, and you can draw the kind of little character that pops up in this
      blog's demo videos.
    zh: 畫像素插圖，不一定要另外開點陣繪圖軟體。在 Figma 裡先做一個畫滿小格子的 frame，再一格一格填上方塊，就能畫出這個部落格示範影片裡跳出來的那種小角色。
  - en: >-
      In this tutorial one cell is 10px. The reason is simple: Figma's big nudge
      defaults to 10, so holding Shift and pressing an arrow key moves a square
      exactly one cell.
    zh: 這篇讓一格等於 10px，原因很單純：Figma 的 big nudge 預設就是 10，按住 Shift 再按方向鍵，方塊剛好移動一格。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Make a frame with a grid
        zh: 建立有格子的 frame
      body:
        en: >-
          Draw a 160 × 160 frame, then click Add layout guide in the Layout
          guide section of the right sidebar. It starts as a uniform grid; set
          Size to 10 and the frame splits into 16 × 16 cells.
        zh: 畫一個 160 × 160 的 frame，在右側 Layout guide 區塊按 Add layout guide，預設就是均分的格線，把 Size 改成 10，frame 就被切成 16 × 16 個小格。
    - title:
        en: Draw the first square
        zh: 畫第一格
      body:
        en: >-
          Press R for the rectangle tool and draw a square. In the right
          sidebar set W and H to 10 and give X and Y multiples of 10, and it
          sits exactly in a cell.
        zh: 按 R 用矩形工具畫一個方塊，在右側把 W、H 都設成 10，X、Y 填 10 的倍數，它就會剛好卡在格子裡。
    - title:
        en: Grow the outline cell by cell
        zh: 一格一格長出輪廓
      body:
        en: >-
          Select the square, press ⌘D to duplicate it, then move the copy with
          Shift and an arrow key. Big nudge is 10 by default, so each press
          moves exactly one cell. Dot out the outline in a dark colour first.
        zh: 選取方塊按 ⌘D 複製，再按住 Shift 用方向鍵移動。big nudge 預設是 10，按一下剛好走一格。先用深色把輪廓點出來。
    - title:
        en: Fill in and export
        zh: 填色再匯出
      body:
        en: >-
          Fill in the colours once the outline is done; select every square of
          one colour and change the fill in one go. Then select the frame and
          export a PNG from the Export section. The squares are vectors, so
          they stay sharp at a larger export scale too.
        zh: 輪廓完成後再填顏色，同一個顏色的方塊可以一次選起來改填色。最後選取 frame，在 Export 匯出 PNG；方塊是向量，放大匯出邊緣一樣俐落。
sections:
  - heading:
      en: How big should the grid be
      zh: 格子要開多大
    paragraphs:
      - en: >-
          16 × 16 already fits a face with an expression, which makes it a good
          size for a first drawing; Cubo, the pixel pet in this blog's videos,
          is only 14 × 14. More cells give you more detail, but also more
          squares to fill. I'd start small and finish one character before
          going bigger.
        zh: 16 × 16 已經放得下一張有表情的臉，第一次畫剛好；這個部落格影片裡的像素寵物方方，也只有 14 × 14 格。格子越多，細節越多，要填的方塊也越多，所以我會建議先從小的開始，完整畫完一隻再說。
  - heading:
      en: Change the guide colour if it's hard to see
      zh: 格線看不清楚，就換個顏色
    paragraphs:
      - en: >-
          A layout guide is red at 10% opacity by default, which can be hard to
          see over light squares. Both Color and Opacity can be changed, so
          turn the opacity up if you need to.
        zh: Layout guide 預設是紅色、10% 不透明度，填上淺色的方塊之後，格線常常就看不太出來。Color 和 Opacity 都可以改，看不清楚就把不透明度調高一點吧。
      - en: >-
          Zoom past 400% and Figma also shows the pixel grid. That's a different
          thing from your guide: the pixel grid marks every pixel on screen,
          while the layout guide is the cell size you chose.
        zh: 另外，縮放到 400% 以上時，Figma 會顯示 Pixel grid。它跟自己加的格線是兩回事：Pixel grid 標的是畫面上的每一個像素，layout guide 則是你決定的一格有多大。
    figure:
      alt:
        en: >-
          On the left, a 16 × 16 canvas with Cubo and a layout guide of size 10; one cell is enlarged on the right, where the pixel grid shows its 10 × 10 pixels
        zh: >-
          左邊是畫著方方的 16 × 16 畫布，layout guide 每格 10；其中一格放大到右邊，看得到裡面 10 × 10 的 Pixel grid
      caption:
        en: >-
          A layout guide cell is the size you choose; zoom past 400% to see every pixel inside it.
        zh: >-
          layout guide 的一格是你決定的大小；縮放到 400% 以上，才看得到裡面的每一個像素。
  - heading:
      en: The same tool you use for UI grids
      zh: 跟排介面用的是同一個工具
    paragraphs:
      - en: >-
          Besides the uniform grid, a layout guide can also be columns or rows,
          which is what you use to lay out web and app screens. Drawing one
          pixel character gets you comfortable with guides, alignment and big
          nudge, and those are things you use every day in interface design.
        zh: Layout guide 除了均分的格線，還有 column 和 row 兩種，排網頁和 App 的欄位用的就是它。畫一隻像素角色，會讓人對格線、對齊和 big nudge 熟很多，而回到介面設計時，這些都是每天在用的東西。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Pixel art suits small things: with only a few squares to work
          with, it's recognisable at a glance. Three uses come up most:
          avatars and little characters, like the pixel pets on this
          blog; characters and items in games; and icons and stickers,
          whose shapes stay clear even when they're shown tiny.
        zh: 像素插圖適合用在「小」的地方：格子少，反而一眼就認得出來。最常見的有三種：頭像和小角色，像這個部落格裡的像素寵物；遊戲裡的角色和道具；還有圖示和貼圖，就算顯示得很小，形狀也還是清楚。
    figure:
      alt:
        en: >-
          Three grey wireframes: a pixel avatar on a profile; a pixel character and coins in a game screen; a set of small pixel icons with an even smaller row at the bottom. The pixel art is outlined with a red dashed line
        zh: >-
          三個灰色線框：個人檔案上的像素頭像；遊戲畫面裡的像素角色和金幣；一組小小的像素圖示，最下面還有縮得更小的一排。像素插圖用紅色虛線框起來
      caption:
        en: >-
          All three are small: an avatar, a game character, a set of icons. Fewer squares make them easier to recognise.
        zh: >-
          三個都很小：頭像、遊戲角色、圖示，格子少反而好認。
playground:
  kind: pixelArt
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      The 16 × 16 canvas below starts with Cubo on it, so you can see how a
      character is built from squares. Pick a colour and drag across the cells
      to draw. Clear starts over, and if you break something, Load Cubo puts
      it back.
    zh: 下面的 16 × 16 畫布先放了方方，可以看看一隻角色是怎麼由方塊拼起來的。選一個顏色，按住在格子上拖就能畫；按「清除」可以從頭開始，畫壞了再按「載入方方」放回來。
  labels:
    stage:
      en: A 16 × 16 pixel canvas
      zh: 16 × 16 的像素畫布
    board:
      en: Canvas. Arrow keys move, Space fills the cell, Delete erases it
      zh: 畫布。方向鍵移動，空白鍵填色，Delete 擦掉
    palette:
      en: Colour
      zh: 顏色
    colors:
      en: Ink,Coral,Yellow,Teal,Purple,Pink
      zh: 墨色,珊瑚橘,黃色,青綠,紫色,粉紅
    eraser:
      en: Eraser
      zh: 橡皮擦
    guide:
      en: Show layout guide
      zh: 顯示格線（Layout guide）
    example:
      en: Load Cubo
      zh: 載入方方
    clear:
      en: Clear
      zh: 清除
    count:
      en: '{n} squares, one rectangle layer each in Figma'
      zh: 用了 {n} 個方塊，在 Figma 裡就是 {n} 個矩形圖層
sources:
  - label:
      en: 'Figma Help Center: Create layout guides'
      zh: Figma 說明中心〈Create layout guides〉
    href: 'https://help.figma.com/hc/en-us/articles/360040450513'
  - label:
      en: 'Figma Help Center: Set small and big nudge values'
      zh: Figma 說明中心〈Set small and big nudge values〉
    href: 'https://help.figma.com/hc/en-us/articles/4404575206295'
  - label:
      en: 'Figma Help Center: Adjust your zoom and view options'
      zh: Figma 說明中心〈Adjust your zoom and view options〉
    href: 'https://help.figma.com/hc/en-us/articles/360041065034'
---
