// 本機專用的小型後台伺服器 —— 只給 /admin 這個自訂管理介面用，正式網站不會載入這支程式。
// 管三種素材：
//   /api/collections/gallery/:slug   Gallery 三個相簿（編號序列）
//   /api/collections/projects/:slug  Portfolio 五個 case study（編號序列，對應 content.config.ts 的 sections）
//   /api/page-images                 Home／Gallery／Portfolio 的固定命名圖片（hero / avatar / about…）
//   /api/home/sets/:set              Home 上數量可變的圖組（hobby = Beyond the Grid 生活照）
//   /api/projects/:slug/sections     案例頁的段落結構（新增／刪除段落、段落內加減項目）
//   /api/projects/:slug/changelog    案例頁的更新日誌（新增／刪除／排序每一則，及每一則裡的段落）
import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSize } from 'image-size';
import matter from 'gray-matter';
import crypto from 'node:crypto';
import {
  getImageSlots, SECTION_META, SECTION_OPTIONS, describeSection, sectionItemCount, plain,
  createSection, addSectionItem, removeSectionItem, sectionTypeOptions, CTA_DEFAULT,
  createChangelogEntry, slotKey, MAIN_GROUP, changelogGroup,
} from '../src/lib/image-slots.mjs';
import { snapshotBefore, pendingUndo, restoreLast, clearUndo } from './undo.mjs';
import {
  CONTENT_PATHS, changedFiles, outsideFiles, buildMessage,
  validateBuild, remoteBehind, commitAndPush,
} from '../scripts/publish-core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const GALLERY_DIR = path.join(ROOT, 'src/assets/gallery');
const PROJECTS_ASSET_DIR = path.join(ROOT, 'src/assets/projects');
const PROJECTS_CONTENT_DIR = path.join(ROOT, 'src/content/projects');
const HOME_DIR = path.join(ROOT, 'src/assets/home');
const PORTFOLIO_DIR = path.join(ROOT, 'src/assets/portfolio');
const ADMIN_UI_DIR = path.join(ROOT, 'admin-ui');
const SITE_CONTENT_DIR = path.join(ROOT, 'src/content/site');
const SITE_EN = path.join(SITE_CONTENT_DIR, 'main-en.json');
const SITE_ZH = path.join(SITE_CONTENT_DIR, 'main-zh.json');

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
// 目前只有首頁的伸手互動影片這一個位置用得到，先開一個小集合，不是通用影片上傳。
const VIDEO_EXT = new Set(['.mp4']);
// slot 沒標 kind 就當圖片位置——原本清單全部都是圖，補這個 helper 之後舊 slot 不用逐一補 kind。
const slotExtSet = (slot) => (slot.kind === 'video' ? VIDEO_EXT : IMAGE_EXT);
/*
  頁面上「位置固定、用語意檔名」的圖片（或影片）：一個蘿蔔一個坑，換檔就是覆蓋
  同一個檔名，跟相簿／案例頁那種編號序列不同（那些靠檔名編號決定順序與版位）。

  以前這份清單只有 Home 一組，Gallery 與 Portfolio 的頁面大圖只能手動把檔案丟進
  資料夾，後台看不到也換不了——同樣是「頁面上的一張固定圖」，卻有兩套規則。
  集中成一份之後，新增頁面圖片只要在這裡加一行。
*/
const PAGE_IMAGES = {
  home: {
    label: 'Home 首頁',
    dir: HOME_DIR,
    urlBase: '/home-src',
    slots: [
      { name: 'hero', label: 'Hero（首頁最上方全身照）' },
      { name: 'avatar', label: 'Avatar（引言旁的圓形頭像）' },
      { name: 'about', label: 'About（About me 區塊照片）' },
      /*
        捲動控制播放位置，所以要先轉成「每一幀都是 keyframe」再上傳（ffmpeg -g 1），
        不然捲動時會頓、倒退更明顯——後台不會幫忙轉檔，上傳前自己處理好。
      */
      { name: 'character-reach', label: 'Reach 影片（頂欄下方的伸手互動）', kind: 'video' },
      { name: 'character-reach-poster', label: 'Reach 影片封面（影片載入前／減少動態時顯示的靜態幀）' },
    ],
  },
  gallery: {
    label: 'Gallery 相片集',
    dir: GALLERY_DIR,
    urlBase: '/gallery-src',
    slots: [
      { name: 'hero', label: 'Hero（相片集大圖）', note: '相簿內頁也用同一張，換了兩邊會一起變' },
      { name: 'cta-avatar', label: 'CTA 頭像（頁尾聯絡區）' },
    ],
  },
  portfolio: {
    label: 'Portfolio 作品集',
    dir: PORTFOLIO_DIR,
    urlBase: '/portfolio-src',
    slots: [{ name: 'hero', label: 'Hero（作品集大圖）' }],
  },
};
// Home 上數量可變的圖組：網站端用 getHomeImageSet(prefix) 依檔名排序取用，
// 所以檔名一律是 <prefix>-NN，可以隨時追加。
const HOME_SETS = { hobby: 'Beyond the Grid（生活照）' };

const COLLECTIONS = {
  gallery: { dir: GALLERY_DIR, urlBase: '/gallery-src' },
  projects: { dir: PROJECTS_ASSET_DIR, urlBase: '/projects-src' },
};

const app = express();
app.use(cors());
app.use(express.json());

// ---------- 復原上一步 ----------

/*
  把每個會寫檔的端點包一層：執行之前先拍快照（見 undo.mjs）。

  快照拍不起來就不執行這一步——寧可讓操作當場失敗，也不要做了一件救不回來的事，
  那正好是這個功能要防的情況。
*/
function undoable(resolve) {
  return async (req, res, next) => {
    let plan;
    try {
      plan = resolve(req);
    } catch {
      // 參數本身就不合法（slug 不存在、locale 打錯之類），交給端點自己回錯誤。
      // 這種請求不會寫到檔案，沒有東西需要快照。
      return next();
    }

    try {
      await snapshotBefore(plan.label, plan.targets);
    } catch (err) {
      await clearUndo().catch(() => {});
      return res.status(500).json({ error: `無法建立復原快照，這一步沒有執行：${err.message || err}` });
    }
    next();
  };
}

/*
  案例頁的一步可能同時動到 md（段落結構、文案）與圖片資料夾（新增／刪除／重新編號），
  兩邊要一起拍。只拍其中一邊的話，復原後 md 說有五個版位、資料夾裡卻是四張圖，
  等於還原出一個原本不存在的狀態。
*/
const projectTargets = (slug) => [
  { kind: 'file', path: projectFilePath(slug) },
  { kind: 'dir', path: path.join(PROJECTS_ASSET_DIR, slug) },
];

