import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../strom-der-toten.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(start,end){const a=script.indexOf(start),b=script.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return script.slice(a,b);}
function line(prefix){const l=script.split('\n').find(x=>x.startsWith(prefix));assert.ok(l,prefix);return l;}
function harness(setup,code){const ctx=vm.createContext({});vm.runInContext(setup+'\n'+code,ctx);return s=>vm.runInContext(s,ctx);}
function json(run,code){return JSON.parse(run('JSON.stringify('+code+')'));}
function projectileHarness(){
 return harness(`
 const CS=40,solid=new Set();
 const blocked=(x,y)=>x<0||y<0||x>=8||y>=8||solid.has(x+','+y);
 let state='play',zombies=[],LANTERNS=[],hits=[],explosions=[],walls=[],parts=[],ann=[];
 const SIDE={lanternDone:false},RUN_EVENTS={bonus:0};
 const playing=()=>state==='play',hitZ=z=>{hits.push(z.id);z.dead=true;},dmgMul=()=>1,ELC={};
 const explode=(x,y)=>explosions.push([x,y]),wallHit=(b,x,y)=>walls.push([x,y]),wolfpack=()=>{},sfx=()=>{},announce=(...a)=>ann.push(a),rand=(a,b)=>(a+b)/2;
 const bullet=(opts={})=>({x:10,y:20,r:2,life:1,vx:1200,vy:0,pierce:0,bounce:0,hit:new Set(),dmg:10,gun:{},...opts});
 `,section('function projectileWall','function update(dt)'));
}
test('swept grid traversal detects a thin wall even when the endpoint is clear',()=>{
 const r=projectileHarness();
 r("solid.add('2,0')");
 for(const expr of ['projectileWall(10,20,180,0)','projectileWall(190,20,-180,0)']){const h=json(r,expr);assert.equal(h.axis,'x');assert.ok(Math.abs(h.t-70/180)<1e-9);}
 assert.equal(r('projectileWall(10,20,0,0)'),null);
 assert.equal(r('projectileWall(90,20,0,0).t'),0);
 assert.equal(r('projectileWall(10,20,-30,0).axis'),'x');
});
test('diagonal corner traversal cannot tunnel through an occupied side cell',()=>{
 const r=projectileHarness();
 r("solid.add('1,0')");
 assert.deepEqual(json(r,'projectileWall(20,20,40,40)'),{t:.5,axis:'both'});
 r('solid.clear()');assert.equal(r('projectileWall(20,20,40,40)'),null);
 r("solid.add('0,1')");assert.equal(r('projectileWall(20,20,0,80).axis'),'y');
});
test('non-piercing shot hits the closest zombie regardless of spawn order',()=>{
 const r=projectileHarness();
 r("zombies=[{id:'far',x:90,y:20,r:5},{id:'near',x:35,y:20,r:5}];var b=bullet();sweepProjectile(b,10,20,100,0)");
 assert.deepEqual(json(r,'hits'),['near']);assert.equal(r('b.life'),0);assert.equal(r('b.x'),28);
});
test('piercing bullets strike in travel order then advance all the way to the endpoint',()=>{
 const r=projectileHarness();
 r("zombies=[{id:'far',x:90,y:20,r:5},{id:'near',x:35,y:20,r:5}];var b=bullet({pierce:2});sweepProjectile(b,10,20,100,0)");
 assert.deepEqual(json(r,'hits'),['near','far']);assert.equal(r('b.x'),110);assert.equal(r('b.life'),1);assert.equal(r('b.pierce'),0);
});
test('enemies in front of a wall are hittable but enemies behind it are not',()=>{
 const r=projectileHarness();
 r("solid.add('2,0');zombies=[{id:'behind',x:145,y:20,r:8},{id:'front',x:45,y:20,r:5}];var b=bullet({pierce:2});sweepProjectile(b,10,20,180,0)");
 assert.deepEqual(json(r,'hits'),['front']);assert.equal(r('b.life'),0);assert.ok(r('b.x')<80&&r('b.x')>79);
});
test('ricochet reflects the actual wall normal and explosion uses contact position',()=>{
 const r=projectileHarness();
 r("solid.add('2,0');var b=bullet({bounce:1});sweepProjectile(b,10,20,180,0)");
 assert.equal(r('b.vx'),-1200);assert.equal(r('b.bounce'),0);assert.ok(r('b.x')<80&&r('b.x')>79);
 r("var c=bullet({splash:40});sweepProjectile(c,10,20,180,0)");
 assert.equal(r('explosions.length'),1);assert.ok(r('explosions[0][0]')<80&&r('explosions[0][0]')>79);
});
test('high-speed projectiles can hit a lantern between frames and queue a bonus',()=>{
 const r=projectileHarness();
 r("LANTERNS=[{x:55,y:20,hit:false},...Array.from({length:4},()=>({hit:true}))];var b=bullet();sweepProjectile(b,10,20,110,0)");
 assert.equal(r('LANTERNS[0].hit'),true);assert.equal(r('SIDE.lanternDone'),true);assert.equal(r('RUN_EVENTS.bonus'),.9);assert.equal(r('b.life'),0);
});
function eventHarness(){
 return harness(`
 const P={usedSecond:true,repairT:4},RUN_EVENTS={warden:0,egg:0,bonus:0};let runEpoch=0;
 let state='play',prevState='play',round=6,toSpawn=6,spawned=6,spawnT=0,clearedT=1,betweenT=2,bossDue=true,packAt=7,deathT=1,picking=true,pickReturn='cleared',pickBonus=true,pickCards=[1],rerolls=4;
 let teleFx=1,flash=1,roundPulse=1,shake=1,hurtFlash=1,muzzle=1,powerT=10,HM={t:1,at:5,kill:true},newBullets=[1],flowCell=3,flowT=5,flowDirty=false;
 const active=[true,false,false,false,false,true],SIDE={warden:0},SPAWNS=[{z:5}],zombies=[],picks=[];
 const playing=()=>['play','cleared','between'].includes(state),spawnPoint=()=>({z:0}),spawnZombie=(kind,sp)=>{const z={kind,sp,hp:100,max:100,spd:60};zombies.push(z);return z;},announce=()=>{},MS=()=>({boss:'Warden',bossV:'arrives'});
 const showPick=b=>{picks.push({b,from:state});state='pick';};
 `,section('function resetRunState','const A=')+'\n'+section('function pendingBossCount','function startRound(n)'));
}
test('new run clears consumed augment and reinitializes all transient scheduling fields',()=>{
 const r=eventHarness();r('RUN_EVENTS.warden=1;RUN_EVENTS.egg=2;RUN_EVENTS.bonus=.5;resetRunState()');
 assert.equal(r('P.usedSecond'),undefined);assert.equal(r('P.repairT'),undefined);
 assert.deepEqual(json(r,'RUN_EVENTS'),{warden:0,egg:0,bonus:0});assert.equal(r('runEpoch'),1);assert.equal(r('round'),0);assert.equal(r('spawned'),0);assert.equal(r('picking'),false);assert.equal(r('newBullets.length'),0);
 assert.match(section('function newRun','function addPts'),/orbHit:new WeakMap\(\)/);
});
test('warden cannot spawn during pause and pending bosses block premature clear',()=>{
 const r=eventHarness();
 r('advanceRunEvents(.5)');assert.equal(r('RUN_EVENTS.warden'),2);assert.equal(r('hasPendingBoss()'),true);
 r("state='paused';advanceRunEvents(99)");assert.equal(r('RUN_EVENTS.warden'),2);assert.equal(r('zombies.length'),0);
 r("state='play';advanceRunEvents(2)");assert.equal(r('hasPendingBoss()'),false);assert.equal(r('zombies[0].kind'),'warden');
 r('advanceRunEvents(10)');assert.equal(r('zombies.length'),1);
 assert.match(section('function update(dt)','function gameOver'),/zombies\.length===0&&!hasPendingBoss\(\)/);
});
test('egg boss waits for live play and queued bonus survives cleared and between states',()=>{
 const r=eventHarness();
 r("SIDE.warden=2;RUN_EVENTS.egg=2.6;RUN_EVENTS.bonus=.9;state='paused';advanceRunEvents(10)");
 assert.equal(r('RUN_EVENTS.bonus'),.9);assert.equal(r('RUN_EVENTS.egg'),2.6);
 r("state='cleared';advanceRunEvents(1)");assert.deepEqual(json(r,'picks'),[{b:true,from:'cleared'}]);assert.equal(r('RUN_EVENTS.egg'),2.6);
 r("state='between';advanceRunEvents(10)");assert.equal(r('zombies.length'),0);
 r("state='play';advanceRunEvents(3)");assert.equal(r('zombies[0].egg'),true);assert.equal(r('zombies[0].hp'),300);assert.equal(r('hasPendingBoss()'),false);
});
test('bonus selection returns to cleared state and cannot replace the round reward',()=>{
 const r=harness(`
 let state='cleared',picking=false,pickReturn=null,pickBonus=false,pickCards=[],round=7,runEpoch=1,betweenT=0;
 const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,{hidden:true,textContent:'',disabled:false});return elements.get(id);};
 const playing=()=>['cleared','between','play'].includes(state),resetInput=()=>{},sfx=()=>{},renderPick=()=>{},offerCards=()=>[{r:'rare'}],applyRogue=()=>{},setTimeout=fn=>fn(),box={querySelectorAll:()=>[]};
 elements.set('augChoices',box);
 `,section('function showPick','function renderPick')+'\n'+section('function takeAug','function applyRogue'));
 r('showPick(true);takeAug(pickCards[0],{})');assert.equal(r('state'),'cleared');
 r('showPick(false);takeAug(pickCards[0],{})');assert.equal(r('state'),'between');assert.equal(r('betweenT'),3);
});
function lootHarness(){return harness(`
 const CS=40,GW=4,GH=4,zoneOf=Array(16).fill(0),active=[true,false];
 let ground=[];const P={x:20,y:20},rand=()=>0,blocks=new Set(['1,1']);
 const blocked=(x,y)=>x<0||y<0||x>=GW||y>=GH||blocks.has(x+','+y);
 const pushOut=()=>{};
 `,section('function safeDropPoint','/* ================= ROUNDS ================= */'));}
