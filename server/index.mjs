/**
 * Local BizSim backend: accounts, progress records, streaks, leaderboard.
 *
 * This exists so the whole feature is RUNNABLE without a hosted service. It
 * implements the same surface the Supabase path does, so the client code is
 * identical either way and switching later is a base-URL change.
 *
 * What it deliberately does NOT do: send real email. In dev the six-digit code
 * is printed to this console and returned in the response, so the verification
 * flow can be exercised. A hosted backend replaces that with a real send.
 *
 *   node server/index.mjs          # listens on 8787
 *
 * Storage is a single JSON file next to this script. Fine for one machine and
 * a few players; a real deployment wants Postgres.
 */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, appendFileSync, mkdirSync } from 'node:fs';
import { randomUUID, randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(HERE, 'data.json');
const PORT = Number(process.env.PORT || 8787);
// Returns the six-digit login code in the HTTP response. Local development only.
const DEV_CODES = process.env.DEV_LOGIN_CODES === '1';

/* ---------------------------------------------------------------- mentor -- */
// The AI mentor: POST /mentor { mode, snapshot, question? } -> { message, recommendations? }.
// Needs ANTHROPIC_API_KEY in the environment (put it in .env, which git ignores).
// The prompts and validation live in src/game/mentorCore.ts, shared with the game.
// Node 22.18+ runs that .ts file directly; if it can't load, only the mentor is switched off.
let mentorCore = null;
try { mentorCore = await import('../src/game/mentorCore.ts'); }
catch (e) { console.warn('[mentor] disabled, could not load src/game/mentorCore.ts:', e.message); }

const MENTOR_MODEL = process.env.MENTOR_MODEL || 'claude-sonnet-5-5';
const ANTHROPIC_URL = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com') + '/v1/messages';
const RATE_LIMIT_PER_MIN = 30;
const DAILY_CAP = Number(process.env.MENTOR_DAILY_CAP || 500);   // total mentor answers per day, across everyone
let capDay = '', capCount = 0;
function overDailyCap() {
  const day = new Date().toISOString().slice(0, 10);
  if (day !== capDay) { capDay = day; capCount = 0; }
  return ++capCount > DAILY_CAP;
}
const mentorHits = new Map();
/** A tiny in-memory limit so one player (or a bug) cannot burn the API budget. */
function limited(ip) {
  const now = Date.now();
  const h = mentorHits.get(ip);
  if (!h || now > h.reset) { mentorHits.set(ip, { n: 1, reset: now + 60_000 }); return false; }
  h.n += 1;
  return h.n > RATE_LIMIT_PER_MIN;
}

async function runMentor(req) {
  const system = mentorCore.buildSystem(req.mode);
  const user = mentorCore.buildUser(req);
  for (let attempt = 1; attempt <= 2; attempt++) {
    let text = '';
    try {
      const r = await fetch(ANTHROPIC_URL, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({ model: MENTOR_MODEL, max_tokens: 600, system, messages: [{ role: 'user', content: user }] }),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) { console.error(`[mentor] attempt ${attempt}: the API answered ${r.status}`); continue; }
      const data = await r.json();
      text = (data.content || []).find((b) => b.type === 'text')?.text ?? '';
      const reply = mentorCore.validateReply(mentorCore.extractJson(text), req.mode);
      if (reply) return reply;
      console.error(`[mentor] attempt ${attempt}: reply failed validation. Raw output:`, text.slice(0, 400));
    } catch (e) {
      console.error(`[mentor] attempt ${attempt} failed:`, e.message);
    }
  }
  return null;
}

/* ------------------------------------------------------------- telemetry -- */
// Playtest events from the 3D game: one JSON object per line, append only.
// TELEMETRY_DIR should point at a persistent disk when the host has one; on a
// host with an ephemeral filesystem this file is lost on every deploy, so pull
// it (or GET /telemetry/summary) before shipping a new build.
const TEL_DIR = process.env.TELEMETRY_DIR || HERE;
const TEL_PATH = join(TEL_DIR, 'telemetry.jsonl');
const TEL_PER_MIN = Number(process.env.TELEMETRY_PER_MIN || 120);
const telHits = new Map();
function telLimited(ip) {
  const now = Date.now();
  const h = telHits.get(ip);
  if (!h || now > h.reset) { telHits.set(ip, { n: 1, reset: now + 60_000 }); return false; }
  h.n += 1;
  return h.n > TEL_PER_MIN;
}
const TEL_EVENTS = new Set(['start', 'month', 'end', 'leave']);
// Only these keys are ever stored. Anything else the client sends is dropped,
// so a future client change cannot start recording something it shouldn't.
const TEL_KEYS = [
  'event', 'run', 'player', 'at', 'business', 'location', 'length', 'months', 'minutes',
  'month', 'revenue', 'profit', 'cash', 'stock', 'stockBought', 'waste', 'customers',
  'reputation', 'morale', 'condition', 'loan', 'share', 'decisions', 'bankrupt',
  'grade', 'valuation', 'playMs', 'w', 'h', 'touch', 'daily',
];
function telClean(body) {
  const out = {};
  for (const k of TEL_KEYS) {
    const v = body[k];
    if (v === undefined || v === null) continue;
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'string') out[k] = v.slice(0, 40);
  }
  return out;
}

