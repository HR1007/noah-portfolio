---
title:
  en: 'Components and instances: change once, update every copy'
  zh: 元件與實例：改一次，所有複本一起更新
category:
  en: Figma features
  zh: Figma 功能
published: 2026-12-03
order: 2
imageAlt:
  en: The headline Make it once drawn as a main component with three instances, the last overridden to say use it everywhere, next to Figma's Create component menu
  zh: 標題 Make it once 畫成主元件，下面三個實例，最後一個被覆寫成 use it everywhere，旁邊是 Figma 的 Create component 選單
intro:
  - en: >-
      A component is a design element you can reuse. The original is the main
      component, which defines the properties. Each copy is an instance that
      stays linked to it, so when the main component changes, the instances
      update.
    zh: 元件（component）是可以重複使用的設計元素。原本那一個叫主元件，負責定義屬性；從它複製出來的叫實例（instance），會一直連回主元件，主元件一改，實例就跟著更新。
  - en: >-
      This demo uses one button: turn it into a component, make three
      instances, then see what happens when you change the main component and
      when you change an instance.
    zh: 這篇用一顆按鈕示範：把它變成元件、複製出三個實例，再看看改主元件和改實例各會發生什麼事。
steps:
  heading:
    en: Four steps
    zh: 四個步驟
  items:
    - title:
        en: Create the component
        zh: 建立元件
      body:
        en: Select the button and press ⌥⌘K (Create component). The button becomes a main component.
        zh: 選取按鈕，按 ⌥⌘K（Create component），按鈕就變成主元件。
    - title:
        en: Make instances
        zh: 複製出實例
      body:
        en: >-
          Hold ⌥ and drag the main component to make three copies. Let go of the
          mouse before ⌥, or Figma moves the original instead. The copies are
          instances, all linked to the same main component.
        zh: 按住 ⌥ 拖曳主元件，複製出三個；要先放開滑鼠再放開 ⌥，不然會變成移動主元件。複製出來的是實例，都連回同一個主元件。
    - title:
        en: Change the main component
        zh: 改主元件
      body:
        en: Change the main component's fill, and all three instances change with it.
        zh: 把主元件的底色換掉，三個實例一起跟著變。
    - title:
        en: Override an instance
        zh: 覆寫實例
      body:
        en: >-
          Change the text on one instance. When the main component changes
          again, that text stays, while everything you left alone keeps
          updating.
        zh: 改其中一個實例的文字。之後再改主元件，這段文字會保留，其他沒改過的屬性照樣跟著更新。
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From one plain button to a main component with three instances.
    zh: 從一顆普通按鈕，到一個主元件和三個實例。
  alt:
    en: Screen recording of turning a button into a component in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡把按鈕變成元件的錄影
sections:
  - heading:
      en: What an instance can change
      zh: 實例上能改什麼
    paragraphs:
      - en: >-
          On an instance you can change text, fills and strokes, shadows and
          blurs, nested instances, export settings and layer names. You can't
          change the order or position of layers inside the component, or their
          constraints; for those, go back to the main component.
        zh: 實例上可以改文字、填色和描邊、陰影與模糊、替換巢狀實例、匯出設定和圖層名稱；但不能改圖層在元件裡的順序和位置，也不能改約束，要改這些就得回到主元件。
  - heading:
      en: How it maps to code
      zh: 對應到程式
    paragraphs:
      - en: >-
          It is the same idea as a front-end component. The main component is
          like a Button defined once in code, each instance is a place that
          uses it, and an override is like a prop passed in. With the design
          file organised this way, design and code line up at handoff.
        zh: 這跟前端的元件是同一個概念：主元件像程式裡定義好的 Button，實例是每一次使用它的地方，覆寫則像傳進去的屬性。設計稿用元件整理好，交付時設計和程式就對得起來。
playground:
  kind: components
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Change the main component's colour or text and all three instances
      follow. Give the third instance its own text and it becomes an override:
      it keeps that text even when the main component's text changes again.
    zh: 換主元件的顏色或文字，三個實例會一起變。替第三個實例改一段自己的文字，它就成了覆寫：之後主元件再怎麼改文字，它都保留自己的。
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
