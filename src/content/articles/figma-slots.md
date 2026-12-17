---
title:
  en: 'Slots: same base, swap what goes inside'
  zh: Slot：同一張底圖，換掉 Slot 裡的東西就是新圖
category: tutorials
published: 2026-12-17
order: 1
imageAlt:
  en: The words Put it in the slot on a yellow background, with a pink dashed slot box holding a red 3D pickleball paddle being dragged in, and a context menu showing Convert to slot
  zh: 黃色背景上寫著 Put it in the slot，一個粉紅色虛線的 Slot 裡正被拖進一支紅色 3D 匹克球拍，旁邊的右鍵選單亮著 Convert to slot
intro:
  - en: >-
      While making product images for New Formosa Sport, I built a product
      base component: the logo top left, a tag top right, the product in the
      middle, and the name and specs bottom left. The trouble is the middle,
      which is different on every image. Before, that meant detaching the
      instance to swap the product, or building a long list of variants.
    zh: 最近替新寶島做商品圖，我先做了一張「商品底圖」元件：左上角是 logo，右上角是標籤，中間放商品，左下角寫品名和規格。問題是中間那塊每張都不一樣，以前只能把實例 detach 掉再換，不然就是做一大堆 Variants。
  - en: >-
      Figma's slots solve exactly this. You leave an area inside the
      component, and on each instance you put whatever you like there,
      without detaching. This post builds two slots into that product base,
      one step at a time.
    zh: Figma 的 Slot 剛好就是在解決這件事：在元件裡留一塊區域，實例裡想放什麼就放什麼，不用 detach。這篇就拿那張商品底圖，一步一步做出兩個 Slot。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Mark out where the slot goes
        zh: 先畫出 Slot 的位置
      body:
        en: >-
          Inside the main component, add a frame for the slot's position and
          size. In my product base it's an 800 × 1490 frame with vertical auto
          layout, aligned bottom centre, so anything dropped in stands right on
          the shadow.
        zh: 在主元件裡放一個框，決定 Slot 的位置和大小。我的商品底圖裡，商品插槽是 800 × 1490 的框，用垂直 auto layout、靠下置中，商品放進去就會自己站在陰影上。
    - title:
        en: Convert to slot
        zh: Convert to slot
      body:
        en: >-
          Select the frame, right-click and choose Convert to slot, or press ⌘
          ⇧ S (Ctrl ⇧ S on Windows). Give it a name, such as Product slot, and
          it becomes one of the component's properties.
        zh: 選取那個框，按右鍵選 Convert to slot，或按 ⌘ ⇧ S（Windows 是 Ctrl ⇧ S）。替它取個名字，例如「商品插槽」，它就變成元件的一個 Slot property。
      code: 'function ProductBase({ product }) { … }'
    - title:
        en: A second slot for tags
        zh: 第二個 Slot：標籤
      body:
        en: >-
          Turn the tag row in the top right into a Tag slot the same way, and
          put a Limited edition tag in it as default content. A slot can be
          published empty or with default content already inside.
        zh: 右上角的標籤列也用同樣的方法做成「標籤插槽」，裡面先放一個「限定款」標籤當預設內容。Slot 可以空著發布，也可以先放好預設內容。
      code: 'function ProductBase({ product, tags = <Tag>限定款</Tag> })'
    - title:
        en: Drop the product in on an instance
        zh: 在實例裡放進商品
      body:
        en: >-
          Create an instance and drag the product into the product slot from
          the canvas or the Assets panel, or hover over the slot and click Add
          instances. It can be a component instance or just an image, and
          nothing needs detaching.
        zh: 拉出一個實例，把商品從畫布或 Assets 面板拖進商品插槽，也可以滑到 Slot 上按 Add instances 挑元件。放進去的可以是元件實例，也可以只是一張圖片，都不用 detach。
      code: '<ProductBase product={<Paddle color="red" />} />'
    - title:
        en: More than one thing in a slot
        zh: 一個 Slot 放好幾樣
      body:
        en: >-
          A slot can hold more than one item. Put New arrival and Limited
          edition side by side in the tag slot, and the slot's own auto layout
          takes care of the spacing and alignment.
        zh: 一個 Slot 不只能放一樣東西。在標籤插槽裡把「新品」和「限定款」並排，間距和對齊由 Slot 本身的 auto layout 處理。
      code: 'tags={<><Tag>新品</Tag><Tag>限定款</Tag></>}'
