// Strom der Toten leaderboard API (Cloudflare Worker + D1).
// Static files are served by Workers static assets; only /api/* reaches this code.
//
//   POST /api/run          -> { token }                 start a run (call when the player deploys)
//   POST /api/score        { token, name, rounds, kills, shots, objectives (0-7), egg, map, mode } -> { ok, id, rank, mapRank }
//   GET  /api/leaderboard  ?mode=std|chaos|all&map=all|Eisenhof|Lichtspielhaus&limit=50 -> { scores: [...] }
//   DELETE /api/score/:id  header X-Admin-Key           remove a bad entry (needs ADMIN_KEY secret)
//
// Ranking: rounds (desc) > kills (desc) > bullets fired (asc, fewer = cleaner) > oldest first.

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS runs (
     token TEXT PRIMARY KEY,
     ip TEXT NOT NULL,
     started_at INTEGER NOT NULL,
     used INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS scores (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     rounds INTEGER NOT NULL,
     kills INTEGER NOT NULL,
     shots INTEGER NOT NULL,
     objectives INTEGER NOT NULL DEFAULT 0,
     egg INTEGER NOT NULL DEFAULT 0,
     map TEXT NOT NULL,
     mode TEXT NOT NULL,
     duration INTEGER NOT NULL,
     ip TEXT NOT NULL,
     created_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS scores_rank ON scores (mode, rounds DESC, kills DESC, shots ASC, created_at ASC)`,
  `CREATE INDEX IF NOT EXISTS scores_map_rank ON scores (mode, map, rounds DESC, kills DESC, shots ASC, id ASC)`,
  `CREATE INDEX IF NOT EXISTS runs_ip ON runs (ip, started_at)`,
];

let schemaReady;
function ensureSchema(db) {
  if (!schemaReady) schemaReady = (async () => {
    await db.batch(SCHEMA.map((s) => db.prepare(s)));
    // Backward-compatible with the original leaderboard schema.
    const cols = (await db.prepare("PRAGMA table_info(scores)").all()).results.map((c) => c.name);
    for (const [name, def] of [["objectives", "INTEGER NOT NULL DEFAULT 0"], ["egg", "INTEGER NOT NULL DEFAULT 0"]]) {
      if (!cols.includes(name)) {
        try { await db.prepare(`ALTER TABLE scores ADD COLUMN ${name} ${def}`).run(); }
        catch (err) {
          // Another Worker isolate may have just migrated the same database.
          const current = (await db.prepare("PRAGMA table_info(scores)").all()).results;
          if (!current.some(c => c.name === name)) throw err;
        }
      }
    }
  })().catch(err => { schemaReady = undefined; throw err; });
  return schemaReady;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

async function ipHash(request) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("strom:" + ip));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const now = () => Math.floor(Date.now() / 1000);
const int = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : null);
const MAPS = new Set(["Eisenhof", "Lichtspielhaus"]);
const MODES = new Set(["std", "chaos"]);

// Most zombies a run could plausibly have killed by the given round (generous on purpose).
function killCap(rounds) {
  let total = 50;
  for (let n = 1; n <= rounds; n++) total += Math.round(6 + n * 3 + n * n * 0.08) + 8;
  return total;
}

function cleanName(raw) {
  if (typeof raw !== "string") return null;
  const name = raw.normalize("NFKC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
  return name.length >= 1 ? name : null;
}

async function startRun(request, env) {
  const ip = await ipHash(request);
  const t = now();
  const token = crypto.randomUUID();
  const [created] = await env.DB.batch([
    env.DB.prepare(`INSERT INTO runs (token, ip, started_at)
      SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM runs WHERE ip = ? AND started_at > ?) < 40`)
      .bind(token, ip, t, ip, t - 600),
    env.DB.prepare("DELETE FROM runs WHERE started_at < ?").bind(t - 86400 * 2),
  ]);
  if (!created.meta || created.meta.changes !== 1) return json({ error: "Slow down a little." }, 429);
  return json({ token });
}

async function submitScore(request, env) {
  let body;
  if (Number(request.headers.get("content-length")) > 8192) return json({ error: "Request too large." }, 413);
  try {
    const raw = await request.text();
    if (raw.length > 8192) return json({ error: "Request too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Bad request." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Bad request." }, 400);
  const name = cleanName(body.name);
  const rounds = int(body.rounds), kills = int(body.kills), shots = int(body.shots);
  const objectives = body.objectives === undefined ? 0 : int(body.objectives);
  const egg = body.egg === true || body.egg === 1 ? 1 : 0;
  if (objectives === null || objectives > 7 || (egg && objectives !== 7) ||
      (body.egg !== undefined && ![true,false,0,1].includes(body.egg))) return json({ error: "Bad objectives." }, 400);
  const mode = body.mode === undefined ? "std" : body.mode;
  const map = body.map === undefined ? "Eisenhof" : body.map;
  if (!MODES.has(mode) || !MAPS.has(map)) return json({ error: "Unknown map or mode." }, 400);
  if (!name) return json({ error: "Enter a name (1–16 characters)." }, 400);
  if (rounds === null || kills === null || shots === null || rounds < 1 || rounds > 1000)
    return json({ error: "Bad stats." }, 400);
  if (typeof body.token !== "string" || body.token.length > 80) return json({ error: "Missing run token." }, 400);

  const run = await env.DB.prepare("SELECT started_at, used FROM runs WHERE token = ?").bind(body.token).first();
  if (!run) return json({ error: "Unknown run." }, 400);
  if (run.used) return json({ error: "This run was already posted." }, 409);

  const t = now();
  const duration = t - run.started_at;
  // Light sanity checks. They stop casual fakes, not a determined cheater.
  if (duration < (rounds - 1) * 4) return json({ error: "That run was too fast to be real." }, 400);
  if (duration > 60 * 60 * 12) return json({ error: "Run expired." }, 400);
  if (kills > killCap(rounds)) return json({ error: "Too many kills for that round." }, 400);

  const ip = await ipHash(request);
  // Claim and insert in one atomic batch. A failed insertion never consumes a run.
  const [ins] = await env.DB.batch([
    env.DB.prepare(`INSERT INTO scores (name, rounds, kills, shots, objectives, egg, map, mode, duration, ip, created_at)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM runs WHERE token = ? AND used = 0`)
      .bind(name, rounds, kills, shots, objectives, egg, map, mode, duration, ip, t, body.token),
    env.DB.prepare("UPDATE runs SET used = 1 WHERE token = ? AND used = 0").bind(body.token),
  ]);
  if (!ins.meta || ins.meta.changes !== 1) return json({ error: "This run was already posted." }, 409);
  const id = ins.meta.last_row_id;

  const betterThan = `(rounds > ?2 OR (rounds = ?2 AND kills > ?3) OR
    (rounds = ?2 AND kills = ?3 AND shots < ?4) OR
    (rounds = ?2 AND kills = ?3 AND shots = ?4 AND id < ?5))`;
  const [overall, perMap] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM scores WHERE mode = ?1 AND ${betterThan}`).bind(mode, rounds, kills, shots, id).first(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM scores WHERE mode = ?1 AND ${betterThan} AND map = ?6`).bind(mode, rounds, kills, shots, id, map).first(),
  ]);
  return json({ ok: true, id, rank: (overall?.n || 0) + 1, mapRank: (perMap?.n || 0) + 1 });
}

async function leaderboard(url, env) {
  const modeQ = url.searchParams.get("mode") || "std";
  const mapQ = url.searchParams.get("map") || "all";
  if ((modeQ !== "all" && !MODES.has(modeQ)) || (mapQ !== "all" && !MAPS.has(mapQ))) return json({ error: "Unknown map or mode." }, 400);
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10) || 50));
  const conditions = [], params = [];
  if (modeQ !== "all") { conditions.push("mode = ?"); params.push(modeQ); }
  if (mapQ !== "all") { conditions.push("map = ?"); params.push(mapQ); }
  const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
  const stmt = env.DB.prepare(`SELECT id, name, rounds, kills, shots, objectives, egg, map, mode, created_at FROM scores ${where}
     ORDER BY rounds DESC, kills DESC, shots ASC, id ASC LIMIT ?`);
  const res = await stmt.bind(...params, limit).all();
  return json({ scores: res.results || [] });
}

async function deleteScore(request, env, id) {
  if (!env.ADMIN_KEY || request.headers.get("x-admin-key") !== env.ADMIN_KEY) return json({ error: "Nope." }, 403);
  await env.DB.prepare("DELETE FROM scores WHERE id = ?").bind(id).run();
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      await ensureSchema(env.DB);
      const m = request.method;
      if (url.pathname === "/api/run" && m === "POST") return await startRun(request, env);
      if (url.pathname === "/api/score" && m === "POST") return await submitScore(request, env);
      if (url.pathname === "/api/leaderboard" && m === "GET") return await leaderboard(url, env);
      const del = url.pathname.match(/^\/api\/score\/(\d+)$/);
      if (del && m === "DELETE") return await deleteScore(request, env, Number(del[1]));
      return json({ error: "Not found." }, 404);
    } catch (err) {
      console.error("Leaderboard request failed", err);
      return json({ error: "Server error. Please try again." }, 500);
    }
  },
};
