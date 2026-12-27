// R2 原圖經免費的 wsrv.nl 縮圖轉 WebP（原檔不動，不佔 CF Transformations 額度）。
// 非 R2 的圖（站內 /images、外部網址）原樣回傳。n=-1 保留 GIF 動畫。
// 首頁 4 個版型的 is:inline script 各有一份 cfImg，改規則要同步。
const R2 = 'https://images.gobaligo.id/';

export function cfImg(src: string | undefined, width: number): string | undefined {
  if (!src?.startsWith(R2) || src.includes('/cdn-cgi/')) return src;
  return `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=${width}&q=75&we&output=webp&n=-1`;
}

export function cfSrcset(src: string | undefined, widths = [480, 800, 1200]): string | undefined {
  if (!src?.startsWith(R2) || src.includes('/cdn-cgi/')) return undefined;
  return widths.map((w) => `${cfImg(src, w)} ${w}w`).join(', ');
}
