// Shared request guards for every /api/* function.

const MAX_BODY = 16 * 1024; // the longest honest lead is about 3 KB

// _headers rules do not reach Functions responses, so the safety headers are set here
export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: {
    'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

// Only the site itself may call the API. Browsers always send Origin with POST, so its absence means a script
export function badOrigin(request) {
  let host = null;
  try { host = new URL(request.headers.get('origin')).host; } catch { /* missing or opaque origin */ }
  if (host !== new URL(request.url).host) return json({ ok: false, error: 'origin' }, 403);
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ ok: false, error: 'type' }, 415);
  return null;
}

// Returns a plain object, or null for anything else (broken JSON, arrays, oversized bodies)
export async function readBody(request) {
  try {
    if (Number(request.headers.get('content-length')) > MAX_BODY) return null;
    const text = await request.text();
    if (text.length > MAX_BODY) return null;
    const data = JSON.parse(text);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch { return null; }
}

// CF-Connecting-IP is written by Cloudflare and cannot be forged by the client
export const clientIp = request => request.headers.get('CF-Connecting-IP') || 'unknown';

// One home IPv6 line owns a whole /64, so the last four groups are ignored when counting
export function networkOf(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [], right = tail ? tail.split(':') : [];
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return groups.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

// Turnstile check runs only when the secret is set, so the site keeps working before setup
export async function turnstileFails(env, token, ip) {
  // Either variable name works: TURNSTILE_SECRET or TURNSTILE_SECRET_KEY
  const secret = env.TURNSTILE_SECRET || env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;
  if (!token || typeof token !== 'string') return true;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    return !(await r.json()).success;
  } catch {
    return true;
  }
}
