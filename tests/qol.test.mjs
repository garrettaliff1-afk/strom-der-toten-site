import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../strom-der-toten.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(start,end){const a=script.indexOf(start),b=script.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return script.slice(a,b);}
function line(prefix){const l=script.split('\n').find(x=>x.startsWith(prefix));assert.ok(l,prefix);return l;}

test('new preferences default safely, persist valid booleans and reject invalid values',()=>{
 const code=line('const rand=')+'\n'+section('const SET=','function saveSet')+'\nJSON.stringify(SET)';
 for(const [saved,lead,map] of [['{}',true,false],['{"lead":false,"miniMap":true}',false,true],['{"lead":"false","miniMap":1}',true,false]]){
  const s=JSON.parse(vm.runInNewContext(code,{localStorage:{getItem:()=>saved}}));
  assert.equal(s.lead,lead);assert.equal(s.miniMap,map);
 }
});
test('dry firing never floods the announcement queue and manual warning is throttled',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(`
 let gtime=10, bottom=0, events=[], parts=[];
 const P={guns:[{ammo:0,reserve:0,mag:8,ww:true,rel:2}],cur:0,reloadT:0,sprint:false,aim:0};
 const A=k=>k==='bottom'?bottom:0,magOf=g=>g.mag,relMul=()=>1;
 const announce=(...a)=>events.push(a),reloadSound=()=>{};
 `+section('function hasReserve','function finishReload'),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('for(let i=0;i<600;i++)startReload(true)');
 assert.equal(run('events.length'),0);
 run('startReload();startReload();gtime+=2;startReload()');
 assert.equal(run('events.length'),1);
 run('gtime+=1;startReload()');
 assert.equal(run('events.length'),2);
 assert.equal(run('ammoState(P.guns[0])'),'empty');
 run('bottom=1');
 assert.equal(run('ammoState(P.guns[0])'),'reload');
 run('startReload(true)');
 assert.equal(run('P.reloadT'),2);
 assert.equal(run('ammoState(P.guns[0])'),'reloading');
});
test('reload only cancels sprint when a reload can actually start',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(`
 let events=[],parts=[],gtime=0;
 const P={guns:[{ammo:8,reserve:6,mag:8,ww:true,rel:2}],cur:0,reloadT:0,sprint:true,sprintToggle:true};
 const A=()=>0,magOf=g=>g.mag,relMul=()=>1,announce=()=>{},reloadSound=()=>{};
 `+section('function hasReserve','function finishReload'),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('startReload()');assert.equal(run('P.sprint'),true);
 run('P.guns[0].ammo=0;P.guns[0].reserve=0;startReload()');assert.equal(run('P.sprint'),true);
 run('P.guns[0].reserve=2;P.drink={};startReload()');assert.equal(run('P.reloadT'),0);
 run('P.drink=null;P.prone=1;startReload()');assert.equal(run('P.reloadT'),0);
 run('P.prone=0;startReload()');
 assert.equal(run('P.sprint'),false);assert.equal(run('P.sprintToggle'),false);assert.equal(run('P.reloadT'),2);
});
test('controller takes over only on fresh input, clears stale touch state, and releases to mouse',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(`
 let state='play',touchMode=true,paused=0,calls=0;
 const P={sprintToggle:true,useHeld:true};
 const keys={w:true},mouse={down:true},stickL={id:1,dx:1,dy:0},stickR={id:2,dx:1,dy:0};
 const classes=new Set(['touch']);
 const el={hidden:false,classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}};
 const $=()=>el,document={body:el};
 const gp={connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({value:0,pressed:false}))};let connected=true;
 const navigator={getGamepads:()=>connected?[gp]:[]},playing=()=>state==='play',togglePause=()=>paused++,padButtons=()=>calls++;
 `+line('function resetInput')+'\n'+line('function setTouch')+'\n'+section('let padMode=false','function rumble'),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('gp.axes[0]=.9;readPad(.016)');
 assert.equal(run('padMode'),true);assert.equal(run('touchMode'),false);assert.equal(run('stickL.id'),null);assert.equal(run('keys.w'),false);assert.equal(run('el.hidden'),true);
 run('setPad(false);readPad(.016)');
 assert.equal(run('padMode'),false,'held stick must not immediately steal input back');
 run('gp.axes[0]=0;readPad(.016);gp.axes[0]=.9;readPad(.016)');
 assert.equal(run('padMode'),true);
 run('setTouch();readPad(.016)');assert.equal(run('padMode'),false);assert.equal(run('touchMode'),true);
 run('gp.buttons[7].pressed=true;readPad(.016)');
 assert.equal(run('padMode'),true);assert.equal(run('touchMode'),false);
 run('connected=false;readPad(.016)');
 assert.equal(run('paused'),1);assert.equal(run('padMode'),false);
});
test('compact map redraws markers but caches geometry until a door or layout changes',()=>{
 const counts={create:0,base:0,draw:0,markers:0};
 function canvas(base=false){const c={width:216,height:152};c.getContext=()=>({fillRect(){if(base)counts.base++;},drawImage(){counts.draw++;},strokeText(){},fillText(){counts.markers++;},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){}});return c;}
 const ctx=vm.createContext({document:{createElement(){counts.create++;return canvas(true);}},cv:canvas()});
 vm.runInContext(`
 let LVER=1;const GW=2,GH=2,CS=40,grid=[1,1,1,0],doorOf=[-1,0,-1,-1],zoneOf=[0,1,0,-1],DOORS=[{open:false}],active=[true,false];
 const P={x:20,y:20,aim:0},POWER={x:60,y:60},FORGE={x:60,y:20},CRATE={away:false},crateXY=()=>({x:20,y:60});let power=false;
 `+section('function drawMapBase','let miniAt='),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('drawMinimap(cv,true);drawMinimap(cv,true)');
 assert.equal(counts.create,1);assert.equal(counts.base,4);assert.equal(counts.draw,2);assert.equal(counts.markers,6);
 run('DOORS[0].open=true;active[1]=true;drawMinimap(cv,true)');assert.equal(counts.base,8);
 run('LVER++;drawMinimap(cv,true)');assert.equal(counts.base,12);assert.equal(counts.create,1);
});
test('minimap refresh is throttled, optional and redraws immediately when enabled',()=>{
 const elements=new Map(),counts={draw:0,save:0};let now=0;
 const $=id=>{if(!elements.has(id))elements.set(id,{hidden:false,textContent:'',setAttribute(k,v){this[k]=v;}});return elements.get(id);};
 const ctx=vm.createContext({$,performance:{now:()=>now},counts});
 vm.runInContext(`
 const SET={miniMap:false},P={x:20,y:20},CS=40,GW=2,GH=2,grid=[1,1,1,0],zoneOf=[0,1,0,-1],ZONES=[{n:'Spawn'},{n:'Lab'}];
 let padMode=false,touchMode=false,playing=()=>true;
 function drawMinimap(){counts.draw++}function saveSet(){counts.save++}function syncSet(){}function setT(el,v){el.textContent=v;}
 `+section('let miniAt=','function hasReserve'),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('updateMiniMap()');assert.equal($('zoneHud').textContent,'Spawn');assert.equal($('miniPanel').hidden,true);assert.equal(counts.draw,0);
 run('toggleMap();updateMiniMap()');assert.equal(counts.draw,1);assert.equal(counts.save,1);assert.equal($('miniPanel').hidden,false);
 now=50;run('P.x=60;updateMiniMap()');assert.equal(counts.draw,1);
 now=201;run('updateMiniMap()');assert.equal(counts.draw,2);assert.equal($('zoneHud').textContent,'Lab');
 run('toggleMap();updateMiniMap()');assert.equal(counts.draw,2);assert.equal($('miniPanel').hidden,true);
});
