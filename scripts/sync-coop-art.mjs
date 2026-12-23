/* Regenerate the co-op art adapters from Garrett's original single-player renderer.
   No separate graphics assets or duplicate art authoring are needed. */
import fs from 'node:fs';
const src=fs.readFileSync('strom-der-toten.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function chunk(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+a.length);if(i<0||j<0)throw Error('Missing renderer section: '+a);return src.slice(i,j);}
function line(a){const s=src.split('\n').find(l=>l.startsWith(a));if(!s)throw Error(a);return s;}
const helpers=[line('function shade('),line('function rrect('),chunk('function gunIcon(','/* ================= 3D CHARACTERS'),line('const CLOTH='),line('const SKINS='),line('const TALLPROPS='),line('const GUNH='),line('const GUNLEN=')].join('\n');
const originalMap=[chunk('function lsCarpet(','let SCREENR=null;'),chunk('function lsMQ(','const floor=document.createElement'),chunk('function H2(','/* ---------- original set-piece art'),chunk('function paintDecals(','/* ================= LAYOUT:'),chunk('function paintProps(','/* ---------- gore (painted permanently')].join('\n').replace(/const WMAT=\[[^;]+;/,'');
const rig=chunk('const RIG=(()=>{','const GUNH=34;').replace('const RIG=','export const RIG=');
const biped=chunk('const ZH=','/* ---------- 3D character hookup').replace('const PCFG=','export const PCFG=').replace('function zCfg(','export function zCfg(').replace('function drawBiped(','export function drawBiped(').replace('const rec=c===ctx&&!o.noEyes,m=rec?c.getTransform():null;','const rec=false,m=null;').replace('if(rec)EYES.push(m.a*ex2+m.c*ey+m.e,m.b*ex2+m.d*ey+m.f,eyeColor(o.kind));','');
const machine=chunk('const MSHAPE=','function drawDying(').replace('function perkEmblem(','export function perkEmblem(').replace('function drawMachine(p){','export function drawMachine(ctx,p,power,own){').replace('own=P.perks.has(p.id),','');
const header=`// GENERATED from strom-der-toten.html by scripts/sync-coop-art.mjs.
import {DATA} from './data.js';
export const CS=40,GW=108,GH=76,WW=CS*GW,WH=CS*GH;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)];
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1],FACE=24,QL={cheap:false};
export function makeZombie(kind,id){
 const k=kind==='storm'?'boss':kind,cloth=CLOTH[(Math.abs(id*13)|0)%CLOTH.length],skin=SKINS[(Math.abs(id*7)|0)%SKINS.length];
 return zCfg({kind:k,cloth,skin});
}
`;
const mapAdapter=`
export function bakeOriginalMap(id,scale=1){
 const map=DATA.maps[id];if(!map)throw Error('Unknown map: '+id);
 const MAPID=id,LAYOUT_CHAOS=false,ZR=map.rooms,ZONES=map.zones,ZOFF=ZR.map(()=>({dx:0,dy:0})),OX=()=>0,OY=()=>0;
 const grid=new Uint8Array(GW*GH),zoneOf=new Int8Array(GW*GH).fill(-1),doorOf=new Int16Array(GW*GH).fill(-1),HINTPOS=[],HINTS=map.hints,STENCILS=map.stencils,WMAT=map.wmat,OUTZ=()=>map.outdoor.map((on,z)=>on?z:-1).filter(z=>z>=0);
 const PROPS=map.props.map(([x0,x1,y0,y1,t])=>({x0,x1,y0,y1,t})),SPAWNS=map.spawns.map(([x,y,z])=>({x,y,z})),TRAPS=map.traps.map(([x0,x1,y0,y1,sx,sy,z],i)=>({x0,x1,y0,y1,sx,sy,z,kind:i%2?'electric':'fire'})),FORGE={x:map.objs.forge[0],y:map.objs.forge[1]};
 const DOORS=map.doors.map(d=>({...d,px:d.x0*CS,py:d.y0*CS,pw:(d.x1-d.x0+1)*CS,ph:(d.y1-d.y0+1)*CS,cx:(d.x0+d.x1+1)*CS/2,cy:(d.y0+d.y1+1)*CS/2}));
 const fill=(r,z,d=-1)=>{for(let y=r[2];y<=r[3];y++)for(let x=r[0];x<=r[1];x++){const n=y*GW+x;grid[n]=1;zoneOf[n]=z;doorOf[n]=d;}};
 ZR.forEach((r,z)=>fill(r,z));DOORS.forEach((d,i)=>fill([d.x0,d.x1,d.y0,d.y1],d.z[1],i));
 for(const p of PROPS)for(let y=p.y0;y<=p.y1;y++)for(let x=p.x0;x<=p.x1;x++)grid[y*GW+x]=0;
 let SCREENR=null;
 const floor=document.createElement('canvas');floor.width=Math.round(WW*scale);floor.height=Math.round(WH*scale);const fctx=floor.getContext('2d');fctx.scale(scale,scale);
 `+originalMap+`
 paintBase();
 return {floor,scale,doors:DOORS,screen:SCREENR,grid,zoneOf,doorOf};
}
`;
fs.writeFileSync('coop/original-art.js',header+helpers+'\nexport {gunIcon,rrect,shade,GUNH,GUNLEN};\n'+mapAdapter+'\n'+rig+'\n'+biped+'\n'+machine);
