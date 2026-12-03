export type Locale = 'en' | 'zh';

export const locales: Locale[] = ['en', 'zh'];

/**
 * 案例內容裡「會顯示給人看」的文字。純字串是還沒雙語化的欄位，物件則是中英對照。
 */
export type LocalizedText = string | { en: string; zh?: string };

/**
 * 依語系取出文字。
 *
 * 兩條 fallback 都是刻意的：純字串直接原樣回傳（欄位還沒雙語化），
 * 物件則在 zh 沒填或填空字串時退回 en。翻譯永遠可以只做一半，
 * 沒翻到的地方顯示英文，不會變成空白或 undefined。
 */
export function t(value: LocalizedText, locale: Locale): string;
export function t(value: LocalizedText | undefined, locale: Locale): string | undefined;
export function t(value: LocalizedText | undefined, locale: Locale): string | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string') return value;
  return value[locale] || value.en;
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'zh' : 'en';
}

/** 把路徑裡的語系前綴換成另一個語系，例如 /en/portfolio → /zh/portfolio。 */
export function swapLocalePath(pathname: string, targetLocale: Locale): string {
  return pathname.replace(/^\/(en|zh)(\/|$)/, `/${targetLocale}$2`);
}

/**
 * 日期顯示成 2026.12.03，中英文一樣——站上的經歷、活動也都是「年.月」的寫法。
 * 內容檔的日期只有年月日、被當成 UTC 午夜解析，所以這裡用 UTC 取值，
 * 不會因為建置機器的時區把日期往前推一天。
 */
export function formatDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}.${pad(date.getUTCDate())}`;
}

/**
 * 把「引言：主標」形式的標題拆成兩段，例如「3D transform：用四個步驟排出前後層次」。
 *
 * 中文沒有空格，瀏覽器可以在任兩個字之間換行，大字標題常斷成「用四／個步驟」。
 * 拆開之後兩段各自成行，第一個斷點固定落在冒號這個語意接縫上；英文標題一樣適用。
 * 沒有冒號的標題整句放在 main。
 */
export function splitTitle(title: string): { kicker?: string; main: string } {
  const match = title.match(/^(.+?[：:])\s*(.+)$/);
  return match ? { kicker: match[1], main: match[2] } : { main: title };
}