test('quest loot stays in the world indefinitely when ordinary loot exceeds cap',()=>{
 const r=lootHarness();
 r("var prize={ri:6,name:'Prize'};dropGun(prize,20,20,true);for(let i=0;i<40;i++)dropGun({ri:1,id:i},20,20)");
 assert.equal(r('ground.length'),18);assert.equal(r('ground.find(l=>l.gun===prize).life'),Infinity);
 r("ground=[];dropGun(prize,20,20)");assert.equal(r('ground[0].life'),Infinity,'swapping the protected reward out must not remove protection');
});
test('loot competes by rarity instead of evicting earlier high-grade drops',()=>{
 const r=lootHarness();r("for(let i=0;i<18;i++)dropGun({ri:4,id:i},20,20);dropGun({ri:0,id:99},20,20)");
 assert.equal(r('ground.length'),18);assert.equal(r('ground.some(l=>l.gun.id===99)'),false);
 r("dropGun({ri:5,id:100},20,20)");
 assert.equal(r('ground.some(l=>l.gun.id===100)'),true);
});
test('items embedded in solids or unopened rooms are relocated onto open floor',()=>{
 const r=lootHarness();
 assert.equal(r('blocked(Math.floor(safeDropPoint(60,60).x/40),Math.floor(safeDropPoint(60,60).y/40))'),false);
 r('zoneOf[2]=1');assert.notEqual(r('Math.floor(safeDropPoint(100,20).x/40)+Math.floor(safeDropPoint(100,20).y/40)*4'),2);
});
test('death animation advances only effects and does not run gameplay again',()=>{
 const r=harness(`
 let gtime=1,state='dying',parts=[{t:0,max:1,x:0,y:0,vx:10,vy:10}],booms=[],bolts=[],texts=[],P={hp:0,kills:8,earned:400};
 `,section('function advanceDeathFx','function frame(now)'));
 r('advanceDeathFx(.5)');assert.equal(r('P.hp'),0);assert.equal(r('P.kills'),8);assert.equal(r('P.earned'),400);assert.ok(r('parts[0].t')>0);
 assert.match(section('function frame(now)','const AQ='),/if\(state==='dying'\)\{advanceDeathFx\(dt\)/);
 assert.match(section('function damageZ','function killZ'),/state==='dying'/);
});
test('bad persisted stats and collection records are isolated without discarding valid entries',()=>{
 const r=harness(`
 let raw='null';const localStorage={getItem:()=>raw};
 `,line('function getStats')+'\n'+line('function loadColl'));
 for(const raw of ['null','true','"bad"','[]','{']){r('raw='+JSON.stringify(raw));assert.deepEqual(json(r,'getStats()'),{});assert.deepEqual(json(r,'loadColl()'),{});}
 r('raw=\'{"runs":3,"kills":"bad","futureField":123}\'');assert.deepEqual(json(r,'getStats()'),{runs:3,futureField:123});
 r('raw=\'{"w:arc":{"n":2,"first":1},"bad":1,"bad2":{"n":0}}\'');assert.deepEqual(json(r,'loadColl()'),{'w:arc':{n:2,first:1}});
});

test('loot comparison colors use total pellet damage and estimated base DPS',()=>{
 const r=harness(`const dmgMul=()=>1.2,rateMul=()=>1.1,magOf=g=>g.mag,relMul=()=>1;const fmt=String;`,section('const statShot=','function subLine'));
 const r1=r('statShot({dmg:12,pel:5})'),r2=r('statShot({dmg:30,pel:1})');
 assert.ok(r1>r2,'shotgun total shot damage must not be shown as worse than a lower-damage rifle');
 assert.ok(Math.abs(r('statDps({dmg:12,pel:5,rate:2})')-158.4)<1e-9);
});
test('actual newRun initializes a clean player after an advanced run',()=>{
 const r=harness(`
 const P={usedSecond:true,repairT:4,orbHit:new Map(),kills:500,runSec:1500,customStale:true};
 const RUN_EVENTS={warden:2,egg:1,bonus:.2};let runEpoch=3;
 let state='over',prevState='play',round=20,toSpawn=80,spawned=78,spawnT=.1,clearedT=1,betweenT=0,bossDue=true,packAt=7,deathT=1,picking=true,pickReturn='cleared',pickBonus=true,pickCards=[1],rerolls=4;
 let teleFx=1,flash=1,roundPulse=1,shake=1,hurtFlash=1,muzzle=1,powerT=10,HM={t:1,at:5,kill:true},newBullets=[1],flowCell=3,flowT=5,flowDirty=false;
 let PSPR={},GRAIN={},groanT=0,CASE=[],NADES=[],visited,ptsAcc=50,BOTTLES=[],HURTD=[],zombies=[1],bullets=[1],ground=[1],pups=[1],parts=[],texts=[],bolts=[],booms=[],flyers=[],souls=[],dying=[],MOTES=[],timers={insta:3,dbl:4},active=[],power=true;
 const CHAOS=false,START={x:20,y:40},RIG={forget(){}},LEAD={x:4,y:4},EGG={state:2,t:1},CRATE_SPOTS=[{},{}],CRATE={},QUEST={},TELE={},SIDE={},ARMORY={},VAULT={},ALTAR={},FORGE={};
 const PERKS=[{coins:true}],WINDOWS=[{boards:0}],DOORS=[{open:true}],TRAPS=[{on:3,cd:2}],PADS=[{state:2,cd:3}],LANTERNS=[{hit:true}],VALVES=[{on:true}];
 const starter=()=>({name:'starter',ammo:12}),$=()=>({replaceChildren(){}}),applyLayout=()=>{},rollCaps=()=>{},rollValves=()=>{},clearAnn=()=>{},paintMap=()=>{},buildPerkChips=()=>{},renderAugChips=()=>{};
 `,section('function resetRunState','const A=')+'\n'+section('function newRun','function addPts'));
 r('newRun()');
 assert.equal(r('runEpoch'),4);assert.equal(r('P.customStale'),undefined);assert.equal(r('P.usedSecond'),false);assert.equal(r('P.kills'),0);assert.equal(r('P.runSec'),0);assert.equal(r('P.orbHit instanceof WeakMap'),true);assert.equal(r('P.guns[0].ammo'),12);assert.equal(r('P.pts'),500);assert.equal(r('state'),'between');assert.equal(r('round'),0);assert.equal(r('toSpawn'),0);assert.equal(r('zombies.length'),0);assert.equal(r('DOORS[0].open'),false);assert.equal(r('EGG.state'),0);assert.deepEqual(json(r,'RUN_EVENTS'),{warden:0,egg:0,bonus:0});
});
