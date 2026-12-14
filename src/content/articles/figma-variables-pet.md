---
title:
  en: 'Variables and conditionals: a virtual pet that gets hungry'
  zh: 變數與條件：在 Figma 養一隻會餓的電子寵物
category: tutorials
published: 2026-12-04
order: 5
imageAlt:
  en: The words if and else set as a conditional with an expression field reading full > 0, variable chips full = 0 and mood = hungry, and the pixel pet Cubo shouting FEED ME above a Feed button
  zh: 大大的 if 和 else 排成條件判斷，中間是寫著 full > 0 的運算式欄位，旁邊有 full = 0、mood = hungry 的變數標籤，像素寵物方方在 Feed 按鈕上方喊 FEED ME
intro:
  - en: >-
      Building a virtual pet with Figma variables sounds a bit silly, but it
      uses exactly what a serious interactive prototype does: a number
      variable remembers how full it is, a conditional decides whether it's
      happy, and a variable bound to a variant changes its face.
    zh: 拿 Figma 的變數養一隻電子寵物，聽起來不太正經，但用到的東西跟正式的互動原型一模一樣：數字變數記住牠有多飽，條件判斷決定牠開不開心，再把變數綁到元件的 variant 上，臉就會跟著換。
  - en: >-
      Once it works, swap full for a basket count and mood for a form's state
      and you have a prototype that remembers what the user did. Figma's own
      help examples use basket-style variables like itemCount.
    zh: 做完之後，把 full 換成購物車的數量、把 mood 換成表單的狀態，就是一份會記住使用者操作的原型。Figma 說明中心舉的例子，本來就是 itemCount 這類購物車變數。
steps:
  heading:
    en: Doing it in Figma
    zh: 在 Figma 裡這樣做
  items:
    - title:
        en: Create three variables
        zh: 建立三個變數
      body:
        en: >-
          In the Local variables section of the right sidebar, click Open
          variables, then Create variable. Make two number variables, full and
          fun, and one string variable, mood, starting at 2, 2 and normal.
        zh: 在右側的 Local variables 區塊按 Open variables，再按 Create variable，建立兩個數字變數 full 和 fun，以及一個字串變數 mood，初始值分別是 2、2 和 normal。
    - title:
        en: Let mood pick the face
        zh: 讓臉跟著 mood 換
      body:
        en: >-
          Make the pet a component with a variant property called mood, whose
          values are normal, happy and hungry. Select the instance, hover to
          the right of the variant property, click Assign variable and pick
          mood. Whenever mood changes, the instance switches variant.
        zh: 把寵物做成元件，variant 屬性取名 mood，值有 normal、happy、hungry 三種。選取畫面上的實例，滑到 variant 屬性右邊按 Assign variable，選 mood。之後 mood 一變，實例就會換成對應的 variant。
    - title:
        en: 'Feed: Set variable'
        zh: 餵食：Set variable
      body:
        en: >-
          Select the Feed button and add an On click interaction. Set the action
          to Set variable, the target to full and the value to full + 1. Then
          click Add action and set mood to "normal".
        zh: 選取「餵食」按鈕，新增 On click 互動，Action 選 Set variable，Target 選 full，值填 full + 1；再按 Add action，把 mood 設成 "normal"。
    - title:
        en: 'Play: add a conditional'
        zh: 玩耍：加上條件判斷
      body:
        en: >-
          For the Play button, choose Conditional. In If, enter full > 0. When
          it's true, set full to full - 1, fun to fun + 1 and mood to "happy";
          in Else, set mood to "hungry". A hungry pet won't play.
        zh: 「玩耍」按鈕的 Action 選 Conditional，If 填 full > 0。成立時依序把 full 設成 full - 1、fun 設成 fun + 1、mood 設成 "happy"；Else 則把 mood 設成 "hungry"。牠餓了，就不陪你玩了。