const collectionTargets = (type, slug) => [{ kind: 'dir', path: slugDir(type, slug) }];

const pageImageTargets = (page) => {
  const group = PAGE_IMAGES[page];
  if (!group) throw new Error(`unknown page: ${page}`);
  return [{ kind: 'dir', path: group.dir }];
};

/*
  正式站台的網址。用正則從 astro.config.mjs 讀，而不是 import 那支設定檔——
  import 會把 Astro 的整條 plugin 鏈拉進這個後台行程，為了一個字串不值得。
  也不寫死在後台：綁自訂網域時只改 astro.config.mjs 一個地方。
*/
async function siteUrl() {
  try {
    const raw = await fs.readFile(path.join(ROOT, 'astro.config.mjs'), 'utf-8');
    return raw.match(/site:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
  } catch {
    return null;
  }
}

app.get('/api/site-url', async (req, res) => {
  res.json({ url: await siteUrl() });
});

app.get('/api/history', async (req, res) => {
  try {
    res.json(await pendingUndo());
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/undo', async (req, res) => {
  try {
    res.json({ ok: true, ...(await restoreLast()) });
  } catch (err) {
    res.status(400).json({ error: String(err.message || err) });
  }
});

function collectionOf(type) {
  const c = COLLECTIONS[type];
  if (!c) throw new Error(`unknown collection type: ${type}`);
  return c;
}

function slugDir(type, slug) {
  const { dir } = collectionOf(type);
  const resolved = path.join(dir, slug);
  if (!resolved.startsWith(dir)) throw new Error('invalid slug');
  return resolved;
}

async function describeFile(full, urlPath) {
  const [stat, buf] = await Promise.all([fs.stat(full), fs.readFile(full)]);
  let dims = { width: null, height: null };
  try {
    const s = imageSize(buf);
    dims = { width: s.width, height: s.height };
  } catch {
    // 讀不出尺寸就留 null，前端顯示「—」
  }
  return {
    filename: path.basename(full),
    url: urlPath,
    sizeBytes: stat.size,
    width: dims.width,
    height: dims.height,
    // rename（拖拉排序／互換位置）不會動到 birthtime/mtime，比較適合當「上傳日期」判斷依據。
    uploadedAt: stat.birthtime.toISOString(),
    modifiedAt: stat.mtime.toISOString(),
  };
}

async function listSlugImages(type, slug) {
  const { urlBase } = collectionOf(type);
  const dir = slugDir(type, slug);
  const entries = (await fs.readdir(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase())).sort();
  const images = await Promise.all(
    entries.map((filename) => describeFile(path.join(dir, filename), `${urlBase}/${slug}/${filename}`))
  );

  if (type === 'projects') {
    const { slots, sections, changelog } = await describeProject(slug).catch(() => ({
      slots: [],
      sections: [],
      changelog: [],
    }));
    const labels = slots.map((s) => s.label);
    // 版位以「檔名編號」對應，不是陣列位置：刪掉中間某張圖後陣列會塌陷，
    // 用位置配對會讓後面的圖全部套到前一格的標籤，看起來就像圖片往前遞補。
    images.forEach((img) => {
      const base = path.basename(img.filename, path.extname(img.filename));
      const idx = /^\d+$/.test(base) ? Number(base) : null;
      img.slotIndex = idx;
      img.slotLabel = idx === null ? null : labels[idx] ?? null;
    });
    return { images, requiredSlots: slots.length, slotLabels: labels, slots, sections, changelog };
  }
  return { images, requiredSlots: null, slotLabels: null, slots: null, sections: null, changelog: null };
}

// 版位規則的唯一來源在 src/lib/image-slots.mjs，渲染端 (ProjectDetail.astro)
// 讀的是同一支，後台不再自行維護一份，避免兩邊悄悄失去同步。
async function describeProject(slug) {
  const raw = await fs.readFile(projectFilePath(slug), 'utf-8');
  const { data } = matter(raw);
  return {
    data,
    slots: getImageSlots(data),
    sections: summarizeSections(data),
    changelog: summarizeChangelog(data),
  };
}

// 後台段落卡片需要的資訊：標題、這個段落能不能再加一項、加的是圖還是字。
// 能不能加是 schema 決定的（例如 Image Row 最多三張、Feature Split 版型固定一張），
// 由 SECTION_META 統一回答，後台不自己判斷型別。
function summarizeSections(data) {
  return summarizeSectionList(data.sections || [], 'sections');
}

/*
  更新日誌每一則的摘要，結構跟主要段落一樣，只是多了日期與標題。
  apiBase 是這一組段落的 API 路徑片段，前端照著組網址，不必自己判斷是主要段落還是第幾則日誌。
*/
function summarizeChangelog(data) {
  return (data.changelog || []).map((entry, index) => ({
    index,
    date: entry.date ?? '',
    title: plain(entry.title),
    sections: summarizeSectionList(entry.sections || [], `changelog/${index}/sections`),
  }));
}

function summarizeSectionList(sections, apiBase) {
  return sections.map((section, index) => {
    const meta = SECTION_META[section.type];
    const list = meta?.list ?? null;
    const count = sectionItemCount(section);
    return {
      index,
      apiBase,
      type: section.type,
      title: describeSection(section, index),
      list: list
        ? {
            kind: list.kind, // 'image' = 加一項就多一格圖；'text' = 純文字，不佔版位
            label: list.label,
            count,
            canAdd: list.max == null || count < list.max,
            canRemove: count > (list.min ?? 0),
            items: list.kind === 'text' ? textItemPreviews(section, list) : null,
          }
        : null,
    };
  });
}

// 文字型清單在後台段落卡片上只顯示摘要（實際文案編輯在 Content 頁），
// 但要看得出哪一項是哪一項，否則不知道自己按的「移除」會拿掉哪一段。
function textItemPreviews(section, list) {
  return (section[list.key] || []).map((item) => {
    /*
      plain(item) 要放在最前面：中英對照的欄位本身就是 { en, zh }，
      例如 paragraphs 的每一項。只找 item.title / name / label 的話，
      這種項目三個都是 undefined，預覽會整排變空白。
    */
    const text = plain(item) || plain(item.title) || plain(item.name) || plain(item.label);
    return text.length > 60 ? `${text.slice(0, 60)}…` : text;
  });
}

// 完整版位資訊（含所屬段落），供 Content 分頁以段落為單位分組顯示圖片。
// 一樣讀 src/lib/image-slots.mjs，不另外算一套。
/*
  新增案例頁。可以指定一個既有案例當模板：沿用它的段落組成（有哪些區塊、
  每個區塊有幾欄／幾步／幾個主題），但所有文字重設為待填佔位字。

  刻意不複製文案：模板的用途是「版面骨架一致」，把別的作品的描述整段搬過來，
  很容易在還沒改完的情況下就發布出去。圖片同理不複製，新案例從空的開始。
*/
app.post(
  '/api/projects',
  undoable((req) => ({
    label: `新增案例「${req.body?.slug}」`,
    targets: projectTargets(String(req.body?.slug ?? '')),
  })),
  async (req, res) => {
  try {
    const { slug, title, template } = req.body || {};

    if (!/^[a-z0-9][a-z0-9-]*$/.test(String(slug || ''))) {
      return res.status(400).json({ error: 'slug 只能用小寫英數與連字號，且不可用連字號開頭' });
    }
    if (!String(title || '').trim()) {
      return res.status(400).json({ error: '請填標題' });
    }

    const file = projectFilePath(slug);
    if (await fs.access(file).then(() => true).catch(() => false)) {
      return res.status(409).json({ error: `${slug} 已經存在` });
    }

    // order 接在現有案例之後
    const existing = (await fs.readdir(PROJECTS_CONTENT_DIR)).filter((f) => f.endsWith('.md'));
    let maxOrder = 0;
    for (const f of existing) {
      const { data } = matter(await fs.readFile(path.join(PROJECTS_CONTENT_DIR, f), 'utf-8'));
      maxOrder = Math.max(maxOrder, Number(data.order) || 0);
    }

    let sections = [];
    if (template && template !== 'blank') {
      const tplFile = projectFilePath(template);
      const { data: tpl } = matter(await fs.readFile(tplFile, 'utf-8'));
      sections = (tpl.sections || []).map((sec) => cloneSectionAsTemplate(sec));
    }

    /*
      文字欄位一律用 { en } 的中英對照形狀，跟既有案例一致。schema 雖然也接受
      純字串（那是為了讓遷移可以逐步進行），但新建的案例沒有理由停在舊形狀——
      不然後台編輯時這一個案例沒有中文欄位可以填，其他四個有。
    */
    const data = {
      title: { en: String(title).trim() },
      order: maxOrder + 1,
      summary: { en: '[需確認] 案例摘要，待補' },
      ctaLabel: { en: 'More Details' },
      tags: [],
      hero: { subtitle: { en: '[需確認] 一句話副標，待補' }, ctaLabel: { en: 'Try it out' }, ctaHref: '#' },
      sections,
    };

    await fs.writeFile(file, matter.stringify('', data), 'utf-8');
    await fs.mkdir(path.join(PROJECTS_ASSET_DIR, slug), { recursive: true });
    await fs.writeFile(path.join(PROJECTS_ASSET_DIR, slug, '.gitkeep'), '');

    res.json({ ok: true, slug, sections: sections.length });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

/**
 * 依模板複製單一段落：保留型別與清單長度（幾欄、幾步、幾個主題），
 * 文字一律換成待填佔位字，ratio 這類版型設定則沿用。
 */
function cloneSectionAsTemplate(sec) {
  const meta = SECTION_META[sec.type];
  if (!meta) return { ...sec };

  const fresh = meta.create();
  const list = meta.list;

  // 清單型區塊：把項目數補到跟模板一樣多，內容用該型別自己的空白項目
  if (list && Array.isArray(sec[list.key])) {
    if (list.counter) {
      fresh[list.key] = sec[list.key];
    } else {
      fresh[list.key] = sec[list.key].map(() => (list.create ? list.create() : {}));
    }
  } else if (list && list.counter && sec[list.key] != null) {
    fresh[list.key] = sec[list.key];
  }

  // 版型設定沿用模板，這些不是文案
  for (const k of ['ratio', 'imagePosition', 'layout', 'direction', 'count']) {
    if (sec[k] !== undefined) fresh[k] = sec[k];
  }

  return fresh;
}

app.get('/api/projects/:slug/slots', async (req, res) => {
  try {
    const raw = await fs.readFile(projectFilePath(req.params.slug), 'utf-8');
    const { data } = matter(raw);
    res.json(getImageSlots(data));
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 各段落型別支援的版型選項，後台據此渲染下拉選單（即使 .md 裡還沒有該欄位）
app.get('/api/section-options', (req, res) => res.json(SECTION_OPTIONS));

app.get('/api/collections/gallery', async (req, res) => {
  try {
    const site = JSON.parse(await fs.readFile(SITE_EN, 'utf-8'));
    const { albums, germany } = site.gallery;
    res.json([...albums.map((a) => ({ slug: a.slug, title: a.title })), { slug: germany.slug, title: germany.title }]);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get('/api/collections/projects', async (req, res) => {
  try {
    const files = (await fs.readdir(PROJECTS_CONTENT_DIR)).filter((f) => f.endsWith('.md'));
    const projects = await Promise.all(
      files.map(async (file) => {
        const raw = await fs.readFile(path.join(PROJECTS_CONTENT_DIR, file), 'utf-8');
        const { data } = matter(raw);
        return { slug: file.replace(/\.md$/, ''), title: plain(data.title), order: data.order ?? 999 };
      })
    );
    projects.sort((a, b) => a.order - b.order);
    res.json(projects.map(({ slug, title }) => ({ slug, title })));
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

function projectFilePath(slug) {
  const resolved = path.join(PROJECTS_CONTENT_DIR, `${slug}.md`);
  if (!resolved.startsWith(PROJECTS_CONTENT_DIR)) throw new Error('invalid slug');
  return resolved;
}

/*
  內容的「版本」＝整個檔案的雜湊。後台讀走時記下版本，寫回時帶上；
  對不起來就代表檔案在這期間被別的地方改過（另一個分頁、直接編輯檔案、
  或段落 API 自己改寫），這時候寧可擋下來，也不要拿舊資料把人家的修改蓋掉。
*/
function contentVersion(raw) {
  return crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12);
}

app.get('/api/projects/:slug/content', async (req, res) => {
  try {
    const raw = await fs.readFile(projectFilePath(req.params.slug), 'utf-8');
    res.json({ version: contentVersion(raw), data: matter(raw).data });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// body 是整份 frontmatter 物件，寫回時保留原本的 markdown 內文（目前案例頁都用 sections
// 版型，內文本身沒有實際顯示在頁面上，但還是原樣保留，不憑空清空）。
app.put(
  '/api/projects/:slug/content',
  undoable((req) => ({ label: `編輯案例文案（${req.params.slug}）`, targets: projectTargets(req.params.slug) })),
  async (req, res) => {
  try {
    const file = projectFilePath(req.params.slug);
    const raw = await fs.readFile(file, 'utf-8');
    const { version, data } = req.body ?? {};
    if (!data) return res.status(400).json({ error: 'missing data' });

    const current = contentVersion(raw);
    if (version !== current) {
      return res.status(409).json({
        error: `「${req.params.slug}」的內容在你開啟之後被改過了，這次沒有寫入。請重新載入這一頁再存，否則會蓋掉那些改動。`,
      });
    }

    const { content } = matter(raw);
    await fs.writeFile(file, matter.stringify(content, data), 'utf-8');
    const next = await fs.readFile(file, 'utf-8');
    res.json({ ok: true, version: contentVersion(next) });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ---------- 案例頁的段落結構（新增／刪除段落、段落內加減項目） ----------
//
// 這些動作都會改變「版位的數量與順序」，所以一定要連帶把圖片檔案重新編號：
// 檔名編號就是版位編號，只改 md 不改檔名的話，改動點之後的圖會整串錯位，
// 而且不會有任何錯誤訊息，只會默默把圖放到別的區塊去。兩件事因此綁在同一個流程裡。

app.get('/api/section-types', (req, res) => res.json(sectionTypeOptions()));

// 後台把段落的 CTA 打開時要填什麼，由 image-slots.mjs 決定，後台不自己寫一份
app.get('/api/cta-default', (req, res) => res.json(CTA_DEFAULT));

/**
 * 算出「新版位 → 舊版位」的對照表，用來決定哪個檔案要改成哪個編號。
 * null 代表這一格沒有對應的舊圖（新加的段落／新加的項目），維持空著。
 *
 * 對照的依據是「哪個群組、哪個段落的第幾格」（見 image-slots.mjs 的 slotKey），
 * 不是版位編號本身 —— 編號會因為前面插入或刪除而整串位移，拿它比對等於沒比對。
 * 更新日誌的版位接在主要段落後面，主要段落一增減，日誌的圖也要靠這張表跟著搬。
 *
 * @param {Record<string, any>} opts
 *   group           這次動到的是哪一組段落（main 或 changelog:n）
 *   sectionMap      該組裡：新段落索引 → 舊段落索引（-1 表示這是全新的段落）
 *   changedSection  這次動到的舊段落索引（只有段落內加減項目才需要）
 *   itemMap         該段落內：新的第幾格 → 舊的第幾格（null 表示新格子）
 *   entryMap        更新日誌：新的第幾則 → 舊的第幾則（-1 表示新的一則）
 */
function buildSlotOrigin(
  oldData,
  nextData,
  { group = MAIN_GROUP, sectionMap = null, changedSection = null, itemMap = null, entryMap = null }
) {
  const oldIndexByKey = new Map(getImageSlots(oldData).map((slot) => [slotKey(slot), slot.index]));
  const lookup = (g, section, inSection) => oldIndexByKey.get(`${g}:${section}:${inSection}`) ?? null;

  return getImageSlots(nextData).map((slot) => {
    let oldGroup = slot.group;
    if (entryMap && slot.entryIndex !== undefined) {
      const oldEntry = entryMap[slot.entryIndex];
      if (oldEntry == null || oldEntry < 0) return null;
      oldGroup = changelogGroup(oldEntry);
    }

    // 不是這次動到的那一組（或是 hero）：段落與格子都沒變，只是編號可能位移
    if (slot.group !== group || slot.sectionIndex === -1 || !sectionMap) {
      return lookup(oldGroup, slot.sectionIndex, slot.slotInSection ?? 0);
    }

    const oldSection = sectionMap[slot.sectionIndex];
    if (oldSection == null || oldSection < 0) return null;
    const inSection =
      oldSection === changedSection && itemMap ? itemMap[slot.slotInSection] : slot.slotInSection;
    if (inSection == null) return null;
    return lookup(group, oldSection, inSection);
  });
}

/** 依對照表算出要改哪些檔名、刪哪些檔案；只計算不執行，讓錯誤在動手前就浮現。 */
async function planRenumber(slug, oldData, slotOrigin) {
  const dir = slugDir('projects', slug);
  const files = (await fs.readdir(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()));
  const byIndex = new Map();
  for (const f of files) {
    const base = path.basename(f, path.extname(f));
    if (/^\d+$/.test(base)) byIndex.set(Number(base), f);
  }

  const oldSlotCount = getImageSlots(oldData).length;
  const renames = [];
  const kept = new Set();

  slotOrigin.forEach((origin, newIndex) => {
    if (origin == null) return;
    kept.add(origin);
    const from = byIndex.get(origin);
    if (!from) return; // 這一格本來就沒上傳圖，維持空著
    const to = `${String(newIndex).padStart(2, '0')}${path.extname(from).toLowerCase()}`;
    if (from !== to) renames.push({ from, to });
  });

  // 編號超出版位範圍的圖片（使用者自己多上傳的）一律排在最後一格之後，
  // 不讓它們跟重新編號後的版位撞名而被悄悄覆蓋掉。
  [...byIndex.keys()]
    .filter((i) => i >= oldSlotCount)
    .sort((a, b) => a - b)
    .forEach((oldIndex, n) => {
      const from = byIndex.get(oldIndex);
      const to = `${String(slotOrigin.length + n).padStart(2, '0')}${path.extname(from).toLowerCase()}`;
      if (from !== to) renames.push({ from, to });
    });

  // 只刪「版位整個被拿掉」的圖（刪段落、刪項目）；範圍外的多餘圖片不動它們。
  const removals = [];
  for (const [index, filename] of byIndex) {
    if (index < oldSlotCount && !kept.has(index)) removals.push(filename);
  }

  return { dir, renames, removals };
}

async function executeRenumber({ dir, renames, removals }) {
  for (const f of removals) await fs.unlink(path.join(dir, f)).catch(() => {});
  // 先全部改成不會撞名的暫存檔名，再改成最終編號，避免排列過程中互相覆蓋
  const temps = renames.map((r, i) => `__tmp_${i}__${r.from}`);
  for (let i = 0; i < renames.length; i++) {
    await fs.rename(path.join(dir, renames[i].from), path.join(dir, temps[i]));
  }
  for (let i = 0; i < renames.length; i++) {
    await fs.rename(path.join(dir, temps[i]), path.join(dir, renames[i].to));
  }
}

/**
 * 套用一次段落結構變更：mutate 回傳新的 frontmatter 與版位對照，
 * 這裡負責把 md 與圖片檔名一起更新。
 * 會丟錯的檢查（型別不認得、超過上限、段落不存在）都發生在 mutate 與 planRenumber 裡，
 * 也就是還沒動到任何檔案之前。
 */
async function applySectionChange(slug, mutate) {
  const file = projectFilePath(slug);
  const raw = await fs.readFile(file, 'utf-8');
  const { data, content } = matter(raw);

  const { nextData, slotOrigin } = mutate(data);
  const plan = await planRenumber(slug, data, slotOrigin);

  await fs.writeFile(file, matter.stringify(content, nextData), 'utf-8');
  await executeRenumber(plan);
  return { renamed: plan.renames.length, deleted: plan.removals.length };
}

/*
  一組段落在 frontmatter 裡的位置。主要段落是 data.sections，更新日誌第 n 則是
  data.changelog[n].sections；兩者的段落操作完全一樣，差別只在讀寫哪裡、版位屬於哪一組。
*/
const mainScope = () => ({
  label: '段落',
  group: MAIN_GROUP,
  get: (data) => data.sections || [],
  set: (data, sections) => ({ ...data, sections }),
});

function changelogEntries(data, raw) {
  const list = data.changelog || [];
  const index = Number(raw);
  if (!Number.isInteger(index) || index < 0 || index >= list.length) {
    throw new Error(`第 ${Number(raw) + 1} 則更新日誌不存在`);
  }
  return { list, index };
}

const changelogScope = (raw) => ({
  label: `更新日誌第 ${Number(raw) + 1} 則的段落`,
  group: changelogGroup(Number(raw)),
  get: (data) => {
    const { list, index } = changelogEntries(data, raw);
    return list[index].sections || [];
  },
  set: (data, sections) => {
    const { list, index } = changelogEntries(data, raw);
    const next = [...list];
    next[index] = { ...next[index], sections };
    return { ...data, changelog: next };
  },
});

function sectionAt(sections, raw) {
  const index = Number(raw);
  if (!Number.isInteger(index) || index < 0 || index >= sections.length) {
    throw new Error(`第 ${raw} 個段落不存在`);
  }
  return index;
}

/**
 * 一組段落的五個結構動作（新增／刪除段落、排序、段落內加減項目）。
 * 主要段落與每一則更新日誌共用同一套，只差在網址與 scope。
 *
 * @param {string} base  例如 '/api/projects/:slug/sections'
 * @param {(req: any) => ReturnType<typeof mainScope>} scopeOf
 */
function registerSectionRoutes(base, scopeOf) {
  const guard = (verb) =>
    undoable((req) => ({
      label: `${verb}（${req.params.slug}，${scopeOf(req).label}）`,
      targets: projectTargets(req.params.slug),
    }));

  const run = (mutate) => async (req, res) => {
    try {
      const scope = scopeOf(req);
      const result = await applySectionChange(req.params.slug, (data) => mutate(req, scope, data));
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: String(err.message || err) });
    }
  };

  /*
    調整段落順序。段落一移動，版位編號就跟著變，如果圖檔留在原編號，
    圖片就會跑到別的段落去——所以走跟增刪段落同一套重新編號，讓每個段落帶著自己的圖走。
    body: { from, to }
  */
  app.put(
    `${base}/reorder`,
    guard('調整段落順序'),
    run((req, scope, data) => {
      const all = scope.get(data);
      const { from, to } = req.body || {};
      if (![from, to].every((n) => Number.isInteger(n) && n >= 0 && n < all.length)) {
        throw new Error('invalid index');
      }
      const order = all.map((_, i) => i);
      order.splice(to, 0, order.splice(from, 1)[0]);
      const nextData = scope.set(data, order.map((i) => all[i]));
      return { nextData, slotOrigin: buildSlotOrigin(data, nextData, { group: scope.group, sectionMap: order }) };
    })
  );

  // body: { type: 'featureGrid', at?: 3 } —— at 省略時加在最後
  app.post(
    base,
    guard('新增段落'),
    run((req, scope, data) => {
      const sections = [...scope.get(data)];
      const at = Number.isInteger(req.body?.at)
        ? Math.max(0, Math.min(req.body.at, sections.length))
        : sections.length;
      sections.splice(at, 0, createSection(req.body?.type));

      const nextData = scope.set(data, sections);
      const sectionMap = sections.map((_, i) => (i < at ? i : i === at ? -1 : i - 1));
      return { nextData, slotOrigin: buildSlotOrigin(data, nextData, { group: scope.group, sectionMap }) };
    })
  );

  // 刪段落會連同該段落的圖片檔一起刪掉：那些圖已經沒有任何版位能放，留著只會變成孤兒檔案。
  app.delete(
    `${base}/:index`,
    guard('刪除段落'),
    run((req, scope, data) => {
      const all = scope.get(data);
      const index = sectionAt(all, req.params.index);
      const sections = all.filter((_, i) => i !== index);

      const nextData = scope.set(data, sections);
      const sectionMap = sections.map((_, i) => (i < index ? i : i + 1));
      return { nextData, slotOrigin: buildSlotOrigin(data, nextData, { group: scope.group, sectionMap }) };
    })
  );

  // 往段落的可重複清單加一項：圖片型清單會多一個空版位，文字型清單只是多一段 [需確認] 文字。
  app.post(
    `${base}/:index/items`,
    guard('段落內新增一項'),
    run((req, scope, data) => {
      const all = scope.get(data);
      const index = sectionAt(all, req.params.index);
      const before = sectionItemCount(all[index]);
      const sections = [...all];
      sections[index] = addSectionItem(all[index]);

      const nextData = scope.set(data, sections);
      const list = SECTION_META[all[index].type]?.list;
      // 文字型清單不佔版位，版位順序完全沒變，不需要 itemMap
      const itemMap =
        list?.kind === 'image' ? Array.from({ length: before + 1 }, (_, i) => (i < before ? i : null)) : null;
      return {
        nextData,
        slotOrigin: buildSlotOrigin(data, nextData, {
          group: scope.group,
          sectionMap: sections.map((_, i) => i),
          changedSection: index,
          itemMap,
        }),
      };
    })
  );

  // 移除段落裡的第 i 項（圖片型清單會連同那一格的圖片檔一起刪）
  app.delete(
    `${base}/:index/items/:item`,
    guard('段落內刪除一項'),
    run((req, scope, data) => {
      const all = scope.get(data);
      const index = sectionAt(all, req.params.index);
      const item = Number(req.params.item);
      const before = sectionItemCount(all[index]);
      const sections = [...all];
      sections[index] = removeSectionItem(all[index], item);

      const nextData = scope.set(data, sections);
      const list = SECTION_META[all[index].type]?.list;
      const itemMap =
        list?.kind === 'image' ? Array.from({ length: before - 1 }, (_, i) => (i < item ? i : i + 1)) : null;
      return {
        nextData,
        slotOrigin: buildSlotOrigin(data, nextData, {
          group: scope.group,
          sectionMap: sections.map((_, i) => i),
          changedSection: index,
          itemMap,
        }),
      };
    })
  );
}

registerSectionRoutes('/api/projects/:slug/sections', () => mainScope());
registerSectionRoutes('/api/projects/:slug/changelog/:entry/sections', (req) => changelogScope(req.params.entry));

// ---------- 更新日誌的每一則（新增／刪除／排序） ----------
//
// 一則日誌裡的圖片版位接在主要段落之後；整則刪掉或換順序時，後面幾則的圖也要跟著重新編號，
// 所以一樣走 applySectionChange，用 entryMap 告訴它「新的第幾則原本是第幾則」。

const changelogGuard = (verb) =>
  undoable((req) => ({ label: `${verb}（${req.params.slug}）`, targets: projectTargets(req.params.slug) }));

const changelogRun = (mutate) => async (req, res) => {
  try {
    const result = await applySectionChange(req.params.slug, (data) => {
      const list = data.changelog || [];
      const { next, entryMap } = mutate(req, list);
      const nextData = { ...data, changelog: next };
      return { nextData, slotOrigin: buildSlotOrigin(data, nextData, { entryMap }) };
    });
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: String(err.message || err) });
  }
};

// 新的一則放最前面：頁面上的更新日誌是新的在上。body: { date?: 'YYYY-MM-DD' }，省略時用今天。
app.post(
  '/api/projects/:slug/changelog',
  changelogGuard('新增一則更新日誌'),
  changelogRun((req, list) => {
    const date = String(req.body?.date || new Date().toISOString().slice(0, 10));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('日期格式要是 YYYY-MM-DD');
    return {
      next: [createChangelogEntry(date), ...list],
      entryMap: [-1, ...list.map((_, i) => i)],
    };
  })
);

// 整則刪掉：裡面所有段落的圖片一併刪除
app.delete(
  '/api/projects/:slug/changelog/:entry',
  changelogGuard('刪除一則更新日誌'),
  changelogRun((req, list) => {
    const { index } = changelogEntries({ changelog: list }, req.params.entry);
    const next = list.filter((_, i) => i !== index);
    return { next, entryMap: next.map((_, i) => (i < index ? i : i + 1)) };
  })
);

// body: { from, to }
app.put(
  '/api/projects/:slug/changelog/reorder',
  changelogGuard('調整更新日誌順序'),
  changelogRun((req, list) => {
    const { from, to } = req.body || {};
    if (![from, to].every((n) => Number.isInteger(n) && n >= 0 && n < list.length)) {
      throw new Error('invalid index');
    }
    const order = list.map((_, i) => i);
    order.splice(to, 0, order.splice(from, 1)[0]);
    return { next: order.map((i) => list[i]), entryMap: order };
  })
);

// 回傳 { images, requiredSlots }：requiredSlots 只有 projects 類型會算（該案例頁
// 依 sections 需要幾張圖），gallery 類型固定是 null（相片牆沒有「需要幾張」的概念）。
app.get('/api/collections/:type/:slug/images', async (req, res) => {
  try {
    res.json(await listSlugImages(req.params.type, req.params.slug));
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post(
  '/api/collections/:type/:slug/images',
  express.raw({ type: '*/*', limit: '25mb' }),
  undoable((req) => ({
    label: `上傳圖片（${req.params.type}／${req.params.slug}）`,
    targets: collectionTargets(req.params.type, req.params.slug),
  })),
  async (req, res) => {
  try {
    const dir = slugDir(req.params.type, req.params.slug);
    const ext = path.extname(String(req.query.filename || '')).toLowerCase();
    if (!IMAGE_EXT.has(ext)) return res.status(400).json({ error: 'unsupported extension' });

    const existing = (await fs.readdir(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()));

    // 帶 slot 時上傳到指定版位（後台點某一格空位上傳）；不帶就接在最後一個編號之後。
    // 沒有 slot 的話，點空位上傳出來的檔名永遠是「最大編號 + 1」，根本不會落在那一格。
    let index;
    if (req.query.slot != null) {
      index = Number(req.query.slot);
      if (!Number.isInteger(index) || index < 0) return res.status(400).json({ error: 'invalid slot' });
      // 同一格可能已經有別種副檔名的舊圖，先清掉再寫，否則兩個檔案會搶同一個版位
      await Promise.all(
        existing
          .filter((f) => path.basename(f, path.extname(f)) === String(index).padStart(2, '0'))
          .map((f) => fs.unlink(path.join(dir, f)))
      );
    } else {
      index = existing.reduce((max, f) => {
        const n = parseInt(path.basename(f, path.extname(f)), 10);
        return Number.isFinite(n) ? Math.max(max, n) : max;
      }, -1) + 1;
    }

    const nextName = `${String(index).padStart(2, '0')}${ext}`;
    await fs.writeFile(path.join(dir, nextName), req.body);
    res.json({ filename: nextName });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete(
  '/api/collections/:type/:slug/images/:filename',
  undoable((req) => ({
    label: `刪除圖片 ${req.params.filename}（${req.params.type}／${req.params.slug}）`,
    targets: collectionTargets(req.params.type, req.params.slug),
  })),
  async (req, res) => {
  try {
    const dir = slugDir(req.params.type, req.params.slug);
    const target = path.join(dir, req.params.filename);
    if (!target.startsWith(dir)) throw new Error('invalid filename');
    await fs.unlink(target);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// body: { order: ["03.webp", "00.webp", ...] } —— 依新順序把檔案改名成 00, 01, 02...
// 先全部改成不會撞名的暫存檔名，再改成最終編號，避免排列過程中互相覆蓋。
app.put(
  '/api/collections/:type/:slug/order',
  undoable((req) => ({
    label: `調整圖片順序（${req.params.type}／${req.params.slug}）`,
    targets: collectionTargets(req.params.type, req.params.slug),
  })),
  async (req, res) => {
  try {
    const dir = slugDir(req.params.type, req.params.slug);
    const order = req.body.order;
    if (!Array.isArray(order) || order.length === 0) return res.status(400).json({ error: 'order required' });

    const tempNames = order.map((name, i) => `__tmp_${i}__${name}`);
    for (let i = 0; i < order.length; i++) {
      await fs.rename(path.join(dir, order[i]), path.join(dir, tempNames[i]));
    }
    const finalNames = [];
    for (let i = 0; i < tempNames.length; i++) {
      const ext = path.extname(order[i]).toLowerCase();
      const finalName = `${String(i).padStart(2, '0')}${ext}`;
      await fs.rename(path.join(dir, tempNames[i]), path.join(dir, finalName));
      finalNames.push(finalName);
    }
    res.json({ order: finalNames });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 案例頁的「互換兩格」：只改這兩個編號，其他格完全不動。
// 不能沿用 gallery 的 /order（那是把整串檔名壓成 00..N-1 的重排）——案例頁允許中間有
// 空版位，壓一次就把空位吃掉、後面的圖全部往前移一格，等於整頁圖片錯位。
app.put(
  '/api/projects/:slug/images/swap',
  undoable((req) => ({ label: `互換圖片位置（${req.params.slug}）`, targets: collectionTargets('projects', req.params.slug) })),
  async (req, res) => {
  try {
    const dir = slugDir('projects', req.params.slug);
    const a = Number(req.body?.a);
    const b = Number(req.body?.b);
    if (![a, b].every((n) => Number.isInteger(n) && n >= 0) || a === b) {
      return res.status(400).json({ error: 'invalid slots' });
    }

    const files = (await fs.readdir(dir)).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()));
    const fileAt = (n) => files.find((f) => path.basename(f, path.extname(f)) === String(n).padStart(2, '0'));
    const fa = fileAt(a);
    const fb = fileAt(b);
    if (!fa && !fb) return res.status(400).json({ error: '這兩格都沒有圖片' });

    const named = (n, from) => `${String(n).padStart(2, '0')}${path.extname(from).toLowerCase()}`;
    // 先搬到暫存檔名再定名，避免兩個檔案在互換過程中互相覆蓋
    const moves = [];
    if (fa) moves.push({ from: fa, to: named(b, fa) });
    if (fb) moves.push({ from: fb, to: named(a, fb) });
    const temps = moves.map((m, i) => `__swap_${i}__${m.from}`);
    for (let i = 0; i < moves.length; i++) await fs.rename(path.join(dir, moves[i].from), path.join(dir, temps[i]));
    for (let i = 0; i < moves.length; i++) await fs.rename(path.join(dir, temps[i]), path.join(dir, moves[i].to));

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ---------- 頁面固定圖片（語意檔名，不是編號序列，不用排序） ----------

function pageImageGroup(page) {
  const group = PAGE_IMAGES[page];
  if (!group) throw new Error(`未知的頁面：${page}`);
  return group;
}

function pageImageSlot(page, name) {
  const group = pageImageGroup(page);
  const slot = group.slots.find((s) => s.name === name);
  if (!slot) throw new Error(`${group.label} 沒有「${name}」這個位置`);
  return { group, slot };
}

/*
  找「檔名剛好等於這個語意名」的檔案，副檔名不限——同一個位置可以從 png 換成 webp，
  網站端也是用同一條規則（media.ts 的 getHomeImage/getGalleryImage/getPortfolioImage）。
  Gallery 目錄底下還有相簿子資料夾，靠副檔名過濾自然會略過。

  extSet 預設 IMAGE_EXT：絕大多數 slot 是圖片，呼叫端不用每次都傳；影片 slot
  呼叫端會帶 slotExtSet(slot) 換成 VIDEO_EXT。
*/
async function findPageImage(dir, name, extSet = IMAGE_EXT) {
  const files = await fs.readdir(dir);
  return files.find(
    (f) => extSet.has(path.extname(f).toLowerCase()) && path.basename(f, path.extname(f)) === name
  );
}

app.get('/api/page-images', async (req, res) => {
  try {
    const groups = await Promise.all(
      Object.entries(PAGE_IMAGES).map(async ([page, group]) => {
        const slots = await Promise.all(
          group.slots.map(async (slot) => {
            const match = await findPageImage(group.dir, slot.name, slotExtSet(slot));
            if (!match) return { ...slot, page, filename: null };
            const info = await describeFile(path.join(group.dir, match), `${group.urlBase}/${match}`);
            return { ...slot, page, ...info };
          })
        );
        return { page, label: group.label, slots };
      })
    );
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post(
  '/api/page-images/:page/:name',
  express.raw({ type: '*/*', limit: '25mb' }),
  undoable((req) => ({
    label: `更換「${req.params.page}」的 ${req.params.name} 圖`,
    targets: pageImageTargets(req.params.page),
  })),
  async (req, res) => {
  try {
    const { page, name } = req.params;
    const { group, slot } = pageImageSlot(page, name);
    const extSet = slotExtSet(slot);
    const ext = path.extname(String(req.query.filename || '')).toLowerCase();
    if (!extSet.has(ext)) return res.status(400).json({ error: 'unsupported extension' });

    // 同一個位置可能已經有別種副檔名的舊檔，先清掉再寫，否則兩個檔案會搶同一個位置
    const old = await findPageImage(group.dir, name, extSet);
    if (old) await fs.unlink(path.join(group.dir, old));

    const filename = `${name}${ext}`;
    await fs.writeFile(path.join(group.dir, filename), req.body);
    res.json({ filename });
  } catch (err) {
    res.status(400).json({ error: String(err.message || err) });
  }
});

app.delete(
  '/api/page-images/:page/:name',
  undoable((req) => ({
    label: `刪除「${req.params.page}」的 ${req.params.name} 圖`,
    targets: pageImageTargets(req.params.page),
  })),
  async (req, res) => {
  try {
    const { page, name } = req.params;
    const { group, slot } = pageImageSlot(page, name);
    const match = await findPageImage(group.dir, name, slotExtSet(slot));
    if (match) await fs.unlink(path.join(group.dir, match));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: String(err.message || err) });
  }
});

// ---------- Home 圖組（數量可變，例如 Beyond the Grid 的生活照） ----------

function homeSetFiles(files, prefix) {
  return files
    .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))
    .filter((f) => new RegExp(`^${prefix}-\\d+$`).test(path.basename(f, path.extname(f))))
    .sort();
}

app.get('/api/home/sets/:set', async (req, res) => {
  try {
    const { set } = req.params;
    if (!HOME_SETS[set]) return res.status(400).json({ error: 'unknown home set' });
    const files = await fs.readdir(HOME_DIR);
    const images = await Promise.all(
      homeSetFiles(files, set).map((f) => describeFile(path.join(HOME_DIR, f), `/home-src/${f}`))
    );
    res.json({ set, label: HOME_SETS[set], images });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post(
  '/api/home/sets/:set',
  express.raw({ type: '*/*', limit: '25mb' }),
  undoable((req) => ({ label: `新增 Home 圖組照片（${req.params.set}）`, targets: [{ kind: 'dir', path: HOME_DIR }] })),
  async (req, res) => {
  try {
    const { set } = req.params;
    if (!HOME_SETS[set]) return res.status(400).json({ error: 'unknown home set' });
    const ext = path.extname(String(req.query.filename || '')).toLowerCase();
    if (!IMAGE_EXT.has(ext)) return res.status(400).json({ error: 'unsupported extension' });

    // 一律接在最後一個編號之後，避免覆蓋既有檔案、也不會讓網站端的排序跳號
    const files = await fs.readdir(HOME_DIR);
    const maxIndex = homeSetFiles(files, set).reduce((max, f) => {
      const n = parseInt(path.basename(f, path.extname(f)).slice(set.length + 1), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
      // 起始 -1 讓空圖組的第一張是 00，跟相簿與案例頁的編號起點一致
    }, -1);

    const filename = `${set}-${String(maxIndex + 1).padStart(2, '0')}${ext}`;
    await fs.writeFile(path.join(HOME_DIR, filename), req.body);
    res.json({ filename });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete(
  '/api/home/sets/:set/:filename',
  undoable((req) => ({ label: `刪除 Home 圖組照片 ${req.params.filename}`, targets: [{ kind: 'dir', path: HOME_DIR }] })),
  async (req, res) => {
  try {
    const { set, filename } = req.params;
    if (!HOME_SETS[set]) return res.status(400).json({ error: 'unknown home set' });
    if (path.basename(filename) !== filename) return res.status(400).json({ error: 'invalid filename' });
    const target = path.join(HOME_DIR, filename);
    if (!target.startsWith(HOME_DIR)) return res.status(400).json({ error: 'invalid filename' });
    await fs.unlink(target).catch(() => {});
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ---------- 網站文案（Home/Portfolio/Gallery 等中英文字，src/content/site/*.json） ----------

app.get('/api/site', async (req, res) => {
  try {
    const [en, zh] = await Promise.all([
      fs.readFile(SITE_EN, 'utf-8').then(JSON.parse),
      fs.readFile(SITE_ZH, 'utf-8').then(JSON.parse),
    ]);
    res.json({ en, zh });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// body 是整份 JSON 物件，直接覆寫對應語言的檔案。
// 前端只送「型別結構跟原檔一致、只有字串值可能被改過」的物件，
// 這裡不重新驗證 schema —— 內容壞掉的話下次 astro build 會直接報錯，容易發現。
app.put(
  '/api/site/:locale',
  undoable((req) => {
    const { locale } = req.params;
    if (locale !== 'en' && locale !== 'zh') throw new Error('invalid locale');
    return { label: `編輯網站文案（${locale}）`, targets: [{ kind: 'file', path: locale === 'en' ? SITE_EN : SITE_ZH }] };
  }),
  async (req, res) => {
  try {
    const { locale } = req.params;
    if (locale !== 'en' && locale !== 'zh') return res.status(400).json({ error: 'invalid locale' });
    const target = locale === 'en' ? SITE_EN : SITE_ZH;
    await fs.writeFile(target, JSON.stringify(req.body, null, 2) + '\n', 'utf-8');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 後台介面由這支 server 自己提供，不放在 public/：public 底下的東西會被
// 一併打包進 dist 部署到線上，訪客就能看到後台外殼。後台只跟本機檔案系統
// 溝通，本來就沒有理由出現在正式站台上。
// ---------- 發布（把後台改好的內容 commit + push，讓 Vercel 重新建置） ----------
// 邏輯全部來自 scripts/publish-core.mjs，與 npm run publish 完全同一套：
// 發布範圍僅限 src/content 與 src/assets，程式碼永遠不會被送出。

app.get('/api/publish/status', async (req, res) => {
  try {
    const [files, outside, behind] = await Promise.all([
      changedFiles(), outsideFiles(), remoteBehind(),
    ]);
    const message = files.length ? await buildMessage(files) : null;
    res.json({ scope: CONTENT_PATHS, files, outside, behind, message });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/publish', async (req, res) => {
  try {
    const files = await changedFiles();
    if (!files.length) return res.status(400).json({ error: '沒有待發布的內容變更' });

    const behind = await remoteBehind();
    if (behind) {
      return res.status(409).json({ error: `遠端有 ${behind} 個本機沒有的 commit，請先在終端機執行 git pull --rebase` });
    }

    // 內容不符 schema 就擋下：寧可發布失敗，也不要讓線上網站建置爆掉
    const build = await validateBuild();
    if (!build.ok) return res.status(422).json({ error: '建置驗證失敗，已中止發布', log: build.log });

    const { subject, body } = await buildMessage(files);
    const sha = await commitAndPush(subject, body);
    res.json({ ok: true, sha, subject, count: files.length });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.use(express.static(ADMIN_UI_DIR));

app.use('/gallery-src', express.static(GALLERY_DIR));
app.use('/projects-src', express.static(PROJECTS_ASSET_DIR));
app.use('/home-src', express.static(HOME_DIR));
app.use('/portfolio-src', express.static(PORTFOLIO_DIR));

const PORT = 5174;
/*
  明講綁定 127.0.0.1。省略 host 時 Node 預設監聽所有網路介面（等同 0.0.0.0），
  而這支後台完全沒有密碼或任何驗證——每支 API 都能改內容，/api/publish 更是
  直接幫你 commit + push。在非私人網路（咖啡廳、公司 Wi-Fi）開著 `npm run admin`
  的話，同網段的人原本就打得到這些端點。綁死本機位址，才真的符合「本機專用」
  這個既有的設計假設。
*/
app.listen(PORT, '127.0.0.1', () => {
  console.log(`後台介面與 API： http://localhost:${PORT}`);
  console.log('Preview 功能另需 `npm run dev`（http://localhost:4321）');
});
