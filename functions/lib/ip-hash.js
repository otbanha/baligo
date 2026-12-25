// 計次用的 IP 雜湊：D1 裡不存原始 IP，只存雜湊（同一個 IP 永遠得到同一串，用來數次數）
export async function ipHash(request, scope) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`gobaligo:${scope}:${ip}`)));
  return [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
