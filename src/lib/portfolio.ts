import type { Locale } from './i18n';

/*
  作品分類：固定這幾種，案例的 category 只能填這裡的 key，一個案例一個分類。
  顯示名稱放在 main-*.json 的 portfolio.categories（元件不寫死文案），
  陣列順序就是作品集上方分類列的順序。新增分類時，兩個 main-*.json 也要補上名稱，
  不然 content.config.ts 的檢查會擋下來。
*/
export const projectCategories = ['graphic', 'app', 'web'] as const;
export type ProjectCategory = (typeof projectCategories)[number];

/* 分類頁的網址；不帶分類就是全部作品的作品集頁 */
export function portfolioHref(locale: Locale, category?: ProjectCategory): string {
  return category ? `/${locale}/portfolio/category/${category}` : `/${locale}/portfolio`;
}
