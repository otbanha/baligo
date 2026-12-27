// R2 原圖 → 自家靜態縮圖（scripts/generate-thumbs.mjs 在 build 時產生）。
// 沒產到的縮圖由 BaseHead 的 error 監聽退回原圖。inline script 用同檔定義的 window.thumb，改規則要同步。
const R2 = 'https://images.gobaligo.id/';

export const thumb = (src: string, size: '' | 'lg/' = ''): string =>
  src?.startsWith(R2) ? `/thumbs/${size}${src.slice(R2.length)}.webp` : src;
