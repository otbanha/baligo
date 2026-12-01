/**
 * 文章實際發布時間（UTC）。
 * frontmatter 的 pubDate 只有日期（UTC 00:00），新聞存檔另有 pubHour（台灣時間 0–23 點）。
 * news-sitemap.xml、頁面 JSON-LD、article:published_time 必須用同一個時間，
 * Google News 才不會因為「頁面時間與 Sitemap 時間不一致」而降低信任。
 */
export function getPublishTime(pubDate: Date | string, pubHour?: number | null): Date {
  const d = new Date(pubDate);
  if (pubHour != null) d.setTime(d.getTime() + (pubHour - 8) * 3600 * 1000);
  return d;
}
