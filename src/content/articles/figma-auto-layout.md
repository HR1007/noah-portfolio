---
title:
  en: 'Auto layout: a card that grows with its content'
  zh: 自動版面：讓名片跟著內容長大
category: tutorials
published: 2026-12-03
order: 3
imageAlt:
  en: The words Let auto layout handle the spacing set as auto layout items with pink spacing stripes, while a cursor drags the frame's edge
  zh: Let auto layout handle the spacing 每個字都是自動版面裡的項目，粉紅斜線標出間距，游標正拖著框的邊緣
intro:
  - en: >-
      With auto layout, you stop nudging things into place by hand. Set a
      direction, spacing and padding, and everything in the frame lines up on
      its own; add more content and the frame grows with it.
    zh: 有了自動版面（auto layout），frame 裡的東西就不用再一個一個手動對齊。設定好方向、間距和內距，元素會自己排好；內容變多，外框也跟著長大。
  - en: >-
      The demo starts from a name card with messy spacing. One step runs the
      opposite way to what you might expect: to make the tags wrap, the card
      first has to go back to a fixed width. The reason is further down.
    zh: 示範用的是一張間距亂掉的名片。其中有一步得反著來：要讓標籤換行，名片反而要先改回固定寬度，原因寫在後面。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Put the tags in a row
        zh: 標籤排成一列
      body:
        en: Select the three tags and press Shift+A to wrap them in a horizontal auto layout.
        zh: 選取三個標籤，按 Shift+A，把它們包成一列橫向的自動版面。
      code: 'display: flex'
    - title:
        en: Lay out the card
        zh: 名片自動排版
      body:
        en: >-
          Select the card, press Shift+A again and switch it to vertical, with
          padding 32 and a gap of 16. Everything lines up straight away.
        zh: 選取名片，一樣按 Shift+A，改成直向，padding 設 32、間距設 16，元素馬上就對齊了。
      code: 'flex-direction: column; gap: 16px'
    - title:
        en: Grow with the content
        zh: 跟著內容變寬
      body:
        en: Set the card's width to Hug contents, then type a longer name and the card widens with it.
        zh: 把名片寬度設成 Hug contents，再把名字打長一點，名片會跟著變寬。
      code: 'width: fit-content'
    - title:
        en: Wrap when it doesn't fit
        zh: 放不下就換行
      body:
        en: >-
          Set the card back to a fixed, narrower width, set the tag row to Fill
          container and turn on Wrap. Tags that don't fit move to the next line.
        zh: 名片改回固定寬度並縮窄，標籤列設成 Fill container、打開 Wrap，放不下的標籤就會換到下一行。
      code: 'flex-wrap: wrap'
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From a hand-placed card to auto layout, then growing and wrapping.
    zh: 從手動擺放的名片開始，加上自動版面，再看它變寬和換行。
  alt:
    en: Screen recording of adding auto layout to a name card in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡替名片加上自動版面的錄影
