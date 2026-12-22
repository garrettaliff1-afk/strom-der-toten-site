import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker.js';

// A real in-memory SQLite database behind the small subset of the D1 API the
// worker uses. No live database, network or Cloudflare credentials required.
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(`CREATE TABLE scores (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, rounds INTEGER NOT NULL,
 kills INTEGER NOT NULL, shots INTEGER NOT NULL, map TEXT NOT NULL, mode TEXT NOT NULL,
 duration INTEGER NOT NULL, ip TEXT NOT NULL, created_at INTEGER NOT NULL
);
INSERT INTO scores(name,rounds,kills,shots,map,mode,duration,ip,created_at)
 VALUES('Existing player',2,10,10,'Eisenhof','std',20,'private',1);`);
function prepare(sql, params = []) {
 const stmt = () => sqlite.prepare(sql);
 return {
  bind(...args) { return prepare(sql, args); },
  all() { return Promise.resolve({ results: stmt().all(...params) }); },
  first() { return Promise.resolve(stmt().get(...params) ?? null); },
  run() { return Promise.resolve(this.exec()); },
  exec() { const r = stmt().run(...params); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; }
 };
}
const DB = {
 prepare,
 async batch(stmts) {
  sqlite.exec('BEGIN'); try {
   const result = stmts.map(s => s.exec()); sqlite.exec('COMMIT'); return result;
  } catch (err) { sqlite.exec('ROLLBACK'); throw err; }
 }
};
const env = { DB, ASSETS: { fetch: () => new Response('static') } };
async function request(path, method = 'GET', data) {
 const response = await worker.fetch(new Request('https://local.test'+path, {
  method, headers: { 'content-type':'application/json','cf-connecting-ip':'127.0.0.1' },
  ...(data !== undefined ? {body:JSON.stringify(data)} : {})
 }), env);
 return { status:response.status, body:await response.json() };
}
async function run() {
 const r = await request('/api/run','POST'); assert.equal(r.status,200); return r.body.token;
}
const score = (token, overrides={}) => ({token, name:'Test player', rounds:1, kills:0, shots:0, objectives:0, egg:false, map:'Lichtspielhaus', mode:'std', ...overrides});

test('legacy score survives schema upgrade and private fields are excluded', async () => {
 const r = await request('/api/leaderboard'); assert.equal(r.status,200);
 assert.equal(r.body.scores[0].name,'Existing player'); assert.equal(r.body.scores[0].objectives,0);
 assert.equal(r.body.scores[0].ip,undefined);
});
test('score creation, stable map rank, overall rank and filters', async () => {
 const t = await run(), r = await request('/api/score','POST',score(t));
 assert.equal(r.status,200); assert.equal(r.body.rank,2); assert.equal(r.body.mapRank,1);
 const r2 = await request('/api/score','POST',score(await run(),{name:'Tied player'}));
 assert.equal(r2.body.rank,3); assert.equal(r2.body.mapRank,2);
 const r3 = await request('/api/score','POST',score(await run(),{name:'Chaos player',mode:'chaos'}));
 assert.equal(r3.body.rank,1); assert.equal(r3.body.mapRank,1);
 const eisen = await request('/api/leaderboard?mode=std&map=Eisenhof');
 assert.deepEqual(eisen.body.scores.map(r=>r.name),['Existing player']);
 const theater = await request('/api/leaderboard?mode=std&map=Lichtspielhaus');
 assert.deepEqual(theater.body.scores.map(r=>r.name),['Test player','Tied player']);
 const all = await request('/api/leaderboard?mode=all&map=all');
 assert.equal(all.body.scores.length,4);
 assert.equal((await request('/api/score','POST',score(t))).status,409);
});
test('invalid requests are rejected without writing scores or consuming the run', async () => {
 const t=await run();
 for (const body of [null,[],score(t,{map:'bad'}),score(t,{mode:'bad'}),score(t,{objectives:-1}),score(t,{egg:true}),score(t,{shots:1.1})]) {
  assert.equal((await request('/api/score','POST',body)).status,400);
 }
 assert.equal((await request('/api/leaderboard?map=bad')).status,400);
 assert.equal((await request('/api/score','POST',score(t))).status,200);
});
test('a failed score insert rolls back the run claim', async () => {
 const t=await run();
 sqlite.exec("CREATE TRIGGER fail_test BEFORE INSERT ON scores WHEN NEW.name='Fail test' BEGIN SELECT RAISE(ABORT,'test'); END;");
 const bad=await request('/api/score','POST',score(t,{name:'Fail test'}));assert.equal(bad.status,500);assert.equal(bad.body.detail,undefined);
 assert.equal(sqlite.prepare('SELECT used FROM runs WHERE token=?').get(t).used,0);
 sqlite.exec('DROP TRIGGER fail_test');
 assert.equal((await request('/api/score','POST',score(t))).status,200);
});
test('admin deletion is denied without a configured key',async()=>{
 assert.equal((await request('/api/score/1','DELETE')).status,403);
});
