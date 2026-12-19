import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { articleCategories } from './lib/blog';
import { projectCategories } from './lib/portfolio';

/*
  會顯示在頁面上的文字：中英對照。

  刻意接受兩種寫法。純字串代表「還沒雙語化」，維持原樣運作；轉成物件之後
  zh 才是選填——沒填就由 t() 退回 en。這樣不需要一次性大遷移，也不會有
  「翻譯做到一半、站台卻開天窗」的空窗期，可以一個欄位一個案例慢慢轉。

  ratio／layout／direction／ctaHref 這些不是給人讀的值，不套用。
  persona 的 name 與 flow 的 step label 也不套用——它們不輸出到頁面，
  只是後台辨識版位用的標籤。
*/
const localized = () =>
  z.union([z.string(), z.object({ en: z.string(), zh: z.string().optional() })]);

/*
  引用外部說明時附上的出處（選填）：連結文字＋網址，顯示在段落文字下方（見 SourceList.astro）。
  一段可能引用不只一個地方，所以用陣列。連結文字照對方頁面的原始標題寫，中文版用〈〉框住篇名。
*/
const sourceRef = z.object({ label: localized(), href: z.url() });

// 案例頁區塊：每個專案依自己的 wireframe 排列不同組合與順序的區塊。
// 區塊一律不帶圖片路徑／檔名，頁面依 sections 出現順序，依序從該專案的圖片資料夾取下一張圖（沒有圖就顯示佔位框）。
const textSectionBlock = z.object({
  type: z.literal('textSection'),
  eyebrow: localized().optional(),
  heading: localized(),
  paragraphs: z.array(localized()),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

const deviceShowcaseBlock = z.object({
  type: z.literal('deviceShowcase'),
  eyebrow: localized().optional(),
  heading: localized().optional(),
  ratio: z.string(),
  alt: localized(),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

const experienceDemoBlock = z.object({
  type: z.literal('experienceDemo'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized(),
  ratio: z.string(),
  alt: localized(),
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
  // stacked：文字在上、圖片在下（預設）；split：文字在左、圖片在右
  // stacked 文上圖下／split 左文右圖／split-reverse 左圖右文
  layout: z.enum(['stacked', 'split', 'split-reverse']).default('stacked'),
});

/*
  對話重播（ChatReplay.astro）的一則訊息。有 date 的是日期分隔，其餘欄位不看。
  shot 為 true 的訊息是一張截圖，用的是這個段落自己依序取到的那張圖，
  所以換截圖照樣是在後台換這個段落的圖，不必另外寫路徑。
*/
const chatMessage = z.object({
  date: localized().optional(),
  from: z.enum(['me', 'them']).optional(),
  text: localized().optional(),
  shot: z.boolean().optional(),
  time: z.string().optional(),
  /* 我方訊息是否顯示「已讀」；對方開始打字的那一刻才浮出來 */
  read: z.boolean().optional(),
  /* 對應段落內文 ①②③④ 的紅色標記編號 */
  marker: z.number().int().positive().optional(),
});

const chatBlock = z.object({
  label: localized(), // 整支手機給螢幕閱讀器的名稱
  contact: localized(), // 標題列的聯絡人名稱
  avatar: localized(), // 對方頭像上的字
  clock: z.string(), // 狀態列時間
  read: localized(), // 「已讀」
  placeholder: localized(), // 輸入框的提示字
  replay: localized(), // 播完後的重播按鈕
  messages: z.array(chatMessage),
});

const featureSplitBlock = z.object({
  type: z.literal('featureSplit'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized(),
  imagePosition: z.enum(['left', 'right']),
  ratio: z.string(),
  alt: localized(),
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
  /* 有填就把圖片那一側換成一支手機，訊息一則一則跳出來 */
  chat: chatBlock.optional(),
  /* 內文引用了外部說明時的出處（選填），顯示在內文下方 */
  sources: z.array(sourceRef).optional(),
});

const featureGridBlock = z.object({
  type: z.literal('featureGrid'),
  eyebrow: localized().optional(),
  heading: localized().optional(),
  // horizontal：欄位並排（預設）；vertical：一欄一列往下排，圖片可以放大；
  // swipe：一次一欄，左右滑切換（例如改版前後：先看改版前，往左滑看改版後）
  direction: z.enum(['horizontal', 'vertical', 'swipe']).default('horizontal'),
  /*
    預設 false：圖片維持原始比例（fit="natural"），不裁切。只有在三欄圖片
    原始比例彼此差太多、並排時高度對不齊的案例才開 true——開了之後這個段落
    改用 fit="cover"，照 column.ratio 裁成統一比例，照片形狀不一也能排整齊。
    是 per-section 的選項，不是全站預設，因為大多數案例的三張圖本來就已經
    原生比例一致，裁了反而平白損失內容。
  */
  uniform: z.boolean().default(false),
  columns: z.array(
    z.object({
      heading: localized(),
      body: localized(),
      ratio: z.string(),
      alt: localized(),
    })
  ),
  /*
    選填，只在 direction: swipe 時有作用：每一張 slide 的標題。有填的話整段變成一個輪播，
    columns 依序平均分給每一張（例如 3 個標題、6 欄 → 每張 2 欄並排），
    用在「好幾組改版前後」這種要一組一組看、又不想每組各佔一整段的內容。
    沒填就是原本的 swipe：一欄一張。
  */
  slides: z.array(localized()).optional(),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
}).refine(
  (block) => !block.slides?.length || block.columns.length % block.slides.length === 0,
  { message: 'featureGrid 的 columns 數量要能被 slides 數量整除（每張 slide 的欄數要一樣）', path: ['columns'] }
);

const imageRowBlock = z.object({
  type: z.literal('imageRow'),
  eyebrow: localized().optional(),
  heading: localized().optional(),
  // horizontal：圖片並排（預設）；vertical：一張一列，圖片可以放大
  direction: z.enum(['horizontal', 'vertical']).default('horizontal'),
  images: z.array(z.object({ ratio: z.string(), alt: localized() })).min(1).max(3),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

// 圖片數量可調：設計師之後增減插畫素材時，把這裡的 count 改成資料夾裡實際的插畫張數即可。
const illustrationGridBlock = z.object({
  type: z.literal('illustrationGrid'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized().optional(),
  count: z.number(),
  alt: localized(),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

const researchFrameworkBlock = z.object({
  type: z.literal('researchFramework'),
  eyebrow: localized().optional(),
  heading: localized(),
  paragraphs: z.array(localized()),
  ratio: z.string(),
  alt: localized(),
  // stacked：文字在上、圖片在下（預設）；split：文字在左、圖片在右
  // stacked 文上圖下／split 左文右圖／split-reverse 左圖右文
  layout: z.enum(['stacked', 'split', 'split-reverse']).default('stacked'),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
  /*
    選填的外部連結（例如 LINE 貼圖的購買頁）：排在段落文字下面，用外框按鈕呈現。
    跟上面的 CTA 分開，是因為一段可能要並列好幾個同等的去處（兩組貼圖各一個），
    CTA 只有一顆、而且是「試試看」那種主要動作。
  */
  links: z.array(z.object({ label: localized(), href: z.url() })).optional(),
});

// Persona 圖本身就是完整的人物看板（姓名、角色、Goals、Needs… 都印在圖上），
// 頁面不再用文字把同樣內容重複一次，所以每個 persona 只需要「一格圖」該有的資訊。
// name 不會輸出到頁面，是後台版位標籤用來辨識「這格是誰」的依據。
const personaBlock = z.object({
  type: z.literal('persona'),
  eyebrow: localized().optional(),
  heading: localized(),
  personas: z.array(
    z.object({
      name: z.string(),
      ratio: z.string(),
      alt: localized(),
    })
  ),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

const designThemesBlock = z.object({
  type: z.literal('designThemes'),
  eyebrow: localized().optional(),
  heading: localized(),
  // 預設 vertical：這一區放的是設計系統規格圖，橫排會讓每張都太小看不清細節。
  // 預設值要跟 image-slots.mjs 的 SECTION_OPTIONS 第一個選項一致。
  direction: z.enum(['vertical', 'horizontal']).default('vertical'),
  /*
    預設 stacked（圖在上、文在下，跟現在一樣）。split 是圖文左右並排，
    每個主題依序交錯左右邊（奇數在左、偶數在右），用的是跟 experienceDemo／
    researchFramework 同一套 layout 命名習慣，後台也用同一套下拉選單元件。
  */
  layout: z.enum(['stacked', 'split', 'carousel']).default('stacked'),
  themes: z.array(
    z.object({
      title: localized(),
      // 不在頁面上呈現，只作為後台版位標籤與 alt 文字，因此選填
      description: localized().optional(),
      /* 說明文字引用了外部說明時的出處（選填），顯示在說明下方 */
      sources: z.array(sourceRef).optional(),
    })
  ),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

const flowBlock = z.object({
  type: z.literal('flow'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized().optional(),
  // horizontal：步驟並排成一列（預設）；vertical：一步一列往下排
  direction: z.enum(['horizontal', 'vertical']).default('horizontal'),
  // 跟 featureGrid 的 uniform 同一套邏輯，見那邊 schema 的註解：預設 false
  // 不裁切；步驟之間圖片原生比例差太多、容器尺寸對不齊時才開 true。
  uniform: z.boolean().default(false),
  steps: z.array(z.object({ label: z.string(), ratio: z.string(), alt: localized() })),
  // 選填 CTA 按鈕：兩個都填才會渲染（見 SectionCta.astro）。
  // 每種段落都支援，後台的「進階設定」可以逐段開關。
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

/*
  資料視覺化輪播：一次一張圖，左右箭頭切換。圖表在 build 時直接畫成 HTML／CSS，
  不需要圖片檔，所以這個區塊不佔圖片版位（見 lib/image-slots.mjs）。

  數值寫在內容裡，中位數、平均這類衍生值由元件算，避免兩邊對不上。
  三種圖型：
    outcomeBars  每列一個任務，堆疊出「獨立完成／需協助／失敗」的人數
    funnel       每列一個階段，「最後有走到」與「獨立走到」疊在一起看流失
    dots         每列一個任務，每位受測者一個點，再標中位數或平均
*/
const vizOutcome = z.enum(['independent', 'assisted', 'failed']);
// 參考線（目標值）。row 填列的 label（例如 T1）就只畫在那一列；不填則每一列都畫。
const vizReference = z.object({ value: z.number(), label: localized(), row: z.string().optional() });
const vizChartBase = {
  title: localized(),
  description: localized(),
  rowHeading: localized(), // 數據表第一欄的欄名，例如「任務」「階段」
  // 選填：這張圖背後的意思與因此要改什麼，顯示在說明下方、加小標題。
  // description 講數據顯示了什麼，insight 講所以呢——兩件事分開寫。
  insight: localized().optional(),
};
const dataVizChart = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('outcomeBars'),
    ...vizChartBase,
    total: z.number(),
    target: vizReference.optional(),
    rows: z.array(
      z.object({
        label: z.string(),
        name: localized(),
        independent: z.number(),
        assisted: z.number(),
        failed: z.number(),
      })
    ),
  }),
  z.object({
    kind: z.literal('funnel'),
    ...vizChartBase,
    total: z.number(),
    reachedLabel: localized(), // 淺色長條：最後有走到（含協助）
    independentLabel: localized(), // 深色長條：獨立走到
    stages: z.array(
      z.object({
        label: localized(),
        reached: z.number(),
        independent: z.number(),
        note: localized().optional(),
      })
    ),
  }),
  z.object({
    kind: z.literal('dots'),
    ...vizChartBase,
    min: z.number(),
    max: z.number(),
    step: z.number(),
    unit: localized(), // 接在數值後面，例如「 秒」「s」
    axisLabel: localized(),
    summary: z.enum(['median', 'mean']),
    summaryLabel: localized(),
    rangeLabel: localized().optional(), // 有填才畫「最快到最慢」的範圍軌道
    reference: vizReference.optional(),
    rows: z.array(
      z.object({
        label: z.string(),
        name: localized(),
        points: z.array(z.object({ who: z.string(), value: z.number(), outcome: vizOutcome.optional() })),
      })
    ),
  }),
]);

const dataVizBlock = z.object({
  type: z.literal('dataViz'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized().optional(),
  // 三種結果的圖例文字，各張圖共用
  outcomes: z.object({ independent: localized(), assisted: localized(), failed: localized() }),
  // 受測者代號對應的描述，用在滑鼠提示與數據表，例如 P2 → 學校採購・手機
  participants: z.array(z.object({ id: z.string(), label: localized() })).default([]),
  charts: z.array(dataVizChart).min(1),
  ctaLabel: localized().optional(),
  ctaHref: z.string().optional(),
});

/*
  限動開屏（StoryFans.astro）：9:16 的限時動態依主題分成幾疊，平常一疊只露出前三張，
  滑過（手機點一下）就攤開成扇形。
  每張限動各佔一個圖片版位，照 cards 由上到下取圖；stack 是這張屬於 stacks 的第幾疊
  （從 0 開始）。同一疊裡排在最前面的那張，就是收起來時擺在最前面的那張；
  看大圖時左右切換也照這個順序。
*/
const storyFansBlock = z.object({
  type: z.literal('storyFans'),
  eyebrow: localized().optional(),
  heading: localized(),
  body: localized().optional(),
  stacks: z.array(z.object({ label: localized() })).min(1),
  cards: z.array(z.object({ stack: z.number().int().min(0), alt: localized() })).min(1),
});

const projectSection = z.discriminatedUnion('type', [
  storyFansBlock,
  textSectionBlock,
  deviceShowcaseBlock,
  experienceDemoBlock,
  featureSplitBlock,
  featureGridBlock,
  imageRowBlock,
  illustrationGridBlock,
  researchFrameworkBlock,
  personaBlock,
  designThemesBlock,
  flowBlock,
  dataVizBlock,
]);

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: localized(),
    /* 作品類型的短標，首頁作品輪播在作品名稱上方用灰色小字顯示（例如「B2B 銷售戰情室」） */
    eyebrow: localized().optional(),
    /* 作品集的分類（平面設計、App 設計、網站設計），只能填 lib/portfolio.ts 列出的 key */
    category: z.enum(projectCategories),
    order: z.number(),
    year: z.string().optional(), // [需確認] live 站未展示年份，待設計師提供
    summary: localized(),
    tags: z.array(z.string()).default([]), // [需確認] live 站卡片未展示 tag，待設計師提供
    ctaLabel: localized().default('More Details'), // Portfolio 卡片上的按鈕文字
    // hero／sections 為新版區塊式案例頁用；尚未依 wireframe 重新拆解的專案先留空，
    // [slug].astro 會 fallback 回舊版簡易版型（標題＋摘要＋單張圖＋Markdown 內文），不讓 build 失敗。
    hero: z
      .object({
        /* 標題下方的一行副標（選填），例如「為國小生量身設計的英語學習工具」。沒填就不顯示 */
        subtitle: localized().optional(),
        ctaLabel: localized(),
        ctaHref: z.string().default('#'), // [需確認] 待設計師提供實際 demo／prototype 連結
      })
      .optional(),
    sections: z.array(projectSection).default([]),
    /*
      更新日誌：案例上線之後陸續加的功能，跟上面的主要段落分開，頁面上預設收合，
      點開才看得到細節圖。每一則裡面用的是同一組段落型別。
      圖片版位接在主要段落之後、同一個資料夾（見 lib/image-slots.mjs）。
      陣列順序就是頁面上的順序，新的一則放最前面。
    */
    changelog: z
      .array(
        z.object({
          date: z.string(), // YYYY-MM-DD，頁面上原樣顯示
          title: localized(),
          summary: localized().optional(),
          sections: z.array(projectSection).default([]),
        })
      )
      .default([]),
  }),
});

/*
  文章（部落格「設計筆記」：工具教學、新消息，也放設計師自己的想法）。

  圖片與影片照案例頁的慣例由資料夾掃描，不寫進內容檔（見 lib/media.ts）：
  src/assets/articles/<slug>/00.* 是主圖，列表卡片與文章開頭共用；01.mp4 是示範影片。
  影片還沒錄好時資料夾裡沒有 01.mp4，文章頁顯示佔位框，建置照常通過。

  列表卡片上的「部分內文」直接取 intro 的第一段，不另外寫一份摘要：
  兩份文字遲早會對不上，而且預覽本來就該是文章真正的開頭。
*/
const articleStep = z.object({
  title: localized(),
  body: localized(),
  /* 對應的 CSS 寫法（選填）：不是每個功能都有直接對應的程式寫法 */
  code: z.string().optional(),
});

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    title: localized(),
    /*
      分類：只能填 lib/blog.ts 的 articleCategories（tutorials 教學、news 新消息、thoughts 想法）。
      顯示名稱在 main-*.json 的 blog.categories，列表卡片與文章頁的日期前面都用它；
      列表頁上方的分類列靠這個欄位篩選。
    */
    category: z.enum(articleCategories),
    /* 刊登日期；同一天刊登的文章再用 order 排先後，數字小的在前 */
    published: z.coerce.date(),
    order: z.number(),
    /* 頭條：列表頁最上面的大版面。沒有任何一篇設為頭條時，排第一的那篇就是頭條 */
    featured: z.boolean().default(false),
    /* 主圖（00 號圖）的替代文字 */
    imageAlt: localized(),
    intro: z.array(localized()).min(1),
    /*
      操作流程：編號步驟，文章頁畫成流程圖。
      steps 和 video 都是選填：教學文才有，新消息、想法這類文章不寫就整段不顯示。
      有寫 video 但資料夾裡還沒有 01.mp4 時，才顯示「示範影片錄製中」的佔位框。
    */
    steps: z.object({ heading: localized(), items: z.array(articleStep).min(1) }).optional(),
    video: z
      .object({
        heading: localized(),
        caption: localized(),
        alt: localized(),
        ratio: z.string().default('16/10'),
      })
      .optional(),
    /*
      說明段落。figure（選填）是放在這段文字下面的圖解：圖片不寫在這裡，
      由 npm run figures 產生 src/assets/articles/<slug>/fig-<段落序號>-<locale>.png（見 lib/media.ts），
      這裡只寫替代文字和圖說。圖還沒產生時顯示佔位框。
    */
    sections: z
      .array(
        z.object({
          heading: localized(),
          paragraphs: z.array(localized()).min(1),
          figure: z.object({ alt: localized(), caption: localized() }).optional(),
        })
      )
      .default([]),
    /*
      「自己動手試試」：文章頁上可以實際操作的示範（見 components/blog/*Playground.astro）。
      kind 決定用哪一種示範；labels 是那個示範用到的所有文字（控制項名稱、按鈕字、假資料），
      元件不寫死文案。選填——沒有互動示範的文章就不顯示這一段。
    */
    playground: z
      .object({
        kind: z.enum(['transform3d', 'components', 'autoLayout', 'pixelArt', 'variables', 'codeLayers', 'glass', 'slots']),
        heading: localized(),
        intro: localized(),
        labels: z.record(z.string(), localized()),
      })
      .optional(),
    /* 文章引用的官方說明，最少一筆，顯示在文末（見 SourceList.astro） */
    sources: z.array(sourceRef).min(1),
  }),
});

const site = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/site' }),
  schema: z.object({
    nav: z.object({
      logo: z.string(),
      links: z.array(z.object({ label: z.string(), href: z.string() })),
      // 案例頁／相簿頁左上角的返回鍵文案
      backLabel: z.string(),
      // 案例頁側邊章節導覽最上方的「回到頂端」
      toTop: z.string(),
      /*
        導覽列右側的「此刻」：設計師所在地的時間與天氣。

        座標跟城市名放在一起，是因為它們講的是同一件事——「Noah 人在哪裡」。
        搬家時只要改這一塊，不必去元件裡找另一個寫死的數字。
        天氣描述給螢幕閱讀器用；畫面上只出現圖示。
      */
      status: z.object({
        city: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        weather: z.object({
          clear: z.string(),
          cloudy: z.string(),
          overcast: z.string(),
          fog: z.string(),
          rain: z.string(),
          snow: z.string(),
          thunder: z.string(),
        }),
      }),
    }),
    /* 案例頁最下方的更新日誌區塊標題 */
    changelog: z.object({ eyebrow: z.string(), heading: z.string() }),
    /* 長段落收合的按鈕文案 */
    readMore: z.object({ more: z.string(), less: z.string() }),
    /* 全螢幕圖片檢視的操作文案 */
    viewer: z.object({
      close: z.string(),
      prev: z.string(),
      next: z.string(),
      hint: z.string(),
    }),
    /* 限動開屏每一疊名稱旁的張數，{n} 換成數字（見 StoryFans.astro） */
    storyFans: z.object({ count: z.string() }),
    /* 案例頁段落下方的「出處」：前面的標籤，以及多個出處之間的分隔（見 SourceList.astro） */
    sources: z.object({ label: z.string(), separator: z.string() }),
    /* 案例頁資料視覺化輪播的操作文案 */
    dataViz: z.object({
      prev: z.string(),
      next: z.string(),
      table: z.string(), // 展開數據表的按鈕
      insight: z.string(), // 每張圖「這代表什麼」段落的小標題
    }),
    marquee: z.object({
      items: z.array(z.string()),
    }),
    footer: z.object({
      copyright: z.string(),
    }),
    home: z.object({
      heroName: z.string(),
      heroTagline: z.string(),
      heroRoles: z.array(z.string()),
      heroQuote: z.string(),
      /* 頂欄下方伸手互動影片的裝飾文字，跟著「錄製中」圖示一起顯示，一句短短的招呼 */
      reachCaption: z.string(),
      aboutHeading: z.string(), // 巨大標題，例如 "About me"
      aboutSubheading: z.string(), // 次標題，例如 "Shaping Intuitive Solutions"
      aboutIntro: z.string(),
      /* About 的第二段：研究主軸。跟 aboutIntro 分開存，版面上是獨立一段 */
      aboutResearch: z.string(),
      /* About 下面的作品影片輪播：段落標題、左右箭頭給螢幕閱讀器唸的名稱 */
      showreelHeading: z.string(),
      showreelPrev: z.string(),
      showreelNext: z.string(),
      beyondGridHeading: z.string(),
      beyondGridParagraphs: z.array(z.string()),
      /*
        格線之外那排旅行照的說明，照順序對應 src/assets/home/hobby-01、02…。
        標題在滑鼠移上去時浮出；點開全螢幕檢視後，底部顯示標題、描述與拍攝日期。
        date 是顯示用的文字（目前只寫年份），不拿來排序。
        筆數比照片少時，多出來的照片沒有說明，照樣顯示、照樣能點開。
      */
      hobbyPhotos: z.array(
        z.object({ title: z.string(), caption: z.string(), date: z.string() })
      ),
      /* 格線之外段落最下面的按鈕，連到藝廊 */
      beyondGridCta: z.string(),
      /* 工作經歷的段落大標題，跟研討會與服務的標題同一層級 */
      experienceHeading: z.string(),
      experience: z.array(
        z.object({ title: z.string(), period: z.string(), description: z.string() })
      ),
      /* 研討會發表與校內外服務，接在工作經歷下面，用同一個 title／period／description 結構 */
      activitiesHeading: z.string(),
      activities: z.array(
        z.object({ title: z.string(), period: z.string(), description: z.string() })
      ),
      connectHeading: z.string(),
      connectIntro: z.array(z.string()),
      connectChannels: z.array(
        z.object({
          icon: z.enum(['email', 'instagram', 'blog']), // 決定圖示，跟 label 顯示文字脫鉤，label 可自由翻譯不影響圖示判斷
          label: z.string(),
          value: z.string(),
          href: z.string(),
        })
      ),
    }),
    portfolio: z.object({
      eyebrow: z.string(),
      headline: z.string(),
      intro: z.string(),
      /* 作品分類的顯示名稱：all 是「全部」，其餘的 key 跟 lib/portfolio.ts 的 projectCategories 一一對應 */
      categories: z.record(z.enum(['all', ...projectCategories]), z.string()),
      /* 作品集分類列給螢幕閱讀器的名稱 */
      categoryNav: z.string(),
    }),
    /*
      文章列表頁與文章頁的固定文案。報頭模仿報紙：大字報頭，下面一列日期與篇數。
      count 與 views 是含 {n} 的句型，數字由頁面代入；觀看次數在載入後才向 /api/views 取得，
      取不到就整個不顯示，不放假的數字。
    */
    blog: z.object({
      masthead: z.string(),
      tagline: z.string(),
      latest: z.string(),
      count: z.string(),
      views: z.string(),
      back: z.string(),
      /* 示範影片還沒放進資料夾時，佔位框上的字 */
      videoPending: z.string(),
      /* 文章分類的顯示名稱：all 是「全部」，其餘的 key 跟 lib/blog.ts 的 articleCategories 一一對應 */
      categories: z.record(z.enum(['all', ...articleCategories]), z.string()),
      /* 列表頁分類列給螢幕閱讀器的名稱 */
      categoryNav: z.string(),
      /*
        文章頁最下面的分享列（見 components/blog/ShareButtons.astro）。
        newTab 接在 LINE／Facebook 的名稱後面給螢幕閱讀器唸。
      */
      share: z.object({
        heading: z.string(),
        line: z.string(),
        facebook: z.string(),
        copy: z.string(),
        newTab: z.string(),
        copied: z.string(),
        copyFailed: z.string(),
      }),
    }),
    /*
      Cookie 與瀏覽器儲存的同意卡片與設定（見 CookieConsent.astro、lib/consent.ts）。
      categories 的 key 固定三種，順序就是設定裡的順序；necessary 一律開啟、不能關。
    */
    consent: z.object({
      title: z.string(),
      body: z.string(),
      acceptAll: z.string(),
      necessaryOnly: z.string(),
      settings: z.string(),
      settingsTitle: z.string(),
      settingsIntro: z.string(),
      save: z.string(),
      footerLink: z.string(),
      categories: z.array(
        z.object({
          key: z.enum(['necessary', 'functional', 'statistics']),
          title: z.string(),
          description: z.string(),
        })
      ),
    }),
    projectQuote: z.object({
      quote: z.string(),
      name: z.string(),
      tagline: z.string(),
    }),
    gallery: z.object({
      /*
        Gallery 整區的開關，後台「Gallery（相片集頁）」第一列的勾選框就是改這個值。
        關掉時：導覽列與首頁「逛逛藝廊」按鈕不出現，Gallery 與相簿的網址導回首頁，
        sitemap 也不列。相片與文案都留著，打開再發布就恢復。
        沒填視為開啟——這個欄位是後來才加的，舊內容檔不該因此建置失敗。
      */
      enabled: z.boolean().default(true),
      eyebrow: z.string(),
      headline: z.string(),
      intro: z.string(),
      albums: z.array(
        z.object({
          // 相簿內頁自己的引言與說明。選填——沒填就沿用藝廊首頁那一組，
          // 不會讓頁面開天窗，但填了才不會每個相簿都顯示同一段介紹全部相簿的文字。
          eyebrow: z.string().optional(),
          intro: z.string().optional(),
          slug: z.string(),
          title: z.string(),
          dateLabel: z.string(),
        })
      ),
      // Germany 在主頁是直接內嵌整組相片（非封面卡+連結），但同時也有自己的獨立相簿頁，
      // 所以一樣帶 slug，跟 albums 一起餵給 [slug].astro 的 getStaticPaths。
      germany: z.object({
          eyebrow: z.string().optional(),
          intro: z.string().optional(),
        slug: z.string(),
        title: z.string(),
        dateLabel: z.string(),
      }),
      // [需確認] heading/body/ctaLabel/ctaHref 四項在參考稿裡是範本沒填的佔位文案（"This outstanding
      // object" / "A description explains a little bit more." / "Call to action"），先照抄英文原文
      // 並附上中文暫譯，待設計師提供正式內容與連結後更新。
      cta: z.object({
        heading: z.string(),
        body: z.string(),
        /*
          網站文案本來就是 main-en.json / main-zh.json 分檔，
          欄位不需要再套一層中英對照——那是案例頁（單檔雙語）才需要的。
        */
        ctaLabel: z.string(),
        ctaHref: z.string().default('#'),
      }),
    }),
  }),
});

export const collections = { projects, articles, site };
