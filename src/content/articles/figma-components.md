---
title:
  en: 'Components and instances: change once, update every copy'
  zh: 元件與實例：改一次，所有複本一起更新
category: tutorials
published: 2026-12-03
order: 2
imageAlt:
  en: The headline Make it once drawn as a main component with three instances, the last overridden to say use it everywhere, next to Figma's Create component menu
  zh: 標題 Make it once 畫成主元件，下面三個實例，最後一個被覆寫成 use it everywhere，旁邊是 Figma 的 Create component 選單
intro:
  - en: >-
      Components come down to one idea: change it once and every copy
      updates. The original is the main component, which defines the
      properties; each copy is an instance that stays linked to it, so when the
      main component changes, the instances follow.
    zh: 元件（component）說穿了就一件事：改一次，所有複本一起更新。原本那一個叫主元件，負責定義屬性；從它複製出來的叫實例（instance），會一直連回主元件，於是主元件一改，實例就跟著變。
  - en: >-
      I'll use a single button, and the step to watch is the last one: text
      you change on an instance stays put, however the main component changes
      afterwards.
    zh: 我拿一顆按鈕來示範，重點放在最後一步：在實例上改過的文字，之後主元件再怎麼改都會留著。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Create the component
        zh: 建立元件
      body:
        en: Select the button and press ⌥⌘K (Create component). It's now a main component.
        zh: 選取按鈕，按 ⌥⌘K（Create component），它就變成主元件了。
    - title:
        en: Make instances
        zh: 複製出實例
      body:
        en: >-
          Hold ⌥ and drag the main component to make three copies. Let go of the
          mouse before ⌥, or Figma moves the original instead. The copies are
          instances, all linked to the same main component.
        zh: 按住 ⌥ 拖曳主元件，複製出三個。記得先放開滑鼠再放開 ⌥ 喔，不然會變成移動主元件。複製出來的都是實例，全部連回同一個主元件。
    - title:
        en: Change the main component
        zh: 改主元件
      body:
        en: Change the main component's fill and all three instances change with it.
        zh: 把主元件的底色換掉，三個實例會一起跟著變。
    - title:
        en: Override an instance
        zh: 覆寫實例
      body:
        en: >-
          Change the text on one instance. When the main component changes
          again, that text stays, and everything you didn't touch keeps
          updating.
        zh: 改其中一個實例的文字。之後再改主元件，這段文字會留下來，其他沒動過的屬性照樣跟著更新。
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From one plain button to a main component with three instances.
    zh: 從一顆普通按鈕，變成一個主元件加三個實例。
  alt:
    en: Screen recording of turning a button into a component in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡把按鈕變成元件的錄影
sections:
  - heading:
      en: What an instance can and can't change
      zh: 實例能改的，和不能改的
    paragraphs:
      - en: >-
          On an instance you can change text, fills and strokes, shadows and
          blurs, swap nested instances, and edit export settings and layer
          names. What you can't touch is the order or position of layers inside
          the component, or their constraints; for those, go back to the main
          component.
        zh: 實例上可以改文字、填色和描邊、陰影和模糊，也可以替換巢狀實例、改匯出設定和圖層名稱。但圖層在元件裡的順序和位置，還有約束，在實例上都動不了，要改就得回到主元件。
  - heading:
      en: The same idea as a front-end component
      zh: 跟前端的元件是同一件事
    paragraphs:
      - en: >-
          If you've written front-end code, this will feel familiar. The main
          component is like a Button defined once in code, each instance is a
          place that uses it, and an override is like a prop you pass in.
          Organise the design file this way and design and code line up at
          handoff.
        zh: 寫過前端的人對這套應該不陌生：主元件就像程式裡定義好的 Button，實例是每一個用到它的地方，覆寫則像傳進去的屬性（props）。設計稿用元件整理好，交付的時候，設計和程式就對得起來。
    figure:
      alt:
        en: >-
          Figma and code side by side: the main component matches the Button definition, three instances match three Button tags, and an override matches a label prop
        zh: >-
          Figma 和程式並排比對：主元件對到 Button 的定義，三個實例對到三個 Button 標籤，覆寫對到傳進去的 label 屬性
      caption:
        en: >-
          The main component is the definition, an instance is a use, and an override is a prop.
        zh: >-
          主元件是定義，實例是使用的地方，覆寫就是傳進去的 props。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Anything that shows up more than once is worth making into a
          component. Three kinds come up most: small parts used
          everywhere, like buttons and inputs; the nav bar and footer on
          every page, so one change updates them all; and cards that
          share a layout but not their content, like product or article
          cards, where the main component handles the layout and each
          instance only swaps the text and image.
        zh: 只要同一個東西會出現兩次以上，就值得做成元件。最常見的有三種：按鈕、輸入框這類到處都用的小元件；每一頁都有的導覽列和頁尾，改一次，所有頁面一起換；還有商品卡、文章卡這種版面一樣、只換內容的卡片，主元件管版面，實例上只改文字和圖片。
    figure:
      alt:
        en: >-
          Three grey wireframes: inputs and buttons on a screen; three pages sharing one nav bar and footer; three cards with the same layout and different content. The component instances are outlined with a purple dashed line
        zh: >-
          三個灰色線框：畫面上的輸入框和按鈕；三個頁面共用同一個導覽列和頁尾；三張版面一樣、內容不同的卡片。元件的實例都用紫色虛線框起來
      caption:
        en: >-
          Small parts used everywhere on the left, blocks shared by every page in the middle, and one card with different content on the right.
        zh: >-
          左邊是到處都用的小元件，中間是每一頁共用的區塊，右邊是同一張卡片換上不同內容。
playground:
  kind: components
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Change the main component's colour or text and all three instances
      follow. Then give the third instance its own text: that's an override,
      and it keeps its text however the main component's text changes
      afterwards.
    zh: 換換看主元件的顏色或文字，三個實例會一起變。再替第三個實例改一段自己的文字，它就成了覆寫：之後主元件的文字再怎麼改，它都會保留自己的那一段。
  labels:
    stage:
      en: A main component and three instances
      zh: 一個主元件和三個實例
    main:
      en: Main component
      zh: 主元件
    instance:
      en: Instance
      zh: 實例
    overridden:
      en: Overridden
      zh: 已覆寫
    buttonText:
      en: Get started
      zh: 開始使用
    fill:
      en: Main component colour
      zh: 主元件顏色
    colors:
      en: Coral,Teal,Indigo,Yellow
      zh: 珊瑚橘,青綠,靛藍,黃色
    mainText:
      en: Main component text
      zh: 主元件文字
    instanceText:
      en: Third instance text
      zh: 第三個實例的文字
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Guide to components in Figma'
      zh: Figma 說明中心〈Guide to components in Figma〉
    href: 'https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma'
  - label:
      en: 'Figma Help Center: Create and insert component instances'
      zh: Figma 說明中心〈Create and insert component instances〉
    href: 'https://help.figma.com/hc/en-us/articles/360039150173-Create-and-insert-component-instances'
  - label:
      en: 'Figma Help Center: Apply changes to instances'
      zh: Figma 說明中心〈Apply changes to instances〉
    href: 'https://help.figma.com/hc/en-us/articles/360039150733-Override-properties-of-a-Component-Instance'
---