sections:
  - heading:
      en: Slots, variants and instance swap
      zh: Slot、Variants、Instance swap 差在哪
    paragraphs:
      - en: >-
          All three let one component take on different looks. The difference
          is who decides the content. Variants are a set of fixed looks made in
          advance, like a button's sizes and states, and you pick one from the
          list. Instance swap replaces one nested instance with another
          component: you swap a whole component, and its position and count
          stay fixed. A slot leaves a space open, and the person using the
          instance decides what goes in and how many.
        zh: 這三個都能讓一個元件長出不同的樣子，差別在「誰決定內容」。Variants 是事先做好的幾種固定樣子，例如按鈕的大小和狀態，只能從清單裡挑一個。Instance swap 是把某個巢狀實例換成另一個元件，換的是一整個元件，位置和數量都是固定的。Slot 則是留一塊空間，要放什麼、放幾個，都由用這個實例的人決定。
      - en: >-
          So on the product base, the name and specs, which keep the same
          format and only change their words, are fine as text properties. The
          product in the middle changes every time, a paddle on one image and a
          bag on the next, so it suits a slot. Figma's help centre also points
          out that slots cut down the number of variants and the number of
          detached components.
        zh: 所以在商品底圖上，品名和規格這種「格式固定、只換文字」的地方，用 Text property 就夠了；而中間的商品每次都不一樣，這張是球拍，下一張可能是背包，就適合做成 Slot。Figma 說明中心也提到，Slot 可以減少 Variants 的數量，也能少一些被 detach 的元件。
    figure:
      alt:
        en: >-
          Three panels: variants, a button picked from fixed sizes S, M and L; instance swap, one icon spot where one component is replaced by another; slot, a pink dashed area holding a paddle and two tags of your choice
        zh: >-
          三格對照：Variants，從固定的 S、M、L 裡挑一個按鈕；Instance swap，一個圖示位置把元件換成另一個；Slot，一塊粉紅色虛線區域裡自己放進球拍和兩個標籤
      caption:
        en: >-
          Variants pick from a list, instance swap replaces one component, and a slot is a space you fill yourself.
        zh: >-
          Variants 是從清單裡挑，Instance swap 是換掉一個元件，Slot 則是留一塊空間自己放。
  - heading:
      en: Anything can go in a slot
      zh: Slot 裡放什麼都可以
    paragraphs:
      - en: >-
          The help centre puts it plainly: any layer type can go in a slot. On
          the same product base, one of my instances holds a paddle component
          drawn with vectors, and another holds a PNG of a 3D render. Neither is
          detached, so both still update when the base changes.
        zh: Figma 說明中心寫得很直接：任何圖層都可以放進 Slot。同一張商品底圖，我在一個實例裡放了用向量畫的球拍元件，另一個實例放的是 3D 算圖的 PNG，兩個都沒有 detach，底圖改了也會跟著更新。
      - en: >-
          One thing to know: the slot's position, its auto layout direction and
          its constraints come from the main component and can't be changed on
          an instance. What you can change on an instance is the slot's own
          fill, stroke, opacity and effects. To move where the product sits, go
          back to the main component.
        zh: 要注意的是，Slot 的位置、auto layout 的方向和約束都由主元件決定，在實例裡改不了；實例能改的是 Slot 本身的填色、描邊、透明度和效果。想讓商品換個位置，就要回主元件改。
    figure:
      alt:
        en: >-
          Two instances of the same NF product base side by side: the left one has a vector paddle component in its product slot, the right one has a 3D rendered paddle image
        zh: >-
          同一張 NF 商品底圖的兩個實例並排：左邊的商品插槽放的是向量球拍元件，右邊放的是 3D 算圖的球拍圖片
      caption:
        en: >-
          Same component, two instances: one slot holds a component instance, the other an image.
        zh: >-
          同一個元件的兩個實例：一個 Slot 放元件實例，另一個放圖片。
  - heading:
      en: Slot settings
      zh: Slot 可以設定的事
    paragraphs:
      - en: >-
          On the main component, click Edit property on the slot to set a few
          things: the minimum and maximum number of layers; preferred
          instances, the components you suggest putting in, with an option to
          allow only those; whether empty slots always show their pink hint
          box; and whether items dropped in fill the slot's counter axis.
        zh: 在主元件的 Slot property 上按 Edit property，可以設定幾件事：最少、最多放幾個圖層；Preferred instances（建議放進去的元件），也可以勾選 Only allow preferred instances；空的 Slot 要不要一直顯示粉紅色的提示框；還有放進去的東西要不要自動在 counter axis 上 Fill container。
      - en: >-
          These limits are reminders rather than hard rules. Go over the limit
          and a warning appears at the bottom of the screen and the count turns
          orange, but you can keep working. The tag slot is a good place for
          one, say a maximum of three, so the top right never fills up with
          tags.
        zh: 這些限制都是提醒，而不是硬性規定：超過上限時，畫面下方會跳出警告、數字變成橘色，但還是可以繼續做。像標籤插槽就很適合設一個上限，例如最多 3 個，右上角才不會被標籤塞滿。
  - heading:
      en: A few things to watch out for
      zh: 幾個要注意的地方
    paragraphs:
      - en: >-
          First, slots are set up on the main component; you can't add one on
          an instance. And the component's top-level layer can't be a slot
          itself, so wrap the area in a frame inside it.
        zh: 第一，Slot 要在主元件上設定，實例裡沒辦法新增；而且元件最外層的那一層不能直接做成 Slot，要在裡面多包一個框。
      - en: >-
          Second, layers inside a slot can't be bound to component properties.
          If something in the slot needs properties of its own, like a tag's
          type, make it a component first and put an instance of it in the
          slot; the properties travel with the instance. My NF tag works this
          way.
        zh: 第二，Slot 裡的圖層不能再綁 Component properties。如果 Slot 裡的東西也需要屬性，例如標籤的「類型」，就先把它做成元件，再把實例放進 Slot，屬性會跟著實例走。我的 NF 標籤就是這樣做的。
      - en: >-
          Third, deleting a slot property resets the slot on every instance to
          its default content, and anything added on those instances is lost.
          The help centre suggests trying it on a branch first. To empty one
          instance's slot, select the slot and choose Delete contents under
          More actions; to go back to the default content, choose Reset slot.
        zh: 第三，刪掉 Slot property 的話，所有實例的 Slot 都會回到預設內容，實例裡自己放的東西會全部不見，官方建議先開一個分支試試。只想清空某個實例的 Slot，就選取 Slot、在 More actions 選 Delete contents；想回到預設內容，則選 Reset slot。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Slots suit components with a fixed frame and different content in
          the middle each time. Three places come up again and again: product
          cards and product images, where the frame and brand details stay put
          and the product changes; dialogs, where the title and buttons are
          fixed but the body might be a form, a list or a few lines of text;
          and lists and tabs, like a to-do list or a tab bar, where the number
          of items is never the same.
        zh: Slot 最適合「外框固定、中間內容每次都不同」的元件。最常見的有三種：商品卡或商品圖，外框和品牌資訊不動，中間換商品；對話框，標題和按鈕固定，中間可能是表單、清單或一段說明；還有清單和分頁，像待辦清單或分頁列，項目的數量每次都不一樣。
    figure:
      alt:
        en: >-
          Three grey wireframes: a product card with the product area in the middle; a dialog with the body between the title and the buttons; a tab bar and a list whose items can vary in number. The slot in each is outlined with a pink dashed line
        zh: >-
          三個灰色線框：中間是商品區的商品卡；標題和按鈕之間是內容區的對話框；項目數量可以增減的分頁列和清單。每個線框裡的 Slot 都用粉紅色虛線框起來
      caption:
        en: >-
          Three common places. What they share is a fixed frame with content that changes in the middle.
        zh: >-
          三個常見的位置，共通點是外框固定、中間的內容會變。
