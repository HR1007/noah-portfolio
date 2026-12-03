---
title:
  en: 'Auto layout: a card that grows with its content'
  zh: 自動版面：讓名片跟著內容長大
category:
  en: Figma features
  zh: Figma 功能
published: 2026-12-03
order: 3
imageAlt:
  en: The words Let auto layout handle the spacing set as auto layout items with pink spacing stripes, while a cursor drags the frame's edge
  zh: Let auto layout handle the spacing 每個字都是自動版面裡的項目，粉紅斜線標出間距，游標正拖著框的邊緣
intro:
  - en: >-
      Auto layout arranges a frame's contents and sizes the frame for you. Set
      a direction, spacing and padding, and the elements line up on their own;
      add more content and the frame grows with it.
    zh: 自動版面（auto layout）讓 frame 依照內容自動排列和調整大小：設定好方向、間距和內距，裡面的元素就會自己對齊，內容變多，外框也跟著變大。
  - en: >-
      This demo starts from a name card with uneven spacing: line the tags up
      in a row, give the card auto layout, then watch it widen with its content
      and wrap when it runs out of room.
    zh: 這篇用一張間距不一的名片示範：把標籤排成一列、讓名片自動排版，再看它怎麼跟著內容變寬、放不下時怎麼換行。
steps:
  heading:
    en: Four steps
    zh: 四個步驟
  items:
    - title:
        en: Put the tags in a row
        zh: 標籤排成一列
      body:
        en: Select the three tags and press Shift+A to wrap them in a horizontal auto layout.
        zh: 選取三個標籤，按 Shift+A，包成一列橫向的自動版面。
      code: 'display: flex'
    - title:
        en: Lay out the card
        zh: 名片自動排版
      body:
        en: >-
          Select the card, press Shift+A and set it to vertical, with padding 32
          and a gap of 16. The elements line up.
        zh: 選取名片按 Shift+A，改成直向，padding 32、間距 16，元素自動對齊。
      code: 'flex-direction: column; gap: 16px'
    - title:
        en: Grow with the content
        zh: 跟著內容變寬
      body:
        en: Set the card's width to Hug contents, then type a longer name; the card widens with it.
        zh: 名片寬度設成 Hug contents，名字打長一點，名片跟著變寬。
      code: 'width: fit-content'
    - title:
        en: Wrap when it doesn't fit
        zh: 放不下就換行
      body:
        en: >-
          Set the card back to a fixed, narrower width. Set the tag row to Fill
          container and turn on Wrap; tags that don't fit move to the next line.
        zh: 名片改回固定寬度並縮窄，標籤列設成 Fill container 並開啟 Wrap，放不下的標籤換到下一行。
      code: 'flex-wrap: wrap'
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From a hand-placed card to auto layout, then growing and wrapping.
    zh: 從手動擺放的名片到自動版面，再看它變寬和換行。
  alt:
    en: Screen recording of adding auto layout to a name card in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡替名片加上自動版面的錄影
sections:
  - heading:
      en: Hug and Fill pull against each other
      zh: Hug 和 Fill 不能同時成立
    paragraphs:
      - en: >-
          Hug contents only works on auto layout frames: the frame resizes to
          fit its children. But once a child is set to Fill container, the
          parent can no longer hug on that axis and becomes Fixed. That is why
          step 4 sets the card back to a fixed width first: the tag row needs a
          width to fill before anything can wrap.
        zh: Hug contents 只能用在自動版面的 frame 上，讓外框跟著裡面的內容縮放。但只要有一個子層設成 Fill container，父層在那個方向就不能再 hug，會變成固定寬度。所以第 4 步要先把名片改回固定寬度，標籤列有寬度可以填滿，換行才會發生。
  - heading:
      en: How Wrap works
      zh: Wrap 怎麼換行
    paragraphs:
      - en: >-
          Wrap moves a child to the next row, or to the next column in a
          vertical flow, when it no longer fits. Vertical wrap is not a masonry
          layout: items keep their order and only move to the next column once
          the current one reaches the frame's height.
        zh: Wrap 會在子層放不下時，把它移到下一列；直向排列時則是下一欄。直向的 wrap 不是瀑布流：元素照原本的順序排，等這一欄排到 frame 的高度上限，才換到下一欄。
  - heading:
      en: How it maps to CSS
      zh: 對應到 CSS
    paragraphs:
      - en: >-
          Auto layout is close to CSS flexbox: direction is flex-direction,
          spacing is gap, padding is padding, and Wrap is flex-wrap: wrap.
          Figma's own help article describes vertical wrap as flex-direction:
          column with flex-wrap: wrap.
        zh: 'Figma 的自動版面跟 CSS 的 flexbox 很接近：方向是 flex-direction，間距是 gap，內距是 padding，Wrap 是 flex-wrap: wrap。Figma 說明中心也直接用 flex-direction: column 加上 flex-wrap: wrap 來說明直向換行。'
playground:
  kind: autoLayout
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Switch the width between Hug and Fixed, turn Wrap on and off, change the
      gap and padding, or type a longer name, and watch the card rearrange.
      The pink inner band is the padding.
    zh: 在 Hug 和 Fixed 之間切換寬度、開關 Wrap、調整間距和內距，或把名字打長一點，看名片怎麼重新排列。粉紅色的內框就是內距的範圍。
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
