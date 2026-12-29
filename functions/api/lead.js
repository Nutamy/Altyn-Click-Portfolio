// Cloudflare Pages Function: POST /api/lead → Telegram.
// Secrets live in Pages env vars (TELEGRAM_BOT_TOKEN, CHAT_ID, TURNSTILE_SECRET[_KEY], PROMO_CODES),
// so none of them ever reach the browser.

import { PRICES, findPromo, discountFor } from './promo.js';
import { json, badOrigin, readBody, clientIp, turnstileFails } from '../_lib/guard.js';
import { allowed, claimCode, releaseCode } from '../_lib/ny-game.js';

const LIMITS = { lang: 5, name: 80, contact: 120, service: 10, format: 12, plan: 8, idea: 800, link: 300, promo: 32, utm_source: 100, utm_medium: 100, utm_campaign: 100, utm_content: 100 };

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Site language the visitor wrote from: tells the owner which language to reply in
const LANGS = { ru: 'русский', kk: 'қазақша', en: 'English' };
// Only these ids are accepted; anything else is dropped
const SERVICES = { sites: 'сайт', games: 'игра', ads: 'плейбл (реклама игры)', vr: 'VR / обучение', unsure: 'пока не знает' };
const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ');

const dots = iso => iso.split('-').reverse().join('.');

