---
title:
  en: 'Code layers and Figma Make: designs you can actually click'
  zh: Code layers 與 Figma Make：讓設計稿直接變成能操作的原型
category: tutorials
published: 2026-12-04
order: 1
featured: true
imageAlt:
  en: The word CODE inside a purple code layer selection while a cursor presses Play, next to a product card frame, with the words on the canvas below
  zh: CODE 這個字被紫色的 code layer 選取框框住，游標正按下 Play；旁邊是一張商品卡的 frame，下面寫著 on the canvas
intro:
  - en: >-
      Making a design you can really click used to mean wiring up a pile of
      prototype links in Figma, or waiting for an engineer to build it. Code
      layers take a different route: a layer running real code, placed on the
      canvas of your design file, right next to your designs.
    zh: 以前要讓設計稿「真的能按」，不是在 Figma 裡連一大堆原型線，就是等工程師做出來。code layers 換了一種做法：它是一個跑著真正程式碼的圖層，直接放在設計檔的畫布上，旁邊就是你的設計稿。
  - en: >-
      They first appeared as a closed beta at Config in June 2026 and moved to
      open beta on 15 October, so every plan from Starter to Enterprise can try
      them now. Figma Make is a separate tool; I've put how the two relate
      further down.
    zh: 它在 2026 年 6 月的 Config 先以封閉測試登場，10 月 15 日改成公開測試，現在從 Starter 到 Enterprise 的方案都能試。Figma Make 則是另一個獨立的工具，兩者的關係我整理在後面。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Create a code layer
        zh: 建立 code layer
      body:
        en: >-
          Choose Code in the toolbar, or press B, drag out an area on the
          canvas, then open the Figma agent and describe what you want. If you
          already have designs, select the frames, press Code and click Build
          selection in the right sidebar.
        zh: 在工具列選 Code，或直接按 B，在畫布上拖出一塊區域，再打開 Figma agent 描述你要做什麼。已經有設計稿的話，選取那幾個 frame 再按 Code，從右側按 Build selection 就好。
    - title:
        en: Change it by chat or by pointing
        zh: 用對話改，或直接點著改
      body:
        en: >-
          Tell the agent what to change. You can also click Open code editor at
          the top right of the layer to read the code, or press Edit in the
          Browser tab, click an element and change its colour, spacing or text
          in a Figma-style properties panel, then click Apply.
        zh: 想改什麼就跟 agent 說。也可以按 layer 右上角的 Open code editor 看程式碼，或在 Browser 分頁按 Edit，直接點畫面上的元素，用跟 Figma 一樣的屬性面板改顏色、間距和文字，再按 Apply。
    - title:
        en: Press Play and use it
        zh: 按 Play 實際操作
      body:
        en: >-
          Select the code layer and press Play at its top right. If a change
          doesn't show up, click Reload code layer. To compare two directions,
          duplicate the code layer and work on both side by side.
        zh: 選取 code layer，按右上角的 Play 就能直接操作；改了卻沒看到變化，就按一下 Reload code layer。想比較兩種方向，複製一份 code layer 並排著改就好。
    - title:
        en: Pull it back into design
        zh: 把畫面拉回設計稿
      body:
        en: >-
          Extract designs turns a code layer back into editable Figma layers,
          with three options: Current state, Select element and Record a flow.
          Changes you make to those layers can be pushed back to the code layer.
        zh: Extract designs 可以把 code layer 轉回能編輯的 Figma 圖層，有 Current state、Select element、Record a flow 三種選法；在這些圖層上改好的地方，還能再推回原本的 code layer。
