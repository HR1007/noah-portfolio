---
title:
  en: '3D transform: depth in four steps'
  zh: 3D transform：用四個步驟排出前後層次
category:
  en: Figma features
  zh: Figma 功能
published: 2026-12-03
order: 1
featured: true
imageAlt:
  en: A giant 3D beside cards set at different depths, with TRANSFORM lying on the floor
  zh: 巨大的 3D 字樣旁是前後錯開的卡片，TRANSFORM 躺在地板上
intro:
  - en: >-
      3D transform is a Figma effect that tilts, rotates and arranges text,
      images, vectors and frames in space. It is non-destructive: after you
      apply it, the layers stay editable.
    zh: 3D transform 是 Figma 的一種效果，能讓文字、圖片、向量和 frame 在空間裡傾斜、旋轉和排列。效果不會破壞原圖，套用之後圖層一樣能編輯。
  - en: >-
      This demo starts from three flat cards. First the scene goes 3D, then the
      cards move apart in depth, and finally the scene turns and gets
      perspective, so the flat layout gains real depth.
    zh: 這篇用三張平面卡片示範：先讓場景進入 3D，再讓卡片前後錯開，最後轉動場景、加上透視，平面就有了深度。
steps:
  heading:
    en: Four steps
    zh: 四個步驟
  items:
    - title:
        en: Turn the scene 3D
        zh: 場景開啟 3D
      body:
        en: >-
          Add the 3D transform effect to the Scene frame and turn on Keep nested
          layers 3D, so the layers inside share one 3D space.
        zh: 「場景」框加上 3D transform 效果，開啟 Keep nested layers 3D，裡面的圖層才會在同一個 3D 空間裡。
      code: 'transform-style: preserve-3d'
    - title:
        en: Set the cards apart
        zh: 卡片前後錯開
      body:
        en: >-
          Give each card a different Depth to move it along the Z axis, closer
          to or farther from the viewer. Nothing changes on screen yet.
        zh: 三張卡片各設不同的 Depth，沿 Z 軸靠近或遠離觀看者。這一步畫面還不會變。
      code: 'transform: translateZ()'
    - title:
        en: Turn the scene
        zh: 轉動場景
      body:
        en: >-
          Rotate the Scene frame on X and Y. X tilts it forward or back, Y tilts
          it left or right, and the cards separate front to back.
        zh: 「場景」框繞 X、Y 軸旋轉。X 軸讓它前後傾斜，Y 軸左右傾斜，卡片的前後層次就出現了。
      code: 'transform: rotateX() rotateY()'
    - title:
        en: Adjust the distance
        zh: 調整距離感
      body:
        en: >-
          Set Perspective on the Scene frame. Figma compares perspective to
          moving a camera closer to or farther from the scene, and depth to
          moving an object inside it.
        zh: 在「場景」框設定 Perspective。照 Figma 官方的比喻，Perspective 像把攝影機推近或拉遠，Depth 則是在場景裡移動物件。
      code: 'perspective: …px'
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From three flat cards, through the four steps above.
    zh: 從三張平面卡片開始，照上面四個步驟操作一遍。
  alt:
    en: Screen recording of the four steps in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡操作四個步驟的錄影
sections:
  - heading:
      en: Why Depth shows nothing at first
      zh: 為什麼 Depth 一開始看不出來
    paragraphs:
      - en: >-
          Depth moves a layer along the Z axis, which points straight at the
          viewer, so seen head-on nothing changes. Only when the parent frame
          has Keep nested layers 3D on, plus Perspective or a rotation of its
          own, does the distance turn into visible differences in size and
          position.
        zh: Depth 讓圖層沿 Z 軸移動，而 Z 軸正對著觀看者，從正面看畫面不會有任何變化。父層要開啟 Keep nested layers 3D，再加上 Perspective 或把父層轉個角度，前後的距離才會變成看得見的大小和位置差。
  - heading:
      en: How it maps to CSS
      zh: 對應到 CSS
    paragraphs:
      - en: >-
          Figma's 3D transform maps straight to CSS: Depth is translateZ, Keep
          nested layers 3D is transform-style: preserve-3d, and Perspective is
          perspective. The X and Y rotations are rotateX and rotateY.
        zh: 'Figma 的 3D transform 可以直接對應到 CSS：Depth 是 translateZ，Keep nested layers 3D 是 transform-style: preserve-3d，Perspective 是 perspective，X、Y 旋轉則是 rotateX 和 rotateY。'
      - en: >-
          The order matters too. Figma's Plugin API fixes it as translateZ,
          rotateX, rotateY, rotateZ, so writing the CSS in the same order gives
          the same result as the design file.
        zh: 順序也要一致。Figma 的 Plugin API 把順序固定為 translateZ、rotateX、rotateY、rotateZ，CSS 照同樣的順序寫，結果才會跟設計稿一樣。
playground:
  kind: transform3d
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Drag the sliders and the three cards change live, following the same
      rules as Figma's 3D transform, with the matching CSS underneath. Turn off
      Keep nested layers 3D and the Depth disappears.
    zh: 拖動滑桿，三張卡片會照 Figma 3D transform 的規則即時變化，下面同步顯示對應的 CSS。試著關掉 Keep nested layers 3D，Depth 就看不出來了。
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