const blank = { profiles: {}, runs: {}, days: [], codes: {}, sessions: {} };
let db = existsSync(DB_PATH) ? JSON.parse(readFileSync(DB_PATH, 'utf8')) : { ...blank };
for (const k of Object.keys(blank)) db[k] ??= blank[k];

const save = () => writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
const today = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) =>
  Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);

/** Streaks are decided here, not on the client, so moving the device clock
 *  forward cannot manufacture one. */
function touchStreak(profile) {
  const d = today();
  if (profile.last_played_on !== d) {
    const gap = profile.last_played_on ? daysBetween(profile.last_played_on, d) : null;
    profile.current_streak = gap === 1 ? (profile.current_streak || 0) + 1 : 1;
    profile.longest_streak = Math.max(profile.longest_streak || 0, profile.current_streak);
    profile.last_played_on = d;
  }
  return { current: profile.current_streak, longest: profile.longest_streak };
}

function leaderboard() {
  const rows = Object.values(db.profiles).map((p) => {
    const mine = Object.values(db.runs).filter((r) => r.user_id === p.id);
    return {
      user_id: p.id,
      display_name: p.display_name,
      current_streak: p.current_streak || 0,
      longest_streak: p.longest_streak || 0,
      // ranked on the BEST balance ever reached, so one bad month does not
      // erase a good run and nobody is punished for continuing to play
      best_cash: mine.reduce((m, r) => Math.max(m, Number(r.best_cash || 0)), 0),
      runs_played: mine.length,
    };
  });
  rows.sort((a, b) => b.best_cash - a.best_cash);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

const userFor = (req) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  const id = db.sessions[token];
  return id ? db.profiles[id] : null;
};

const corsHeaders = () => ({
  'access-control-allow-origin': process.env.ALLOWED_ORIGIN || '*',   // set ALLOWED_ORIGIN to your site's address when hosting
  'access-control-allow-headers': 'content-type, authorization',
  'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS',
  'access-control-max-age': '86400',
});

const send = (res, code, body) => {
  // A 204 must not carry a body, and the browser drops the whole preflight if
  // it does. sendBeacon telemetry depends on that preflight succeeding.
  if (code === 204) { res.writeHead(204, corsHeaders()); return res.end(); }
  res.writeHead(code, { 'content-type': 'application/json', ...corsHeaders() });
  res.end(JSON.stringify(body ?? {}));
};

