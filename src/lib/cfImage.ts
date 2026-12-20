// R2 原圖經 Cloudflare Image Transformations 縮成適當寬度＋WebP/AVIF（原檔不動）。
// 非 R2 的圖（站內 /images、外部網址）原樣回傳。若關掉 Transformations，這些網址會 404，要同步拿掉。
const R2 = 'https://images.gobaligo.id/';

export function cfImg(src: string | undefined, width: number): string | undefined {
  if (!src?.startsWith(R2) || src.includes('/cdn-cgi/')) return src;
  return `${R2}cdn-cgi/image/width=${width},quality=75,format=auto,fit=scale-down/${src.slice(R2.length)}`;
}

export function cfSrcset(src: string | undefined, widths = [480, 800, 1200]): string | undefined {
  if (!src?.startsWith(R2) || src.includes('/cdn-cgi/')) return undefined;
  return widths.map((w) => `${cfImg(src, w)} ${w}w`).join(', ');
}
