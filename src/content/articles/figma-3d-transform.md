---
title:
  en: '3D transform: depth in four steps'
  zh: 3D transform：用四個步驟排出前後層次
category: tutorials
published: 2026-12-03
order: 1
imageAlt:
  en: A giant 3D beside cards set at different depths, with TRANSFORM lying on the floor
  zh: 巨大的 3D 字樣旁是前後錯開的卡片，TRANSFORM 躺在地板上
intro:
  - en: >-
      Flat cards can have depth too. Figma's 3D transform lets text, images,
      vectors and frames tilt, rotate and sit at different depths in space, and
      since it's just an effect, the layers stay editable after you apply it.
    zh: 平面的卡片，也能排出前後的層次。Figma 的 3D transform 讓文字、圖片、向量和 frame 都能在空間裡傾斜、旋轉、前後錯開，而它本身只是一個效果，套用之後圖層照樣能編輯。
  - en: >-
      This demo uses nothing but three flat cards. Follow along and the first
      two steps barely change anything on screen; the cards only split apart,
      front to back, once you turn the scene.
    zh: 這次的示範只用了三張平面卡片。照著步驟做，前兩步畫面幾乎看不出變化，要等到轉動場景，卡片才會一下子分出前後。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Turn the scene 3D
        zh: 場景開啟 3D
      body:
        en: >-
          First add the 3D transform effect to the Scene frame, then turn on
          Keep nested layers 3D so the cards inside share one 3D space.
        zh: 先替「場景」框加上 3D transform 效果，再打開 Keep nested layers 3D，裡面的卡片才會待在同一個 3D 空間裡。
      code: 'transform-style: preserve-3d'
    - title:
        en: Set the cards apart
        zh: 卡片前後錯開
      body:
        en: >-
          Give each card a different Depth to move it forward or back along the
          Z axis. The screen still looks flat at this point, so don't undo it
          just yet.
        zh: 三張卡片各給一個不同的 Depth，讓它們沿 Z 軸往前或往後移。這時畫面看起來還是平的，先別急著調回去。
      code: 'transform: translateZ()'
    - title:
        en: Turn the scene
        zh: 轉動場景
      body:
        en: >-
          Rotate the Scene frame a little on X and Y. X tips it forward or back,
          Y turns it left or right, and this is where the cards finally
          separate.
        zh: 把「場景」框繞 X、Y 軸轉一點：X 軸讓它前後傾，Y 軸讓它左右轉。到這一步，卡片的前後層次才終於出現。
      code: 'transform: rotateX() rotateY()'
    - title:
        en: Adjust the distance
        zh: 調整距離感
      body:
        en: >-
          Last, set Perspective on the Scene frame. Figma's own analogy:
          perspective is like moving a camera closer or farther away, while
          depth moves an object inside the scene.
        zh: 最後替「場景」框設定 Perspective。Figma 官方是這樣比喻的：Perspective 像把攝影機推近或拉遠，Depth 則是在場景裡移動物件。
      code: 'perspective: …px'
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: Starting from three flat cards and going through the four steps above.
    zh: 從三張平面卡片開始，把上面四步走一遍。
  alt:
    en: Screen recording of the four steps in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡操作四個步驟的錄影