const routes = {
  /* ----------------------------------------------------------- telemetry -- */
  'POST /telemetry': (req, res, body) => {
    const ip = req.socket.remoteAddress || '?';
    if (telLimited(ip)) return send(res, 429, { error: 'Slow down.' });
    if (!TEL_EVENTS.has(String(body.event || ''))) return send(res, 400, { error: 'Unknown event.' });
    try {
      mkdirSync(TEL_DIR, { recursive: true });
      appendFileSync(TEL_PATH, JSON.stringify({ ...telClean(body), seen: new Date().toISOString() }) + '\n');
    } catch (e) {
      console.error('[telemetry] could not append:', e.message);
    }
    return send(res, 204, {});
  },

  // The whole file, for keeping. This host wipes its filesystem on every deploy
  // and on every spin-up, so without a disk the only way the numbers survive is
  // for you to pull them down first:
  //   curl -o backup.jsonl "https://<host>/telemetry/raw?t=<TELEMETRY_TOKEN>"
  'GET /telemetry/raw': (req, res) => {
    const want = process.env.TELEMETRY_TOKEN || '';
    const got = new URL(req.url, 'http://x').searchParams.get('t') || '';
    // Unlike the summary, this is the raw events, so it is never open.
    if (!want) return send(res, 503, { error: 'Set TELEMETRY_TOKEN to use this.' });
    if (got !== want) return send(res, 401, { error: 'Not allowed.' });
    let raw = '';
    try { raw = readFileSync(TEL_PATH, 'utf8'); } catch { }
    res.writeHead(200, {
      'content-type': 'application/x-ndjson',
      'content-disposition': 'attachment; filename="telemetry.jsonl"',
      ...corsHeaders(),
    });
    return res.end(raw);
  },

  // A funnel you can read in a browser, so the numbers are usable without
  // downloading anything. Set TELEMETRY_TOKEN and pass ?t= to keep it private.
  'GET /telemetry/summary': (req, res) => {
    const want = process.env.TELEMETRY_TOKEN || '';
    const got = new URL(req.url, 'http://x').searchParams.get('t') || '';
    if (want && got !== want) return send(res, 401, { error: 'Not allowed.' });
    let lines = [];
    try { lines = readFileSync(TEL_PATH, 'utf8').trim().split('\n').filter(Boolean); } catch { }
    const ev = [];
    for (const l of lines) { try { ev.push(JSON.parse(l)); } catch { } }
    const runs = new Map();
    for (const e of ev) {
      if (!e.run) continue;
      const r = runs.get(e.run) || { run: e.run, player: e.player, reached: 0, events: 0 };
      r.events += 1;
      if (e.event === 'start') { r.business = e.business; r.location = e.location; r.length = e.length; r.months = e.months; r.touch = e.touch; }
      if (typeof e.month === 'number') r.reached = Math.max(r.reached, e.month);
      if (typeof e.playMs === 'number') r.playMs = Math.max(r.playMs || 0, e.playMs);
      if (e.event === 'end') { r.ended = true; r.grade = e.grade; r.bankrupt = !!e.bankrupt; r.valuation = e.valuation; }
      runs.set(e.run, r);
    }
    const all = [...runs.values()];
    const tally = (key) => all.reduce((m, r) => (r[key] == null || (m[r[key]] = (m[r[key]] || 0) + 1), m), {});
    const dropAt = all.reduce((m, r) => (r.ended || (m[r.reached] = (m[r.reached] || 0) + 1), m), {});
    const finished = all.filter((r) => r.ended);
    return send(res, 200, {
      events: ev.length,
      runs: all.length,
      players: new Set(all.map((r) => r.player).filter(Boolean)).size,
      started_on_touch: all.filter((r) => r.touch).length,
      finished: finished.length,
      bankrupt: finished.filter((r) => r.bankrupt).length,
      median_months_reached: all.length ? all.map((r) => r.reached).sort((a, b) => a - b)[Math.floor(all.length / 2)] : 0,
      median_minutes_played: all.length ? Math.round(all.map((r) => (r.playMs || 0) / 60000).sort((a, b) => a - b)[Math.floor(all.length / 2)]) : 0,
      by_business: tally('business'),
      by_location: tally('location'),
      by_length: tally('length'),
      by_grade: tally('grade'),
      dropped_after_month: dropAt,
    });
  },

  /* ---------------------------------------------------------------- auth -- */
  'POST /auth/request-code': (req, res, body) => {
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email.' });
    const code = String(randomInt(0, 1000000)).padStart(6, '0');
    db.codes[email] = { code, expires: Date.now() + 10 * 60 * 1000 };
    save();
    console.log(`\n  login code for ${email}: ${code}\n`);
    // Returning the code is a sign-in bypass for anyone who knows an address,
    // so it only ever happens when you opt in locally. A hosted backend has to
    // email it; until it does, accounts stay switched off (see ENABLE_ACCOUNTS).
    return send(res, 200, DEV_CODES ? { ok: true, devCode: code } : { ok: true });
  },

  'POST /auth/verify': (req, res, body) => {
    const email = String(body.email || '').trim().toLowerCase();
    const entry = db.codes[email];
    if (!entry || entry.code !== String(body.code || '').trim()) {
      return send(res, 400, { error: 'That code did not work.' });
    }
    if (Date.now() > entry.expires) return send(res, 400, { error: 'That code has expired.' });
    delete db.codes[email];

    let profile = Object.values(db.profiles).find((p) => p.email === email);
    if (!profile) {
      const id = randomUUID();
      // a placeholder the player renames on first launch; the suffix keeps
      // display names unique when two addresses share a local part
      profile = {
        id, email,
        display_name: `${email.split('@')[0]}-${id.slice(0, 4)}`,
        current_streak: 0, longest_streak: 0, last_played_on: null,
      };
      db.profiles[id] = profile;
    }
    const token = randomUUID();
    db.sessions[token] = profile.id;
    save();
    return send(res, 200, { token, profile });
  },

  /* ------------------------------------------------------------- profile -- */
  'GET /me': (req, res) => {
    const p = userFor(req);
    return p ? send(res, 200, p) : send(res, 401, { error: 'Not signed in.' });
  },

  'PATCH /me': (req, res, body) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    const name = String(body.display_name || '').trim();
    if (name.length < 2 || name.length > 24) return send(res, 400, { error: 'Pick 2 to 24 characters.' });
    const taken = Object.values(db.profiles)
      .some((o) => o.id !== p.id && o.display_name.toLowerCase() === name.toLowerCase());
    if (taken) return send(res, 409, { error: 'That name is taken. Try another.' });
    p.display_name = name;
    save();
    return send(res, 200, p);
  },

  'POST /streak': (req, res) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    const out = touchStreak(p);
    save();
    return send(res, 200, out);
  },

  /* -------------------------------------------------------------- progress */
  'POST /runs': (req, res, body) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    const id = randomUUID();
    db.runs[id] = {
      id, user_id: p.id,
      business: body.business, location: body.location, owner_name: body.owner_name,
      started_at: new Date().toISOString(), ended_at: null,
      best_cash: 0, final_cash: null, months: 0,
    };
    save();
    return send(res, 200, { id });
  },

  'POST /runs/day': (req, res, body) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    const run = db.runs[body.run_id];
    if (!run || run.user_id !== p.id) return send(res, 404, { error: 'No such run.' });
    // The client speaks camelCase and the store is snake_case. Matching on the
    // wrong spelling made game_day undefined on every row, so each month
    // overwrote the last instead of appending -- normalise before comparing.
    const gameDay = body.game_day ?? body.gameDay;
    const row = {
      run_id: body.run_id,
      user_id: p.id,
      game_day: gameDay,
      game_month: body.game_month ?? body.gameMonth,
      revenue: body.revenue, costs: body.costs,
      profit: body.profit, cash: body.cash,
      recorded_at: new Date().toISOString(),
    };
    if (gameDay == null) return send(res, 400, { error: 'game_day is required.' });
    // idempotent on (run, day): replaying a month corrects it, never doubles it
    const i = db.days.findIndex((d) => d.run_id === body.run_id && d.game_day === gameDay);
    if (i >= 0) db.days[i] = row; else db.days.push(row);
    save();
    return send(res, 200, { ok: true });
  },

  'PATCH /runs': (req, res, body) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    const run = db.runs[body.run_id];
    if (!run || run.user_id !== p.id) return send(res, 404, { error: 'No such run.' });
    run.best_cash = Math.max(Number(run.best_cash || 0), Number(body.cash || 0));
    run.months = body.months ?? run.months;
    if (body.ended) { run.ended_at = new Date().toISOString(); run.final_cash = body.cash; }
    save();
    return send(res, 200, { ok: true });
  },

  /* ---------------------------------------------------------- leaderboard -- */
  'GET /leaderboard': (req, res) => send(res, 200, leaderboard().slice(0, 50)),

  'GET /leaderboard/me': (req, res) => {
    const p = userFor(req);
    if (!p) return send(res, 401, { error: 'Not signed in.' });
    return send(res, 200, leaderboard().find((r) => r.user_id === p.id) ?? null);
  },
  'GET /health': (req, res) => send(res, 200, { ok: true, mentor: !!mentorCore && !!process.env.ANTHROPIC_API_KEY }),
  /* -------------------------------------------------------------- mentor -- */
  'POST /mentor': async (req, res, body) => {
    if (!mentorCore) return send(res, 503, { error: 'The mentor is not available on this server.' });
    if (!process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: 'The mentor needs ANTHROPIC_API_KEY on the server.' });
    if (limited(req.socket.remoteAddress || 'unknown')) return send(res, 429, { error: 'Slow down a little.' });
    if (overDailyCap()) return send(res, 429, { error: 'The mentor has reached its daily limit. Try again tomorrow.' });
    const v = mentorCore.validateRequest(body);
    if (!v.ok) return send(res, 400, { error: v.error });
    const reply = await runMentor(v.req);
    return reply ? send(res, 200, reply) : send(res, 502, { error: 'The mentor could not answer.' });
  },
};

