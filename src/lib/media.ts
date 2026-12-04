import type { ImageMetadata } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { assignImages } from './image-slots.mjs';

type ImageModule = { default: ImageMetadata };

const projectImageModules = import.meta.glob<ImageModule>(
  '/src/assets/projects/*/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

/*
  案例頁版位影片（目前只有 experienceDemo 在用）。跟 projectImageModules 共用同一套
  檔名編號慣例（00、01、02...對應版位），但影片不是 astro:assets 認得的格式，
  改用 Vite 內建的 asset pipeline——匯入的預設值就是帶內容雜湊的正式網址，
  跟 lib/media.ts 開頭 homeVideoModules 的做法一致。
*/
const projectVideoModules = import.meta.glob<{ default: string }>(
  '/src/assets/projects/*/*.{mp4,webm}',
  { eager: true }
);

const galleryImageModules = import.meta.glob<ImageModule>(
  '/src/assets/gallery/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

const galleryAlbumImageModules = import.meta.glob<ImageModule>(
  '/src/assets/gallery/*/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

const homeImageModules = import.meta.glob<ImageModule>(
  '/src/assets/home/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

/*
  首頁影片（例如 About 區塊的捲動互動影片）。副檔名不在 astro:assets 認得的圖片格式裡，
  所以不能用 ImageModule／Image 元件；改用 Vite 內建的 asset pipeline——mp4／webm
  是 Vite 預設就會處理的靜態資源型別，import 進來的預設匯出就是「帶內容雜湊的正式網址」
  （例如 /_astro/character-reach.C3x9F2ab.mp4），跟圖片的長期快取待遇一致，
  只是沒有寬高／格式轉換這些 astro:assets 才有的加值處理。
*/
const homeVideoModules = import.meta.glob<{ default: string }>(
  '/src/assets/home/*.{mp4,webm}',
  { eager: true }
);

const portfolioImageModules = import.meta.glob<ImageModule>(
  '/src/assets/portfolio/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

function sortedByFilename(modules: Record<string, ImageModule>): [string, ImageMetadata][] {
  return Object.entries(modules)
    .map(([path, mod]) => [path, mod.default] as [string, ImageMetadata])
    .sort(([a], [b]) => a.localeCompare(b));
}

/** 依檔名序號（00, 01, 02...）回傳指定專案資料夾內所有圖片；資料夾不存在或無圖時回傳空陣列。 */
export function getProjectImages(slug: string): ImageMetadata[] {
  const prefix = `/src/assets/projects/${slug}/`;
  return sortedByFilename(projectImageModules)
    .filter(([path]) => path.startsWith(prefix))
    .map(([, image]) => image);
}

/**
 * 依檔名的數字編號回傳圖片對照表（00.png → 0、03.webp → 3）。
 *
 * 案例頁的版位要用「檔名編號」對應，不能用陣列位置：資料夾裡刪掉中間某張圖後，
 * 陣列會塌陷，後面的圖全部往前遞補一格，等於整頁的圖悄悄錯位。用編號對應則是
 * 刪掉哪一格就空哪一格，其餘圖片留在原位。
 *
 * 檔名不是純數字的圖片會被忽略（那類檔案沒有明確的版位歸屬）。
 */
export function getProjectImageMap(slug: string): Record<number, ImageMetadata> {
  const prefix = `/src/assets/projects/${slug}/`;
  const map: Record<number, ImageMetadata> = {};

  for (const [path, image] of sortedByFilename(projectImageModules)) {
    if (!path.startsWith(prefix)) continue;
    const base = path.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
    if (!/^\d+$/.test(base)) continue;
    map[Number(base)] = image;
  }

  return map;
}

/**
 * 依檔名的數字編號回傳指定專案的版位影片對照表，邏輯跟 getProjectImageMap
 * 完全對稱（00.mp4 → 0、05.webm → 5），只是掃 projectVideoModules、回傳網址
 * 字串而不是 ImageMetadata。兩份表各自獨立：同一個版位編號若只有圖片檔，
 * 這裡就是 undefined；呼叫端（目前只有 ExperienceDemo）自己決定有影片時
 * 優先播影片、沒有時退回圖片，兩者互不影響彼此的編號。
 */
export function getProjectVideoMap(slug: string): Record<number, string> {
  const prefix = `/src/assets/projects/${slug}/`;
  const map: Record<number, string> = {};

  for (const [path, mod] of Object.entries(projectVideoModules)) {
    if (!path.startsWith(prefix)) continue;
    const base = path.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
    if (!/^\d+$/.test(base)) continue;
    map[Number(base)] = mod.default;
  }

  return map;
}

/**
 * 作品的主要示範影片（首頁作品輪播用）：第一個放了影片檔的 experienceDemo 段落。
 * 版位對照跟案例頁用同一支 assignImages，首頁播的一定就是案例頁那一段的影片。
 * 連那一段一起回傳，比例（ratio）和替代文字（alt）直接沿用，不在首頁另外維護一份。
 */
export function getProjectDemoVideo(project: CollectionEntry<'projects'>) {
  const { bySection } = assignImages(project.data, getProjectVideoMap(project.id));
  for (const [i, section] of project.data.sections.entries()) {
    const src = bySection[i]?.[0];
    if (section.type === 'experienceDemo' && src) return { src, section };
  }
  return undefined;
}

/**
 * deviceShowcase 的深色模式變體（主畫面截圖的深色版本）。
 * 檔名固定為語意名 dark（例如 dark.png），跟版位用的數字編號圖放在同一個
 * 資料夾、共用同一份 glob 掃描——因為檔名不是純數字，getProjectImageMap
 * 依 /^\d+$/ 篩選時會自動略過它，不會佔用或打亂任何版位編號。
 * 沒有這張圖時回傳 undefined，DeviceShowcase 就只顯示淺色版本，不受影響。
 */
export function getDeviceShowcaseDarkImage(slug: string): ImageMetadata | undefined {
  const prefix = `/src/assets/projects/${slug}/`;
  const match = sortedByFilename(projectImageModules).find(([path]) => {
    if (!path.startsWith(prefix)) return false;
    const filename = path.split('/').pop() ?? '';
    return filename.replace(/\.[^.]+$/, '') === 'dark';
  });
  return match?.[1];
}

/** 依語意檔名（不含副檔名）取單張 Gallery 頁面圖片，例如 getGalleryImage('hero')；找不到時回傳 undefined。 */
export function getGalleryImage(name: string): ImageMetadata | undefined {
  const match = sortedByFilename(galleryImageModules).find(([path]) => {
    const filename = path.split('/').pop() ?? '';
    return filename.replace(/\.[^.]+$/, '') === name;
  });
  return match?.[1];
}

/** 依語意檔名（不含副檔名）取單張作品集頁面圖片，例如 getPortfolioImage('hero')；找不到時回傳 undefined。 */
export function getPortfolioImage(name: string): ImageMetadata | undefined {
  const match = sortedByFilename(portfolioImageModules).find(([path]) => {
    const filename = path.split('/').pop() ?? '';
    return filename.replace(/\.[^.]+$/, '') === name;
  });
  return match?.[1];
}

/** 依檔名序號（00, 01, 02...）回傳指定相簿資料夾內所有照片；資料夾不存在或無圖時回傳空陣列。 */
export function getGalleryAlbumImages(slug: string): ImageMetadata[] {
  const prefix = `/src/assets/gallery/${slug}/`;
  return sortedByFilename(galleryAlbumImageModules)
    .filter(([path]) => path.startsWith(prefix))
    .map(([, image]) => image);
}

/** 依語意檔名（不含副檔名）取單張首頁圖片，例如 getHomeImage('hero')；找不到時回傳 undefined。 */
export function getHomeImage(name: string): ImageMetadata | undefined {
  const match = sortedByFilename(homeImageModules).find(([path]) => {
    const filename = path.split('/').pop() ?? '';
    return filename.replace(/\.[^.]+$/, '') === name;
  });
  return match?.[1];
}

/** 依語意檔名（不含副檔名）取單支首頁影片，例如 getHomeVideo('character-reach')；找不到時回傳 undefined。 */
export function getHomeVideo(name: string): string | undefined {
  const match = Object.entries(homeVideoModules).find(([path]) => {
    const filename = path.split('/').pop() ?? '';
    return filename.replace(/\.[^.]+$/, '') === name;
  });
  return match?.[1].default;
}

/**
 * 依檔名前綴取一組首頁圖片（例如 getHomeImageSet('hobby') 對應 hobby-00.png, hobby-01.png...），
 * 依檔名排序；找不到時回傳空陣列。
 *
 * 只收「前綴 + 數字」的檔名，跟後台列出圖組的規則完全一致。用 startsWith 的話，
 * 手動丟進資料夾的 hobby-old.png 會出現在網站上、後台卻看不到也刪不掉。
 */
export function getHomeImageSet(prefix: string): ImageMetadata[] {
  const pattern = new RegExp(`^${prefix}-\\d+$`);
  return sortedByFilename(homeImageModules)
    .filter(([path]) => {
      const filename = path.split('/').pop() ?? '';
      return pattern.test(filename.replace(/\.[^.]+$/, ''));
    })
    .map(([, image]) => image);
}

/*
  文章（部落格）的主圖與示範影片，檔名慣例跟案例頁一樣用編號：
  00 是主圖（列表卡片與文章開頭共用），01 是示範影片。影片沿用案例頁的做法走 Vite 的
  asset pipeline，拿到的是帶內容雜湊的正式網址。
*/
const articleImageModules = import.meta.glob<ImageModule>(
  '/src/assets/articles/*/*.{png,jpg,jpeg,webp,avif}',
  { eager: true }
);

const articleVideoModules = import.meta.glob<{ default: string }>(
  '/src/assets/articles/*/*.{mp4,webm}',
  { eager: true }
);

/** 檔名的編號（00.png → 0）；不是純數字的檔名回傳 undefined，不屬於任何版位 */
function slotOf(path: string): number | undefined {
  const base = path.split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
  return /^\d+$/.test(base) ? Number(base) : undefined;
}

/** 文章資料夾裡指定編號的圖片；沒有這張圖就回傳 undefined，頁面改顯示佔位框 */
export function getArticleImage(slug: string, slot: number): ImageMetadata | undefined {
  const prefix = `/src/assets/articles/${slug}/`;
  const entry = Object.entries(articleImageModules).find(
    ([path]) => path.startsWith(prefix) && slotOf(path) === slot
  );
  return entry?.[1].default;
}

/** 文章資料夾裡指定編號的影片網址；影片還沒放進來就回傳 undefined */
export function getArticleVideo(slug: string, slot: number): string | undefined {
  const prefix = `/src/assets/articles/${slug}/`;
  const entry = Object.entries(articleVideoModules).find(
    ([path]) => path.startsWith(prefix) && slotOf(path) === slot
  );
  return entry?.[1].default;
}

/*
  文章的分享圖 share-<locale>.jpg（1200 × 630，連結預覽的 og:image；
  npm run share-cards 產生，見 scripts/make-share-cards.mjs）。還沒產生就回傳 undefined，連結預覽改用主圖。
*/
export function getArticleShareImage(slug: string, locale: string): ImageMetadata | undefined {
  const name = `/src/assets/articles/${slug}/share-${locale}.`;
  const entry = Object.entries(articleImageModules).find(([path]) => path.startsWith(name));
  return entry?.[1].default;
}

/*
  文章說明段落的圖解 fig-<段落序號>-<locale>.png（npm run figures 產生，見 scripts/make-figures.mjs）。
  段落序號從 1 開始，跟文章 md 的 sections 順序一致；沒有就回傳 undefined，頁面顯示佔位框。
*/
export function getArticleFigure(slug: string, section: number, locale: string): ImageMetadata | undefined {
  const name = `/src/assets/articles/${slug}/fig-${section}-${locale}.`;
  const entry = Object.entries(articleImageModules).find(([path]) => path.startsWith(name));
  return entry?.[1].default;
}
