// Cloudflare Pages Function: POST /api/promo → checks a promo code.
// Codes live in the Pages env var PROMO_CODES (JSON), so they never appear in the site's source.
//
// PROMO_CODES example (one line in Cloudflare): ПРИМЕР_А:20, ПРИМЕР_Б:15000
// percent — скидка в процентах от суммы с опциями; amount — фиксированная скидка в тенге;
// until — последний день действия (включительно, по времени Алматы), необязательно.

import { json, badOrigin, readBody, clientIp } from '../_lib/guard.js';
import { findGameCode, isGameCode, almatyDay, allowed } from '../_lib/ny-game.js';

// The only price table: studio/content/page.mjs renders it, lead.js recalculates from it.
// `from: true` means a starting price that is confirmed after a conversation.
export const PRICES = {
  base: 120000,
  formats: {
    landing: { service: 'sites', title: 'Лендинг под ключ', price: 120000 },
    multi: { service: 'sites', title: 'Сайт на несколько страниц', price: 250000, from: true },
    site3d: { service: 'sites', title: '3D-сайт', price: 350000, from: true },
    webgame: { service: 'games', title: 'Игра в браузере', price: 350000, from: true },
    unity: { service: 'games', title: 'Игра на Unity, первая версия', price: 600000, from: true },
    playable: { service: 'ads', title: 'Плейбл', price: 150000, from: true },
    trainer: { service: 'vr', title: 'Тренажёр в браузере', price: 250000, from: true },
    vrlesson: { service: 'vr', title: 'VR-урок для шлема', price: 500000, from: true },
  },
  options: {
    lang: { title: 'Вторая языковая версия', price: 30000, for: ['landing', 'multi', 'site3d'] },
    quiz: { title: 'Калькулятор / квиз', price: 15000, for: ['landing', 'multi', 'site3d'] },
    express: { title: 'Экспресс-разработка', price: 25000, for: ['landing'] },
    variant: { title: 'Ещё один вариант плейбла', price: 40000, for: ['playable'] },
  },
  // Monthly support, paid separately from the project
  plans: {
    care: { title: 'Присмотр', price: 15000 },
    grow: { title: 'Развитие', price: 40000 },
    live: { title: 'Игры и VR', price: 75000 },
  },
};

const normalize = raw => String(raw ?? '').trim().toUpperCase().slice(0, 32);
// Spaces, hyphens and underscores are ignored when matching: "пример а" finds "ПРИМЕР_А"
const compact = code => code.replace(/[\s_-]+/g, '').replace(/Ё/g, 'Е');

// Two accepted formats for PROMO_CODES:
//   simple — ПРИМЕР_А:20, ПРИМЕР_Б:15000   (number ≤ 100 = percent, bigger = tenge)
//   JSON   — {"ПРИМЕР_А":{"percent":20,"label":"Пример","until":"2027-11-30"}}
function parseCodes(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return {};
  if (text.startsWith('{')) {
    try { return JSON.parse(text); } catch { return {}; }
  }
  const all = {};
  for (const part of text.split(/[,;\n]+/)) {
    const m = part.trim().match(/^(.+?)\s*[:=]\s*(\d+)\s*%?$/);
    if (!m) continue;
    const n = Number(m[2]);
    all[m[1]] = n <= 100 ? { percent: n } : { amount: n };
  }
  return all;
}

// Codes won in the New Year game are personal and live in D1, not in PROMO_CODES.
// They cover any format, while the other codes are for the landing page only
async function findGamePromo(env, code) {
  let won;
  // 'unchecked' keeps the lead alive when the database is down
  try { won = env.GAME_DB && await findGameCode(env.GAME_DB, code); } catch { return { code, valid: false, reason: 'unchecked' }; }
  if (!won) return { code, valid: false, reason: 'not_found' };
  if (won.claimed_at) return { code: won.code, valid: false, reason: 'used', percent: won.best, claimed: won.claimed_at };
  if (almatyDay() > won.expires) return { code: won.code, valid: false, reason: 'expired' };
  return { code: won.code, valid: true, label: 'Новогодняя игра', percent: won.best, until: won.expires, game: true };
}

// Returns null for an empty code, { code, valid: false, reason } or { code, valid: true, label, percent|amount }
export async function findPromo(env, raw) {
  const code = normalize(raw);
  if (!code) return null;
  if (isGameCode(code)) return findGamePromo(env, code);
  const all = parseCodes(env.PROMO_CODES);
  const key = Object.keys(all).find(k => compact(normalize(k)) === compact(code));
  const p = key && all[key];
  if (!p) return { code, valid: false, reason: 'not_found' };
  // Report the code as written in the config, not as typed
  const canonical = normalize(key);
  if (p.until && almatyDay() > p.until) return { code: canonical, valid: false, reason: 'expired' };
  const percent = Number(p.percent) || 0;
  const amount = Number(p.amount) || 0;
  if (!(percent > 0 && percent <= 100) && !(amount > 0)) return { code, valid: false, reason: 'not_found' };
  return percent
    ? { code: canonical, valid: true, label: String(p.label || ''), percent }
    : { code: canonical, valid: true, label: String(p.label || ''), amount };
}

export function discountFor(promo, subtotal) {
  if (!promo || !promo.valid) return 0;
  return Math.min(subtotal, promo.percent ? Math.round(subtotal * promo.percent / 100) : promo.amount);
}

export async function onRequestPost({ request, env }) {
  const blocked = badOrigin(request);
  if (blocked) return blocked;

  const data = await readBody(request);
  if (!data) return json({ ok: false, error: 'bad_json' }, 400);

  // Only wrong guesses count, so an honest visitor never meets the limit
  const giveBack = await allowed(env.GAME_DB, 'promo', clientIp(request));
  if (!giveBack) return json({ ok: false, error: 'too_many' }, 429);
  const p = await findPromo(env, data.code);
  if (!p || !p.valid) return json({ ok: false, error: p ? p.reason : 'not_found' });
  await giveBack().catch(() => {});
  const { valid, game, ...pub } = p;
  // anyService tells the calculator to discount every format
  return json({ ok: true, ...pub, ...(game && { anyService: true }) });
}