sections:
  - heading:
      en: Set a Depth and nothing happens
      zh: 調了 Depth，畫面卻沒變
    paragraphs:
      - en: >-
          That's expected. Depth moves a layer along the Z axis, which points
          straight at you, so head-on there's nothing to see. The parent needs
          Keep nested layers 3D turned on, plus Perspective or a rotation of its
          own, before that distance shows up as differences in size and
          position.
        zh: 這是正常的。Depth 讓圖層沿著 Z 軸移動，而 Z 軸正對著我們，從正面看當然看不出差別。父層要先開啟 Keep nested layers 3D，再加上 Perspective，或是把父層轉個角度，前後的距離才會變成看得見的大小和位置差。
    figure:
      alt:
        en: >-
          Three panels: from the side, the cards sit at different points on the Z axis; head-on, all three overlap in one spot; with the scene turned, the distance shows
        zh: >-
          三格圖解：從側面看，三張卡片沿 Z 軸前後錯開；從正面看，三張疊在同一個位置；把場景轉個角度，前後的距離才看得出來
      caption:
        en: >-
          The Z axis points at you: without a turn or perspective, no Depth value shows.
        zh: >-
          Z 軸正對著你：沒有轉角度、也沒有透視，Depth 設多少都看不出來。
  - heading:
      en: Writing it in CSS
      zh: 換成 CSS 怎麼寫
    paragraphs:
      - en: >-
          If you're handing this off to an engineer, every 3D transform setting
          maps straight to CSS: Depth is translateZ, Keep nested layers 3D is
          transform-style: preserve-3d, Perspective is perspective, and the X
          and Y rotations are rotateX and rotateY.
        zh: >-
          如果要交付給工程師，3D transform 的每個設定都能直接對到 CSS：Depth 是 translateZ，Keep nested layers 3D 是 transform-style: preserve-3d，Perspective 就是 perspective，X、Y 旋轉則是 rotateX 和 rotateY。
      - en: >-
          The order matters, though. Figma's Plugin API fixes it as translateZ,
          rotateX, rotateY, rotateZ, so write the CSS in that same order and the
          result matches the design file.
        zh: 但順序不能亂。Figma 的 Plugin API 把套用順序固定為 translateZ、rotateX、rotateY、rotateZ，CSS 照同樣的順序寫，做出來才會跟設計稿一樣。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          3D transform works best where you want people to stop and
          look: the hero of a website or portfolio, a slide cover, the
          top of a product page. Three uses come up most: tilting lots
          of screens into one big surface, so the amount of work shows
          at a glance; staggering a few cards front to back for depth,
          like pricing or product cards; and turning a mockup, such as a
          phone or a package, so it reads as a real object.
        zh: 3D transform 最適合用在「要讓人停下來看」的地方：網站或作品集的主視覺、簡報的封面、產品頁最上面那一塊。常見的有三種：把很多張畫面斜放成一整面，一眼就看得出量有多大；把幾張卡片前後錯開，排出層次，像價目表或商品卡；還有把手機、包裝這類 mockup 轉個角度，看起來就立體了。
    figure:
      alt:
        en: >-
          Three grey wireframes: a web page hero made of many cards tilted into one surface; three cards staggered front to back; a phone mockup turned at an angle. The parts with a 3D transform are outlined with a purple dashed line
        zh: >-
          三個灰色線框：一整面卡片斜放成的網頁主視覺；三張前後錯開的卡片；轉了角度的手機 mockup。套了 3D transform 的地方用紫色虛線框起來
      caption:
        en: >-
          All three sit where people look first. They're there to catch the eye, not to be tapped.
        zh: >-
          三個都放在畫面最顯眼的地方，是用來吸引目光的，不是拿來操作的。
playground:
  kind: transform3d
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Drag the sliders below and the three cards change live, following the
      same rules as Figma's 3D transform, with the matching CSS underneath. Then
      try turning off Keep nested layers 3D and watch the depth disappear.
    zh: 拖拖看下面的滑桿，三張卡片會照 Figma 3D transform 的規則即時變化，對應的 CSS 也會同步顯示在下方。再試著關掉 Keep nested layers 3D，Depth 馬上就看不出來了。
  labels:
    stage:
      en: Three cards in a 3D scene
      zh: 3D 場景裡的三張卡片
    keep3d: Keep nested layers 3D
    depth: Depth
    rotateX:
      en: Rotate X
      zh: X 旋轉
    rotateY:
      en: Rotate Y
      zh: Y 旋轉
    perspective: Perspective
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Use 3D transform and perspective effects in Figma Design'
      zh: Figma 說明中心〈Use 3D transform and perspective effects in Figma Design〉
    href: 'https://help.figma.com/hc/en-us/articles/44568893374999-Create-3D-effects-in-Figma-Design'
  - label:
      en: 'Figma Blog: How 3D transforms and Figma’s agent brought a launch video to life'
      zh: Figma 部落格〈How 3D transforms and Figma’s agent brought a launch video to life〉
    href: 'https://www.figma.com/blog/how-3d-transforms-and-figmas-agent-brought-a-launch-video-to-life/'
  - label:
      en: 'Figma Plugin API: Transform3d'
      zh: Figma Plugin API〈Transform3d〉
    href: 'https://developers.figma.com/docs/plugins/api/Transform3d/'
---
