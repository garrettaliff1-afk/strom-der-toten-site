import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../strom-der-toten.html', import.meta.url),'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(start,end){const a=script.indexOf(start),b=script.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return script.slice(a,b);}
function line(prefix){const l=script.split('\n').find(x=>x.startsWith(prefix));assert.ok(l,prefix);return l;}
const store = () => {const values=new Map();return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v))};};
test('all inline scripts parse',()=>{
 for(const file of ['strom-der-toten.html','index.html','games.html','leaderboard.html']){
  const h=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
  for(const m of h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1],{filename:file});
 }
});
test('personal records use separate map and mode keys without removing legacy scores',()=>{
 const localStorage=store();localStorage.setItem('graveloot.best','16');localStorage.setItem('graveloot.best.chaos','8');
 const ctx=vm.createContext({localStorage});
 vm.runInContext("const MAPS=[{id:'eisenhof'},{id:'lichtspiel'}], MODES=[{id:'std'},{id:'chaos'}];"+section('function bestKey','function getStats'),ctx);
 assert.equal(vm.runInContext('saveBest(1,0,5).best',ctx),5);
 assert.equal(vm.runInContext('saveBest(1,1,7).best',ctx),7);
 assert.equal(vm.runInContext('saveBest(1,0,3).isBest',ctx),false);
 assert.equal(vm.runInContext('getBest(0,0)',ctx),16);
 assert.equal(vm.runInContext('getBest(0,1)',ctx),8);
 assert.equal(vm.runInContext('getBest(1,0)',ctx),5);
 assert.equal(vm.runInContext('getBest(1,1)',ctx),7);
 assert.match(section('function finishOver','function proneSpot'),/saveBest\(MAPS.findIndex\(m=>m.id===MAPID\),LAYOUT_CHAOS\?1:0,round\)/);
});
test('corrupt settings fall back and saved settings are normalized',()=>{
 const localStorage=store();const code=line('const rand=')+'\n'+section('const SET=','function saveSet')+'\nJSON.stringify(SET)';
 for(const saved of ['{','null','{"gfx":"bad","vol":"bad","fps":12}']){
  localStorage.setItem('strom.settings',saved);const s=JSON.parse(vm.runInNewContext(code,{localStorage}));assert.equal(s.gfx,'auto');assert.equal(s.vol,.85);assert.equal(s.fps,false);
 }
 localStorage.setItem('strom.settings','{"gfx":"low","vol":5,"muted":true}');
 const s=JSON.parse(vm.runInNewContext(code,{localStorage}));assert.equal(s.gfx,'low');assert.equal(s.vol,1);assert.equal(s.muted,true);
});
test('both maps are connected in Standard and 12 seeded Chaos layouts apiece',()=>{
 const code=[line('const rand='),section('/* ================= MAP ================= */','/* ---------- Lichtspielhaus:'),line('const WMAT='),line('const HINTS='),line('function distRect('),line('const OUTDOOR='),line('const ZTINT='),section('/* ================= LAYOUT:', 'function paintProps(')].join('\n');
 const ctx=vm.createContext({});
 vm.runInContext(code,ctx);
 const res=vm.runInContext(`
 let seed=20261222;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function inspect(){
  const start=Math.floor(START.y/CS)*GW+Math.floor(START.x/CS),seen=new Set([start]),q=[start];
  for(let h=0;h<q.length;h++){const i=q[h],x=i%GW,y=Math.floor(i/GW);for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k],j=ny*GW+nx;if(nx>=0&&ny>=0&&nx<GW&&ny<GH&&grid[j]&&!seen.has(j)){seen.add(j);q.push(j);}}}
  const test=[POWER,FORGE,MAINFRAME,...PADS,...PERKS,...CAP_POOL,ARMORY,ALTAR,VAULT];
  return !!grid[start]&&test.every(o=>{const cx=Math.floor(o.x/CS),cy=Math.floor(o.y/CS);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(seen.has((cy+j)*GW+cx+i))return true;return false;});
 }
 const result={};for(const id of ['eisenhof','lichtspiel']){
  loadMap(id);applyLayout(false);const standard=inspect();let success=0;
  for(let i=0;i<12;i++){loadMap(id);applyLayout(true);if(LAYOUT_CHAOS&&inspect())success++;}
  result[id]={standard,success};
 }JSON.stringify(result)`,ctx);
 assert.deepEqual(JSON.parse(res),{eisenhof:{standard:true,success:12},lichtspiel:{standard:true,success:12}});
});
function leaderboardHarness(fetch) {
 const localStorage=store();localStorage.setItem('strom.name','Test player');
 const elements=new Map();
 function el(){return {textContent:'',innerHTML:'',value:'',children:[],addEventListener(k,fn){this[k]=fn;},append(...children){this.children.push(...children);}};}
 function $(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);}
 const document={querySelectorAll:()=>[],createElement:()=>el()};
 const ctx=vm.createContext({localStorage,$,document,fetch,URLSearchParams,AbortSignal});
 vm.runInContext("let MAPS=[{id:'eisenhof',name:'Eisenhof'},{id:'lichtspiel',name:'Lichtspielhaus'}],MAPID='eisenhof',LAYOUT_CHAOS=false,state='play',round=1,P={kills:0,fired:0},EGG={state:0};function objCount(){return 0;}"+script.slice(script.indexOf('const LB=(()=>{')),ctx);
 return {ctx,$,eval:code=>vm.runInContext(code,ctx)};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const response=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}});
test('a delayed token cannot be attached to the wrong run across quick restarts',async()=>{
 const tokens=[deferred(),deferred()],posts=[];let starts=0;
 const h=leaderboardHarness((url,opt)=>url.endsWith('/run')?tokens[starts++].promise:(posts.push(JSON.parse(opt.body)),Promise.resolve(response({id:posts.length,rank:1,mapRank:1}))));
 h.eval("LB.begin();state='over';round=2;P.kills=8;LB.over();");
 h.eval("MAPID='lichtspiel';LAYOUT_CHAOS=true;state='play';LB.begin();state='over';round=4;P.kills=20;LB.over();");
 tokens[1].resolve(response({token:'second'}));await tick();tokens[0].resolve(response({token:'first'}));await tick();await tick();
 assert.deepEqual(posts.map(x=>[x.token,x.map,x.mode,x.rounds,x.kills]),[['second','Lichtspielhaus','chaos',4,20],['first','Eisenhof','std',2,8]]);
 assert.match(h.$('lbOver').textContent,/Lichtspielhaus/);
});
test('transient score failures can be retried using the same run and snapshot',async()=>{
 const posts=[];const h=leaderboardHarness((url,opt)=>{
  if(url.endsWith('/run'))return Promise.resolve(response({token:'same'}));
  posts.push(JSON.parse(opt.body));return Promise.resolve(posts.length===1?response({error:'Service unavailable'},503):response({id:1,rank:1,mapRank:1}));
 });
 h.eval("LB.begin();state='over';round=3;P.kills=8;LB.over();");await tick();await tick();
 const retry=h.$('lbOver').children.at(-1);assert.equal(retry.textContent,'Retry submission');
 retry.click();await tick();await tick();assert.equal(posts.length,2);assert.deepEqual(posts[1],posts[0]);assert.match(h.$('lbOver').textContent,/Posted as/);
});