// Accounts, runs and the leaderboard are reachable only when you ask for them.
// They trust the client for best_cash and have no real email send, so leaving
// them on in public would mean a forgeable leaderboard. The 3D game does not
// use them at all; the mentor and telemetry work with these off.
const ACCOUNTS_ON = process.env.ENABLE_ACCOUNTS === '1';
const ACCOUNT_ROUTES = /^(POST \/auth|GET \/me|PATCH \/me|POST \/streak|POST \/runs|PATCH \/runs|GET \/leaderboard)/;

createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const path = req.url.split('?')[0].replace(/\/$/, '');
  const key = `${req.method} ${path}`;
  if (!ACCOUNTS_ON && ACCOUNT_ROUTES.test(key)) {
    return send(res, 404, { error: 'Accounts are switched off on this server.' });
  }
  const handler = routes[key];
  if (!handler) return send(res, 404, { error: `No route for ${req.method} ${path}` });

  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 262144) req.destroy(); }); // no request is ever this big
  req.on('end', () => {
    let body = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { return send(res, 400, { error: 'Bad JSON.' }); }
    try {
      const out = handler(req, res, body);
      if (out && typeof out.catch === 'function') out.catch((e) => send(res, 500, { error: String(e) }));
    } catch (e) { send(res, 500, { error: String(e) }); }
  });
}).listen(PORT, () => {
  console.log(`BizSim backend on http://localhost:${PORT}`);
  console.log(`  ${Object.keys(db.profiles).length} players, ${Object.keys(db.runs).length} runs`);
});
