import {DATA,PERKS} from './data.js';
import {CS,GW,GH,WW,WH,RIG,PCFG,GUNH,GUNLEN,bakeOriginalMap,makeZombie,drawBiped,drawMachine,gunIcon,rrect,shade} from './original-art.js';

export const TEAM_COLORS=['#e5b761','#6dc9e8','#bc91eb','#91d19b'];
export const PERK_COLORS={qr:'#5ec0e8',fleet:'#f08c2b',iron:'#c8322b',quick:'#3fbf5f',over:'#d6a92a',mule:'#6fae4c',dead:'#c4607e'};
const RGB={warm:[255,213,158],cold:[155,190,238],moon:[138,171,225],red:[255,59,40],green:[90,214,122],blue:[95,212,255],gold:[255,190,90],violet:[182,92,255]};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function nearestLiving(players,x,y,fallback){
 let best=fallback,d=Infinity;
 for(const q of players){const sq=(q.x-x)**2+(q.y-y)**2;if(sq<d){d=sq;best=q;}}
 return best;
}
const gunType=g=>g?.type||Object.keys(DATA.types).find(k=>g?.name?.toLowerCase().includes(DATA.types[k].label.toLowerCase()))||'pistol';
const ccolor=(g)=>DATA.rarity[g?.rarity??0]?.c||'#e4deda';
function makeCanvas(w=1,h=1){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ellipse(c,x,y,rx,ry,fill,stroke,width=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function poly(c,pts,fill,stroke,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function label(c,text,x,y,color='#dbd6c8',size=13){c.font='700 '+size+'px "Chakra Petch",system-ui,sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=3;c.strokeStyle='#09090bdd';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);}
// Screen-space tags stay legible when players stand together. Local and downed
// teammates have placement priority; leader lines tie lifted tags to the actor.
export function layoutPlayerTags(tags,vw,vh,measure){
 const boxes=[];
 for(const tag of [...tags].sort((a,b)=>Number(b.down)-Number(a.down)||Number(b.local)-Number(a.local)||a.slot-b.slot)){
  const w=Math.min(vw-12,Math.max(30,measure(tag.text)+14)),h=22;
  const x=clamp(tag.x-w/2,6,Math.max(6,vw-w-6)),base=clamp(tag.y-h,6,Math.max(6,vh-h-6));
  const candidates=[base,...Array.from({length:4},(_,i)=>base-(i+1)*(h+4)),...Array.from({length:4},(_,i)=>base+(i+1)*(h+4))];
  let y=candidates.find(y=>y>=6&&y+h<=vh-6&&!boxes.some(b=>x<b.x+b.w+3&&x+w+3>b.x&&y<b.y+b.h+3&&y+h+3>b.y));
  if(y===undefined)continue;
  boxes.push({...tag,x,y,w,h,anchorX:tag.x,anchorY:tag.y});
 }
 return boxes;
}
function drawPlayerTags(c,tags,vw,vh){
 c.font='700 12px "Chakra Petch",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
 const boxes=layoutPlayerTags(tags,vw,vh,text=>c.measureText(text).width);
 for(const b of boxes){
  if(b.y+b.h<b.anchorY-3||b.x+b.w/2!==b.anchorX){c.strokeStyle=b.color;c.lineWidth=1;c.beginPath();c.moveTo(b.anchorX,b.anchorY);c.lineTo(b.x+b.w/2,b.y+b.h);c.stroke();}
  c.fillStyle=b.down?'#3d1718e8':'#0b1015e8';rrect(c,b.x,b.y,b.w,b.h,4);c.fill();c.strokeStyle=b.color;c.lineWidth=1;c.stroke();c.fillStyle=b.color;c.fillText(b.text,b.x+b.w/2,b.y+b.h/2,b.w-10);
 }
}
function glow(c,x,y,r,[red,g,b],a){if(a<=0)return;const g1=c.createRadialGradient(x,y,0,x,y,r);g1.addColorStop(0,`rgba(${red},${g},${b},${clamp(a,0,1)})`);g1.addColorStop(.35,`rgba(${red},${g},${b},${clamp(a*.55,0,1)})`);g1.addColorStop(1,`rgba(${red},${g},${b},0)`);c.fillStyle=g1;c.fillRect(x-r,y-r,r*2,r*2);}
function hexRGB(hex){const x=parseInt(hex.slice(1),16);return [x>>16,x>>8&255,x&255];}
function propLight(c,x,y,r,rgb,a){glow(c,x,y,r,rgb,a);}
function drawGun(c,g,a,reload=0,kick=0){const type=gunType(g),len=GUNLEN[type]||22,th=type==='launcher'?7:type==='shotgun'?5:4.5;c.save();c.translate(0,-GUNH);c.rotate(a+Math.sin(reload*Math.PI)*.6);c.translate(-kick*4,0);c.fillStyle='#15171b';c.fillRect(2,-th/2,len,th);c.fillStyle='#72767a';c.fillRect(3,-th/2,len-2,1.2);c.fillStyle='#1b1d20';c.fillRect(4,th/2,5,5);if(['rifle','smg'].includes(type))c.fillRect(10,th/2-1,4,8);if(type==='sniper')c.fillRect(10,-th/2-3,12,3);c.fillStyle=ccolor(g);c.fillRect(4,-.7,len*.4,1.4);c.restore();}
function door(c,d,open,active,zones){if(open)return;c.fillStyle='#2a1d12';c.fillRect(d.px,d.py,d.pw,d.ph);c.save();c.beginPath();c.rect(d.px,d.py,d.pw,d.ph);c.clip();c.strokeStyle='#745333';c.lineWidth=12;for(let k=-d.ph;k<d.pw+d.ph;k+=46){c.beginPath();c.moveTo(d.px+k,d.py);c.lineTo(d.px+k-d.ph*.6,d.py+d.ph);c.stroke();}c.strokeStyle='#4f3720';for(let k=0;k<d.pw+d.ph;k+=52){c.beginPath();c.moveTo(d.px+k-d.ph,d.py);c.lineTo(d.px+k,d.py+d.ph);c.stroke();}c.restore();c.strokeStyle='#1a120a';c.lineWidth=3;c.strokeRect(d.px,d.py,d.pw,d.ph);const z=d.z.find(z=>!active[z]);label(c,(z===undefined?'Door':zones[z].n)+' · '+d.cost,d.cx,d.cy+5,'#f0b347',14);}
function crate(c,x,y){ellipse(c,x+5,y+8,43,24,'#0006');c.fillStyle='#52381f';rrect(c,x-38,y-24,76,48,4);c.fill();c.strokeStyle='#21190f';c.lineWidth=3;c.stroke();c.fillStyle='#8b6541';c.fillRect(x-35,y-21,70,4);c.fillStyle='#2b1b10';c.fillRect(x-38,y-1,76,3);for(const off of [-24,24]){c.fillStyle='#3a3329';c.fillRect(x+off-2,y-23,4,46);}c.fillStyle='#d3a05a';c.font='bold 24px "Bungee",sans-serif';c.textAlign='center';c.fillText('?',x,y+8);label(c,'SUPPLY CRATE · 950',x,y+40,'#f0b347',12);}
function consoleBox(c,x,y,w,h,screen,tag){ellipse(c,x+6,y+h*.32,w*.55,h*.27,'#0008');c.fillStyle='#1c2024';rrect(c,x-w/2,y-h/2,w,h,5);c.fill();c.strokeStyle='#555c63';c.lineWidth=2;c.stroke();c.fillStyle='#0b0e11';c.fillRect(x-w*.35,y-h*.32,w*.7,h*.39);c.fillStyle=screen;c.fillRect(x-w*.30,y-h*.25,w*.60,h*.25);for(let i=0;i<3;i++){c.fillStyle=i===1?screen:'#343a40';c.fillRect(x-w*.24+i*w*.2,y+h*.22,7,5);}if(tag)label(c,tag,x,y+h*.5+20,screen==='#3e3030'?'#a0a3a2':screen,12);}
function pad(c,x,y,lit,t,tag){ellipse(c,x+5,y+9,52,26,'#0007');ellipse(c,x,y,48,24,'#252b34',lit?'#63c8eb':'#4e5660',3);ellipse(c,x,y-1,32,15,'#12171d',lit?'#9fd6ef':'#353f49',2);for(let i=0;i<8;i++){const a=i*Math.PI/4;ellipse(c,x+Math.cos(a)*42,y+Math.sin(a)*20,3,2,lit?'#88ddff':'#555b61');}if(lit){for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;ellipse(c,x,y-k*52,33-k*8,15-k*3,null,`rgba(103,210,255,${(1-k)*.47})`,2);}}label(c,tag,x,y+39,lit?'#9fe3ff':'#a1a4aa',12);}
function valve(c,x,y,i,done){c.fillStyle='#3a4545';c.fillRect(x-4,y-25,8,50);ellipse(c,x,y,15,15,'#26282c',done?'#5ad67a':'#c34c3c',4);c.strokeStyle=done?'#5ad67a':'#b8433a';c.lineWidth=3;c.beginPath();c.moveTo(x-13,y);c.lineTo(x+13,y);c.moveTo(x,y-13);c.lineTo(x,y+13);c.stroke();label(c,String(i+1),x+24,y-12,'#ebe1c7',13);}
function lantern(c,x,y,t){const b=Math.sin(t*7+x)*1.6;c.fillStyle='#202824';c.fillRect(x-7,y+2,14,9);poly(c,[[x-6,y+2],[x-8,y-10],[x,y-16+b],[x+8,y-10],[x+6,y+2]],'#7bbf8d','#252b25',2);c.strokeStyle='#c6e4b0';c.beginPath();c.moveTo(x,y-9);c.lineTo(x,y+2);c.stroke();}
function machine(c,s,p,k,x,y){drawMachine(c,{id:k,x,y,c:PERK_COLORS[k]||'#bfbfbf',np:k==='qr'},s.power,p.perks.includes(k));}
function downed(c,o,co,player=true){c.save();c.translate(o.x,o.y);c.rotate(o.face+Math.PI*.47);ellipse(c,0,0,30,13,'#000b');c.fillStyle=co;c.fillRect(-14,-7,25,14);c.fillStyle='#171a1b';c.fillRect(-30,-6,18,5);c.fillRect(-30,2,18,5);ellipse(c,16,0,6,6,player?'#c5a387':'#707c62');c.restore();}
function characterShadow(c,o){ellipse(c,o.x,o.y+2,o.cfg.h*.24+5,o.cfg.h*.085+2,'#0008');}
function renderActor2D(c,o){if(o.down){downed(c,o,o.cfg.cloth);return;}const cfg={...o.cfg,x:o.x,y:o.y,face:o.face,mv:o.mv,ph:o.ph,noEyes:true};if(o.player){const a=o.face,ca=Math.cos(a),sa=Math.sin(a);cfg.hands=[{x:ca*7,y:-GUNH+sa*7+2},{x:ca*15,y:-GUNH+sa*15+1}];const fn=cc=>drawGun(cc,o.gun,a,o.reload,o.kick);if(Math.sin(a)<-.35)cfg.preGun=fn;else cfg.postGun=fn;}drawBiped(c,cfg);}
function renderEye(c,x,y,rgb){glow(c,x,y,8,rgb,.8);ellipse(c,x,y,1.4,1.4,'#ffe9c3');}
function addWorldLabel(labels,text,x,y,color,size=12){labels.push({text,x,y,color,size});}
function drawProps(c,m,s,p,t,visible,labels,emit,perks){
 const obj=m.objs;
 const point=(a,r=120)=>visible(a[0],a[1],r);
 for(const [i,a] of m.wallbuys.entries()){const w=DATA.wallbuys[i];if(!point(a)||!w||w.type==='bowie')continue;const [x,y]=a;c.strokeStyle='#d5d0ba70';c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(x-34,y-13,68,26);c.setLineDash([]);gunIcon(c,w.type,x,y,48,'#d5d0bac0');addWorldLabel(labels,DATA.types[w.type]?.label+' · '+w.cost,x,y+30,'#cecec7',12);}
 if(point(obj.power)){const [x,y]=obj.power;consoleBox(c,x,y,60,48,s.power?'#5ad67a':'#8c302b','');c.save();c.translate(x,y+8);c.rotate(s.power?-.6:.6);c.fillStyle='#aab4b9';c.fillRect(-3,-27,6,26);ellipse(c,0,-27,6,6,s.power?'#5ad67a':'#d23a2e');c.restore();addWorldLabel(labels,s.power?'POWER ON':'POWER',x,y+41,s.power?'#b4e6a8':'#cf7865');emit.push([x,y,175,s.power?RGB.green:RGB.red,.4]);}
 if(point(obj.forge)){const [x,y]=obj.forge;consoleBox(c,x,y,96,64,s.forge>=3?'#dfb05b':s.forge===2?'#a87be1':'#3e3030','');addWorldLabel(labels,'UPGRADE STATION',x,y+51,s.forge>=3?'#f0b347':'#aaa8ac');if(s.forge>=2)emit.push([x,y,230,s.forge>=3?RGB.gold:RGB.violet,.6]);}
 if(point(m.crates[0])){const [x,y]=m.crates[0];crate(c,x,y);emit.push([x,y,155,RGB.gold,.42]);}
 if(point(obj.mainframe)){const [x,y]=obj.mainframe;pad(c,x,y,s.pads.some(Boolean)||s.linking>=0,t,'MAINFRAME');}
 m.pads.forEach(([x,y,z,n],i)=>{if(visible(x,y,110)){pad(c,x,y,s.pads[i],t,n.toUpperCase());if(s.pads[i])emit.push([x,y,155,RGB.blue,.5]);}});
 m.perks.forEach(([k,x,y])=>{if(visible(x,y,130)){perks.push({k,x,y});if(s.power||k==='qr')emit.push([x,y-30,170,hexRGB(PERK_COLORS[k]||'#bfbfbf'),.5]);addWorldLabel(labels,PERKS[k]?.name.toUpperCase()||k,x,y+37,s.power||k==='qr'?'#ddd9ce':'#99969c',12);}});
 m.valves.forEach(([x,y],i)=>{if(visible(x,y,60))valve(c,x,y,i,s.valves[i]);});
 if(point(obj.chalk)){const [x,y]=obj.chalk;c.fillStyle='#553e28';c.fillRect(x-55,y-31,110,54);c.fillStyle=s.map==='lichtspiel'?'#d4c6a3':'#202d26';c.fillRect(x-49,y-25,98,42);label(c,s.order.map(i=>i+1).join('  ›  '),x,y,'#e6ddbc',13);addWorldLabel(labels,'VALVE ORDER',x,y+36,'#c9b28a');}
 if(point(obj.armory)){const [x,y]=obj.armory;c.fillStyle='#181b20';c.fillRect(x-40,y-30,80,60);c.strokeStyle=s.armory?'#5ad67a':'#68512e';c.lineWidth=3;c.strokeRect(x-40,y-30,80,60);if(!s.armory)for(let k=-30;k<40;k+=12){c.beginPath();c.moveTo(x+k,y-30);c.lineTo(x+k,y+30);c.stroke();}addWorldLabel(labels,s.armory?'ARMORY OPEN':'ARMORY',x,y+45);}
 if(point(obj.vault)){const [x,y]=obj.vault;consoleBox(c,x,y,60,68,s.vault?'#5ad67a':'#8c7135','');ellipse(c,x,y-8,13,13,'#23262a','#b8933a',3);addWorldLabel(labels,s.vault?'VAULT OPEN':'VAULT',x,y+51);}
 if(point(obj.altar,225)){const [x,y]=obj.altar;if(s.map==='lichtspiel'){c.save();c.translate(x,y);c.scale(1,.6);poly(c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?14:36;return[Math.cos(a)*r,Math.sin(a)*r];}),'#a48941','#e8c870',2);c.restore();}else{c.fillStyle='#2a2622';c.fillRect(x-50,y-18,100,36);c.fillStyle='#5a4940';c.fillRect(x-46,y-15,92,6);for(const off of [-37,-14,14,37]){c.fillStyle='#d7ccae';c.fillRect(x+off-2,y-26,4,10);ellipse(c,x+off,y-28,2.5,4,'#f0bd62');}}if(s.altar===1){c.strokeStyle='#d23a2e99';c.lineWidth=4;c.setLineDash([14,10]);c.lineDashOffset=-t*40;c.beginPath();c.arc(x,y,170,0,7);c.stroke();c.setLineDash([]);c.strokeStyle='#ff653e';c.lineWidth=5;c.beginPath();c.arc(x,y,182,-Math.PI/2,-Math.PI/2+Math.PI*2*s.ritual/30);c.stroke();}addWorldLabel(labels,s.altar===2?'RITUAL COMPLETE':'RITUAL',x,y+42,s.altar===2?'#85d58d':'#c9b28a');emit.push([x,y,160,RGB.warm,.3]);}
 m.lanterns.forEach(([x,y],i)=>{if(!s.lanterns[i]&&visible(x,y,90)){lantern(c,x,y,t);emit.push([x,y,145,[125,255,208],.45]);}});
 s.caps.forEach(q=>{if(s.power&&!q.taken&&visible(q.x,q.y,70)){c.fillStyle='#171c21';rrect(c,q.x-8,q.y-13,16,26,3);c.fill();c.fillStyle='#5fd4ff';c.fillRect(q.x-4,q.y-8,8,16);emit.push([q.x,q.y,90,RGB.blue,.5]);addWorldLabel(labels,'CAPACITOR',q.x,q.y+27,'#8cd6ed');}});
 if(s.key&&visible(s.key.x,s.key.y,80)){const {x,y}=s.key,b=Math.sin(t*4)*3;ellipse(c,x-6,y+b,6,6,'#e8c547');c.fillStyle='#e8c547';c.fillRect(x-2,y-2+b,16,4);c.fillRect(x+8,y+b,3,6);emit.push([x,y,90,RGB.gold,.55]);}
}

export class CoopRenderer {
 constructor(ctx,{rig=true,mapScale=1}={}){
  this.ctx=ctx;this.wantRig=rig;this.rigFailed=false;this.mapScale=mapScale;this.light=makeCanvas();this.lctx=this.light.getContext('2d');this.actors=new Map();this.corpses=[];this.art=null;this.lastRev=-1;this.lastFrame=0;this.time=0;
 }
 reset(){for(const o of this.actors.values())RIG.forget(o);this.actors.clear();this.corpses=[];this.lastRev=-1;this.lastFrame=0;this.time=0;}
 ensureMap(id){if(this.art?.id===id)return;this.reset();if(this.art){this.art.floor.width=this.art.floor.height=1;}this.art={id,...bakeOriginalMap(id,this.mapScale)};}
 actor(id,kind,x,y,a,hp,slot,now){let o=this.actors.get(id);if(!o){const isPlayer=kind==='player',cfg=isPlayer?{...PCFG,cloth:['#3d3529','#35444a','#48394a','#3b4937'][slot]||PCFG.cloth}:makeZombie(kind,Number(String(id).slice(1))||1);o={id,kind,x,y,tx:x,ty:y,face:a,moveA:a,mv:0,ph:0,prevHp:hp,kick:0,flash:0,player:isPlayer,cfg,slot,lastSeen:now,max:hp,seed:isPlayer?(slot+1)*.17:((Number(String(id).slice(1))*.618)%1+.1),shots:0};this.actors.set(id,o);}o.tx=x;o.ty=y;o.targetFace=a;if(hp<o.prevHp)o.flash=.12;o.prevHp=hp;o.hp=hp;o.lastSeen=now;return o;}
 update(s,p,dt){
  if(s.rev<this.lastRev)this.reset();
  const now=this.time;const live=new Set(),living=s.players.filter(q=>!q.out&&!q.down);for(const q of s.players){const id='p'+q.id;live.add(id);const o=this.actor(id,'player',q.x,q.y,q.a,q.hp,q.slot,now);o.gun=q.guns[q.gun];o.gun={...o.gun,type:gunType(o.gun)};o.max=q.maxHp;o.down=q.down;o.out=q.out;o.reload=q.reload>0?1-q.reload/Math.max(.001,q.reloadMax):0;if(o.playerData&&s.rev!==this.lastRev)o.sprinting=q.stam<o.playerData.stam-.005; o.playerData=q;if(this.lastRev>=0&&q.shots>o.shots)o.kick=.13;o.shots=q.shots;}
  for(const [id,kind,x,y,hp,max,r] of s.zombies){const k='z'+id,prev=this.actors.get(k),near=nearestLiving(living,x,y,p);let a=Math.atan2(near.y-y,near.x-x);if(prev&&Math.hypot(x-prev.tx,y-prev.ty)>4)a=Math.atan2(y-prev.ty,x-prev.tx);else if(prev&&dist(near,prev)>160)a=prev.targetFace;const o=this.actor(k,kind,x,y,a,hp,0,now);o.max=max;o.r=r;live.add(k);}
  for(const [id,o] of this.actors){if(!live.has(id)){if(!o.player&&s.phase==='play'&&s.rev>=this.lastRev){this.corpses.push({x:o.x,y:o.y,face:o.face,kind:o.kind,cfg:o.cfg,t:now});if(this.corpses.length>64)this.corpses.shift();}RIG.forget(o);this.actors.delete(id);continue;}
   const prevX=o.x,prevY=o.y,k=1-Math.exp(-dt*15);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;if(Math.hypot(o.tx-o.x,o.ty-o.y)>350){o.x=o.tx;o.y=o.ty;}
   const dx=o.x-prevX,dy=o.y-prevY,d=Math.hypot(dx,dy),speed=d/Math.max(dt,.001);o.mv+=(Math.min(1,speed/(o.player?155:65))-o.mv)*Math.min(1,dt*10);if(d>.15)o.moveA=Math.atan2(dy,dx);o.face+=angle(o.face,o.targetFace)*Math.min(1,dt*16);o.ph+=d/(o.player?17:12);o.kick=Math.max(0,o.kick-dt);o.flash=Math.max(0,o.flash-dt);
  }
  this.lastRev=s.rev;return [...this.actors.values()].filter(o=>!o.out);
 }
 blocked(x,y,s){const cx=Math.floor(x/CS),cy=Math.floor(y/CS);if(cx<0||cy<0||cx>=GW||cy>=GH)return true;const i=cy*GW+cx,z=this.art.doorOf[i];return !this.art.grid[i]||(z>=0&&!s.open[z]);}
 cast(c,x,y,r,s){c.beginPath();for(let i=0;i<72;i++){const a=i/72*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let len=0;for(;len<r;len+=21){if(len>25&&this.blocked(x+dx*len,y+dy*len,s))break;}len=Math.min(r,len);const px=x+Math.cos(a)*len,py=y+Math.sin(a)*len;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.clip();}
 renderLight(s,p,actors,emit,visible,vw,vh,zoom,dpr,camera,t){const c=this.ctx,lc=this.lctx,k=.55,w=Math.ceil(vw*k),h=Math.ceil(vh*k);if(this.light.width!==w||this.light.height!==h){this.light.width=w;this.light.height=h;}lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.globalAlpha=1;
  const z=this.art.zoneOf[Math.floor(camera.y/CS)*GW+Math.floor(camera.x/CS)]??0,m=DATA.maps[s.map],out=m.outdoor[z],tint=m.ztint[z]||[0,0,0],base=(s.power?94:56)+(out?15:0);lc.fillStyle=`rgb(${base+tint[0]},${base+tint[1]},${base+10+tint[2]})`;lc.fillRect(0,0,w,h);
  lc.setTransform(zoom*k,0,0,zoom*k,(vw/2-camera.x*zoom)*k,(vh/2-camera.y*zoom)*k);lc.globalCompositeOperation='lighter';
  for(const [x,y] of m.lamps){if(s.power&&visible(x,y,350))propLight(lc,x,y,350,RGB.warm,.65+.06*Math.sin(t*12+x));}
  for(const r of m.props){const [x0,x1,y0,y1,kind]=r,x=(x0+x1+1)*CS/2,y=(y0+y1+1)*CS/2;if(!visible(x,y,250))continue;if(kind==='car')propLight(lc,x,y,210,[255,105,45],.3+.04*Math.sin(t*8));else if(kind==='generator'||kind==='boiler')propLight(lc,x,y,240,[255,130,60],.35);else if(s.power&&kind==='coil')propLight(lc,x,y,270,RGB.blue,.55);}
  if(!s.power){const [x,y]=m.objs.start;for(const [dx,dy] of [[-210,-250],[210,180]])if(visible(x+dx,y+dy,300))propLight(lc,x+dx,y+dy,270,RGB.red,.22+.08*Math.sin(t*3));}
  for(const e of emit)if(visible(e[0],e[1],e[2]))propLight(lc,...e);
  for(const o of actors){if(!o.player||o.down||!visible(o.x,o.y,600))continue;const own=o.playerData.id===p.id,R=own?610:390;lc.save();this.cast(lc,o.x,o.y,R,s);propLight(lc,o.x,o.y,R,RGB.warm,own?.93:.42);const a=o.face,x=o.x+Math.cos(a)*80,y=o.y+Math.sin(a)*80;propLight(lc,x,y,own?430:260,RGB.cold,own?.44:.21);if(o.kick>0)propLight(lc,o.x+Math.cos(a)*35,o.y+Math.sin(a)*35,220,RGB.gold,o.kick/.13*.85);lc.restore();}
  for(const [x,y,r,f] of s.fx)if(visible(x,y,r*2))propLight(lc,x,y,r*2.5,RGB.gold,Math.min(.95,f*4));
  lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';c.save();c.setTransform(dpr,0,0,dpr,0,0);c.globalCompositeOperation='multiply';c.drawImage(this.light,0,0,w,h,0,0,vw,vh);c.globalCompositeOperation='source-over';const v=c.createRadialGradient(vw*.5,vh*.51,Math.min(vw,vh)*.25,vw*.5,vh*.51,Math.max(vw,vh)*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(2,3,8,.52)');c.fillStyle=v;c.fillRect(0,0,vw,vh);c.restore();
 }
 prepareRig(actors,visible,zoom,dpr,dt,t,p,s){if(!this.wantRig||this.rigFailed)return false;try{
   if(!RIG.ok&&!RIG.init()){this.rigFailed=true;return false;}
   RIG.begin();
   for(const o of actors){if(o.down||!visible(o.x,o.y,120))continue;const cfg=o.cfg,k=o.kind==='storm'?'boss':o.kind;if(!RIG.MESH[k]?.length)continue;if(!o.pal)o.pal=RIG.palFor(k,cfg);const variant=o.player?0:Math.abs(Number(String(o.id).slice(1))||0)%RIG.MESH[k].length;
    const H=cfg.h,S=H/(1.8*RIG.CP),sp={mesh:RIG.MESH[k][variant],kind:k,H,wide:cfg.wide,face:o.face,ph:o.ph,mv:o.mv,t,seed:o.seed,reach:2,limp:cfg.limp,mode:'walk',e:0,atk:-1,flash:o.flash*.2,charge:0,pal:o.pal,blood:o.player?.05+.45*(1-o.hp/o.max):.2+.45*(1-o.hp/o.max),rot:o.player?0:.6,glow:o.player?0:s.power?1.6:1.3,eyes:!o.player,wet:.15,wx:o.x,wy:o.y,dt,look:o.targetFace,hits:0,hitDir:o.face,eu:1};
    if(o.player){const ac=RIG.rgb(ccolor(o.gun));o.pal[44]=ac[0];o.pal[45]=ac[1];o.pal[46]=ac[2];Object.assign(sp,{player:true,aim:o.face,moveA:o.moveA,gun:o.gun,gunH:GUNH/(S*RIG.CP),sprint:!!o.sprinting,reload:o.reload,knife:0,kick:o.kick/.13,prone:0,shots:o.shots,hp:o.hp});}
    RIG.add(o,sp);
   }
   RIG.lite=dpr*zoom<.8;RIG.flush(clamp(dpr*zoom,.85,1.5));return true;
  }catch(e){console.warn('Co-op 3D renderer unavailable; using original illustrated characters.',e);this.rigFailed=true;return false;}
 }
 draw(s,p,{vw,vh,zoom,dpr,camera,now=performance.now()}){
  this.ensureMap(s.map);const dt=this.lastFrame?clamp((now-this.lastFrame)/1000,.001,.066):1/60;this.lastFrame=now;this.time+=dt;const t=this.time;
  const actors=this.update(s,p,dt),view=p.out?s.players.find(q=>!q.down&&!q.out)||p:p,local=this.actors.get('p'+view.id);if(local){camera.x+=(local.x-camera.x)*Math.min(1,dt*17);camera.y+=(local.y-camera.y)*Math.min(1,dt*17);}
  const c=this.ctx,m=DATA.maps[s.map],w=vw/zoom,h=vh/zoom,x0=camera.x-w/2,y0=camera.y-h/2,visible=(x,y,r=0)=>x+r>x0&&x-r<x0+w&&y+r>y0&&y-r<y0+h;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#08090c';c.fillRect(0,0,vw,vh);c.save();c.translate(vw/2,vh/2);c.scale(zoom,zoom);c.translate(-camera.x,-camera.y);c.imageSmoothingEnabled=true;
  const ax=Math.max(0,x0-5),ay=Math.max(0,y0-5),bx=Math.min(WW,x0+w+5),by=Math.min(WH,y0+h+5),scale=this.art.scale;if(bx>ax&&by>ay)c.drawImage(this.art.floor,ax*scale,ay*scale,(bx-ax)*scale,(by-ay)*scale,ax,ay,bx-ax,by-ay);
  const labels=[],emit=[],perks=[],eyes=[],flashes=[],playerTags=[];
  this.art.doors.forEach((d,i)=>{if(visible(d.cx,d.cy,Math.max(d.pw,d.ph))&&!s.open[i])door(c,d,false,s.active,m.zones);});
  if(s.power&&this.art.screen){const o=this.art.screen;if(visible(o.x+o.w/2,o.y+o.h/2,o.w/2)){c.fillStyle='#d0cab4';c.globalAlpha=.73+Math.sin(t*20)*.07;c.fillRect(o.x,o.y,o.w,o.h);c.globalAlpha=1;label(c,'LICHTSPIELHAUS',o.x+o.w/2,o.y+o.h*.65,'#3b382d',Math.min(42,o.h/2));emit.push([o.x+o.w/2,o.y+o.h,400,[190,205,235],.48]);}}
  for(const d of this.corpses){if(!visible(d.x,d.y,60))continue;ellipse(c,d.x,d.y,24,15,'#3d080a64');downed(c,d,d.cfg.cloth,false);}
  drawProps(c,m,s,p,t,visible,labels,emit,perks);
  for(const [,x,y,owner,n,ri,,type] of s.loot){if(owner!==p.id||!visible(x,y,100))continue;const col=DATA.rarity[ri]?.c||'#d9dde2';ellipse(c,x,y,22,9,'#0009');gunIcon(c,type||'rifle',x,y,40,col);const g=c.createLinearGradient(x,y,x,y-100-ri*16);g.addColorStop(0,col+'90');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-3-ri,y-100-ri*16,6+ri*2,100+ri*16);emit.push([x,y,100,hexRGB(col),.45]);addWorldLabel(labels,n,x,y-18,col,12);}
  const rig=this.prepareRig(actors,visible,zoom,dpr,dt,t,p,s);
  const entities=[...actors.filter(o=>visible(o.x,o.y,120)).map(o=>({y:o.y,o})),...perks.map(v=>({y:v.y+18,v}))].sort((a,b)=>a.y-b.y);
  for(const e of entities){if(e.v){const {k,x,y}=e.v;machine(c,s,p,k,x,y);continue;}const o=e.o;
   if(o.player){const col=TEAM_COLORS[o.slot]||'#d0d0d0';ellipse(c,o.x,o.y+3,21,9,null,col,2);if(o.playerData.id===p.id)ellipse(c,o.x,o.y+3,25,11,null,'#f0e8ce80',1);}
   if(rig&&!o.down&&RIG.TILE.has(o)){characterShadow(c,o);const sprite=RIG.draw(c,o,o.x,o.y);if(sprite?.eyes)for(let i=0;i<sprite.eyes.length;i+=2)eyes.push([o.x+sprite.eyes[i],o.y+sprite.eyes[i+1],o.kind==='warden'?RGB.gold:s.power?RGB.gold:RGB.red]);if(o.player&&o.kick>0&&sprite?.muz)flashes.push([o.x+sprite.muz[0],o.y+sprite.muz[1],o.face,o.kick]);}
   else{renderActor2D(c,o);if(!o.player&&!o.down&&Math.sin(o.face)>-.35){const fx=Math.cos(o.face);eyes.push([o.x+fx*5-2,o.y-o.cfg.h*.88,s.power?RGB.gold:RGB.red],[o.x+fx*5+2,o.y-o.cfg.h*.88,s.power?RGB.gold:RGB.red]);}if(o.player&&o.kick>0&&!o.down)flashes.push([o.x+Math.cos(o.face)*(GUNLEN[gunType(o.gun)]||22),o.y-GUNH+Math.sin(o.face)*24,o.face,o.kick]);}
   if(o.player){const q=o.playerData,co=TEAM_COLORS[q.slot]||'#ddd';playerTags.push({text:q.down?q.name+' · DOWN':q.id===p.id?q.name+' · YOU':q.name,x:vw/2+(o.x-camera.x)*zoom,y:vh/2+(o.y-(q.down?24:o.cfg.h+12)-camera.y)*zoom,color:q.down?'#f17b64':co,down:q.down,local:q.id===p.id,slot:q.slot});if(q.down&&q.revive>0){c.strokeStyle='#79e6a0';c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,28,-Math.PI/2,-Math.PI/2+Math.PI*2*q.revive/2.3);c.stroke();}}
   else if(o.hp<o.max&&['brute','boss','warden','storm'].includes(o.kind)){c.fillStyle='#27191b';c.fillRect(o.x-22,o.y-o.cfg.h-12,44,4);c.fillStyle='#e1584a';c.fillRect(o.x-22,o.y-o.cfg.h-12,44*clamp(o.hp/o.max,0,1),4);}
  }
  for(const [x,y] of s.grenades)if(visible(x,y,20)){ellipse(c,x,y+6,7,4,'#0009');ellipse(c,x,y-3,6,7,'#6e7251','#242b22',2);c.fillStyle='#b5aa77';c.fillRect(x-2,y-10,4,5);}
  // World-space bloom and flash lighting are derived only from authoritative snapshots.
  this.renderLight(s,p,actors,emit,visible,vw,vh,zoom,dpr,camera,t);
  for(const [x,y,col] of eyes)renderEye(c,x,y,col);
  for(const [x,y,a,kick] of flashes){glow(c,x,y,55,RGB.gold,kick/.13*.8);c.save();c.translate(x,y);c.rotate(a);const f=kick/.13;poly(c,[[0,0],[10,-5*f],[26*f,0],[10,5*f]],'#ffd58c');ellipse(c,2,0,4,3,'#fffbe3');c.restore();}
  for(const [,x,y,owner,vx=0,vy=0] of s.bullets)if(visible(x,y,45)){const a=Math.atan2(vy,vx);c.strokeStyle=owner===p.id?'#ffdda0':'#cfe8ee';c.lineWidth=2;c.beginPath();c.moveTo(x-Math.cos(a)*28,y-Math.sin(a)*28);c.lineTo(x,y);c.stroke();ellipse(c,x,y,2.2,2.2,'#fff2be');}
  for(const [x,y,r,f] of s.fx)if(visible(x,y,r)){glow(c,x,y,r*1.4,RGB.gold,clamp(f*3,0,.85));ellipse(c,x,y,r*clamp(1-f*2,.35,1),r*clamp(1-f*2,.35,1),null,`rgba(255,177,98,${clamp(f*2.5,0,.9)})`,3);}
  for(const o of labels)label(c,o.text,o.x,o.y,o.color,o.size);
  c.restore();
  drawPlayerTags(c,playerTags,vw,vh);
  // Rain exists only outside; render lightly over the scene without obscuring the HUD.
  const z=this.art.zoneOf[Math.floor(camera.y/CS)*GW+Math.floor(camera.x/CS)];if(m.outdoor[z]){c.save();c.globalAlpha=.12;c.strokeStyle='#93b1c2';c.lineWidth=.7;c.beginPath();for(let i=0;i<42;i++){const x=(i*97.13+t*82)%vw,y=(i*137.51+t*430)%vh;c.moveTo(x,y);c.lineTo(x-7,y+24);}c.stroke();c.restore();}
 }
}

export function drawTacticalMap(canvas,s,p){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=Math.min((w-10)/WW,(h-10)/WH),ox=(w-WW*k)/2,oy=(h-WH*k)/2,m=DATA.maps[s.map];c.setTransform(1,0,0,1,0,0);c.fillStyle='#11161b';c.fillRect(0,0,w,h);c.save();c.translate(ox,oy);c.scale(k,k);m.rooms.forEach(([x0,x1,y0,y1],i)=>{c.fillStyle=s.active[i]?'#58606b':'#292e35';c.fillRect(x0*CS,y0*CS,(x1-x0+1)*CS,(y1-y0+1)*CS);});m.doors.forEach((d,i)=>{c.fillStyle=s.open[i]?'#8c8b77':'#94633c';c.fillRect(d.x0*CS,d.y0*CS,(d.x1-d.x0+1)*CS,(d.y1-d.y0+1)*CS);});for(const q of s.players)if(!q.out)ellipse(c,q.x,q.y,q.id===p.id?90:62,q.id===p.id?90:62,q.down?'#e46350':TEAM_COLORS[q.slot]);c.restore();}