playground:
  kind: slots
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      Swap the paddle in the product slot, empty it, and add or remove tags in
      the tag slot. The base stays the same; only what's in the slots changes.
    zh: 換掉商品插槽裡的球拍、把它清空，或在標籤插槽裡加減標籤。底圖都不變，變的只有 Slot 裡的東西。
  labels:
    stage:
      en: An NF product base with a product slot and a tag slot
      zh: 有商品插槽和標籤插槽的 NF 商品底圖
    productSlot:
      en: Product slot
      zh: 商品插槽
    tagSlot:
      en: Tag slot
      zh: 標籤插槽
    red:
      en: Red
      zh: 紅
    black:
      en: Black
      zh: 黑
    white:
      en: White
      zh: 白
    blue:
      en: Blue
      zh: 藍
    emptyOption:
      en: Empty
      zh: 清空
    emptyHint:
      en: Drop a product here
      zh: 把商品放進來
    tagNew:
      en: New
      zh: 新品
    tagNewSub:
      en: NEW ARRIVAL
      zh: NEW ARRIVAL
    tagLimited:
      en: Limited
      zh: 限定款
    tagLimitedSub:
      en: LIMITED EDITION
      zh: LIMITED EDITION
    tagBest:
      en: Best seller
      zh: 熱銷
    tagBestSub:
      en: BEST SELLER
      zh: BEST SELLER
    name:
      en: NF PICKLEBALL PADDLE
      zh: NF PICKLEBALL PADDLE
    spec:
      en: ELONGATED 16MM
      zh: ELONGATED 16MM
    brand:
      en: NEW FORMOSA SPORT
      zh: NEW FORMOSA SPORT
    outline:
      en: Show slot areas
      zh: 顯示 Slot 範圍
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Use slots to build flexible components in Figma'
      zh: Figma 說明中心〈Use slots to build flexible components in Figma〉
    href: 'https://help.figma.com/hc/en-us/articles/38231200344599-Use-slots-to-build-flexible-components-in-Figma'
  - label:
      en: 'Figma Help Center: Components collection, Slots fundamentals'
      zh: 'Figma 說明中心〈Components collection: Slots fundamentals〉'
    href: 'https://help.figma.com/hc/en-us/articles/39745565646871-Components-collection-Slots-fundamentals'
---
