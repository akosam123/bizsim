/**
 * A local stand-in for the slice of Supabase that BizSim 3D accounts use, so the
 * sign-up, sign-in and cloud-save flow can be tested without a real project.
 *
 *   node scripts/supabase-stub.mjs            # listens on 54321
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_ANON_KEY=stub npm run build:live
 *
 * It answers the same requests, in the same shapes, as Supabase's auth (GoTrue)
 * and REST (PostgREST) endpoints for the two tables in supabase/bizsim3d.sql,
 * including the row-level rule that a player only ever sees their own rows.
 * Data lives in memory. STUB_TTL=<seconds> makes sign-ins expire fast, to
 * exercise token refresh. Development only: passwords are kept in plain text.
 */
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 54321);
const TTL = Number(process.env.STUB_TTL || 3600);
const users = new Map();      // email -> { id, email, password }
const access = new Map();     // token -> { id, expires }
const refresh = new Map();    // token -> id
const tables = { saved_runs: [], player_progress: [] };
const KEYS = { saved_runs: ['user_id', 'run_id'], player_progress: ['user_id'] };

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'apikey, authorization, content-type, prefer, x-client-info',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};
function send(res, status, body) {
  res.writeHead(status, { ...cors, ...(body === undefined ? {} : { 'content-type': 'application/json' }) });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function sessionFor(user) {
  const token = randomUUID(), rt = randomUUID(), now = Math.floor(Date.now() / 1000);
  access.set(token, { id: user.id, expires: now + TTL });
  refresh.set(rt, user.id);
  return { access_token: token, token_type: 'bearer', expires_in: TTL, expires_at: now + TTL, refresh_token: rt, user: { id: user.id, email: user.email, aud: 'authenticated' } };
}
function who(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer /i, '');
  const a = access.get(t);
  return a && a.expires > Date.now() / 1000 ? a.id : null;
}
function filters(url) {
  const out = [];
  for (const [k, v] of url.searchParams) {
    if (['select', 'on_conflict', 'order', 'limit'].includes(k)) continue;
    const m = /^eq\.(.*)$/.exec(v);
    if (m) out.push([k, m[1]]);
  }
  return (row) => out.every(([k, v]) => String(row[k]) === v);
}

const auth = {
  signup(body) {
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return [400, { code: 'validation_failed', msg: 'Unable to validate email address: invalid format' }];
    if (String(body.password || '').length < 6) return [422, { code: 'weak_password', msg: 'Password should be at least 6 characters.' }];
    if (users.has(email)) return [422, { code: 'user_already_exists', msg: 'User already registered' }];
    const user = { id: randomUUID(), email, password: String(body.password) };
    users.set(email, user);
    return [200, sessionFor(user)];
  },
  password(body) {
    const user = users.get(String(body.email || '').trim().toLowerCase());
    if (!user || user.password !== String(body.password || '')) return [400, { code: 'invalid_credentials', msg: 'Invalid login credentials' }];
    return [200, sessionFor(user)];
  },
  refresh_token(body) {
    const id = refresh.get(body.refresh_token);
    if (!id) return [400, { code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' }];
    refresh.delete(body.refresh_token); // refresh tokens rotate, as on Supabase
    return [200, sessionFor([...users.values()].find((u) => u.id === id))];
  },
};

createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let raw = '';
  req.on('data', (c) => { raw += c; });
  req.on('end', () => {
    if (!req.headers.apikey) return send(res, 401, { message: 'No API key found in request' });
    let body = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { return send(res, 400, { message: 'Bad JSON' }); }

    if (req.method === 'POST' && url.pathname === '/auth/v1/signup') return send(res, ...auth.signup(body));
    if (req.method === 'POST' && url.pathname === '/auth/v1/token') {
      const grant = auth[url.searchParams.get('grant_type')];
      return grant ? send(res, ...grant(body)) : send(res, 400, { msg: 'unsupported grant type' });
    }
    if (req.method === 'POST' && url.pathname === '/auth/v1/logout') {
      access.delete((req.headers.authorization || '').replace(/^Bearer /i, ''));
      return send(res, 204);
    }

    const m = /^\/rest\/v1\/(\w+)$/.exec(url.pathname);
    if (!m || !tables[m[1]]) return send(res, 404, { message: 'not found' });
    const uid = who(req);
    if (!uid) return send(res, 401, { code: 'PGRST301', message: 'JWT expired' });
    const name = m[1], rows = tables[name], match = filters(url);
    const mine = (r) => r.user_id === uid && match(r); // row level security

    if (req.method === 'GET') return send(res, 200, rows.filter(mine));
    if (req.method === 'DELETE') {
      tables[name] = rows.filter((r) => !mine(r));
      return send(res, 204);
    }
    if (req.method === 'POST') {
      for (const row of Array.isArray(body) ? body : [body]) {
        if ((row.user_id ?? uid) !== uid) return send(res, 403, { code: '42501', message: 'new row violates row-level security policy' });
        const full = { ...row, user_id: uid };
        const i = rows.findIndex((r) => KEYS[name].every((k) => r[k] === full[k]));
        if (i < 0 && name === 'saved_runs' && rows.filter((r) => r.user_id === uid).length >= 8) {
          return send(res, 400, { code: 'P0001', message: 'too many saved runs' });
        }
        if (i >= 0) rows[i] = full; else rows.push(full);
      }
      return send(res, 201);
    }
    return send(res, 405, { message: 'method not allowed' });
  });
}).listen(PORT, () => console.log(`Supabase stand-in on http://127.0.0.1:${PORT}`));
