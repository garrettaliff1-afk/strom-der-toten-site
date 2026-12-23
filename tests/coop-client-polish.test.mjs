import test from 'node:test';import assert from 'node:assert/strict';
import {CoopMatch} from '../coop/engine.js';
const gradient=()=>({addColorStop(){}}),draw=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*8})},{get(o,k){return k in o?o[k]:()=>{};}});
function node(tag='div'){return {tagName:tag.toUpperCase(),children:[],style:{setProperty(){}},dataset:{},hidden:false,textContent:'',width:232,height:164,clientWidth:390,clientHeight:844,handlers:{},addEventListener(t,f){this.handlers[t]=f},replaceChildren(...c){this.children=c},append(...c){this.children.push(...c)},setAttribute(){},setPointerCapture(){},getContext(){return draw},focus(){}}}
const ids=new Map(),$=id=>{if(!ids.has(id))ids.set(id,node());return ids.get(id)};
for(const id of ['game','choices','lobby','connection','results'])$(id).hidden=true;
const buttons=['interact','reload','swap','grenade','sprint'].map(act=>Object.assign(node('button'),{dataset:{act}}));
globalThis.document={getElementById:$,createElement:node,querySelectorAll:s=>s==='#touch-controls button'?buttons:[],addEventListener(){},hidden:false};
const events={};globalThis.window={addEventListener:(t,f)=>events[t]=f};globalThis.innerWidth=390;globalThis.innerHeight=844;globalThis.devicePixelRatio=1;
globalThis.location={href:'https://local.test/coop',origin:'https://local.test',protocol:'https:',host:'local.test'};
globalThis.sessionStorage={getItem:()=>JSON.stringify({id:'a',code:'ABCDEFGH',token:'test'}),setItem(){},removeItem(){}};globalThis.localStorage={getItem:()=>'',setItem(){}};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[]},configurable:true});
globalThis.requestAnimationFrame=()=>{};let tick;globalThis.setInterval=f=>{tick=f;return 1;};
let socket;class WS{static OPEN=1;readyState=1;sent=[];constructor(){socket=this}send(s){this.sent.push(JSON.parse(s))}close(){}}
globalThis.WebSocket=WS;
await import('../coop/client.js');
test('client entry accepts snapshots: preserves team rows; reports low, empty, reload states; sends hold/release sprint',()=>{
 socket.onopen();const m=new CoopMatch('eisenhof',[{id:'a',name:'A'},{id:'b',name:'B'}],()=>.51);
 m.phase='play';m.players[0].guns[0].ammo=1;
 const update=()=>socket.onmessage({data:JSON.stringify(m.snapshot())});update();
 assert.equal($('game').hidden,false);assert.equal($('ammo-hint').textContent,'LOW AMMO');const team=$('team').children[0];m.rev++;update();assert.equal($('team').children[0],team);
 m.players[0].guns[0].ammo=0;m.rev++;update();assert.equal($('ammo-hint').textContent,'EMPTY · RELOAD');
 m.players[0].reload=1;m.rev++;update();assert.equal($('ammo').textContent,'RELOADING');
 const sprint=buttons[4];sprint.handlers.pointerdown({pointerId:5,preventDefault(){}});tick();assert.equal(socket.sent.at(-1).sprint,true);
 sprint.handlers.pointercancel();tick();assert.equal(socket.sent.at(-1).sprint,false);
 sprint.handlers.pointerdown({pointerId:5,preventDefault(){}});events.blur();tick();assert.equal(socket.sent.at(-1).sprint,false);
 assert.ok(!socket.sent.some(m=>m.action==='sprint'));
});
