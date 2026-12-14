---
title:
  en: 'Frosted glass: five layers make a pane of glass'
  zh: 毛玻璃：五層疊出一塊會透光的玻璃
category: tutorials
published: 2026-12-13
order: 1
imageAlt:
  en: The word glass behind a frosted glass pane on a bright gradient, with a Figma-style selection box and a Background blur label
  zh: 鮮豔漸層上，glass 這個字被一塊毛玻璃擋住而變模糊，玻璃外框有仿 Figma 的選取框和 Background blur 標籤
intro:
  - en: >-
      Frosted glass, or glassmorphism, is everywhere at the moment: a
      semi-transparent pane that blurs whatever sits behind it. In Figma it
      isn't one effect but five layers stacked from the bottom up: something
      to sit on, the fill, a background blur, an edge highlight and a shadow.
    zh: 毛玻璃（glassmorphism）這幾年真的到處都看得到：一塊半透明、會把後面東西糊開的玻璃。在 Figma 裡它其實不是單一個效果，而是由下往上疊起來的五層：底下的背景、填色、背景模糊、邊緣反光，還有陰影。
  - en: >-
      This post builds it up one layer at a time. The step that trips people
      up is the third one: the blur is there but you can't see it, and it's
      usually because the opacity was lowered in the wrong place. The reason
      is further down.
    zh: 這篇就照順序一層一層疊上去。最容易卡住的是第三步：模糊明明加了卻看不到，通常是透明度調錯了地方，原因寫在後面。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Put something underneath
        zh: 底下要有東西
      body:
        en: >-
          Glass is see-through, so it only shows up over a photo, a gradient or
          blocks of colour. On a flat colour you'll barely notice it.
        zh: 玻璃本身是透明的，要放在照片、漸層或彩色色塊上才看得出效果。背景是純色的話，幾乎看不出差別。
      code: 'background-image: url(photo.jpg)'
    - title:
        en: The glass itself
        zh: 玻璃本體
      body:
        en: >-
          Draw a frame with a corner radius of 16 to 24 and fill it with white
          at 10–20% opacity. A white gradient from 40% at the top left to 10% at
          the bottom right gives it more of a sheen.
        zh: 畫一個框，圓角 16 到 24，填白色、透明度 10% 到 20%。也可以改用白色漸層，左上 40% 到右下 10%，光感會更明顯。
      code: 'background: rgba(255, 255, 255, 0.15); border-radius: 20px'
    - title:
        en: Background blur
        zh: 背景模糊
      body:
        en: >-
          In Effects, add a Background blur of 20 to 40. This is the layer that
          does the real work: everything behind the frame gets blurred.
        zh: 在 Effects 加一個 Background blur，數值 20 到 40。這層才是主角，框後面的東西都會被糊開。
      code: 'backdrop-filter: blur(32px)'
    - title:
        en: Edge highlight
        zh: 邊緣反光
      body:
        en: >-
          Add a 1px inside stroke with a white gradient, 60% at the top left to
          10% at the bottom right. That thin line gives the glass an edge and
          some thickness.
        zh: 加一條 1px 的內描邊，用白色漸層，左上 60% 到右下 10%。就是這條線讓玻璃有了邊緣和厚度。
      code: 'border: 1px solid rgba(255, 255, 255, 0.4)'
    - title:
        en: Shadow
        zh: 陰影
      body:
        en: >-
          Add a Drop shadow in black at 10–15%, with a Y offset of 8 to 16 and a
          blur of 24 to 40. Keep it light and soft; a heavy shadow makes it look
          like a card rather than glass.
        zh: 加一個 Drop shadow：黑色 10% 到 15%，Y 位移 8 到 16，模糊 24 到 40。陰影要淡、要散，太重的話看起來會像卡片，而不像玻璃。
      code: 'box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12)'
video:
  heading:
    en: Walkthrough
    zh: 操作示意
  caption:
    en: From a plain white frame to frosted glass, layer by layer, then the fill goes back to 100% to show the blur being covered.
    zh: 從一個白色的框開始，一層一層疊成毛玻璃；最後把填色改回 100%，看模糊怎麼被蓋住。
  alt:
    en: Screen recording of building frosted glass layer by layer in a Figma-like mock interface
    zh: 在仿 Figma 的示意介面裡一層一層疊出毛玻璃的錄影