sections:
  - heading:
      en: Connect your prototype before converting
      zh: 先把原型線連好再轉
    paragraphs:
      - en: >-
          When you build a code layer from designs, the agent now reads the
          prototype connections and interactions between the frames (an update
          from 3 November). So link each button to its next screen before
          converting and the interactions come out closer to what you meant;
          Figma's help center gives the same advice.
        zh: 從設計稿建立 code layer 時，agent 會讀取 frame 之間的原型連線和互動（11 月 3 日的更新）。所以轉換前先把按鈕連到下一個畫面，做出來的互動會比較接近你想要的；Figma 說明中心也是這樣建議的。
    figure:
      alt:
        en: >-
          On the left, three screens linked by blue prototype connections: product, cart and done; after Build selection, a code layer on the right plays the same 1, 2, 3 flow
        zh: >-
          左邊三個畫面用藍色原型線連起來：商品、購物車、完成；按 Build selection 之後，右邊的 code layer 照著 1、2、3 的流程跑
      caption:
        en: >-
          The prototype links tell the agent what you want, so the code layer follows the same flow.
        zh: >-
          原型線就是給 agent 看的流程：連好了，code layer 才會照著走。
  - heading:
      en: Code layers or Figma Make
      zh: code layers 和 Figma Make 差在哪
    paragraphs:
      - en: >-
          Figma Make is its own file type that builds an app from a
          conversation. Since May it can also work on a local codebase and open
          pull requests (that launched as a limited beta in the Mac desktop
          app), and since October it can scaffold a Payload backend with a
          database, media and an admin panel. Code layers live inside the
          design file instead, on the same canvas as your frames, where
          teammates can comment and prompt on the same layer.
        zh: Figma Make 是獨立的檔案，用對話生出整個 app。今年 5 月起還能接上本機的程式碼庫、直接開 PR（推出時是 Mac 版桌面 app 的有限測試），10 月起也能幫 app 建好 Payload 後台，有資料庫、媒體和管理介面。code layers 則活在設計檔裡，跟你的 frame 放在同一張畫布上，隊友可以在同一個 layer 上留言、下指令。
      - en: >-
          The two also connect: Figma describes generating and editing code in
          Make, then bringing it onto the canvas as a code layer to compare and
          refine with your team. Figma doesn't say when to use which, so this
          is my own read: to build a whole app from scratch, use Make; to try a
          few interactions next to existing designs and talk them through with
          the team, code layers are the easier fit.
        zh: 兩者也接得起來：Figma 的說法是可以在 Make 裡生成、修改程式碼，再帶到畫布上變成 code layer，跟團隊一起比較、調整。至於什麼時候用哪個，官方沒有明講，以下是我自己的理解：要從零做出一個完整的 app，用 Make；要在現有的設計稿旁邊試幾種互動、拿給團隊討論，用 code layers 會比較順手。
    figure:
      alt:
        en: >-
          Figma Make compared with code layers: Make is its own file that builds an app from chat, works on a local codebase and opens PRs, and scaffolds a Payload backend; code layers sit in the design file beside your frames, are edited together and can be extracted back into layers; a pill notes that code made in Make can come onto the canvas as a code layer
        zh: >-
          Figma Make 和 code layers 的比較：Make 是獨立的檔案，用對話生出 app、接本機程式碼庫開 PR、建 Payload 後台；code layers 在設計檔裡，跟 frame 同一張畫布、隊友一起改、可以拉回圖層；下方註明 Make 的程式碼可以帶到畫布上變成 code layer
      caption:
        en: >-
          One is a standalone app, the other a layer in your design file, and code can move from Make onto the canvas.
        zh: >-
          一邊是獨立的 app，一邊是設計檔裡的圖層，而 Make 的程式碼可以帶到畫布上。
  - heading:
      en: It uses AI credits
      zh: 會用到 AI 點數
    paragraphs:
      - en: >-
          During the open beta, code layers use AI credits, and how many depends
          on how complex the task is. On paid plans they were free until 4
          November 2026, and that period is over. Only Enterprise plans can
          switch the feature off.
        zh: 公開測試期間，code layers 會用到 AI 點數，用量看任務的複雜度而定。付費方案原本到 2026 年 11 月 4 日以前免費，這段期間已經過了；而只有 Enterprise 方案可以把這個功能整個關掉。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Code layers are best for the things prototype links can't do.
          Screens that really take input or do sums: a form that flags a
          mistake, a cart whose subtotal changes with the quantity. Or
          interactions that are hard to fake even with a pile of links,
          like sliders, drag to reorder and live search. And since the
          layer sits right next to your designs, you can line up a few
          versions on the same canvas and let teammates comment on them
          there.
        zh: code layers 最適合用在「原型線做不到」的地方。像是真的能輸入、能計算的畫面：表單打錯會跳出提示、購物車改了數量，小計跟著變；或是滑桿、拖曳排序、即時搜尋這些互動，連一大堆原型線也很難做像。再者，它就放在設計稿旁邊，同一張畫布上可以並排好幾種做法，隊友直接在上面留言討論。
    figure:
      alt:
        en: >-
          Three grey wireframes: a form showing a message when an input is wrong; a slider and a list you can drag to reorder; a code layer next to a design frame, with comments on it. The code layers are outlined with a green dashed line
        zh: >-
          三個灰色線框：輸入欄打錯時跳出提示的表單；一個滑桿和一份可以拖曳排序的清單；設計稿旁邊並排一個 code layer，上面有留言。code layer 用綠色虛線框起來
      caption:
        en: >-
          The first two are interactions that prototype links struggle with; in the third, a code layer sits next to the design and the discussion happens on the canvas.
        zh: >-
          前兩個是原型線很難做像的互動；第三個是 code layer 擺在設計稿旁邊，討論直接在畫布上進行。
