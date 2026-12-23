import {DATA,PERKS,AUGMENTS} from './data.js';
export const CS=40,GW=108,GH=76,WIDTH=CS*GW,HEIGHT=CS*GH;
export const TICK=1/20;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const point=([x,y,z])=>({x,y,z});
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const near=(a,b,r)=>dist(a,b)<=r;
const ENEMIES={
 walker:{hp:40,spd:70,r:15,dmg:20,pts:60},runner:{hp:26,spd:150,r:13,dmg:12,pts:70},
 bloater:{hp:75,spd:52,r:20,dmg:15,pts:90},brute:{hp:200,spd:48,r:25,dmg:35,pts:160},
 boss:{hp:1100,spd:68,r:36,dmg:45,pts:1000},warden:{hp:700,spd:62,r:27,dmg:40,pts:800},
 storm:{hp:3300,spd:75,r:36,dmg:50,pts:1500}
};
export function buildTerrain(mapId){
 const map=DATA.maps[mapId];if(!map)throw Error('Unknown map');
 const grid=new Uint8Array(GW*GH),zones=new Int8Array(GW*GH).fill(-1),doorIds=new Int16Array(GW*GH).fill(-1);
 const fill=(a,z,d=-1)=>{for(let y=a[2];y<=a[3];y++)for(let x=a[0];x<=a[1];x++){const i=y*GW+x;grid[i]=1;zones[i]=z;doorIds[i]=d;}};
 map.rooms.forEach((a,z)=>fill(a,z));map.doors.forEach((d,i)=>fill([d.x0,d.x1,d.y0,d.y1],d.z[1],i));
 for(const p of map.props)for(let y=p[2];y<=p[3];y++)for(let x=p[0];x<=p[1];x++)grid[y*GW+x]=0;
 return {map,grid,zones,doorIds};
}
export function validateInput(v){
 if(!v||typeof v!=='object'||![v.x,v.y,v.a].every(Number.isFinite))return null;
 const x=clamp(v.x,-1,1),y=clamp(v.y,-1,1),m=Math.max(1,Math.hypot(x,y));
 return {x:x/m,y:y/m,a:Math.atan2(Math.sin(v.a),Math.cos(v.a)),fire:v.fire===true,sprint:v.sprint===true,use:v.use===true};
}
const blank=()=>({x:0,y:0,a:0,fire:false,sprint:false,use:false});
function player(id,name,slot,pos){
 return {id,name,slot,x:pos.x,y:pos.y,a:0,hp:100,maxHp:100,shield:0,pts:500,kills:0,shots:0,connected:true,down:false,out:false,bleed:0,revive:0,reviveBy:null,invuln:1,stam:4.5,hurt:10,aug:{},perks:[],second:0,qr:0,gun:0,guns:[],reload:0,reloadMax:1,cd:0,nade:2,nadeCd:0,input:blank(),inputAge:0,offers:[],bonus:0,notice:'',noticeT:0};
}
export class CoopMatch{
 constructor(mapId,members,rng=Math.random){
  if(!DATA.maps[mapId]||members.length<2||members.length>4)throw Error('A match requires 2–4 members and a valid map');
  this.mapId=mapId;this.terrain=buildTerrain(mapId);this.map=this.terrain.map;this.rng=rng;
  this.open=this.map.doors.map(()=>false);this.active=this.map.rooms.map((_,i)=>i===0);
  this.power=false;this.forge=0;this.souls=0;this.lanterns=this.map.lanterns.map(()=>false);this.valves=this.map.valves.map(()=>false);this.order=this.shuffle(this.valves.map((_,i)=>i));this.valveT=0;this.armory=false;this.altar=0;this.ritual=0;
  this.pads=this.map.pads.map(()=>false);this.linking=-1;this.linkT=0;this.vault=false;this.warden=0;this.key=null;this.keyHeld=false;this.egg=0;
  this.caps=mapId==='eisenhof'?this.shuffle(this.map.caps.map(point)).filter((p,i,a)=>a.findIndex(q=>q.z===p.z)===i).slice(0,3).map(p=>({...p,taken:false})):[];
  this.nextId=1;this.players=members.map((m,i)=>player(m.id,m.name,i,this.freePoint(this.map.objs.start[0]+(i%2?35:-35),this.map.objs.start[1]+(i<2?-35:35))));
  for(const p of this.players)p.guns=[this.weapon('pistol',0,1,true)];
  this.zombies=[];this.bullets=[];this.loot=[];this.grenades=[];this.fx=[];this.rev=0;this.time=0;this.round=1;this.cleared=0;this.phase='intermission';this.delay=3;this.remaining=0;this.spawned=0;this.spawnCd=0;this.bossDue=false;this.fields=new Map();this.flowT=0;this.notice='Prepare together';this.noticeT=3;this.box=this.map.crates[0];this.teamSize=members.length;
 }
 shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 id(){return this.nextId++;}
 blocked(cx,cy){if(cx<0||cy<0||cx>=GW||cy>=GH)return true;const i=cy*GW+cx,d=this.terrain.doorIds[i];return !this.terrain.grid[i]||(d>=0&&!this.open[d]);}
 clear(x,y,r=0){for(const dx of [-r,r])for(const dy of [-r,r])if(this.blocked(Math.floor((x+dx)/CS),Math.floor((y+dy)/CS)))return false;return !this.blocked(Math.floor(x/CS),Math.floor(y/CS));}
 freePoint(x,y,r=12){
  if(this.clear(x,y,r))return{x,y};const cx=Math.floor(x/CS),cy=Math.floor(y/CS);
  for(let k=1;k<=8;k++)for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++){const px=(cx+i+.5)*CS,py=(cy+j+.5)*CS;if(this.clear(px,py,r))return{x:px,y:py};}
  const [sx,sy]=this.map.objs.start;return{x:sx,y:sy};
 }
 move(p,dx,dy,r=13){const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/12));for(let i=0;i<n;i++){const x=p.x+dx/n,y=p.y+dy/n;if(this.clear(x,p.y,r))p.x=x;if(this.clear(p.x,y,r))p.y=y;}}
 wallTime(x,y,dx,dy){
  let cx=Math.floor(x/CS),cy=Math.floor(y/CS);if(this.blocked(cx,cy))return 0;
  const sx=Math.sign(dx),sy=Math.sign(dy),ix=dx?CS/Math.abs(dx):Infinity,iy=dy?CS/Math.abs(dy):Infinity;
  let tx=dx?((sx>0?(cx+1)*CS:cx*CS)-x)/dx:Infinity,ty=dy?((sy>0?(cy+1)*CS:cy*CS)-y)/dy:Infinity;
  while(Math.min(tx,ty)<=1){if(Math.abs(tx-ty)<1e-9){if(this.blocked(cx+sx,cy)||this.blocked(cx,cy+sy)||this.blocked(cx+sx,cy+sy))return tx;cx+=sx;cy+=sy;tx+=ix;ty+=iy;}
   else if(tx<ty){const t=tx;cx+=sx;tx+=ix;if(this.blocked(cx,cy))return t;}else{const t=ty;cy+=sy;ty+=iy;if(this.blocked(cx,cy))return t;}}
  return Infinity;
 }
 visible(a,b){return this.wallTime(a.x,a.y,b.x-a.x,b.y-a.y)>1;}
 aug(p,k){return p.aug[k]||0;}
 mag(p,g){return Math.max(1,Math.round(g.mag*(1+.2*this.aug(p,'mag'))));}
 weapon(type,rarity,level,starter=false){
  const t=DATA.types[type]||DATA.types.pistol,m=DATA.rarity[rarity].m;
  const g={id:this.id(),type,rarity,level,name:starter?'Old Faithful':DATA.rarity[rarity].n+' '+t.label,dmg:t.dmg*m*1.12**(level-1),rate:t.rate*(1+(m-1)*.35),mag:Math.max(1,Math.round(t.mag*(1+(m-1)*.5))),rel:t.rel*(1-(m-1)*.25),spr:t.spr,pel:t.pel,spd:t.spd,life:t.life,pierce:t.pierce,splash:t.splash,forged:false,infinite:starter};
  g.ammo=g.mag;g.maxRes=g.mag*t.res;g.reserve=g.maxRes;return g;
 }
 rollWeapon(level,boost=0){const r=this.rng(),ri=r<.005+boost*.03?4:r<.04+boost*.08?3:r<.17+boost*.1?2:r<.4+boost*.1?1:0;return this.weapon(pick(Object.keys(DATA.types),this.rng),ri,Math.max(1,level));}
 give(p,g){if(p.guns.length<(p.perks.includes('mule')?3:2)){p.guns.push(g);p.gun=p.guns.length-1;}else{const old=p.guns[p.gun];if(!old.infinite||old.forged)this.drop(old,p,p.id);p.guns[p.gun]=g;}p.reload=0;g.ammo=Math.min(g.ammo,this.mag(p,g));}
 drop(g,pos,owner,quest=false){const xy=this.freePoint(pos.x,pos.y,6);this.loot.push({...xy,id:this.id(),owner,g,t:quest?3600:90,quest});
  while(this.loot.length>32){let i=-1;for(let k=0;k<this.loot.length;k++)if(!this.loot[k].quest&&(i<0||this.loot[k].g.rarity<this.loot[i].g.rarity))i=k;if(i<0)break;this.loot.splice(i,1);}}
 msg(p,t){p.notice=t;p.noticeT=3;}
 all(t){this.notice=t;this.noticeT=4;}
 find(id){return this.players.find(p=>p.id===id);}
 setConnected(id,on){const p=this.find(id);if(!p)return;p.connected=on;p.input=blank();p.inputAge=0;p.disconnectedAt=on?null:this.time;}
 setInput(id,data){const p=this.find(id),input=validateInput(data);if(!p||!p.connected||!input)return false;p.input=input;p.inputAge=0;return true;}
 pay(p,n){if(p.pts<n){this.msg(p,'Need '+n+' points');return false;}p.pts-=n;return true;}
 points(p,n){if(p)p.pts+=Math.round(n*(1+.2*this.aug(p,'gold')));}
 reload(p){const g=p.guns[p.gun];if(!g||p.reload||g.ammo>=this.mag(p,g)||(!g.infinite&&!this.aug(p,'bottom')&&g.reserve<=0))return;p.reloadMax=p.reload=g.rel*.88**this.aug(p,'rel')*(p.perks.includes('quick')?.6:1);}
 finishReload(p){const g=p.guns[p.gun],need=Math.max(0,this.mag(p,g)-g.ammo),n=g.infinite||this.aug(p,'bottom')?need:Math.min(need,g.reserve);g.ammo+=n;if(!g.infinite&&!this.aug(p,'bottom'))g.reserve-=n;}
 hurt(p,damage){if(!p||p.out||p.down||p.invuln>0)return;
  const absorbed=Math.min(p.shield,damage);p.shield-=absorbed;p.hp-=damage-absorbed;p.hurt=0;
  if(p.hp>0)return;
  if(p.qr>0||p.second>0){if(p.qr>0){p.qr--;p.perks=p.perks.filter(k=>k!=='qr');}else p.second--;p.hp=p.maxHp*.5;p.invuln=3;this.msg(p,'Back on your feet');return;}
  p.hp=0;p.down=true;p.bleed=30;p.revive=0;p.input=blank();p.reload=0;this.all(p.name+' is down!');
 }
 action(id,a,value){
  const p=this.find(id);if(!p||!p.connected||this.phase==='ended')return false;
  if(a==='choose')return this.choose(p,value);
  if(p.down||p.out)return false;
  if(a==='reload'){this.reload(p);return true;}
  if(a==='swap'){if(p.guns.length>1){p.gun=(p.gun+1)%p.guns.length;p.reload=0;p.cd=.15;}return true;}
  if(a==='grenade'){if(this.phase==='play'&&p.nade>0&&p.nadeCd<=0&&this.grenades.length<20){p.nade--;p.nadeCd=.7;this.grenades.push({x:p.x,y:p.y,vx:Math.cos(p.a)*450,vy:Math.sin(p.a)*450,t:1.1,owner:p.id});}return true;}
  if(a==='interact'){this.interact(p);return true;}
  return false;
 }
 objectTargets(p){
  const m=this.map,t=[],add=(kind,x,y,label,i)=>{const d=Math.hypot(p.x-x,p.y-y),z=this.terrain.zones[Math.floor(y/CS)*GW+Math.floor(x/CS)];if(d<92&&(kind==='door'||z<0||this.active[z]))t.push({kind,x,y,label,i,d});};
  for(const q of this.players)if(q.id!==p.id&&q.down&&!q.out&&this.visible(p,q))add('revive',q.x,q.y,'Hold Use: revive '+q.name,q.id);
  for(const l of this.loot)if(l.owner===p.id)add('loot',l.x,l.y,'Take '+l.g.name,l.id);
  m.doors.forEach((d,i)=>{if(!this.open[i]){const x=clamp(p.x,d.x0*CS,(d.x1+1)*CS),y=clamp(p.y,d.y0*CS,(d.y1+1)*CS);add('door',x,y,'Open door · '+d.cost,i);}});
  const [px,py]=m.objs.power;if(!this.power)add('power',px,py,'Restore power');else if(this.egg===1)add('egg',px,py,'Overload the generator');
  for(const [i,c] of this.caps.entries())if(this.power&&!c.taken)add('cap',c.x,c.y,'Recover capacitor',i);
  if(this.power){const [x,y]=m.objs.forge;const g=p.guns[p.gun];add('forge',x,y,this.forge===1?'Install capacitors':this.forge===2?'Feed souls '+this.souls+'/15':this.forge>=3?(g.forged?'Already upgraded':'Upgrade weapon · 5000'):'Upgrade station offline');}
  const [bx,by]=this.box;add('box',bx,by,'Supply crate · 950');
  m.wallbuys.forEach(([x,y],i)=>{const w=DATA.wallbuys[i];if(w.type!=='bowie'){const own=p.guns.some(g=>g.wall===w.type);add('wall',x,y,(own?'Refill · '+Math.round(w.cost/2):'Buy '+w.type+' · '+w.cost),i);}});
  m.perks.forEach(([k,x,y])=>{const v=PERKS[k];if(v&&!p.perks.includes(k))add('perk',x,y,v.name+' · '+v.cost,k);});
  if(this.power){m.pads.forEach(([x,y,z,n],i)=>add('pad',x,y,this.pads[i]?'Warp · 500':this.linking===i?'Linking '+n:'Charge '+n,i));const [x,y]=m.objs.mainframe;add('main',x,y,this.linking>=0?'Link charged pad':this.pads.some(Boolean)?'Warp · 500':'Mainframe offline');}
  if(!this.armory)m.valves.forEach(([x,y],i)=>{if(!this.valves[i])add('valve',x,y,'Turn valve '+(i+1),i);});
  if(this.power&&this.altar===0)add('altar',...m.objs.altar,'Begin team ritual');
  if(!this.vault)add('vault',...m.objs.vault,this.keyHeld?'Open the vault':'Vault locked');
  t.sort((a,b)=>(a.kind==='revive'?-100: a.kind==='loot'?-20:0)+a.d-(b.kind==='revive'?-100:b.kind==='loot'?-20:0)-b.d);
  return t[0];
 }
 interact(p){
  const t=this.objectTargets(p);if(!t)return;const g=p.guns[p.gun],m=this.map;
  switch(t.kind){
   case 'revive':this.msg(p,'Hold Use to revive');break;
   case 'loot':{const i=this.loot.findIndex(l=>l.id===t.i&&l.owner===p.id);if(i>=0){this.give(p,this.loot[i].g);this.loot.splice(i,1);}break;}
   case 'door':{const d=m.doors[t.i];if(!this.open[t.i]&&this.pay(p,d.cost)){this.open[t.i]=true;for(const z of d.z)this.active[z]=true;this.fields.clear();this.flowT=0;this.all(m.zones[d.z[1]].n+' opened by '+p.name);}break;}
   case 'power':this.power=true;this.all('Power restored');break;
   case 'box':if(this.pay(p,950)){const w=this.rollWeapon(this.round+1,1.8);this.give(p,w);this.msg(p,'Found '+w.name);}break;
   case 'wall':{const w=DATA.wallbuys[t.i],own=p.guns.find(o=>o.wall===w.type);if(this.pay(p,own?Math.round(w.cost/2):w.cost)){if(own){own.ammo=this.mag(p,own);own.reserve=own.maxRes;}else{const wpn=this.weapon(w.type,0,this.round);wpn.wall=w.type;this.give(p,wpn);}}break;}
   case 'perk':if((this.power||t.i==='qr')&&p.perks.length<4&&this.pay(p,PERKS[t.i].cost)){p.perks.push(t.i);if(t.i==='iron'){p.maxHp+=100;p.hp+=100;}if(t.i==='qr')p.qr=1;this.msg(p,PERKS[t.i].name);}else if(!this.power)this.msg(p,'Restore power first');else if(p.perks.length>=4)this.msg(p,'Perk slots full');break;
   case 'cap':this.caps[t.i].taken=true;if(this.caps.every(c=>c.taken)){this.forge=1;this.all('Capacitors recovered. Install at the upgrade station.');}else this.all('Capacitor '+this.caps.filter(c=>c.taken).length+'/3');break;
   case 'forge':if(this.forge===1){this.forge=2;this.all('Feed the station 15 nearby enemy souls');}else if(this.forge>=3&&!g.forged&&this.pay(p,5000)){g.forged=true;g.name+=' Mk II';g.dmg*=2;g.mag=Math.round(g.mag*1.5);g.maxRes=Math.round(g.maxRes*1.6);g.rate*=1.1;g.rel*=.85;g.ammo=this.mag(p,g);g.reserve=g.maxRes;p.reload=0;this.msg(p,'Weapon upgraded');}break;
   case 'pad':if(this.pads[t.i]){if(this.pay(p,500))Object.assign(p,this.freePoint(...m.objs.mainframe));}else if(this.linking<0){this.linking=t.i;this.linkT=30;this.all('Link '+m.pads[t.i][3]+' at the mainframe');}break;
   case 'main':if(this.linking>=0){const i=this.linking;this.pads[i]=true;this.linking=-1;if(this.mapId==='lichtspiel'&&i===0&&this.forge<3){this.forge=3;this.all('Stage linked. Upgrade station online.');}else this.all('Teleporter linked');}
    else if(this.pads.some(Boolean)&&this.pay(p,500)){const i=this.pads.findIndex(Boolean);Object.assign(p,this.freePoint(m.pads[i][0],m.pads[i][1]+40));}break;
   case 'valve':{const i=this.valves.filter(Boolean).length;if(this.order[i]!==t.i){this.valves.fill(false);this.valveT=0;this.hurt(p,20);this.all('Wrong valve. Read the order at the chalkboard.');}
    else{this.valves[t.i]=true;this.valveT=i===0?25:this.valveT;if(this.valves.every(Boolean)){this.armory=true;this.valveT=0;this.rewardAll(point(m.objs.armory),3);this.all('Armory opened');}}break;}
   case 'altar':this.altar=1;this.ritual=0;this.all('Defend the ritual circle for 30 seconds');break;
   case 'vault':if(this.keyHeld){this.vault=true;this.rewardAll(point(m.objs.vault),4);this.all('Vault opened');}break;
   case 'egg':if(this.phase!=='play'){this.msg(p,'Wait for the wave');break;}this.egg=2;this.spawn('storm');this.all('The storm guardian has arrived');break;
  }
 }
 rewardAll(pos,ri){for(const p of this.players)this.drop(this.weapon(pick(Object.keys(DATA.types),this.rng),ri,this.round+1),{x:pos.x+(p.slot-1.5)*28,y:pos.y},p.id,true);}
 choose(p,key){if(this.phase!=='choose'||!p.offers.includes(key))return false;
  if(key==='cash')p.pts+=2000;else{p.aug[key]=this.aug(p,key)+1;if(key==='hp'){p.maxHp+=25;p.hp=Math.min(p.maxHp,p.hp+25);}if(key==='glass'){p.maxHp=Math.round(p.maxHp*.5);p.hp=Math.min(p.hp,p.maxHp);}if(key==='second')p.second++;}
  p.offers=[];return true;
 }
 offers(p){const pool=AUGMENTS.filter(a=>a.id!=='cash'&&this.aug(p,a.id)<a.max&&(Object.keys(p.aug).length<7||this.aug(p,a.id)));
  const r=this.shuffle(pool).slice(0,3).map(a=>a.id);if(r.length<3)r.push('cash');return r;}
 startRound(){this.phase='play';this.remaining=Math.min(350,Math.round((6+this.round*3+this.round*this.round*.08)*(1+.5*(this.teamSize-1))));this.spawned=0;this.spawnCd=.8;this.bossDue=this.round%5===0;this.all('Round '+this.round);}
 finishRound(){this.cleared=this.round;this.phase='choose';this.delay=20;this.all('Round cleared · choose individual augment');
  for(const p of this.players){p.offers=p.departed?[]:this.offers(p);if((p.out||p.down)&&p.connected&&!p.departed){p.out=p.down=false;p.hp=p.maxHp*.5;p.invuln=3;Object.assign(p,this.freePoint(...this.map.objs.start));}p.nade=Math.min(4,p.nade+2);}}
 nextRound(){for(const p of this.players)if(p.offers.length)this.choose(p,p.offers[0]);
  if(this.players.some(p=>p.bonus>0)){for(const p of this.players){p.offers=p.bonus>0?this.offers(p):[];p.bonus=Math.max(0,p.bonus-1);}this.delay=15;this.all('Lantern bonus · choose an extra augment');return;}
  this.round++;this.phase='intermission';this.delay=3;
 }
 spawn(kind,zone=null){
  const living=this.players.filter(p=>!p.out&&!p.down),sp=this.map.spawns.map(point).filter(s=>this.active[s.z]&&(zone===null||s.z===zone));
  let options=sp.filter(s=>living.every(p=>dist(s,p)>290));if(!options.length)options=sp;if(!options.length)options=[point(this.map.objs.start)];
  const src=pick(options,this.rng),pos=this.freePoint(src.x,src.y,12),k=ENEMIES[kind],hp=k.hp*1.12**(this.round-1)*(1+.18*(this.teamSize-1));
  this.zombies.push({id:this.id(),kind,...pos,hp,max:hp,r:k.r,spd:k.spd*(1+Math.min(.65,(this.round-1)*.028)),dmg:k.dmg*(1+this.round*.03),pts:k.pts,atk:0});
 }
 enemyKind(){const r=this.rng();return this.round>=6&&r<.1?'brute':this.round>=3&&r<.24?'bloater':this.round>=4&&r<.5?'runner':'walker';}
 flow(p){
  const out=new Int16Array(GW*GH).fill(-1),q=new Int32Array(GW*GH),sx=Math.floor(p.x/CS),sy=Math.floor(p.y/CS),s=sy*GW+sx;if(this.blocked(sx,sy))return out;let h=0,t=0;out[s]=0;q[t++]=s;
  while(h<t){const i=q[h++],x=i%GW,y=(i/GW)|0;for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,j=ny*GW+nx;if(this.blocked(nx,ny)||out[j]>=0)continue;out[j]=out[i]+1;q[t++]=j;}}return out;
 }
 steer(z,p){
  if(dist(z,p)<200&&this.visible(z,p))return Math.atan2(p.y-z.y,p.x-z.x);
  const f=this.fields.get(p.id);if(!f)return Math.atan2(p.y-z.y,p.x-z.x);
  const x=Math.floor(z.x/CS),y=Math.floor(z.y/CS),i=y*GW+x;let best=f[i]<0?Infinity:f[i],target=null;
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy,j=ny*GW+nx;if(this.blocked(nx,ny)||f[j]<0||f[j]>=best)continue;best=f[j];target={x:(nx+.5)*CS,y:(ny+.5)*CS};}
  return Math.atan2((target||p).y-z.y,(target||p).x-z.x);
 }
 shoot(p){
  const g=p.guns[p.gun];if(p.reload>0||p.cd>0)return;if(g.ammo<=0){this.reload(p);return;}
  g.ammo--;p.shots++;p.cd=1/(g.rate*(1+.1*this.aug(p,'rate'))*(p.perks.includes('over')?1.3:1));
  const dmg=g.dmg*(1+.12*this.aug(p,'dmg'))*(this.aug(p,'glass')?1.6:1);
  for(let i=0;i<g.pel;i++){const a=p.a+(this.rng()-.5)*2*g.spr;this.bullets.push({id:this.id(),x:p.x,y:p.y,vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,life:g.life,dmg:dmg*((this.rng()<.03+.07*this.aug(p,'crit')+(p.perks.includes('dead')?.1:0))?2+.25*this.aug(p,'crit'):1),owner:p.id,pierce:g.pierce+this.aug(p,'pierce'),splash:g.splash,hit:[]});}
  if(this.bullets.length>320)this.bullets.splice(0,this.bullets.length-320);
 }
 damage(z,n,p){
  if(z.hp<=0)return;z.hp-=n;if(z.hp>0)return;this.points(p,z.pts);if(p){p.kills++;p.hp=Math.min(p.maxHp,p.hp+3*this.aug(p,'leech'));p.shield=Math.min(25+25*this.aug(p,'shield'),p.shield+5*this.aug(p,'shield'));}
  if(this.forge===2&&near(z,point(this.map.objs.forge),320)&&++this.souls>=15){this.forge=3;this.all('Upgrade station online');}
  if(z.kind==='warden'){this.warden=2;this.key=this.freePoint(z.x,z.y);this.all('Guardian defeated. Recover the vault key.');}
  if(z.kind==='storm'){this.egg=3;this.rewardAll(z,4);for(const q of this.players){q.hp=q.maxHp;for(const g of q.guns){g.ammo=this.mag(q,g);g.reserve=g.maxRes;}}this.all('All objectives complete!');}
  if(p&&(z.kind==='boss'||this.rng()<.07*(1+.4*this.aug(p,'loot'))))this.drop(z.kind==='boss'?this.weapon(pick(Object.keys(DATA.types),this.rng),4,this.round+1):this.rollWeapon(this.round,.4),z,p.id);
  if(z.kind==='bloater')this.explode(z.x,z.y,90,16,null,true);
 }
 explode(x,y,r,dmg,owner,hurt=false){this.fx.push({id:this.id(),x,y,r,t:.25});if(this.fx.length>40)this.fx.shift();const p=this.find(owner);
  for(const z of this.zombies)if(z.hp>0&&Math.hypot(z.x-x,z.y-y)<r+z.r)this.damage(z,dmg,p);
  if(hurt)for(const q of this.players)if(Math.hypot(q.x-x,q.y-y)<r)this.hurt(q,Math.min(25,dmg*.35));}
 contact(b,x,y,dx,dy,cx,cy,r){const ox=x-cx,oy=y-cy,c=ox*ox+oy*oy-r*r;if(c<=0)return 0;const a=dx*dx+dy*dy;if(a<=0)return Infinity;const d=ox*dx+oy*dy,disc=d*d-a*c;if(disc<0)return Infinity;const t=(-d-Math.sqrt(disc))/a;return t>=0&&t<=1?t:Infinity;}
 bulletsTick(dt){
  for(const b of this.bullets){const step=Math.min(dt,b.life),x=b.x,y=b.y,dx=b.vx*step,dy=b.vy*step,w=this.wallTime(x,y,dx,dy),end=Math.min(1,w),hits=[];b.life-=step;
   for(const z of this.zombies)if(z.hp>0&&!b.hit.includes(z.id)){const t=this.contact(b,x,y,dx,dy,z.x,z.y,z.r+3);if(t<=end&&t<w)hits.push({t,z});}
   this.map.lanterns.forEach(([lx,ly],i)=>{if(this.lanterns[i])return;const t=this.contact(b,x,y,dx,dy,lx,ly,20);if(t<=end&&t<w)hits.push({t,l:i});});
   hits.sort((a,b)=>a.t-b.t);let stopped=false;const p=this.find(b.owner);
   for(const h of hits){if(h.l!==undefined){if(this.lanterns[h.l])continue;this.lanterns[h.l]=true;if(this.lanterns.every(Boolean)){for(const q of this.players)q.bonus++;this.all('Lanterns complete · bonus augment next round');}b.life=0;stopped=true;break;}
    const z=h.z;if(z.hp<=0)continue;b.hit.push(z.id);this.points(p,10);this.damage(z,b.dmg,p);
    if(b.splash){this.explode(x+dx*h.t,y+dy*h.t,b.splash,b.dmg*.8,b.owner);b.life=0;stopped=true;break;}if(b.pierce>0)b.pierce--;else{b.life=0;stopped=true;break;}}
   if(stopped)continue;
   b.x=x+dx*end;b.y=y+dy*end;if(w<=1){b.life=0;if(b.splash)this.explode(b.x,b.y,b.splash,b.dmg*.8,b.owner);}
  }
  this.bullets=this.bullets.filter(b=>b.life>0);
 }
 reviveTick(dt){for(const p of this.players)if(p.down&&!p.out){
   const ally=this.players.find(q=>q.id!==p.id&&q.connected&&!q.down&&!q.out&&q.inputAge<.4&&q.input.use&&near(p,q,85)&&this.visible(p,q));
   p.bleed-=dt;if(ally){p.revive+=dt;p.reviveBy=ally.id;if(p.revive>=2.3){p.down=false;p.hp=p.maxHp*.5;p.invuln=3;p.revive=0;this.points(ally,150);this.all(ally.name+' revived '+p.name);}}else{p.revive=Math.max(0,p.revive-dt*2);p.reviveBy=null;}
   if(p.down&&p.bleed<=0){p.out=true;p.down=false;this.all(p.name+' will return next round');}
  }}
 checkObjectives(dt){
  if(this.linking>=0&&(this.linkT-=dt)<=0){this.linking=-1;this.all('Teleporter link timed out');}
  if(this.valveT>0&&(this.valveT-=dt)<=0){this.valves.fill(false);this.valveT=0;}
  if(this.altar===1&&this.phase==='play'){const there=this.players.some(p=>!p.down&&!p.out&&near(p,point(this.map.objs.altar),170));this.ritual=clamp(this.ritual+(there?dt:-.5*dt),0,30);if(this.ritual>=30){this.altar=2;this.rewardAll(point(this.map.objs.altar),4);this.all('Ritual complete');}}
  if(this.key&&this.players.some(p=>!p.down&&!p.out&&near(p,this.key,45))){this.key=null;this.keyHeld=true;this.all('Vault key recovered');}
  if(this.egg===0&&this.objectives()===7){this.egg=1;this.all('All seven objectives complete. Overload the generator.');}
 }
 objectives(){return Number(this.power)+Number(this.forge>=3)+Number(this.lanterns.every(Boolean))+Number(this.armory)+Number(this.altar===2)+Number(this.pads.every(Boolean))+Number(this.vault);}
 tick(dt=TICK){
  if(this.phase==='ended')return;dt=clamp(dt,0,.1);this.time+=dt;this.rev++;this.noticeT=Math.max(0,this.noticeT-dt);
  for(const p of this.players){
   p.inputAge+=dt;p.noticeT=Math.max(0,p.noticeT-dt);p.invuln=Math.max(0,p.invuln-dt);p.cd=Math.max(0,p.cd-dt);p.nadeCd=Math.max(0,p.nadeCd-dt);p.hurt+=dt;
   if(!p.connected&&p.disconnectedAt!==null&&this.time-p.disconnectedAt>30){p.out=true;p.down=false;}
   if(p.down||p.out)continue;const input=p.inputAge<.4&&p.connected?p.input:blank();p.a=input.a;
   let speed=220*(1+.08*this.aug(p,'spd'))*(p.perks.includes('fleet')?1.15:1),run=input.sprint&&!input.fire&&p.stam>0;const moving=Math.hypot(input.x,input.y)>.1;
   if(run&&moving){p.stam=Math.max(0,p.stam-dt);speed*=1.5;}else p.stam=Math.min(4.5,p.stam+dt*1.3);
   this.move(p,input.x*speed*dt,input.y*speed*dt);
   if(p.hurt>3)p.hp=Math.min(p.maxHp,p.hp+30*dt);
   if(p.reload>0){p.reload=Math.max(0,p.reload-dt);if(p.reload===0)this.finishReload(p);}
   if(input.fire&&!run&&this.phase==='play')this.shoot(p);
  }
  this.reviveTick(dt);
  if(this.phase==='play'){
   if(this.round>=6&&this.active[5]===true&&this.warden===0){this.warden=1;this.spawn('warden',5);this.all('Vault guardian incoming');}
   this.spawnCd-=dt;if(this.remaining>0&&this.spawnCd<=0&&this.zombies.length<Math.min(54,24+this.teamSize*6)){this.spawnCd=Math.max(.18,1.1-this.round*.045)*(.8+this.rng()*.4);let kind=this.enemyKind();if(this.bossDue&&this.spawned>=Math.floor(this.remaining*.35)){kind='boss';this.bossDue=false;this.all('Abomination incoming');}this.spawn(kind);this.remaining--;this.spawned++;}
   this.flowT-=dt;if(this.flowT<=0){this.fields.clear();for(const p of this.players)if(!p.down&&!p.out)this.fields.set(p.id,this.flow(p));this.flowT=.35;}
   const living=this.players.filter(p=>!p.down&&!p.out);
   for(const z of this.zombies){if(z.hp<=0||!living.length)continue;z.atk=Math.max(0,z.atk-dt);
    let p=living[0],best=Infinity;for(const q of living){const f=this.fields.get(q.id),fd=f?.[Math.floor(z.y/CS)*GW+Math.floor(z.x/CS)],d=fd>=0?fd*CS:dist(z,q)+1e6;if(d<best){best=d;p=q;}}
    const a=this.steer(z,p);if(dist(z,p)>24+z.r)this.move(z,Math.cos(a)*z.spd*dt,Math.sin(a)*z.spd*dt,Math.min(14,z.r*.7));
    if(near(z,p,z.r+24)&&this.visible(z,p)&&z.atk<=0){z.atk=.9;this.hurt(p,z.dmg);}
   }
   // Small separation prevents the entire wave becoming one stack.
   for(let i=0;i<this.zombies.length;i++)for(let j=i+1;j<this.zombies.length;j++){const a=this.zombies[i],b=this.zombies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),r=(a.r+b.r)*.75;if(d>0&&d<r){const k=(r-d)*.25/d;this.move(a,-dx*k,-dy*k,10);this.move(b,dx*k,dy*k,10);}}
   this.bulletsTick(dt);for(const n of this.grenades){const dx=n.vx*dt,dy=n.vy*dt,w=this.wallTime(n.x,n.y,dx,dy);n.x+=dx*Math.min(1,w);n.y+=dy*Math.min(1,w);n.vx*=.87;n.vy*=.87;if(w<=1)n.vx=n.vy=0;n.t-=dt;if(n.t<=0)this.explode(n.x,n.y,150,170*1.12**(this.round-1),n.owner);}
   this.grenades=this.grenades.filter(n=>n.t>0);this.zombies=this.zombies.filter(z=>z.hp>0);
   if(this.players.every(p=>p.down||p.out)){this.phase='ended';this.all('Team eliminated');}
   else if(this.remaining===0&&this.zombies.length===0)this.finishRound();
  }else if(this.phase==='intermission'){this.delay-=dt;if(this.delay<=0)this.startRound();}
  else if(this.phase==='choose'){this.delay-=dt;if(this.delay<=0||this.players.every(p=>!p.offers.length||!p.connected))this.nextRound();}
  this.checkObjectives(dt);for(const l of this.loot)if(!l.quest)l.t-=dt;this.loot=this.loot.filter(l=>l.t>0);for(const f of this.fx)f.t-=dt;this.fx=this.fx.filter(f=>f.t>0);
 }
 snapshot(){
  return {type:'snapshot',rev:this.rev,time:Math.round(this.time*10)/10,map:this.mapId,phase:this.phase,round:this.round,cleared:this.cleared,delay:Math.ceil(Math.max(0,this.delay)),remaining:this.remaining+this.zombies.length,open:this.open,active:this.active,power:this.power,forge:this.forge,souls:this.souls,caps:this.caps,lanterns:this.lanterns,valves:this.valves,order:this.order,valveT:Math.ceil(this.valveT),armory:this.armory,altar:this.altar,ritual:Math.floor(this.ritual),pads:this.pads,linking:this.linking,linkT:Math.ceil(this.linkT),vault:this.vault,key:this.key,keyHeld:this.keyHeld,egg:this.egg,objectives:this.objectives(),notice:this.noticeT>0?this.notice:'',
   players:this.players.map(p=>{const {id,name,slot,x,y,a,hp,maxHp,shield,pts,kills,shots,connected,down,out,bleed,revive,stam,aug,perks,gun,guns,reload,reloadMax,nade,offers,notice,noticeT}=p;return {id,name,slot,x:Math.round(x),y:Math.round(y),a,hp:Math.ceil(Math.max(0,hp)),maxHp,shield,pts,kills,shots,connected,down,out,bleed:Math.ceil(bleed),revive,stam,aug,perks,gun,guns:guns.map(g=>({id:g.id,type:g.type,name:g.name,rarity:g.rarity,level:g.level,dmg:g.dmg,rate:g.rate,ammo:g.ammo,mag:this.mag(p,g),reserve:g.reserve,infinite:g.infinite||!!this.aug(p,'bottom'),forged:g.forged})),reload,reloadMax,nade,offers,notice:noticeT>0?notice:'',prompt:down||out?'':this.objectTargets(p)?.label||''};}),
   zombies:this.zombies.map(z=>[z.id,z.kind,Math.round(z.x),Math.round(z.y),Math.ceil(z.hp),Math.ceil(z.max),z.r]),bullets:this.bullets.map(b=>[b.id,Math.round(b.x),Math.round(b.y),b.owner,b.vx,b.vy]),loot:this.loot.map(l=>[l.id,Math.round(l.x),Math.round(l.y),l.owner,l.g.name,l.g.rarity,l.quest,l.g.type]),grenades:this.grenades.map(n=>[Math.round(n.x),Math.round(n.y)]),fx:this.fx.map(f=>[f.x,f.y,f.r,f.t])};
 }
}
