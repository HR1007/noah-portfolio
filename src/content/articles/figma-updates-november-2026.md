---
title:
  en: 'Figma in November: 3D, spring animation and several images at once'
  zh: Figma 十一月更新：3D、彈簧動畫，還有一次生好幾張圖
category: news
published: 2026-12-04
order: 3
imageAlt:
  en: The word NOVEMBER over three panels, the letters 3D turned in perspective, a bouncing spring curve, and a grid of four generated image tiles marked x4
  zh: NOVEMBER 字樣下面有三塊：轉出透視的 3D 字樣、一條會回彈的彈簧曲線，以及標著 ×4 的四格生成圖
intro:
  - en: >-
      Figma added quite a lot to the canvas in November: native 3D transform,
      physics-based springs in Motion, and a way to get several images from one
      prompt. Each item below comes with its date and Figma's release note.
    zh: 十一月 Figma 在畫布上加了不少東西：原生的 3D transform、Motion 的物理彈簧，還有一個提示詞就生出好幾張圖的選項。下面每一項都附上日期和官方的更新紀錄。
  - en: >-
      I've already written up how to use 3D transform in its own post, so here
      I'll only add when it shipped and how Figma describes it.
    zh: 其中 3D transform 的完整操作，我在另一篇已經寫過，這裡只補上它什麼時候上線、官方怎麼描述。
sections:
  - heading:
      en: '12 November: 3D transform'
      zh: 11 月 12 日：3D transform
    paragraphs:
      - en: >-
          3D transform is a new effect in Figma: you rotate objects along the x,
          y and z axes with handles on the canvas and watch the result live.
          The release note's title stresses shipping straight to code, and my
          how-to post maps each setting to CSS as well.
        zh: 3D transform 是 Figma 新加的一種效果，可以用畫布上的控制點，沿 X、Y、Z 三個軸旋轉物件，邊調邊即時預覽。更新紀錄的標題特別強調能直接交付成程式碼；我的操作文裡也整理了每個設定對應的 CSS。
  - heading:
      en: '10 November: physics-based springs in Motion'
      zh: 11 月 10 日：Motion 的物理彈簧
    paragraphs:
      - en: >-
          Figma Motion now has physics-based springs for finer control over how
          an animation feels. It also previews the preset animation styles,
          and lets you view a Lottie file before you export it.
        zh: Figma Motion 加入了以物理為基礎的彈簧（physics based springs），動畫的手感可以調得更細；同時多了預設動畫風格的預覽，匯出 Lottie 之前也能先看一次。
      - en: >-
          If you haven't tried Motion yet: it launched at Config in June. The
          timeline, keyframes and presets all live in Figma, Dev Mode lets you
          copy CSS, JSON or React code, and you can export MP4, WebM, animated
          SVG or GIF.
        zh: 如果還沒用過 Motion：它是 6 月 Config 上推出的，時間軸、關鍵影格和預設動畫都直接在 Figma 裡做，Dev Mode 能複製 CSS、JSON 或 React 程式碼，匯出格式有 MP4、WebM、Animated SVG 和 GIF。
  - heading:
      en: '18 November: several images from one prompt'
      zh: 11 月 18 日：一個提示詞，生好幾張圖
    paragraphs:
      - en: >-
          Make image and Edit image can now return several options at once. One
          model, multiple images generates two, four or six images with the
          same model; Multiple models, one image each sends the same prompt to
          up to three models so you can compare them.
        zh: 用 Make image 或 Edit image 時，現在可以一次拿到好幾個選項。「One model, multiple images」是用同一個模型生出 2、4 或 6 張；「Multiple models, one image each」則是把同一個提示詞同時丟給最多 3 個模型，各生一張來比。
      - en: >-
          Two smaller image updates came just before: Select area (6 November)
          lets you select part of an image to isolate or erase it, and from 5
          November the agent's vector illustrations and icons are more polished
          and easier to edit, match to your style or animate.
        zh: 圖像相關的還有兩個小更新：11 月 6 日的 Select area，可以選取圖片的一部分，把它獨立出來或擦掉；11 月 5 日起，agent 生成的向量插圖和圖示也更精緻，更好編輯，也更容易套用自己的風格或做成動畫。
  - heading:
      en: For mobile designers
      zh: 給做手機介面的人
    paragraphs:
      - en: >-
          Since 23 October, iPhone Duo and iPhone 18 frame presets are available
          wherever you pick a mobile frame. And on 20 November, FigJam in the
          Figma mobile app caught up with Figma Design: comment indicators, a
          frame preview slider, a page dropdown, share links, exporting
          individual sections and images, and resuming where you left off.
        zh: 10 月 23 日起，iPhone Duo 和 iPhone 18 的 frame 預設尺寸已經可以直接選。11 月 20 日，手機 App 裡的 FigJam 也補上了設計檔已有的功能：留言標示、frame 預覽滑桿、頁面下拉選單、分享連結、單獨匯出區塊和圖片，以及從上次離開的地方繼續。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          The three features in this update suit quite different jobs.
          3D transform is for heroes and product cards that need some
          depth; Motion's physics-based springs suit small animations
          like a button press or a panel sliding up, where a little
          momentum makes the movement feel more natural; and getting
          several images from one prompt helps most at the start, when
          you're still looking for a direction and want to compare a few
          before picking one to refine.
        zh: 這次更新的三個功能，用的地方都不太一樣。3D transform 適合主視覺和產品卡片，讓畫面有前後層次；Motion 的物理彈簧適合按鈕按下去、面板拉上來這類小動畫，動作帶一點慣性，手感會自然一些；一次生好幾張圖，則適合剛開始找方向的時候，同一個提示詞多看幾種，再挑一張繼續改。
    figure:
      alt:
        en: >-
          Three grey wireframes: a few cards tilted and staggered front to back; a panel sliding up, with a spring curve above it that overshoots a little before settling; four images from one prompt with one of them picked. The features from this update are outlined with a pink dashed line
        zh: >-
          三個灰色線框：幾張斜放、前後錯開的卡片；從下面滑上來的面板，上方畫著衝過頭一點再停下的彈簧曲線；同一個提示詞生出的四張圖，其中一張被選起來。這次更新的功能用粉紅色虛線框起來
      caption:
        en: >-
          From left to right: 3D transform, physics-based springs, several images from one prompt.
        zh: >-
          由左到右：3D transform、物理彈簧、一次生好幾張圖。
