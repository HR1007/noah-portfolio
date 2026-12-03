/*
  訪客對「Cookie／瀏覽器儲存」的選擇（介面在 components/CookieConsent.astro）。

  本站不用 cookie，但會在瀏覽器存少量資料、也會對外查天氣，所以照國際慣例先問再做：
    necessary  —— 一律開啟：深淺色主題、這份選擇本身
    functional —— 導覽列的天氣（向 Open-Meteo 查詢，並在分頁暫存 30 分鐘）
    statistics —— 把這次瀏覽算進文章觀看次數（同一個分頁只算一次的紀錄）
  訪客還沒選之前，functional 與 statistics 都當成「不同意」。

  選擇存在 localStorage 的 consent；改變時在 window 發出 consentchange 事件，
  detail 帶著最新的選擇。NavStatus 的天氣是 inline script 沒辦法 import，
  直接讀同一個 key、聽同一個事件。
*/
export type ConsentCategory = 'functional' | 'statistics';

export interface ConsentState {
  v: 1;
  functional: boolean;
  statistics: boolean;
  at: string;
}

export const CONSENT_KEY = 'consent';
export const CONSENT_EVENT = 'consentchange';

// localStorage 不能用時（例如部分隱私模式），至少這一頁照訪客剛剛的選擇運作
let memory: ConsentState | null = null;

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (raw) return JSON.parse(raw) as ConsentState;
  } catch {
    /* 讀不到就用記憶體裡的 */
  }
  return memory;
}

export function writeConsent(choice: { functional: boolean; statistics: boolean }) {
  memory = { v: 1, ...choice, at: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(memory));
  } catch {
    /* 存不了：這一頁仍然生效，下一頁會再問一次 */
  }
  // 撤回同意時，把那一類先前存過的東西一起清掉
  try {
    if (!choice.functional) sessionStorage.removeItem('nav-weather');
    if (!choice.statistics) {
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith('viewed:'))
        .forEach((key) => sessionStorage.removeItem(key));
    }
  } catch {
    /* sessionStorage 不能用就沒有東西要清 */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: memory }));
}

export const hasConsent = (category: ConsentCategory) => readConsent()?.[category] === true;

/** 已經同意就馬上執行；還沒同意就等訪客之後按下同意再執行（只執行一次） */
export function onConsent(category: ConsentCategory, run: () => void) {
  if (hasConsent(category)) {
    run();
    return;
  }
  const listener = () => {
    if (!hasConsent(category)) return;
    window.removeEventListener(CONSENT_EVENT, listener);
    run();
  };
  window.addEventListener(CONSENT_EVENT, listener);
}
