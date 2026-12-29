// Cloudflare Pages Function: GET /api/game → player state, POST /api/game → draw a gift.
import { json, badOrigin, readBody, clientIp, turnstileFails } from '../_lib/guard.js';
import { gameState, drawGift } from '../_lib/ny-game.js';

const COOKIE = 'ny_player';
const readId = request => {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)ny_player=([0-9a-f-]{36})(?:;|$)/);
  return m ? m[1] : null;
};

const reply = (body, status, id) => {
  const res = json(body, status);
  if (id) res.headers.append('set-cookie', `${COOKIE}=${id}; Path=/api/game; Max-Age=5184000; HttpOnly; Secure; SameSite=Lax`);
  return res;
};

// Database errors turn into a plain 503: no stack or SQL ever reaches the visitor
const guarded = handler => async ({ request, env }) => {
  if (!env.GAME_DB) return reply({ ok: false, error: 'not_configured' }, 503);
  try { return await handler(request, env); } catch (e) {
    console.error('game', e);
    return reply({ ok: false, error: 'unavailable' }, 503);
  }
};

export const onRequestGet = guarded(async (request, env) => {
  // The id is issued here, before the first draw, so parallel first draws share one player
  const id = readId(request);
  return reply({ ok: true, ...await gameState(env.GAME_DB, id) }, 200, id || crypto.randomUUID());
});

export const onRequestPost = guarded(async (request, env) => {
  const blocked = badOrigin(request);
  if (blocked) return blocked;
  const id = readId(request);
  // Without cookies every draw would count as a new player
  if (!id) return reply({ ok: false, error: 'cookie' }, 400, crypto.randomUUID());
  const data = await readBody(request);
  if (!data) return reply({ ok: false, error: 'bad_json' }, 400);
  const ip = clientIp(request);
  if (await turnstileFails(env, data.token, ip)) return reply({ ok: false, error: 'captcha' }, 403);
  const result = await drawGift(env.GAME_DB, id, ip);
  return result.error ? reply({ ok: false, error: result.error }, 429) : reply({ ok: true, ...result }, 200, id);
});