sources:
  - label:
      en: 'Figma release notes: Design in 3D, natively in Figma, and ship directly to code'
      zh: Figma 更新紀錄〈Design in 3D, natively in Figma, and ship directly to code〉
    href: 'https://www.figma.com/release-notes/?title=design-in-3d-natively-in-figma-and-ship-directly-to-code'
  - label:
      en: 'Figma release notes: New Figma Motion updates: physics based springs, style and Lottie export previews'
      zh: 'Figma 更新紀錄〈New Figma Motion updates: physics based springs, style and Lottie export previews〉'
    href: 'https://www.figma.com/release-notes/?title=new-figma-motion-updates-physics-based-springs-style-and-lottie-export-previews'
  - label:
      en: 'Figma Help Center: Generate and edit images with Figma AI'
      zh: Figma 說明中心〈Generate and edit images with Figma AI〉
    href: 'https://help.figma.com/hc/en-us/articles/24004542669463-Generate-and-edit-images-with-Figma-AI'
  - label:
      en: 'Figma release notes: Select objects even faster with Figma’s AI image editing tools'
      zh: Figma 更新紀錄〈Select objects even faster with Figma’s AI image editing tools〉
    href: 'https://www.figma.com/release-notes/?title=select-objects-even-faster-with-figmas-ai-image-editing-tools'
  - label:
      en: 'Figma release notes: Improvements to agent-generated vector illustrations and icons'
      zh: Figma 更新紀錄〈Improvements to agent-generated vector illustrations and icons〉
    href: 'https://www.figma.com/release-notes/?title=improvements-agent-generated-vector'
  - label:
      en: 'Figma release notes: iPhone Duo and iPhone 18 frame presets now available wherever you design and prototype'
      zh: Figma 更新紀錄〈iPhone Duo and iPhone 18 frame presets now available wherever you design and prototype〉
    href: 'https://www.figma.com/release-notes/?title=iphone-duo-and-iphone-18-frame-presets-now-available-wherever-you-design-and-prototype'
  - label:
      en: 'Figma Blog: Config 2026: New materials, new tools and a more expressive canvas'
      zh: 'Figma 部落格〈Config 2026: New materials, new tools and a more expressive canvas〉'
    href: 'https://www.figma.com/blog/config-2026-recap/'
  - label:
      en: 'Figma release notes (images, 18 Nov; FigJam mobile, 20 Nov)'
      zh: Figma 更新紀錄（多張圖 11 月 18 日、FigJam 手機版 11 月 20 日）
    href: 'https://www.figma.com/release-notes/'
---