playground:
  kind: codeLayers
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      On the left is a regular design layer; on the right is the same card as
      a code layer. Press Play at the top right of the code layer, then try the
      heart and the quantity buttons. Capture current state works like Extract
      designs: it saves what the card looks like right now as a static frame.
    zh: 左邊是一般的設計圖層，右邊是同一張卡片的 code layer。先按 code layer 右上角的 Play，再試著按愛心、加減數量；按「擷取目前狀態」則會像 Extract designs 一樣，把卡片當下的樣子存成一張靜態的 frame。
  labels:
    stage:
      en: A design layer and a code layer of the same card
      zh: 同一張卡片的設計圖層和 code layer
    designLayer:
      en: Design layer
      zh: 設計圖層
    codeLayer: Code layer
    play: Play
    stop: Stop
    playHint:
      en: Press Play to use it
      zh: 按 Play 才能操作
    product:
      en: Pixel pet sticker
      zh: 像素寵物貼紙
    price: NT$ 120
    like:
      en: Save to favourites
      zh: 收藏
    quantity:
      en: Quantity
      zh: 數量
    decrease:
      en: One fewer
      zh: 減少一件
    increase:
      en: One more
      zh: 增加一件
    addToCart:
      en: Add to cart
      zh: 加入購物車
    added:
      en: '{n} in your cart'
      zh: 購物車裡有 {n} 件
    extract:
      en: Capture current state
      zh: 擷取目前狀態
    extracted:
      en: Extracted designs
      zh: 擷取的設計
    frameName: 'Frame {n}'
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Code layers in Figma Design'
      zh: Figma 說明中心〈Code layers in Figma Design〉
    href: 'https://help.figma.com/hc/en-us/articles/44193259600535-Code-layers-in-Figma-Design'
  - label:
      en: 'Figma Blog: Code on the Figma canvas'
      zh: Figma 部落格〈Code on the Figma canvas〉
    href: 'https://www.figma.com/blog/introducing-code-layers/'
  - label:
      en: 'Figma Blog: Design together with code layers on the canvas'
      zh: Figma 部落格〈Design together with code layers on the canvas〉
    href: 'https://www.figma.com/blog/design-together-with-code-layers/'
  - label:
      en: 'Figma Blog: Figma Make, now on your local code'
      zh: Figma 部落格〈Figma Make, now on your local code〉
    href: 'https://www.figma.com/blog/figma-make-now-on-your-local-code/'
  - label:
      en: 'Figma Forum: Here’s everything from Config India 2026'
      zh: Figma 社群〈Here’s everything from Config India 2026〉
    href: 'https://forum.figma.com/product-updates-3/here-s-everything-from-config-india-2026-59008'
  - label:
      en: 'Figma release notes: Your prototype connections, now context for code layers'
      zh: Figma 更新紀錄〈Your prototype connections, now context for code layers〉
    href: 'https://www.figma.com/release-notes/?title=your-prototype-connections-now-context-for-code-layers'
---
