import type { Locale } from './i18n';

/*
  文章分類：固定這幾種，文章的 category 只能填這裡的 key。
  顯示名稱放在 main-*.json 的 blog.categories（元件不寫死文案），
  陣列順序就是列表頁上方分類列的順序。新增分類時，兩個 main-*.json 也要補上名稱，
  不然 content.config.ts 的檢查會擋下來。
*/
export const articleCategories = ['tutorials', 'news', 'thoughts'] as const;
export type ArticleCategory = (typeof articleCategories)[number];

/* 分類頁的網址；不帶分類就是全部文章的列表頁 */
export function categoryHref(locale: Locale, category?: ArticleCategory): string {
  return category ? `/${locale}/blog/category/${category}` : `/${locale}/blog`;
}