sections:
  - heading:
      en: Adding the layers one by one
      zh: 一層一層加上去
    paragraphs:
      - en: >-
          Put the five layers side by side and you can see what each one adds.
          The fill on its own just looks like a pale sheet; the background blur
          is what turns it into glass. The stroke and the shadow are small
          touches, but without them the pane has no edge and doesn't lift off
          the background.
        zh: 把五層並排看，就知道每一層各自加了什麼。只有填色的時候，看起來只是一塊淡淡的白片；加上背景模糊，它才真的變成玻璃。描邊和陰影雖然只是小地方，但少了它們，玻璃就沒有邊緣，也浮不起來。
    figure:
      alt:
        en: >-
          Five panels on the same colourful background: background only; plus a white fill at 15%; plus a background blur of 32; plus a 1px white stroke; plus a soft drop shadow
        zh: >-
          五格同樣的彩色背景：只有背景；加上白色填色 15%；再加背景模糊 32；再加 1px 白色描邊；最後加上淡淡的陰影
      caption:
        en: >-
          From left to right, one more layer each time. The blur in the third panel is the moment it becomes glass.
        zh: >-
          由左到右，每格多加一層。第三格加上背景模糊，才真的變成玻璃。
  - heading:
      en: Lower the fill's opacity, not the layer's
      zh: 降的是填色透明度，不是圖層透明度
    paragraphs:
      - en: >-
          A background blur only shows through the fill, so the fill's opacity
          is the one to lower. Leave the fill at 100% and it covers everything
          behind it: the blur is there, you just can't see it. Figma's help
          centre says the same thing, the fill has to be below 100% for a
          background blur to show.
        zh: 背景模糊是透過填色看出來的，所以要降的是填色的透明度。填色維持 100% 的話，後面的東西整個被蓋住，模糊雖然加了，卻什麼也看不到；Figma 說明中心也寫了，填色要低於 100%，背景模糊才會出現。
      - en: >-
          Lowering the whole layer's opacity instead doesn't work either. The
          blur fades out along with everything else, so you end up with a faint
          white sheet that never looks frosted.
        zh: 反過來，如果去降整個圖層的透明度，模糊也會跟著其他東西一起變淡，最後只剩一塊淡淡的白片，怎麼看都不像毛玻璃。
    figure:
      alt:
        en: >-
          Three versions of the same glass card: fill at 15% shows a clear blur; layer opacity at 15% with a full fill makes the blur fade out; fill at 100% hides the blur completely
        zh: >-
          同一張玻璃卡片的三種設定：填色 15%，模糊清楚；填色 100%、圖層透明度 15%，模糊跟著變淡；填色 100%，模糊完全被蓋住
      caption:
        en: >-
          Only the first one looks like glass: the blur needs a translucent fill, and lowering the layer's opacity fades the blur too.
        zh: >-
          只有第一張像玻璃：模糊要透過半透明的填色才看得到，降圖層透明度則會連模糊一起變淡。
  - heading:
      en: A few extra touches
      zh: 想更像玻璃，可以再加這些
    paragraphs:
      - en: >-
          Add a 1px white inner shadow along the top to suggest light catching
          the upper edge. A layer of noise at 3–5% on top makes the frosting
          more obvious.
        zh: 頂部加一道 1px 的白色內陰影，像光打在玻璃的上緣。再疊一層 3% 到 5% 的雜訊材質，磨砂感會更明顯。
      - en: >-
          Text on the glass can be white or dark, but check it over both the
          brightest and the darkest parts of the background to make sure it
          stays readable.
        zh: 玻璃上的文字用白色或深色都可以，但要放到背景最亮和最暗的地方各看一次，確認兩邊都讀得清楚。
  - heading:
      en: The built-in Glass effect
      zh: 新版的內建 Glass 效果
    paragraphs:
      - en: >-
          Newer versions of Figma have a Glass option in the Effects menu, with
          settings for light angle, light intensity, refraction, depth,
          dispersion, frost and splay, for the liquid-glass look Apple uses.
          Frost is the amount of background blur. A layer can have either Glass
          or a background blur, not both; add both and only the first one
          renders.
        zh: 新版 Figma 的 Effects 選單裡多了一個 Glass，可以調光線角度、光線強度、折射、深度、色散、Frost 和 Splay，做出 Apple 那種液態玻璃。其中 Frost 就是背景模糊的程度。要注意，同一個圖層只能有 Glass 或背景模糊其中一個，兩個都加的話只會顯示先套上的那個。
      - en: >-
          If your version of Figma has it, it's the quickest way. Building the
          five layers yourself, though, lets you control each one separately,
          and each layer maps straight onto a line of CSS.
        zh: 如果你的 Figma 有這個選項，用它最快。但自己疊五層的好處是每一層都能單獨控制，而且每一層都能直接對應到一行 CSS。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Frosted glass works best where something sits on top of other content:
          the words on top need to stay readable, and what's underneath should
          still show through. Three places come up again and again: nav and tab
          bars over photos or scrolling content; sheets and dialogs that slide
          up, where the screen behind stays faintly visible so people know they
          haven't left the page; and info cards on photos, like a music player
          or a weather widget.
        zh: 毛玻璃最適合疊在「底下有東西」的地方：上面的字要讀得清楚，而底下的內容也還看得到。最常見的有三種：疊在照片或捲動內容上的導覽列和分頁列；從下面滑上來的面板或對話框，後面的畫面隱約還在，使用者就知道自己沒離開這一頁；還有放在照片上的資訊卡，像音樂播放器或天氣小工具。
    figure:
      alt:
        en: >-
          Three grey wireframes: a phone with a nav bar at the top and a tab bar at the bottom over a photo; a phone with a sheet sliding up over half the screen; an info card on a photo. The frosted glass layer in each is outlined with a blue dashed line
        zh: >-
          三個灰色線框：手機上方的導覽列和底部的分頁列疊在照片上；手機下半部滑上來一個面板；照片上的一張資訊卡。每個線框裡的毛玻璃那一層都用藍色虛線框起來
      caption:
        en: >-
          Three common places. What they share is something underneath: a photo, or the screen you were already on.
        zh: >-
          三個常見的位置，共通點是底下都還有東西：照片，或是原本的畫面。
