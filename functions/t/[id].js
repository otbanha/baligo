// gobaligo.id/t/<id> → 打開分享的行程（見 /api/trip-share）
const ID_RE = /^[A-Za-z0-9]{8}$/;

export async function onRequestGet({ params, env }) {
  const id = String(params.id || '');
  const z = ID_RE.test(id) && env.RATE_LIMIT ? await env.RATE_LIMIT.get('tps:' + id) : null;
  const to = z ? `/trip-planner-v3/#z=${z}` : '/trip-planner-v3/?shared=missing';
  return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
