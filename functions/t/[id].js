// gobaligo.id/t/<id> → 打開分享的行程（見 /api/trip-share）
const ID_RE = /^[A-Za-z0-9]{8}$/;

export async function onRequestGet({ params, env, request }) {
  const id = String(params.id || '');
  // ?l=en／id／zh-cn／zh-hk：其他語言頁面做的短網址，打開同一種語言的頁面
  const l = new URL(request.url).searchParams.get('l');
  const base = ['en', 'id', 'zh-cn', 'zh-hk'].includes(l) ? `/${l}/trip-planner-v3/` : '/trip-planner-v3/';
  const z = ID_RE.test(id) && env.RATE_LIMIT ? await env.RATE_LIMIT.get('tps:' + id) : null;
  const to = z ? `${base}#z=${z}` : `${base}?shared=missing`;
  return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