playground:
  kind: glass
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Switch the background, drag the fill opacity and the blur, and turn the
      edge highlight, shadow and noise on and off to see how the glass changes.
      You can also move the opacity onto the layer and compare the two.
    zh: 切換背景、拉動填色透明度和背景模糊，再開關邊緣反光、陰影和雜訊，看看玻璃會怎麼變吧。也可以把透明度改調在圖層上，比較兩種做法的差別。
  labels:
    stage:
      en: A frosted glass card over a colourful background
      zh: 疊在彩色背景上的毛玻璃卡片
    background:
      en: Background
      zh: 背景
    bgColorful:
      en: Colourful
      zh: 彩色漸層
    bgSolid:
      en: Solid colour
      zh: 純色
    fill:
      en: Fill opacity
      zh: 填色透明度
    blur:
      en: Background blur
      zh: 背景模糊
    opacityOn:
      en: Lower the opacity on
      zh: 透明度調在
    onFill:
      en: Fill
      zh: 填色
    onLayer:
      en: Layer
      zh: 圖層
    stroke:
      en: Edge highlight
      zh: 邊緣反光
    shadow:
      en: Shadow
      zh: 陰影
    noise:
      en: Noise
      zh: 雜訊
    title:
      en: Frosted glass
      zh: 毛玻璃
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Apply effects to layers'
      zh: Figma 說明中心〈Apply effects to layers〉
    href: 'https://help.figma.com/hc/en-us/articles/360041488473-Apply-effects-to-layers'
  - label:
      en: 'MDN: backdrop-filter'
      zh: MDN〈backdrop-filter〉
    href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter'
---
