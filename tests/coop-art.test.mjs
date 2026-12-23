import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CoopMatch} from '../coop/engine.js';
import {DATA} from '../coop/data.js';

// Exercise all rendering paths without native graphics dependencies in CI.
// The fake WebGL context checks JavaScript plumbing, not GPU shader output.
const gradient=()=>({addColorStop(){}});
function canvas(){
 const draw={calls:0,drawImage(){this.calls++;},createLinearGradient:gradient,createRadialGradient:gradient,measureText:t=>({width:t.length*8})};
 const ctx=new Proxy(draw,{get(o,k){if(k in o)return o[k];return ()=>{};}});
 const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,createBuffer:()=>({}),createShader:()=>({}),createProgram:()=>({}),getUniformLocation:()=>({}),getParameter:()=>256},{
  get(o,k){if(k in o)return o[k];return typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:()=>{};}
 });
 return {width:1,height:1,addEventListener(){},getContext(kind){return kind==='webgl'?gl:ctx;}};
}
globalThis.document={createElement:()=>canvas()};
const {CoopRenderer,drawTacticalMap}=await import('../coop/renderer.js');
const {RIG,bakeOriginalMap}=await import('../coop/original-art.js');
const members=[{id:'a',name:'Alpha'},{id:'b',name:'Bravo'}];

for(const map of Object.keys(DATA.maps)){
 test(map+' original artwork includes geometry, textures and lighting',()=>{
  const art=bakeOriginalMap(map,.5),m=DATA.maps[map];assert.equal(art.grid.length,108*76);assert.equal(art.floor.width,2160);assert.equal(art.doors.length,m.doors.length);assert.ok(m.lamps.length);assert.ok(m.stencils.length);assert.ok(m.ztint.length);assert.ok(art.floor.getContext('2d').calls>0||art.floor.height>0);
 });
 test(map+' renderer plays server snapshots in both character modes',()=>{
  const m=new CoopMatch(map,members,()=>.51),[p,q]=m.players;m.phase='play';q.x=p.x+80;q.y=p.y+50;
  for(const [i,kind] of ['walker','runner','bloater','brute','boss','warden','storm'].entries()){m.spawn(kind);Object.assign(m.zombies.at(-1),{x:p.x+Math.cos(i)*180,y:p.y+Math.sin(i)*180});}
  m.drop(m.weapon('rifle',3,2),{x:p.x-80,y:p.y+30},p.id);m.shoot(p);let s=m.snapshot();assert.equal(s.players[0].guns[0].type,'pistol');assert.equal(s.loot[0][7],'rifle');
  for(const useRig of [false,true]){
   const c=canvas(),r=new CoopRenderer(c.getContext('2d'),{rig:useRig,mapScale:.5}),camera={x:p.x,y:p.y},frame={vw:1280,vh:800,dpr:1,zoom:1,camera,now:16};
   r.draw(s,s.players[0],frame);assert.equal(r.actors.size,9);assert.ok(c.getContext('2d').calls>0);if(useRig){assert.equal(r.rigFailed,false);assert.ok(RIG.TILE.size>=2);}
   const next=structuredClone(s);next.rev++;next.power=true;next.players[0].shots++;next.players[1].down=true;next.players[1].revive=1.1;next.zombies.pop();r.draw(next,next.players[0],{...frame,now:32});assert.equal(r.actors.size,8);assert.equal(r.corpses.length,1);drawTacticalMap(canvas(),next,next.players[0]);r.reset();assert.equal(r.actors.size,0);assert.equal(r.corpses.length,0);
  }
 });
}
test('all client art and HUD assets remain public and IDs are present',()=>{
 const html=readFileSync(new URL('../coop.html',import.meta.url),'utf8'),ignore=readFileSync(new URL('../.assetsignore',import.meta.url),'utf8');for(const id of ['field','weapon-icon','minimap','weapon-hud','perks'])assert.ok(html.includes('id="'+id+'"'));assert.ok(!ignore.includes('coop/original-art.js'));assert.ok(!ignore.includes('coop/renderer.js'));
});

test('co-op character sprint animation uses authoritative stamina changes, not input or combat changes',()=>{
 const m=new CoopMatch('eisenhof',members,()=>.51),p=m.players[0],r=new CoopRenderer(canvas().getContext('2d'),{rig:true,mapScale:.5});
 const s=m.snapshot();r.update(s,s.players[0],1/60);const a=r.actors.get('p'+p.id);
 const next=structuredClone(s);next.rev++;next.players[0].stam-=.1;next.players[0].x+=22;
 r.update(next,next.players[0],1/60);assert.equal(a.sprinting,true);
 r.update(next,next.players[0],1/60);assert.equal(a.sprinting,true,'same snapshot should not cancel sprint');
 const stop=structuredClone(next);stop.rev++;stop.players[0].stam+=.1;
 r.update(stop,stop.players[0],1/60);assert.equal(a.sprinting,false);
});