export async function onRequestPost({ request, env }) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.CHAT_ID) return json({ ok: false, error: 'not_configured' }, 500);

  const blocked = badOrigin(request);
  if (blocked) return blocked;

  const data = await readBody(request);
  if (!data) return json({ ok: false, error: 'bad_json' }, 400);

  // Honeypot: real users never see the "website" field, bots tend to fill every input
  if (data.website) return json({ ok: true });

  // The form requires explicit consent; keep a record of it in the lead itself
  if (data.consent !== 'yes') return json({ ok: false, error: 'consent' }, 400);

  // One-line fields lose line breaks, so nobody can forge extra lines such as a fake promo code
  const f = {};
  for (const [key, max] of Object.entries(LIMITS)) f[key] = String(data[key] ?? '').replace(key === 'idea' ? /\r/g : /\s+/g, key === 'idea' ? '' : ' ').trim().slice(0, max);
  if (!f.name || !f.contact) return json({ ok: false, error: 'required' }, 400);

  // Contact must look like a phone (10+ digits) or a Telegram username
  const digits = f.contact.replace(/\D/g, '');
  if (digits.length < 10 && !/^@?[a-zA-Z0-9_]{4,32}$/.test(f.contact)) return json({ ok: false, error: 'contact' }, 400);

  if (await turnstileFails(env, data['cf-turnstile-response'], clientIp(request))) {
    return json({ ok: false, error: 'captcha' }, 403);
  }
  if (!await allowed(env.GAME_DB, 'lead', clientIp(request))) return json({ ok: false, error: 'too_many' }, 429);

  // Price is recalculated from the server's own table; the browser only sends option ids
  const direction = Object.hasOwn(SERVICES, f.service) ? f.service : '';
  const known = Object.hasOwn(PRICES.formats, f.format) ? PRICES.formats[f.format] : null;
  // A format from another direction means the visitor changed their mind in the form: the direction wins
  const format = known && (!direction || direction === 'unsure' || direction === known.service) ? known : null;
  const formatId = format ? f.format : 'landing';
  const plan = Object.hasOwn(PRICES.plans, f.plan) ? PRICES.plans[f.plan] : null;
  const optIds = [...new Set(String(data.options ?? '').split(',').filter(id => Object.hasOwn(PRICES.options, id) && PRICES.options[id].for.includes(formatId)))];
  const subtotal = (format ? format.price : PRICES.base) + optIds.reduce((sum, id) => sum + PRICES.options[id].price, 0);
  let promo = await findPromo(env, f.promo);
  // The code is taken before sending: of two simultaneous leads only one gets the discount
  if (promo && promo.valid && promo.game && !await claimCode(env.GAME_DB, promo.code).catch(() => true)) promo = await findPromo(env, promo.code);
  const game = !!(promo && promo.valid && promo.game);
  // Regular codes were issued for the landing page; codes from the New Year game cover every format
  const covered = game || formatId === 'landing';
  const discount = covered ? discountFor(promo, subtotal) : 0;

  const lines = [
    '<b>🟡 Новая заявка с сайта</b>',
    `<b>Имя:</b> ${esc(f.name)}`,
    `<b>Контакт:</b> ${esc(f.contact)}`,
    f.lang && f.lang !== 'ru' && LANGS[f.lang] && `<b>Язык сайта:</b> ${LANGS[f.lang]}`,
    direction && `<b>Направление:</b> ${SERVICES[direction]}`,
    format && `<b>Формат:</b> ${format.title}`,
    f.idea && `<b>Идея:</b> <blockquote>${esc(f.idea)}</blockquote>`,
    f.link && `<b>Сайт/Instagram/2ГИС:</b> ${esc(f.link)}`,
    optIds.length && `<b>Опции:</b> ${optIds.map(id => PRICES.options[id].title).join(', ')}`,
  ];
  if (promo && promo.valid) {
    const size = promo.percent ? `−${promo.percent}%` : `−${fmt(promo.amount)} ₸`;
    lines.push(`<b>Промокод:</b> ${esc(promo.code)} (${size}${promo.label ? ', ' + esc(promo.label) : ''})${covered ? '' : ' — действует только на лендинг, скидка не применена'}`);
    if (promo.until) lines.push(`<b>Код действует до:</b> ${dots(promo.until)}`);
  } else if (promo && promo.reason === 'used') {
    lines.push(`⚠️ <b>Промокод:</b> ${esc(promo.code)} (−${promo.percent}%) уже был в заявке ${dots(promo.claimed)}, скидка второй раз не применена. Если это тот же человек исправил заявку, скидка за ним остаётся.`);
  } else if (promo && promo.reason === 'unchecked') {
    lines.push(`⚠️ <b>Промокод:</b> ${esc(promo.code)}. База не ответила, код и скидку нужно проверить вручную.`);
  } else if (promo) {
    lines.push(`<b>Промокод:</b> ${esc(promo.code)} — ${promo.reason === 'expired' ? 'срок истёк' : 'не найден'}, скидка не применена`);
  }
  // Without a chosen format only a website request can be priced
  const priced = format || !direction || direction === 'sites' || optIds.length;
  if (priced) lines.push(`<b>Расчёт:</b> ${format?.from ? 'от ' : ''}${fmt(subtotal)} ₸${discount ? ` − ${fmt(discount)} ₸ = <b>${fmt(subtotal - discount)} ₸</b>` : ''}`);
  else if (game) lines.push(`<b>Расчёт:</b> цену назвать после разговора и вычесть ${promo.percent}%`);
  if (plan) lines.push(`<b>Поддержка:</b> ${plan.title}, ${fmt(plan.price)} ₸ в месяц`);
  const utm = [f.utm_source, f.utm_medium, f.utm_campaign, f.utm_content].filter(Boolean).map(esc).join(' / ');
  // For the game only the ad itself matters: medium and campaign are set by the game link
  const ad = [f.utm_source, f.utm_content].filter(Boolean).map(esc).join(', ');
  if (f.utm_medium === 'ny_game') ad && lines.push(`<b>Источник:</b> ${ad}`);
  else if (utm) lines.push(`<b>Источник (utm):</b> ${utm}`);
  lines.push('<b>Согласие на обработку ПД:</b> да');
  lines.push(`<i>${esc((request.headers.get('referer') || 'altyn click').slice(0, 300))}</i>`);

  const sent = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.CHAT_ID, text: lines.filter(Boolean).join('\n'), parse_mode: 'HTML', disable_web_page_preview: true }),
  }).then(r => r.ok, () => false);

  // An undelivered lead must not burn the code
  if (!sent && game) await releaseCode(env.GAME_DB, promo.code).catch(() => {});

  return sent ? json({ ok: true }) : json({ ok: false, error: 'telegram' }, 502);
}
