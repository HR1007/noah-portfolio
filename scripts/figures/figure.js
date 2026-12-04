/*
  文章圖解的共用小工具：讀網址的 ?lang=zh|en，把每個 [data-t] 換成 window.L[lang] 裡對應的字，
  有需要用程式畫的圖就在 window.draw(lang, t) 裡畫，最後設 window.ready，讓截圖腳本知道可以截了。
  圖上的字寫在各圖解的 HTML（window.L）裡：它們是圖片的一部分，跟封面上的字一樣。
*/
(async () => {
  const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
  const dict = (window.L ?? {})[lang] ?? {};
  const t = (key) => dict[key] ?? key;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  if (window.draw) await window.draw(lang, t);
  await document.fonts.ready;
  window.ready = true;
})();