sections:
  - heading:
      en: Why the card goes back to a fixed width
      zh: 為什麼要先改回固定寬度
    paragraphs:
      - en: >-
          Hug contents only works on auto layout frames: the frame resizes to
          fit what's inside. But as soon as one child is set to Fill container,
          the parent can't hug on that axis any more and becomes Fixed. That's
          why step 4 sets the card back to a fixed width first: the tag row
          needs a width to fill before anything can wrap.
        zh: Hug contents 只能用在自動版面的 frame 上，讓外框跟著裡面的內容縮放。但只要有一個子層設成 Fill container，父層在那個方向就沒辦法再 hug，會變成固定寬度。所以第 4 步才要先把名片改回固定寬度：標籤列有寬度可以填滿，換行才會發生。
    figure:
      alt:
        en: >-
          Three steps: with both set to Hug the card widens; with the tag row set to Fill the card changes from Hug to Fixed; with a fixed width, tags that don't fit wrap
        zh: >-
          三步圖解：名片和標籤列都 Hug 時，外框跟著變寬；標籤列改成 Fill 後，名片從 Hug 變成 Fixed；名片固定寬度後，放不下的標籤換到下一行
      caption:
        en: >-
          A child set to Fill stops its parent from hugging, so give the card a fixed width first and the tags have room to wrap.
        zh: >-
          子層 Fill，父層就不能 Hug：先給名片一個固定寬度，標籤才有地方換行。
  - heading:
      en: Vertical wrap isn't masonry
      zh: 直向的 Wrap 不是瀑布流
    paragraphs:
      - en: >-
          Wrap moves a child to the next row when it doesn't fit, or to the next
          column in a vertical flow. Items always keep their order, and only
          move to the next column once the current one reaches the frame's
          height.
        zh: Wrap 會在子層放不下的時候，把它移到下一列；直向排列的話，就是移到下一欄。元素一律照原本的順序排，等這一欄排到 frame 的高度上限，才換到下一欄。
    figure:
      alt:
        en: >-
          Two arrangements: on the left, vertical auto layout with Wrap places items 1 to 7 in order, column by column; on the right, masonry puts each item in the shortest column, so the order jumps around
        zh: >-
          兩種排法比較：左邊是自動版面直向加 Wrap，1 到 7 照順序一欄排滿才換欄；右邊是瀑布流，每次放進最短的那欄，順序跳來跳去
      caption:
        en: >-
          The same seven items: auto layout keeps the order, masonry looks for the shortest column.
        zh: >-
          同樣七個項目：自動版面照順序排，瀑布流則是找最短的那一欄。
  - heading:
      en: Very close to flexbox
      zh: 跟 flexbox 很像
    paragraphs:
      - en: >-
          Auto layout is very close to CSS flexbox, and the terms mostly line
          up: direction is flex-direction, spacing is gap, padding is padding,
          and Wrap is flex-wrap: wrap. Even Figma's own help article explains
          vertical wrap as flex-direction: column with flex-wrap: wrap.
        zh: >-
          自動版面跟 CSS 的 flexbox 很接近，名詞幾乎都對得上：方向是 flex-direction，間距是 gap，內距是 padding，Wrap 就是 flex-wrap: wrap。連 Figma 說明中心在講直向換行時，也是直接拿 flex-direction: column 加上 flex-wrap: wrap 來解釋。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Auto layout earns its place almost anywhere in an interface:
          if the content can change, it should be in auto layout. Three
          cases come up all the time: buttons that get wider as the
          label gets longer; lists and comments, where one item gaining
          a line pushes everything below it down; and filter tags that
          move to the next row when they run out of room. They're all
          over websites and apps, and after the name card you'll find
          they use the very same settings.
        zh: 自動版面幾乎每個介面都用得上：只要內容會變，就該用它。最常見的有三種：按鈕，字變長，按鈕就跟著變寬；清單和留言，某一則多了一行，下面的就自動往下推；還有篩選標籤，一列放不下就換到下一列。這三種在網頁和 App 裡到處都是，而做過那張名片之後，你會發現它們用的就是同一套設定。
    figure:
      alt:
        en: >-
          Three grey wireframes: two buttons whose widths follow labels of different lengths; a comment list where one comment has extra lines and pushes the rest down; filter tags that wrap onto the next row. Spacing and padding are marked with pink stripes, and the parts that resize with their content are outlined with a pink dashed line
        zh: >-
          三個灰色線框：兩顆字數不同、寬度也不同的按鈕；其中一則多了幾行字、把下面往下推的留言清單；一列放不下、換到下一列的篩選標籤。間距和內距用粉紅色斜線標出來，會跟著內容變大小的地方用粉紅色虛線框起來
      caption:
        en: >-
          All three change with their content: a longer label, an extra line, another tag, and the frame adjusts.
        zh: >-
          三個都是內容會變的地方：字變長、多一行、多一個標籤，外框就跟著調整。
playground:
  kind: autoLayout
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Switch the width between Hug and Fixed, turn Wrap on and off, change the
      gap and padding, or type a longer name, and watch the card rearrange
      itself. The pink inner band is the padding.
    zh: 在 Hug 和 Fixed 之間切換寬度、開關 Wrap、調整間距和內距，或把名字打長一點，看看名片會怎麼重新排列吧。粉紅色的內框就是內距的範圍。
  labels:
    stage:
      en: A name card with auto layout
      zh: 套用自動版面的名片
    widthMode:
      en: Width
      zh: 寬度
    hug: Hug contents
    fixed: Fixed
    width:
      en: Fixed width
      zh: 固定寬度
    gap:
      en: Gap
      zh: 間距 Gap
    padding:
      en: Padding
      zh: 內距 Padding
    wrap:
      en: Wrap (tag row)
      zh: Wrap（標籤列）
    nameField:
      en: Name
      zh: 名字
    name:
      en: Mei Lin
      zh: 林小美
    role:
      en: UI Designer
      zh: UI 設計師
    tags:
      en: Figma,Prototyping,Design systems,Auto layout
      zh: Figma,原型,設計系統,自動版面
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Guide to auto layout in Figma'
      zh: Figma 說明中心〈Guide to auto layout in Figma〉
    href: 'https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout'
  - label:
      en: 'Figma Help Center: Use the horizontal and vertical flows in auto layout'
      zh: Figma 說明中心〈Use the horizontal and vertical flows in auto layout〉
    href: 'https://help.figma.com/hc/en-us/articles/31289464393751-Use-the-horizontal-and-vertical-flows-in-auto-layout'
---