sections:
  - heading:
      en: A broken condition turns red
      zh: 寫錯的條件會變紅
    paragraphs:
      - en: >-
          When an expression is invalid, Figma outlines it in red. One easy
          mistake is a string without quotes: mood has to be set to "happy",
          not happy. Numbers take +, -, * and /, comparisons use ==, !=, >, <,
          >= and <=, and you can join conditions with and or or.
        zh: 運算式寫錯的時候，Figma 會用紅框標出來，像是字串忘了加引號：mood 要設成 "happy"，不能只寫 happy。數字可以直接加減乘除，比較用 ==、!=、>、<、>=、<=，也能用 and、or 把幾個條件接起來。
  - heading:
      en: Actions run top to bottom
      zh: 動作會照順序跑
    paragraphs:
      - en: >-
          You can stack as many actions as you like on one trigger, and Figma
          runs them from top to bottom; drag to reorder. So if you want to
          change a number and then check the result in the same click, the Set
          variable has to sit above the Conditional.
        zh: 同一個觸發可以疊無限多個動作，Figma 會由上往下依序執行，拖曳就能調整順序。所以如果想在同一次點擊裡先改數字、再看結果做判斷，Set variable 就要排在 Conditional 前面。
    figure:
      alt:
        en: >-
          Two action orders compared, starting from full = 1: Set variable before the Conditional ends with full 0 and mood hungry; the Conditional first ends with full 0 but mood happy
        zh: >-
          兩種動作順序的比較，按下前 full 是 1：先 Set variable 再 Conditional，結果 full 0、mood hungry；先 Conditional 再 Set variable，結果 full 0，mood 卻是 happy
      caption:
        en: >-
          The same two actions in a different order give a different result.
        zh: >-
          同樣兩個動作，順序一換，結果就不一樣。
  - heading:
      en: Which plans can use it
      zh: 哪些方案能用
    paragraphs:
      - en: >-
          Variables themselves work on every plan, but using variables,
          expressions and conditionals in prototypes needs a Professional,
          Education, Organization, Government or Enterprise plan, plus edit
          access to the file.
        zh: 變數本身所有方案都能用，但要在原型裡用變數、運算式和條件判斷，就得是 Professional、Education、Organization、Government 或 Enterprise 方案，而且要有檔案的編輯權限。
  - heading:
      en: Where to use it
      zh: 適合用在哪些地方
    paragraphs:
      - en: >-
          Whenever a prototype has to remember what someone did,
          variables and conditions come in. Three cases come up most: a
          cart, where tapping plus or minus updates the subtotal and the
          number on the cart icon; a form, where the submit button only
          works once every field is filled in; and settings switches
          like dark mode or notifications, where flipping one changes
          the other screens too.
        zh: 只要原型得「記住」使用者做了什麼，就用得上變數和條件。最常見的有三種：購物車，按加減改數量，小計和購物車上的數字跟著變；表單，每一欄都填好了，送出按鈕才能按；還有深色模式、通知這類設定開關，切換之後，其他畫面也跟著換。
    figure:
      alt:
        en: >-
          Three grey wireframes: a cart where the quantity goes up and down and the subtotal follows; a form whose submit button lights up once every field is filled; a settings page with a dark mode switch and its lower half already dark. The parts bound to variables are outlined with a teal dashed line
        zh: >-
          三個灰色線框：可以加減數量、小計跟著變的購物車；每一欄都填好、送出按鈕亮起來的表單；有深色模式開關、下半部已經變暗的設定頁。綁了變數的地方用藍綠色虛線框起來
      caption:
        en: >-
          Each one has something to remember: a quantity, whether the form is complete, whether a switch is on.
        zh: >-
          三個都有要記住的東西：數量、填完了沒有、開關是開還是關。
playground:
  kind: variables
  heading:
    en: Try it yourself
    zh: 自己動手試試
  intro:
    en: >-
      On the left is a pet running the same rules; on the right are its three
      variables and the button actions. Press Feed or Play and watch the values
      change, which branch of the condition runs, and how the face follows
      mood.
    zh: 左邊是照同一套規則做的電子寵物，右邊是牠的三個變數和兩顆按鈕的動作。按按看「餵食」和「玩耍」，看數字怎麼變、條件跑了哪一段，臉又怎麼跟著 mood 換。
  labels:
    stage:
      en: A virtual pet controlled by variables
      zh: 一隻用變數控制的電子寵物
    petName:
      en: Cubo
      zh: 方方
    feed:
      en: Feed
      zh: 餵食
    play:
      en: Play
      zh: 玩耍
    variables: Variables
    interactions: Interactions
    typeNumber: Number
    typeString: String
    varFull: full
    varFun: fun
    varMood: mood
    moods: normal,happy,hungry
    onClick: On click
    ifWord: If
    elseWord: Else
    reset:
      en: Reset
      zh: 重設
sources:
  - label:
      en: 'Figma Help Center: Use variables in prototypes'
      zh: Figma 說明中心〈Use variables in prototypes〉
    href: 'https://help.figma.com/hc/en-us/articles/14506587589399'
  - label:
      en: 'Figma Help Center: Use expressions in prototypes'
      zh: Figma 說明中心〈Use expressions in prototypes〉
    href: 'https://help.figma.com/hc/en-us/articles/15253194385943'
  - label:
      en: 'Figma Help Center: Multiple actions and conditionals'
      zh: Figma 說明中心〈Multiple actions and conditionals〉
    href: 'https://help.figma.com/hc/en-us/articles/15253220891799'
  - label:
      en: 'Figma Help Center: Guide to variables in Figma'
      zh: Figma 說明中心〈Guide to variables in Figma〉
    href: 'https://help.figma.com/hc/en-us/articles/15339657135383'
---
