// Cloudflare Pages Function: GET /api/game → player state, POST /api/game → draw a gift.
import { json, badOrigin } from './promo.js';
import { gameState, drawGift } from '../_lib/ny-game.js';

const COOKIE = 'ny_player';
const readId = request => {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)ny_player=([0-9a-f-]{36})(?:;|$)/);
  return m ? m[1] : null;
};

const reply = (body, status, id) => {
  const res = json(body, status);
  res.headers.set('cache-control', 'no-store');
  if (id) res.headers.append('set-cookie', `${COOKIE}=${id}; Path=/api/game; Max-Age=5184000; HttpOnly; Secure; SameSite=Lax`);
  return res;
};

export async function onRequestGet({ request, env }) {
  if (!env.GAME_DB) return reply({ ok: false, error: 'not_configured' }, 503);
  // The id is issued here, before the first draw, so parallel first draws share one player
  const id = readId(request);
  return reply({ ok: true, ...await gameState(env.GAME_DB, id) }, 200, id || crypto.randomUUID());
}

export async function onRequestPost({ request, env }) {
  if (!env.GAME_DB) return reply({ ok: false, error: 'not_configured' }, 503);
  const blocked = badOrigin(request);
  if (blocked) return blocked;
  const id = readId(request);
  // Without cookies every draw would count as a new player
  if (!id) return reply({ ok: false, error: 'cookie' }, 400, crypto.randomUUID());
  const result = await drawGift(env.GAME_DB, id, request.headers.get('CF-Connecting-IP') || 'unknown');
  return result.error ? reply({ ok: false, error: result.error }, 429) : reply({ ok: true, ...result }, 200, id);
}
