// GENERATED from strom-der-toten.html by scripts/sync-coop-art.mjs.
import {DATA} from './data.js';
export const CS=40,GW=108,GH=76,WW=CS*GW,WH=CS*GH;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)];
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1],FACE=24,QL={cheap:false};
export function makeZombie(kind,id){
 const k=kind==='storm'?'boss':kind,cloth=CLOTH[(Math.abs(id*13)|0)%CLOTH.length],skin=SKINS[(Math.abs(id*7)|0)%SKINS.length];
 return zCfg({kind:k,cloth,skin});
}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=clamp(Math.round(r*k),0,255);g=clamp(Math.round(g*k),0,255);b=clamp(Math.round(b*k),0,255);return `rgb(${r},${g},${b})`;}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function gunIcon(c,type,x,y,w,col){
 const k=w/40;c.save();c.translate(x-w/2,y-8*k);c.scale(k,k);c.fillStyle=col;c.beginPath();
 const r=(a,b,cw,ch)=>c.rect(a,b,cw,ch),poly=(...p)=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();};
 if(type==='pistol'){r(9,3,22,5);poly(11,8,17,8,15,15,9,15);r(17,8,5,1.5);}
 else if(type==='smg'){r(5,4,26,5);r(31,5,7,2);r(17,9,4,7);poly(10,9,14,9,13,14,9,14);r(0,5,5,2.5);r(2,7,2,3);}
 else if(type==='rifle'){poly(0,6,9,4,9,10,1,12);r(9,4,21,5);r(30,5.2,10,1.8);poly(18,9,23,9,24,15,20,15);poly(12,9,15,9,14,14,11,14);r(14,2,6,2);}
 else if(type==='shotgun'){poly(0,7,10,5,10,10,1,12);r(10,4,14,4.5);r(24,4.4,16,2);r(25,6.6,9,2.8);poly(12,8.5,15,8.5,14,13,11,13);}
 else if(type==='sniper'){poly(0,7,8,5,8,10,1,12);r(8,5,18,4);r(26,5.8,14,1.4);r(12,1,13,3);r(11,2,1.5,3);r(24,2,1.5,3);poly(13,9,16,9,15,14,12,14);c.rect(31,7,1,6);}
 else if(type==='launcher'){r(2,3,34,7);r(36,2,3,9);r(0,4,2,5);poly(14,10,18,10,17,15,13,15);r(20,0.5,5,2.5);}
 else if(type==='wonder'){r(10,3,20,7);c.moveTo(34,6.5);c.arc(32,6.5,4,0,7);r(12,1,3,11);r(19,1,3,11);poly(13,10,17,10,16,15,12,15);}
 else if(type==='bowie'){poly(14,6,38,5,33,9,14,9);r(10,4,4,7);r(2,5.5,8,4);}
 else if(type==='monkey'){c.moveTo(25,10);c.arc(20,10,5.5,0,7);c.moveTo(24,3);c.arc(20,3,4,0,7);c.moveTo(14,8);c.ellipse(9,8,2.2,6,0,0,7);c.moveTo(35,8);c.ellipse(31,8,2.2,6,0,0,7);r(11,7.2,5,1.6);r(24,7.2,5,1.6);}
 else if(type==='frag'){c.moveTo(27,9);c.arc(20,9,7,0,7);r(17,0,6,3);r(23,0.5,7,1.6);}
 c.fill();c.restore();
}

const CLOTH=['#3b3f2e','#4a3b2c','#2e3540','#50402f','#3d2a2a','#2f3a33','#463c48','#5a5446'];
const SKINS=['#7d8a6a','#8f8a6f','#6f7a62','#9a8f7a','#7a7f70','#867a68'];
const TALLPROPS=new Set(['cellwall','pillar','transformer','traincar','locker','generator','coil','column','ticketbooth','screen','curtain','partition','flats','projector','filmshelf','organ','pipes','boiler','dummy','lamppost','filecab','safe','ductpipe']);
const GUNH=34;
const GUNLEN={pistol:16,smg:22,rifle:30,shotgun:28,sniper:36,launcher:30,wonder:28};
export {gunIcon,rrect,shade,GUNH,GUNLEN};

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
 function lsCarpet(f,x,y,cx,cy,edge,base){const h=H2(cx,cy+77);f.fillStyle=shade(base||'#5a1a19',.9+h*.14);f.fillRect(x,y,CS,CS);
 f.fillStyle='rgba(20,4,4,.32)';for(let a=0;a<2;a++)for(let b=0;b<2;b++){const px=x+a*20+10,py=y+b*20+10;f.beginPath();f.moveTo(px,py-7);f.lineTo(px+7,py);f.lineTo(px,py+7);f.lineTo(px-7,py);f.closePath();f.fill();}
 f.fillStyle='rgba(200,150,70,.16)';for(let a=0;a<2;a++)for(let b=0;b<2;b++)f.fillRect(x+a*20+9,y+b*20+9,2,2);
 if(H2(cx+5,cy)>.7){f.fillStyle='rgba(150,110,90,.12)';f.beginPath();f.ellipse(x+rand(8,32),y+rand(8,32),rand(6,14),rand(4,9),rand(0,3),0,7);f.fill();}
 if(edge){const gx=edge==='L'?x+3:x+CS-6;f.fillStyle='rgba(206,160,80,.6)';f.fillRect(gx,y,3,CS);f.fillStyle='rgba(206,160,80,.3)';f.fillRect(edge==='L'?gx+5:gx-3,y,1,CS);f.fillStyle='rgba(0,0,0,.3)';f.fillRect(edge==='L'?x:x+CS-2,y,2,CS);}}
function lsBoards(f,x,y,cx,cy,col,k){for(let r=0;r<4;r++){const py=y+r*10,t=H2(cx*4+r*13,cy+3);f.fillStyle=shade(col,k+t*.22);f.fillRect(x,py,CS,10);f.fillStyle='rgba(0,0,0,.4)';f.fillRect(x,py,CS,1);
  const j=((cy*4+r)*17+cx*11)%40;if(((cx+r)%3)===1){f.fillRect(x+j,py,1,10);f.fillStyle='rgba(0,0,0,.5)';f.fillRect(x+j+3,py+4,1.4,1.4);f.fillRect(x+j-4,py+4,1.4,1.4);}
  f.fillStyle='rgba(255,240,210,.05)';f.fillRect(x,py+1,CS,1);if(t>.85){f.fillStyle='rgba(0,0,0,.16)';f.fillRect(x+rand(0,30),py+3,rand(6,14),2);}}}
function lsWeave(f,x,y,cx,cy,col){for(let a=0;a<4;a++)for(let b=0;b<4;b++){const t=H2(cx*4+a,cy*4+b+9),px=x+a*10,py=y+b*10,v=((cx*4+a)+(cy*4+b))%2;f.fillStyle=shade(col,.78+t*.3);f.fillRect(px,py,10,10);f.fillStyle='rgba(0,0,0,.28)';
  if(v){f.fillRect(px,py+3.3,10,.7);f.fillRect(px,py+6.6,10,.7);}else{f.fillRect(px+3.3,py,.7,10);f.fillRect(px+6.6,py,.7,10);}f.fillStyle='rgba(0,0,0,.4)';f.fillRect(px,py,10,.8);f.fillRect(px,py,.8,10);}}
function lsFloor(f,z,cx,cy){
 const x=cx*CS,y=cy*CS,h=H2(cx,cy),lx=cx-ZOFF[z].dx,ly=cy-ZOFF[z].dy;
 switch(z){
  case 0:{if(lx>=52&&lx<=55){lsCarpet(f,x,y,cx,cy,lx===52?'L':lx===55?'R':'');break;}
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){const t=H2(cx*2+a,cy*2+b+40),dk=((cx*2+a+cy*2+b)%2)===0;f.fillStyle=dk?shade('#2c2522',.85+t*.3):shade('#b9ae9b',.86+t*.14);f.fillRect(x+a*20,y+b*20,20,20);
    f.strokeStyle=dk?'rgba(200,190,170,.13)':'rgba(90,80,70,.22)';f.lineWidth=.7;f.beginPath();let vx=x+a*20+rand(0,20),vy=y+b*20;f.moveTo(vx,vy);for(let k=0;k<3;k++){vx+=rand(-5,5);vy+=rand(5,8);f.lineTo(Math.min(x+a*20+20,Math.max(x+a*20,vx)),Math.min(y+b*20+20,vy));}f.stroke();
    f.fillStyle='rgba(255,255,255,.07)';f.fillRect(x+a*20+1,y+b*20+1,8,1);}
   f.fillStyle='rgba(30,24,20,.45)';f.fillRect(x,y,CS,.8);f.fillRect(x+20,y,.8,CS);f.fillRect(x,y+20,CS,.8);f.fillRect(x,y,.8,CS);
   if(lx===40||lx===67||ly===46||ly===60){f.fillStyle='rgba(120,30,26,.55)';if(lx===40)f.fillRect(x,y,8,CS);if(lx===67)f.fillRect(x+CS-8,y,8,CS);if(ly===46)f.fillRect(x,y,CS,8);if(ly===60)f.fillRect(x,y+CS-8,CS,8);}
   break;}
  case 1:case 9:{if(z===1&&ly<=66){const t=H2(cx>>1,cy+5);f.fillStyle=shade('#5d5a56',.82+t*.26);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(15,15,16,.55)';if(cx%2===0)f.fillRect(x,y,1.5,CS);f.fillRect(x,y,CS,1.2);
    if(ly===66){f.fillStyle='#4a4845';f.fillRect(x,y+CS-7,CS,7);f.fillStyle='rgba(255,255,255,.12)';f.fillRect(x,y+CS-7,CS,1.2);f.fillStyle='rgba(0,0,0,.55)';f.fillRect(x,y+CS-1.5,CS,1.5);}
    speck(f,x,y,6,['#74716b','#3e3c39'],.2,.5,1,2.2);break;}
   f.fillStyle='#19191a';f.fillRect(x,y,CS,CS);for(let r=0;r<4;r++){const off=((cy*4+r)%2)*5;for(let bx=-off;bx<CS;bx+=10){const t=H2(cx*8+bx+11,cy*4+r+(z*31)),j1=H2(cx*8+bx,cy*4+r+5),j2=H2(cx*8+bx+3,cy*4+r+9),sw=8.8-j1*2.4,sh=8.6-j2*2.2,sx=x+bx+.6+j2*1.4,sy=y+r*10+.6+j1*1.4;
     f.fillStyle=shade(z===1?'#5a5650':'#4f4d4a',.5+t*.6);f.beginPath();f.roundRect?f.roundRect(sx,sy,sw,sh,2+j1*2):f.rect(sx,sy,sw,sh);f.fill();f.fillStyle='rgba(255,255,255,.07)';f.fillRect(sx+1.5,sy+1,sw-3,1);f.fillStyle='rgba(0,0,0,.18)';f.fillRect(sx+1,sy+sh-1.4,sw-2,1.2);}}
   if(h<.18){f.fillStyle='rgba(70,62,40,.25)';f.beginPath();f.ellipse(x+rand(6,34),y+rand(6,34),rand(6,14),rand(4,8),0,0,7);f.fill();}break;}
  case 2:{for(let a=0;a<2;a++)for(let b=0;b<2;b++){const t=H2(cx*2+a+3,cy*2+b),dk=((cx*2+a+cy*2+b)%2)===0;f.fillStyle=dk?shade('#3c4a3c',.85+t*.25):shade('#c9c2a6',.82+t*.18);f.fillRect(x+a*20,y+b*20,20,20);}
   f.fillStyle='rgba(0,0,0,.3)';f.fillRect(x,y,CS,.8);f.fillRect(x,y,.8,CS);f.fillRect(x+20,y,.8,CS);f.fillRect(x,y+20,CS,.8);
   if(h<.22){f.fillStyle='rgba(40,30,20,.18)';f.beginPath();f.ellipse(x+rand(5,35),y+rand(5,35),rand(8,16),rand(3,7),rand(0,3),0,7);f.fill();}
   if(h>.9){f.fillStyle='rgba(255,255,255,.1)';f.fillRect(x+rand(0,30),y+rand(0,30),rand(4,10),rand(3,6));}break;}
  case 3:{lsBoards(f,x,y,cx,cy,'#2a2624',.72);break;}
  case 4:{f.fillStyle=shade('#4b4f53',.86+h*.2);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(0,0,0,.4)';if(cx%2===0)f.fillRect(x,y,1.2,CS);if(cy%2===0)f.fillRect(x,y,CS,1.2);speck(f,x,y,8,['#6a6e72','#33373a'],.2,.5,1,2);
   if(ly>=52&&ly<=55&&lx>=78&&lx<=86){f.fillStyle='rgba(20,20,22,.55)';f.fillRect(x,y,CS,CS);f.fillStyle='rgba(255,255,255,.04)';for(let k=4;k<CS;k+=8)f.fillRect(x,y+k,CS,2);}break;}
  case 5:{for(let k=0;k<3;k++){const t=H2(cx*3+k,cy+19);f.fillStyle=shade('#5e4a36',.7+t*.36);f.fillRect(x+k*13.33,y,13.33,CS);f.fillStyle='rgba(0,0,0,.42)';f.fillRect(x+k*13.33,y,1,CS);const jy=(cy*7+cx*13+k*29)%40;f.fillRect(x+k*13.33,y+jy,13.33,1);}
   f.fillStyle='rgba(180,170,150,.06)';f.fillRect(x,y,CS,CS);break;}
  case 6:{if(ly<=20){lsBoards(f,x,y,cx,cy,'#8a6236',.8);if(ly===20){f.fillStyle='rgba(0,0,0,.55)';f.fillRect(x,y+CS-6,CS,6);f.fillStyle='#b8933a';f.fillRect(x,y+CS-8,CS,2);f.fillStyle='rgba(255,230,160,.3)';f.fillRect(x,y+CS-8,CS,.8);}break;}
   const aisle=(lx>=41&&lx<=43)||(lx>=52&&lx<=55)||(lx>=64&&lx<=66)||lx<=30||lx>=77||ly>=39;lsCarpet(f,x,y,cx,cy,'',aisle?'#62201c':'#3a1414');
   if(aisle&&(lx===41||lx===43||lx===64||lx===66)&&ly%3===0&&ly<39){f.fillStyle='#d9a441';f.fillRect(lx===41||lx===64?x+3:x+CS-6,y+18,3,3);}break;}
  case 7:{lsWeave(f,x,y,cx,cy,'#7a5532');break;}
  case 8:{const ph=H2(cx>>1,(cy>>1)+71);f.fillStyle=shade('#55524e',.8+ph*.3);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(8,8,8,.5)';if(cx%2===0)f.fillRect(x,y,2,CS);if(cy%2===0)f.fillRect(x,y,CS,2);
   if(h<.28){f.fillStyle='rgba(10,8,6,.3)';f.beginPath();f.ellipse(x+rand(5,35),y+rand(5,35),rand(6,16),rand(4,10),rand(0,3),0,7);f.fill();}speck(f,x,y,7,['#2a2826','#77736c','#141210'],.25,.55,1,2.4);break;}
  case 10:{f.fillStyle=shade('#4e5753',.86+h*.16);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(0,0,0,.35)';if(cx%3===0)f.fillRect(x,y,1.2,CS);if(cy%3===0)f.fillRect(x,y,CS,1.2);speck(f,x,y,6,['#6c7570','#353c39'],.2,.45,1,2);
   if(lx===2||lx===26||ly===2||ly===12){f.save();f.beginPath();f.rect(x,y,CS,CS);f.clip();f.fillStyle='rgba(214,170,40,.35)';for(let k=-40;k<40;k+=14){f.beginPath();f.moveTo(x+k,y);f.lineTo(x+k+7,y);f.lineTo(x+k+47,y+CS);f.lineTo(x+k+40,y+CS);f.fill();}f.restore();}break;}
  case 11:{lsWeave(f,x,y,cx,cy,'#5b3a22');break;}
  default:{f.fillStyle='#4a4e54';f.fillRect(x,y,CS,CS);}
 }}
function lsDecals(f){
 const R=z=>ZR[z],inZ=(x,y,z)=>{const cx=Math.floor(x/CS),cy=Math.floor(y/CS),i=cy*GW+cx;return grid[i]&&zoneOf[i]===z&&doorOf[i]<0;};
 const scat=(z,n,fn)=>{const r=R(z);for(let i=0;i<n;i++){const x=rand(r[0],r[1]+1)*CS,y=rand(r[2],r[3]+1)*CS;if(!inZ(x,y,z)||blockedCellRaw(x,y))continue;fn(x,y);}};
 // tram rails down the street
 {const r=R(1),x0=r[0]*CS,x1=(r[1]+1)*CS;for(const ry of [(r[2]+2.4)*CS,(r[2]+3.4)*CS]){f.fillStyle='rgba(18,18,20,.8)';f.fillRect(x0,ry-3,x1-x0,6);f.fillStyle='#6a6761';f.fillRect(x0,ry-1.5,x1-x0,2.5);f.fillStyle='rgba(220,225,235,.22)';f.fillRect(x0,ry-1.5,x1-x0,.8);}}
 // gutter, manholes, leaves and sodden paper on the street and alley
 for(const z of [1,9]){scat(z,3,(x,y)=>{f.fillStyle='#2a2a2b';f.beginPath();f.arc(x,y,17,0,7);f.fill();f.strokeStyle='#4a4946';f.lineWidth=2;f.beginPath();f.arc(x,y,14,0,7);f.stroke();f.strokeStyle='rgba(0,0,0,.6)';f.lineWidth=1.4;for(let k=-10;k<=10;k+=5){f.beginPath();f.moveTo(x-11,y+k);f.lineTo(x+11,y+k);f.stroke();}});
  scat(z,40,(x,y)=>{f.fillStyle=pick(['rgba(110,70,30,.5)','rgba(140,90,30,.45)','rgba(90,60,30,.5)']);f.save();f.translate(x,y);f.rotate(rand(0,6.3));f.beginPath();f.ellipse(0,0,rand(3,5),rand(1.5,2.5),0,0,7);f.fill();f.restore();});
  scat(z,8,(x,y)=>{f.save();f.translate(x,y);f.rotate(rand(-.6,.6));f.fillStyle='rgba(190,185,170,.22)';f.fillRect(-12,-8,24,16);f.fillStyle='rgba(40,40,40,.2)';for(let k=-5;k<6;k+=3)f.fillRect(-9,k,18,1);f.restore();});}
 // popcorn, torn tickets and a dropped program in the foyer
 scat(0,60,(x,y)=>{f.fillStyle=`rgba(240,226,180,${rand(.35,.7)})`;f.beginPath();f.arc(x,y,rand(1.6,2.6),0,7);f.fill();});
 scat(0,14,(x,y)=>{f.save();f.translate(x,y);f.rotate(rand(0,6.3));f.fillStyle='rgba(200,80,50,.55)';f.fillRect(-5,-3,10,6);f.fillStyle='rgba(255,230,200,.4)';f.fillRect(-3,-1,6,1);f.restore();});
 // auditorium: fallen plaster and dust under the ceiling's holes
 scat(6,24,(x,y)=>{const g=f.createRadialGradient(x,y,2,x,y,rand(18,34));g.addColorStop(0,'rgba(200,190,170,.2)');g.addColorStop(1,'rgba(200,190,170,0)');f.fillStyle=g;f.fillRect(x-36,y-36,72,72);f.fillStyle='rgba(210,200,180,.6)';for(let k=0;k<5;k++)f.fillRect(x+rand(-10,10),y+rand(-8,8),rand(2,5),rand(2,4));});
 // spike tape backstage
 scat(3,18,(x,y)=>{f.fillStyle=pick(['rgba(230,200,40,.6)','rgba(80,170,230,.55)','rgba(230,90,90,.55)','rgba(240,240,240,.5)']);f.save();f.translate(x,y);f.rotate(pick([0,Math.PI/4]));f.fillRect(-8,-1.5,16,3);f.fillRect(-1.5,-8,3,16);f.restore();});
 // unspooled film in the booth and the vault
 for(const z of [4,10])scat(z,5,(x,y)=>{let a=rand(0,6.3);f.lineCap='round';for(let k=0;k<40;k++){a+=rand(-.25,.25);const nx=x+Math.cos(a)*6,ny=y+Math.sin(a)*6;if(blockedCellRaw(nx,ny))break;f.strokeStyle='rgba(40,26,14,.6)';f.lineWidth=5;f.beginPath();f.moveTo(x,y);f.lineTo(nx,ny);f.stroke();f.fillStyle='rgba(220,200,160,.25)';f.fillRect(x-1,y-1,1.5,1.5);x=nx;y=ny;}});
 // sequins and powder in the dressing rooms
 scat(2,90,(x,y)=>{f.fillStyle=pick(['rgba(230,200,80,.5)','rgba(200,200,230,.45)','rgba(220,90,120,.45)']);f.fillRect(x,y,1.6,1.6);});
 scat(2,6,(x,y)=>{const g=f.createRadialGradient(x,y,1,x,y,16);g.addColorStop(0,'rgba(235,215,200,.25)');g.addColorStop(1,'rgba(235,215,200,0)');f.fillStyle=g;f.fillRect(x-16,y-16,32,32);});
 // coal and oil in the boiler room
 scat(8,70,(x,y)=>{f.fillStyle=pick(['#141210','#1c1a17','#0c0b0a']);f.beginPath();f.arc(x,y,rand(1.5,4),0,7);f.fill();});
 // the manager's rug
 {const r=R(11),x=(r[0]+5)*CS,y=(r[2]+2)*CS,w=7*CS,h=8*CS;f.fillStyle='rgba(96,30,26,.75)';f.fillRect(x,y,w,h);f.strokeStyle='rgba(210,170,100,.4)';f.lineWidth=4;f.strokeRect(x+10,y+10,w-20,h-20);f.strokeStyle='rgba(30,40,70,.45)';f.lineWidth=8;f.strokeRect(x+22,y+22,w-44,h-44);
  f.fillStyle='rgba(210,170,100,.25)';for(let k=0;k<8;k++){const px=x+w/2,py=y+h/2;f.save();f.translate(px,py);f.rotate(k*Math.PI/4);f.fillRect(-3,-46,6,30);f.restore();}
  f.fillStyle='rgba(220,200,160,.4)';for(let k=x+4;k<x+w-4;k+=6){f.fillRect(k,y-5,2,5);f.fillRect(k,y+h,2,5);}}
 // nitrate warning stencilled by the vault door
 {const r=R(10),x=(r[0]+19)*CS,y=(r[2]+9)*CS;f.save();f.translate(x,y);f.strokeStyle='rgba(214,170,40,.55)';f.lineWidth=4;f.beginPath();f.moveTo(0,-26);f.lineTo(26,20);f.lineTo(-26,20);f.closePath();f.stroke();f.fillStyle='rgba(214,170,40,.5)';f.beginPath();f.moveTo(0,-8);f.quadraticCurveTo(10,4,4,14);f.quadraticCurveTo(0,6,-4,14);f.quadraticCurveTo(-10,4,0,-8);f.fill();f.restore();}
}
// set-piece art for the theatre's props (called from paintProps)
const PROPART={
 column(f,x,y,w,h,cx,cy){f.fillStyle='#2a2420';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='#b9ab95';f.fillRect(x+5,y+5,w-10,h-10);const g=f.createLinearGradient(x+8,0,x+w-8,0);g.addColorStop(0,'#8c8170');g.addColorStop(.35,'#efe6d6');g.addColorStop(.6,'#cfc3ad');g.addColorStop(1,'#6e6455');f.fillStyle=g;f.beginPath();f.arc(cx,cy,w/2-9,0,7);f.fill();
  f.strokeStyle='rgba(80,70,60,.35)';f.lineWidth=1;for(let k=0;k<12;k++){const a=k/12*6.283;f.beginPath();f.moveTo(cx+Math.cos(a)*8,cy+Math.sin(a)*8);f.lineTo(cx+Math.cos(a)*(w/2-10),cy+Math.sin(a)*(w/2-10));f.stroke();}
  f.strokeStyle='#b8933a';f.lineWidth=2.5;f.beginPath();f.arc(cx,cy,w/2-9,0,7);f.stroke();f.fillStyle='rgba(255,255,255,.35)';f.beginPath();f.arc(cx-7,cy-7,5,0,7);f.fill();},
 concession(f,x,y,w,h){f.fillStyle='#3a2416';f.fillRect(x+2,y+4,w-4,h-6);f.fillStyle='#6a4228';f.fillRect(x+2,y+4,w-4,6);f.fillStyle='rgba(150,200,210,.35)';f.fillRect(x+10,y+12,w-90,h-20);
  f.fillStyle='#d8b54a';for(let k=x+14;k<x+w-90;k+=9){f.beginPath();f.arc(k,y+22,3,0,7);f.fill();}f.fillStyle='rgba(255,255,255,.25)';f.fillRect(x+10,y+12,w-90,2);
  const px=x+w-70;f.fillStyle='#8e1c18';f.fillRect(px,y-6,34,h);f.fillStyle='rgba(200,230,240,.35)';f.fillRect(px+4,y-2,26,h-14);f.fillStyle='#efd68a';for(let k=0;k<26;k++)f.fillRect(px+5+rand(0,22),y+h-24+rand(0,10),3,3);
  f.fillStyle='#f0c24a';f.font='700 7px "Chakra Petch",sans-serif';f.textAlign='center';f.fillText('POPCORN',px+17,y+1);f.fillStyle='#2b2e33';f.fillRect(x+w-28,y+8,20,16);f.fillStyle='#4a4f56';f.fillRect(x+w-26,y+10,16,5);},
 palm(f,x,y,w,h,cx,cy){f.fillStyle='#5a3a26';f.beginPath();f.arc(cx,cy+8,16,0,7);f.fill();f.fillStyle='#2a1a10';f.beginPath();f.arc(cx,cy+8,12,0,7);f.fill();f.strokeStyle='#26401f';f.lineCap='round';
  for(let k=0;k<9;k++){const a=k/9*6.283+.2,L=rand(26,36);f.lineWidth=3;f.beginPath();f.moveTo(cx,cy);f.quadraticCurveTo(cx+Math.cos(a)*L*.6,cy+Math.sin(a)*L*.6-8,cx+Math.cos(a)*L,cy+Math.sin(a)*L);f.stroke();f.strokeStyle=k%2?'#3d5e2c':'#26401f';}
  f.fillStyle='rgba(120,90,40,.5)';f.beginPath();f.arc(cx-20,cy+20,5,0,7);f.fill();},
 ticketbooth(f,x,y,w,h,cx){f.fillStyle='#d9ccb0';f.beginPath();f.moveTo(x+6,y+h-2);f.lineTo(x+6,y+14);f.quadraticCurveTo(cx,y-6,x+w-6,y+14);f.lineTo(x+w-6,y+h-2);f.closePath();f.fill();
  f.fillStyle='#b8933a';f.fillRect(x+6,y+h-14,w-12,4);f.fillStyle='rgba(120,170,190,.55)';f.beginPath();f.moveTo(x+18,y+h-18);f.lineTo(x+18,y+22);f.quadraticCurveTo(cx,y+6,x+w-18,y+22);f.lineTo(x+w-18,y+h-18);f.closePath();f.fill();
  f.fillStyle='rgba(255,255,255,.3)';f.fillRect(x+26,y+22,6,h-46);f.fillStyle='#1a1410';f.fillRect(cx-16,y+h-26,32,7);f.fillStyle='#6a1a18';f.fillRect(cx-36,y+2,72,12);f.fillStyle='#f0d68a';f.font='700 9px "Chakra Petch",sans-serif';f.textAlign='center';f.fillText('KASSE',cx,y+11);},
 sedan(f,x,y,w,h){const g=f.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#3a2a2c');g.addColorStop(.5,'#1e1517');g.addColorStop(1,'#2e2224');f.fillStyle=g;f.beginPath();f.roundRect?f.roundRect(x+4,y+8,w-8,h-16,18):f.rect(x+4,y+8,w-8,h-16);f.fill();
  f.fillStyle='#14100f';f.fillRect(x+34,y+16,w-74,h-32);f.fillStyle='rgba(150,170,190,.35)';f.fillRect(x+w-46,y+16,10,h-32);f.fillRect(x+30,y+16,6,h-32);
  f.fillStyle='#c9ced6';f.fillRect(x+2,y+14,4,h-28);f.fillRect(x+w-6,y+14,4,h-28);f.fillStyle='#f0e6c0';f.beginPath();f.arc(x+w-10,y+16,4,0,7);f.arc(x+w-10,y+h-16,4,0,7);f.fill();
  f.fillStyle='#0b0b0b';for(const wx of [x+22,x+w-38])for(const wy of [y+3,y+h-11])f.fillRect(wx,wy,18,8);f.fillStyle='rgba(200,215,235,.18)';for(let k=0;k<6;k++)f.fillRect(x+rand(10,w-20),y+rand(10,h-20),rand(4,14),1);},
 bins(f,x,y,w,h){for(let k=0;k<Math.max(1,Math.round(w/34));k++){const bx=x+17+k*34,by=y+h/2;f.fillStyle='#3c4246';f.beginPath();f.arc(bx,by,15,0,7);f.fill();f.strokeStyle='#5a6166';f.lineWidth=2;f.beginPath();f.arc(bx,by,12,0,7);f.stroke();f.fillStyle='#6a7176';f.fillRect(bx-4,by-2,8,4);
  if(Math.random()<.5){f.fillStyle='rgba(200,190,160,.35)';f.fillRect(bx+rand(-14,6),by+10,8,6);}}},
 poster(f,x,y,w,h,cx){f.fillStyle='#1c1612';f.fillRect(x+4,y+2,w-8,h-6);f.fillStyle='#b8933a';f.fillRect(x+6,y+4,w-12,h-10);const g=f.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#7a1e18');g.addColorStop(1,'#25080a');f.fillStyle=g;f.fillRect(x+9,y+7,w-18,h-16);
  f.fillStyle='rgba(240,220,180,.85)';f.beginPath();f.arc(cx,y+14,4,0,7);f.fill();f.fillStyle='#120606';f.beginPath();f.moveTo(cx-10,y+h-10);f.lineTo(cx,y+16);f.lineTo(cx+10,y+h-10);f.fill();f.fillStyle='rgba(240,210,150,.8)';f.font='700 6px "Chakra Petch",sans-serif';f.textAlign='center';f.fillText(Math.random()<.5?'DIE LETZTE NACHT':'KALTER MOND',cx,y+h-12);},
 lamppost(f,x,y,w,h,cx,cy){f.fillStyle='#16181a';f.beginPath();f.arc(cx,cy,10,0,7);f.fill();f.fillStyle='#2e3236';f.beginPath();f.arc(cx,cy,6,0,7);f.fill();f.fillStyle='#4a4f54';f.fillRect(cx-1.5,cy-16,3,12);},
 vanity(f,x,y,w,h,cx){f.fillStyle='#4a3020';f.fillRect(x+2,y+18,w-4,h-20);f.fillStyle='#6a4630';f.fillRect(x+2,y+18,w-4,4);const g=f.createLinearGradient(x,y,x+w,y+16);g.addColorStop(0,'#8a949c');g.addColorStop(.5,'#d8dee2');g.addColorStop(1,'#7a848c');f.fillStyle=g;f.fillRect(x+10,y+2,w-20,16);
  f.fillStyle='#f2e8c8';for(let k=x+8;k<=x+w-8;k+=10){f.beginPath();f.arc(k,y+2,2.2,0,7);f.fill();}f.fillStyle='rgba(0,0,0,.2)';f.fillRect(x+10,y+14,w-20,4);
  for(let k=0;k<5;k++){f.fillStyle=pick(['#c4607e','#e8c547','#d8d0c0','#5a2a26']);f.fillRect(x+12+rand(0,w-30),y+24+rand(0,8),rand(3,6),rand(3,5));}},
 partition(f,x,y,w,h){f.fillStyle='#3a2a1e';f.fillRect(x+12,y,w-24,h);f.fillStyle='#5a4030';f.fillRect(x+14,y,4,h);f.fillStyle='rgba(0,0,0,.35)';for(let k=y+10;k<y+h;k+=30)f.fillRect(x+12,k,w-24,1.5);},
 rack(f,x,y,w,h){f.fillStyle='#8a8f96';f.fillRect(x+2,y+8,w-4,3);f.fillRect(x+2,y+4,3,h-8);f.fillRect(x+w-5,y+4,3,h-8);for(let k=x+8;k<x+w-8;k+=7){f.fillStyle=pick(['#6a1a20','#2a3a6a','#c9a84a','#3a5a3a','#d8d0c0','#4a2a4a','#1a1a1a']);f.fillRect(k,y+10,6,h-14+rand(-4,2));f.fillStyle='rgba(0,0,0,.25)';f.fillRect(k+5,y+10,1,h-16);}},
 trunk(f,x,y,w,h){f.fillStyle='#4a2e1a';f.fillRect(x+3,y+4,w-6,h-8);f.fillStyle='#6a4428';f.fillRect(x+3,y+4,w-6,5);f.fillStyle='#b8933a';for(const [px,py] of [[x+3,y+4],[x+w-9,y+4],[x+3,y+h-10],[x+w-9,y+h-10]])f.fillRect(px,py,6,6);f.fillRect(x+w/2-4,y+h/2-3,8,6);
  f.fillStyle='rgba(0,0,0,.35)';f.fillRect(x+3,y+h/2-1,w-6,2);f.fillStyle=pick(['rgba(200,60,50,.6)','rgba(60,120,180,.6)']);f.fillRect(x+12,y+12,14,9);f.fillStyle='rgba(230,210,160,.6)';f.fillRect(x+w-30,y+h-26,12,8);},
 flats(f,x,y,w,h){f.fillStyle='#3a2e22';f.fillRect(x,y+2,w,h-4);const g=f.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#5d7a92');g.addColorStop(1,'#a9b89a');f.fillStyle=g;f.fillRect(x+3,y+4,w-6,h-8);f.fillStyle='#3f5a36';f.beginPath();f.moveTo(x+3,y+h-4);for(let k=0;k<=8;k++)f.lineTo(x+3+k*(w-6)/8,y+h-10-Math.sin(k*1.3)*6);f.lineTo(x+w-3,y+h-4);f.fill();
  f.fillStyle='rgba(240,230,200,.7)';f.beginPath();f.arc(x+w-22,y+12,5,0,7);f.fill();f.fillStyle='rgba(0,0,0,.25)';f.fillRect(x+rand(10,w-30),y+6,rand(10,20),2);},
 pinrail(f,x,y,w,h){f.fillStyle='#4a3626';f.fillRect(x,y+10,w,8);f.fillStyle='#d8cdb0';for(let k=x+6;k<x+w-4;k+=10)f.fillRect(k,y+6,3,16);f.strokeStyle='#a8916a';f.lineWidth=2;for(let k=x+8;k<x+w-4;k+=20){f.beginPath();f.ellipse(k,y+28,6,4,0,0,7);f.stroke();f.beginPath();f.moveTo(k,y+10);f.lineTo(k,y-2);f.stroke();}},
 projector(f,x,y,w,h,cx){f.fillStyle='#262c2a';f.fillRect(x+10,y+18,w-20,h-24);f.fillStyle='#3a423e';f.fillRect(x+10,y+18,w-20,6);f.fillStyle='#14171b';f.fillRect(cx-8,y+6,16,14);f.fillStyle='#c9ced6';f.beginPath();f.arc(cx,y+6,7,0,7);f.fill();f.fillStyle='#2a3a48';f.beginPath();f.arc(cx,y+6,4.5,0,7);f.fill();
  for(const rx of [x+30,x+w-30]){f.fillStyle='#1a1d20';f.beginPath();f.arc(rx,y+h-26,22,0,7);f.fill();f.strokeStyle='#8a8f96';f.lineWidth=2;f.beginPath();f.arc(rx,y+h-26,20,0,7);f.stroke();for(let k=0;k<3;k++){const a=k*2.094;f.beginPath();f.moveTo(rx,y+h-26);f.lineTo(rx+Math.cos(a)*18,y+h-26+Math.sin(a)*18);f.stroke();}f.fillStyle='#3a2a1a';f.beginPath();f.arc(rx,y+h-26,12,0,7);f.fill();}
  f.fillStyle='rgba(0,0,0,.4)';for(let k=x+16;k<x+w-16;k+=6)f.fillRect(k,y+h-12,3,6);},
 filmshelf(f,x,y,w,h){f.fillStyle='#2e3438';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='#4a5258';const vert=h>w;for(let k=vert?y+6:x+6;k<(vert?y+h-6:x+w-6);k+=vert?14:14){for(let j=0;j<(vert?Math.floor((w-8)/14):Math.floor((h-8)/14));j++){const px=vert?x+10+j*14:k+4,py=vert?k+4:y+10+j*14;f.fillStyle=pick(['#9aa3ab','#7a8288','#b8b0a0','#8a6a4a']);f.beginPath();f.arc(px,py,5.5,0,7);f.fill();f.fillStyle='rgba(0,0,0,.4)';f.beginPath();f.arc(px,py,1.6,0,7);f.fill();}}
  f.fillStyle='rgba(214,170,40,.6)';f.fillRect(x+4,y+4,vert?3:w-8,vert?h-8:3);},
 rewind(f,x,y,w,h){f.fillStyle='#3a2a1e';f.fillRect(x+2,y+6,w-4,h-10);f.fillStyle='#5a4432';f.fillRect(x+2,y+6,w-4,4);for(const rx of [x+30,x+w-30]){f.fillStyle='#9aa3ab';f.beginPath();f.arc(rx,y+h/2+2,16,0,7);f.fill();f.fillStyle='#3a2a1a';f.beginPath();f.arc(rx,y+h/2+2,10,0,7);f.fill();}f.strokeStyle='rgba(60,40,20,.8)';f.lineWidth=3;f.beginPath();f.moveTo(x+30,y+h/2-12);f.lineTo(x+w-30,y+h/2-12);f.stroke();},
 dummy(f,x,y,w,h,cx,cy){f.fillStyle='#2a2420';f.beginPath();f.arc(cx,cy+10,9,0,7);f.fill();f.fillStyle='#4a3f36';f.fillRect(cx-1.5,cy-2,3,12);f.fillStyle='#cdb89a';f.beginPath();f.ellipse(cx,cy-8,10,13,0,0,7);f.fill();f.fillStyle='rgba(0,0,0,.18)';f.fillRect(cx-1,cy-20,2,24);f.fillStyle='#3a3028';f.fillRect(cx-3,cy-24,6,4);},
 screen(f,x,y,w,h){f.fillStyle='#120a08';f.fillRect(x,y,w,h);f.fillStyle='#b8933a';f.fillRect(x+4,y+10,w-8,h-14);f.fillStyle='#6a5020';f.fillRect(x+8,y+14,w-16,h-22);
  const sx=x+14,sy=y+18,sw=w-28,sh=h-30;const g=f.createLinearGradient(0,sy,0,sy+sh);g.addColorStop(0,'#cfccc2');g.addColorStop(1,'#a8a498');f.fillStyle=g;f.fillRect(sx,sy,sw,sh);
  for(let k=0;k<26;k++){const gx=sx+rand(0,sw),gy=sy+rand(0,sh);const gg=f.createRadialGradient(gx,gy,1,gx,gy,rand(8,30));gg.addColorStop(0,'rgba(90,80,60,.18)');gg.addColorStop(1,'rgba(90,80,60,0)');f.fillStyle=gg;f.fillRect(gx-30,gy-30,60,60);}
  f.strokeStyle='rgba(40,30,20,.55)';f.lineWidth=1.2;f.beginPath();f.moveTo(sx+sw*.72,sy);f.lineTo(sx+sw*.74,sy+sh*.35);f.lineTo(sx+sw*.7,sy+sh*.6);f.stroke();
  f.fillStyle='#5e0f12';f.beginPath();f.moveTo(x,y);f.lineTo(x+w,y);f.lineTo(x+w,y+14);for(let k=0;k<=24;k++){const px=x+w-k*w/24;f.quadraticCurveTo(px+w/48,y+26,px,y+14);}f.closePath();f.fill();
  f.fillStyle='rgba(214,170,90,.7)';f.fillRect(x,y+12,w,2);for(let k=0;k<w;k+=5)f.fillRect(x+k,y+14,1.5,4);SCREENR={x:sx,y:sy,w:sw,h:sh};},
 curtain(f,x,y,w,h){for(let k=0;k<w;k+=8){const g=f.createLinearGradient(x+k,0,x+k+8,0);g.addColorStop(0,'#3a0809');g.addColorStop(.5,'#8a1a1c');g.addColorStop(1,'#3a0809');f.fillStyle=g;f.fillRect(x+k,y,8,h);}f.fillStyle='rgba(214,170,90,.6)';f.fillRect(x,y+h*.6,w,3);},
 seats(f,x,y,w,h){f.fillStyle='#1a0c0c';f.fillRect(x,y+4,w,h-6);for(let k=0;k<w/20;k++){const sx=x+k*20,brk=H2(sx,y)<.08;f.fillStyle='#2a1a12';f.fillRect(sx,y+6,2.5,h-10);
   if(brk){f.fillStyle='#2a0e0e';f.fillRect(sx+3,y+20,15,10);continue;}const t=H2(sx+3,y+7);f.fillStyle=shade('#7a1a1c',.8+t*.3);f.beginPath();f.roundRect?f.roundRect(sx+3,y+5,15,12,4):f.rect(sx+3,y+5,15,12);f.fill();
   f.fillStyle='rgba(255,200,180,.14)';f.fillRect(sx+5,y+6,11,2);f.fillStyle=shade('#5a1214',.8+t*.3);f.fillRect(sx+3,y+19,15,h-24);f.fillStyle='#b8933a';f.fillRect(sx+8,y+3,5,1.6);}
  f.fillStyle='#2a1a12';f.fillRect(x+w-2.5,y+6,2.5,h-10);},
 organ(f,x,y,w,h,cx){f.fillStyle='#2a1a10';f.fillRect(x+2,y+2,w-4,h-4);const g=f.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#5a3a22');g.addColorStop(1,'#2a1a10');f.fillStyle=g;f.fillRect(x+8,y+8,w-14,h-16);
  for(let m=0;m<3;m++){const kx=x+6+m*7;f.fillStyle='#e8e0cc';f.fillRect(kx,y+40,5,h-80);f.fillStyle='#14100c';for(let k=y+42;k<y+h-42;k+=6)if((k/6|0)%7!==2&&(k/6|0)%7!==6)f.fillRect(kx+2,k,3,3.4);}
  for(let k=0;k<14;k++){f.fillStyle=pick(['#e8e0cc','#c4607e','#e8c547','#5fd4ff']);f.beginPath();f.arc(x+w-14,y+20+k*((h-40)/13),3,0,7);f.fill();}f.fillStyle='#b8933a';f.fillRect(x+4,y+4,w-8,2);f.fillRect(x+4,y+h-6,w-8,2);},
 pipes(f,x,y,w,h){const n=Math.max(3,Math.round(w/9));for(let k=0;k<n;k++){const px=x+3+k*(w-6)/n,pw=(w-6)/n-2,ph=h*(.5+.5*Math.abs(Math.sin(k*.9)));const g=f.createLinearGradient(px,0,px+pw,0);g.addColorStop(0,'#5a5448');g.addColorStop(.45,'#e0d6b8');g.addColorStop(1,'#6a6252');f.fillStyle=g;f.fillRect(px,y+h-ph,pw,ph);f.fillStyle='#14100c';f.fillRect(px+1,y+h-ph*.4,pw-2,3);}},
 ductpipe(f,x,y,w,h){for(let k=0;k<2;k++){const px=x+6+k*(w-12)/2,g=f.createLinearGradient(px,0,px+14,0);g.addColorStop(0,'#3a2a20');g.addColorStop(.5,'#8a5a3a');g.addColorStop(1,'#2a1c14');f.fillStyle=g;f.fillRect(px,y,14,h);f.fillStyle='#4a4f56';for(let j=y+16;j<y+h;j+=46)f.fillRect(px-2,j,18,6);}},
 boiler(f,x,y,w,h,cx,cy){f.fillStyle='#1c1a18';f.fillRect(x+2,y+2,w-4,h-4);const g=f.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#3a2a22');g.addColorStop(.4,'#6a4a3a');g.addColorStop(1,'#2a1e18');f.fillStyle=g;f.beginPath();f.roundRect?f.roundRect(x+8,y+6,w-16,h-14,24):f.rect(x+8,y+6,w-16,h-14);f.fill();
  f.fillStyle='rgba(0,0,0,.4)';for(let k=y+20;k<y+h-14;k+=26)f.fillRect(x+8,k,w-16,2);f.fillStyle='#a89a80';for(let k=y+14;k<y+h-14;k+=13){f.beginPath();f.arc(x+12,k,1.6,0,7);f.arc(x+w-12,k,1.6,0,7);f.fill();}
  f.fillStyle='#120c08';f.fillRect(cx-22,y+h-40,44,30);f.fillStyle='#e0601c';f.fillRect(cx-18,y+h-36,36,20);f.fillStyle='#ffb347';for(let k=cx-16;k<cx+18;k+=7)f.fillRect(k,y+h-36,2.5,20);f.fillStyle='#120c08';for(let k=cx-18;k<cx+18;k+=7)f.fillRect(k,y+h-36,2,20);
  for(const gx of [cx-26,cx+26]){f.fillStyle='#d8d0c0';f.beginPath();f.arc(gx,y+24,8,0,7);f.fill();f.strokeStyle='#14100c';f.lineWidth=1.5;f.beginPath();f.moveTo(gx,y+24);f.lineTo(gx+5,y+20);f.stroke();}f.fillStyle='#2a2e34';f.fillRect(cx-7,y-8,14,20);},
 dumpster(f,x,y,w,h){f.fillStyle='#1e3a2a';f.fillRect(x+3,y+4,w-6,h-8);f.fillStyle='#2c5038';f.fillRect(x+3,y+4,w-6,10);f.fillStyle='rgba(0,0,0,.35)';for(let k=x+14;k<x+w-6;k+=16)f.fillRect(k,y+16,2,h-22);f.fillStyle='rgba(130,70,30,.45)';for(let k=0;k<10;k++)f.fillRect(x+rand(5,w-10),y+rand(6,h-10),rand(3,9),rand(2,5));f.fillStyle='rgba(220,215,200,.4)';f.fillRect(x+w/2-10,y+h-14,20,5);},
 fcans(f,x,y,w,h){for(let k=0;k<6;k++){const px=x+10+(k%3)*((w-20)/2),py=y+10+Math.floor(k/3)*((h-20));f.fillStyle='#8a9096';f.beginPath();f.arc(px,py,9,0,7);f.fill();f.strokeStyle='#5a6066';f.lineWidth=1.5;f.beginPath();f.arc(px,py,6,0,7);f.stroke();f.fillStyle='rgba(214,170,40,.7)';f.fillRect(px-4,py-1,8,2);}},
 desk(f,x,y,w,h){f.fillStyle='#2a1a10';f.fillRect(x+2,y+3,w-4,h-6);const g=f.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#6a4428');g.addColorStop(1,'#3a2416');f.fillStyle=g;f.fillRect(x+5,y+6,w-10,h-12);f.fillStyle='rgba(40,70,50,.7)';f.fillRect(x+30,y+14,w-80,h-30);
  f.fillStyle='rgba(235,230,215,.85)';for(let k=0;k<4;k++){f.save();f.translate(x+40+k*18,y+22+(k%2)*8);f.rotate(rand(-.3,.3));f.fillRect(-8,-10,16,20);f.restore();}f.fillStyle='#14171b';f.fillRect(x+w-46,y+14,22,14);f.fillStyle='#2a6a3a';f.beginPath();f.ellipse(x+18,y+20,10,6,0,0,7);f.fill();f.fillStyle='#b8933a';f.fillRect(x+17,y+20,2,14);},
 filecab(f,x,y,w,h){for(let k=x+2;k<x+w-2;k+=20){f.fillStyle=pick(['#4a524a','#545c52','#3e463e']);f.fillRect(k,y+3,18,h-6);f.fillStyle='rgba(0,0,0,.35)';f.fillRect(k+2,y+12,14,1.5);f.fillRect(k+2,y+24,14,1.5);f.fillStyle='#b8b0a0';f.fillRect(k+7,y+7,4,2);f.fillRect(k+7,y+17,4,2);f.fillRect(k+7,y+29,4,2);}},
 safe(f,x,y,w,h,cx,cy){f.fillStyle='#14171a';f.fillRect(x+4,y+4,w-8,h-8);f.fillStyle='#22262b';f.fillRect(x+8,y+8,w-16,h-16);f.fillStyle='#b8933a';f.font='700 8px "Chakra Petch",sans-serif';f.textAlign='center';f.fillText('TRESOR',cx,y+18);f.strokeStyle='#c9ced6';f.lineWidth=2.5;f.beginPath();f.arc(cx,cy+6,10,0,7);f.stroke();f.fillStyle='#c9ced6';f.fillRect(cx-1,cy-6,2,6);},
 sofa(f,x,y,w,h){f.fillStyle='#2a0e0c';f.fillRect(x+3,y+3,w-6,h-6);f.fillStyle='#5a1a14';f.fillRect(x+3,y+3,12,h-6);f.fillStyle='#6a2218';f.fillRect(x+15,y+8,w-26,h-16);f.fillStyle='rgba(0,0,0,.35)';for(let k=y+16;k<y+h-10;k+=14)for(let j=x+22;j<x+w-12;j+=12){f.beginPath();f.arc(j,k,1.6,0,7);f.fill();}f.fillStyle='#5a1a14';f.fillRect(x+3,y+3,w-6,8);f.fillRect(x+3,y+h-11,w-6,8);}
};

function lsMQ(){if(LAYOUT_CHAOS)return null;const d=DOORS.find(q=>q.z.includes(0)&&q.z.includes(1));if(!d)return null;const top=ZR[1][2]*CS;return {y0:top-92,y1:top-30,x0:(ZR[0][0]+1)*CS,x1:ZR[0][1]*CS,g0:d.px-10,g1:d.px+d.pw+10};}
function lsMarquee(f){const M=lsMQ();if(!M)return;f.save();
 for(const [a,b,big,small] of [[M.x0,M.g0,'LICHTSPIELHAUS','seit 1927  ·  Tonfilm'],[M.g1,M.x1,'HEUTE','DIE LETZTE NACHT']]){
  f.fillStyle='#1a1410';f.fillRect(a-4,M.y0-6,b-a+8,M.y1-M.y0+12);const g=f.createLinearGradient(0,M.y0,0,M.y1);g.addColorStop(0,'#3a2a14');g.addColorStop(1,'#1a120a');f.fillStyle=g;f.fillRect(a,M.y0,b-a,M.y1-M.y0);
  f.fillStyle='#b8933a';f.fillRect(a,M.y0+5,b-a,2.5);f.fillRect(a,M.y1-7,b-a,2.5);f.fillStyle='#f0e6c8';f.textAlign='center';f.textBaseline='middle';const fs=Math.min(26,(b-a)/(big.length*.82));f.font=`400 ${fs|0}px Bungee, Impact, sans-serif`;f.fillText(big,(a+b)/2,M.y0+24);
  f.font='600 11px "Chakra Petch",sans-serif';f.fillStyle='#d8b56a';f.fillText(small,(a+b)/2,M.y0+44);f.fillStyle='#ece0c0';for(let k=a+10;k<b-4;k+=20){f.beginPath();f.arc(k,M.y0,2.6,0,7);f.arc(k,M.y1,2.6,0,7);f.fill();}}
 f.restore();}


function H2(x,y){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}

function speck(f,x,y,n,cols,a0,a1,s0,s1){for(let k=0;k<n;k++){f.globalAlpha=rand(a0,a1);f.fillStyle=cols[(Math.random()*cols.length)|0];const sz=rand(s0,s1);f.fillRect(x+rand(0,CS-sz),y+rand(0,CS-sz),sz,sz);}f.globalAlpha=1;}
function paintFloorCell(f,z,cx,cy){
 if(MAPID!=='eisenhof'){lsFloor(f,z,cx,cy);return;}
 const x=cx*CS,y=cy*CS,h=H2(cx,cy),lx=cx-ZOFF[z].dx,ly=cy-ZOFF[z].dy;
 switch(z){
  case 0:{const ph=H2(cx>>1,(cy>>1)+91);f.fillStyle=shade('#575a5f',.84+ph*.3);f.fillRect(x,y,CS,CS);
   f.fillStyle='rgba(255,255,255,.05)';if(cx%2===0)f.fillRect(x+2,y,1,CS);if(cy%2===0)f.fillRect(x,y+2,CS,1);
   f.fillStyle='rgba(14,16,18,.62)';if(cx%2===0)f.fillRect(x,y,2,CS);if(cy%2===0)f.fillRect(x,y,CS,2);
   if(h<.16){f.fillStyle='rgba(64,86,46,.42)';for(let k=0;k<5;k++){f.beginPath();f.ellipse(x+(cx%2===0?1:rand(0,CS)),y+(cx%2===0?rand(0,CS):1),rand(2,5),rand(1.5,3),0,0,7);f.fill();}}
   speck(f,x,y,7,['#7a7d82','#45484c','#55585c'],.25,.6,1,2.4);break;}
  case 1:{for(let r=0;r<3;r++){const py=y+r*CS/3,t=H2(cx*3+r*17,cy);f.fillStyle=shade('#73593f',.78+t*.42);f.fillRect(x,py,CS,CS/3);
    f.fillStyle='rgba(0,0,0,.42)';f.fillRect(x,py,CS,1.2);const jx=((cy*3+r)*13+cx*7)%40;if(((cx+r)%3)===0){f.fillRect(x+jx,py,1.2,CS/3);f.fillStyle='rgba(30,22,14,.7)';f.fillRect(x+jx+3,py+4,1.6,1.6);f.fillRect(x+jx-4,py+4,1.6,1.6);}
    f.fillStyle='rgba(30,18,8,.12)';f.fillRect(x,py+rand(3,10),CS,.8);f.fillStyle='rgba(255,230,190,.05)';f.fillRect(x,py+1.2,CS,1);}break;}
  case 2:{f.fillStyle=shade('#5e6266',.9+h*.18);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(10,12,14,.5)';if(cx%4===0)f.fillRect(x,y,2,CS);if(cy%4===0)f.fillRect(x,y,CS,2);
   speck(f,x,y,9,['#787c80','#3e4246','#4b4f53'],.2,.5,1,2.2);if(h>.93){f.fillStyle='rgba(180,140,40,.3)';f.fillRect(x,y+16,CS,6);f.fillStyle='rgba(20,20,20,.3)';for(let k=0;k<CS;k+=10)f.fillRect(x+k,y+16,5,6);}break;}
  case 3:{const ph=H2(cx>>1,(cy>>1)+33);f.fillStyle=shade('#5a5b60',.82+ph*.28);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(8,8,10,.55)';if(cx%2===0)f.fillRect(x,y,2,CS);if(cy%2===0)f.fillRect(x,y,CS,2);
   f.fillStyle='rgba(255,255,255,.06)';if(cx%2===0)f.fillRect(x+2,y,1,CS);if(cy%2===0)f.fillRect(x,y+2,CS,1);
   if(cx%2===0&&cy%2===0){for(const [rx,ry] of [[6,6],[CS*2-8,6],[6,CS*2-8],[CS*2-8,CS*2-8]]){f.fillStyle='rgba(0,0,0,.5)';f.beginPath();f.arc(x+rx+.6,y+ry+.6,2.2,0,7);f.fill();f.fillStyle='rgba(190,190,200,.35)';f.beginPath();f.arc(x+rx,y+ry,1.8,0,7);f.fill();}}
   if(h<.3){f.fillStyle='rgba(130,70,34,.2)';f.beginPath();f.ellipse(x+rand(5,35),y+rand(5,35),rand(6,16),rand(4,10),rand(0,3),0,7);f.fill();}speck(f,x,y,5,['#2a2a2e','#707278'],.2,.45,1,2);break;}
  case 4:{for(let a=0;a<2;a++)for(let b=0;b<2;b++){const t=H2(cx*2+a,cy*2+b);f.fillStyle=((cx*2+a+cy*2+b)%2)?shade('#a3afae',.9+t*.12):shade('#94a09f',.9+t*.12);if(t>.965)f.fillStyle='#4d5554';f.fillRect(x+a*20,y+b*20,20,20);
    f.fillStyle='rgba(255,255,255,.08)';f.fillRect(x+a*20+1,y+b*20+1,18,1.5);}
   f.fillStyle='rgba(38,48,48,.65)';f.fillRect(x,y,CS,1);f.fillRect(x,y+20,CS,1);f.fillRect(x,y,1,CS);f.fillRect(x+20,y,1,CS);
   if(h<.1){f.strokeStyle='rgba(40,46,46,.55)';f.lineWidth=.8;f.beginPath();f.moveTo(x+rand(2,18),y+rand(2,18));f.lineTo(x+rand(2,18),y+rand(2,18));f.lineTo(x+rand(2,18),y+rand(2,18));f.stroke();}break;}
  case 5:{f.fillStyle=shade('#595d62',.88+h*.2);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(10,12,14,.5)';if(cx%2===0)f.fillRect(x,y,1.5,CS);if(cy%2===0)f.fillRect(x,y,CS,1.5);speck(f,x,y,7,['#73777c','#3e4246'],.2,.5,1,2);
   if(ly>=19&&ly<=28&&lx%5===0){f.fillStyle='#24272b';f.fillRect(x+3,y+3,CS-6,CS-6);f.fillStyle='rgba(0,0,0,.6)';for(let k=6;k<CS-4;k+=5)f.fillRect(x+5,y+k,CS-10,2);f.fillStyle='rgba(255,255,255,.08)';f.fillRect(x+3,y+3,CS-6,1);}break;}
  case 6:{for(let k=0;k<4;k++){const t=H2(cx*4+k,cy+7);f.fillStyle=shade('#574437',.78+t*.34);f.fillRect(x+k*10,y,10,CS);f.fillStyle='rgba(0,0,0,.35)';f.fillRect(x+k*10,y,1,CS);const jy=(cy*11+cx*3+k*17)%40;f.fillRect(x+k*10,y+jy,10,1);}
   if(lx>=72&&lx<=75&&ly<=57){f.fillStyle=shade('#5c1a15',.9+h*.12);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<CS;k+=8)f.fillRect(x,y+k,CS,1);
    f.fillStyle='rgba(214,170,90,.55)';if(lx===72){f.fillRect(x+3,y,2.5,CS);f.fillRect(x+8,y,1,CS);}if(lx===75){f.fillRect(x+CS-5.5,y,2.5,CS);f.fillRect(x+CS-9,y,1,CS);}}break;}
  case 7:{if(ly===55||ly===56){f.fillStyle='#15302d';f.fillRect(x,y,CS,CS);f.fillStyle='rgba(120,190,180,.07)';for(let k=0;k<3;k++)f.fillRect(x+rand(0,30),y+rand(2,36),rand(6,14),1);if(ly===55){f.fillStyle='rgba(0,0,0,.45)';f.fillRect(x,y,CS,5);}if(ly===56){f.fillStyle='rgba(0,0,0,.3)';f.fillRect(x,y+CS-3,CS,3);}break;}
   f.fillStyle='#38332e';f.fillRect(x,y,CS,CS);for(let r=0;r<4;r++){const off=((cy*4+r)%2)*10;for(let bx=-off;bx<CS;bx+=20){const t=H2(cx*8+bx+20,cy*4+r);f.fillStyle=shade('#5c544c',.75+t*.4);f.fillRect(x+Math.max(0,bx)+1,y+r*10+1,Math.min(19,CS-Math.max(0,bx))-1,8);}}
   if(h<.25){f.fillStyle='rgba(60,95,80,.22)';f.beginPath();f.ellipse(x+rand(5,35),y+rand(5,35),rand(8,18),rand(5,10),0,0,7);f.fill();}break;}
  case 8:{f.fillStyle=shade('#4f555e',.88+h*.16);f.fillRect(x,y,CS,CS);f.fillStyle='rgba(0,0,0,.42)';for(let k=0;k<CS;k+=10){f.fillRect(x+k,y,1.2,CS);f.fillRect(x,y+k,CS,1.2);}
   f.fillStyle='rgba(255,255,255,.06)';for(let k=2;k<CS;k+=10){f.fillRect(x+k,y,.8,CS);}if(cx%3===0&&cy%3===0){f.fillStyle='rgba(0,0,0,.55)';f.fillRect(x,y,CS,2);f.fillRect(x,y,2,CS);}break;}
  case 9:{f.fillStyle=shade('#5d5951',.86+h*.22);f.fillRect(x,y,CS,CS);speck(f,x,y,28,['#77736a','#46433e','#8a857b','#3a3833','#615c52'],.35,.8,1,2.6);break;}
  case 10:{f.fillStyle='#2e2a26';f.fillRect(x,y,CS,CS);const t=H2(cx,cy+55);const i0=2+H2(cx+9,cy)*3,i1=2+H2(cx,cy+9)*3;f.fillStyle=shade('#5e564d',.72+t*.38);f.fillRect(x+i0,y+i1,CS-i0-2,CS-i1-2);
   f.fillStyle='rgba(255,255,255,.05)';f.fillRect(x+i0,y+i1,CS-i0-2,1.5);speck(f,x,y,5,['#2e2a26','#6e665c'],.2,.5,1,2.4);break;}
  case 11:{for(let a=0;a<4;a++)for(let b=0;b<4;b++){const t=H2(cx*4+a,cy*4+b+3);f.fillStyle=shade('#86949a',.84+t*.24);f.fillRect(x+a*10+.5,y+b*10+.5,9.5,9.5);}f.fillStyle='rgba(28,34,38,.55)';for(let k=0;k<CS;k+=10){f.fillRect(x+k,y,.8,CS);f.fillRect(x,y+k,CS,.8);}break;}
  default:{f.fillStyle='#4a4e54';f.fillRect(x,y,CS,CS);}
 }}
function wallFace(f,m,x,y0,h,cx){
 if(m==='brick'||m==='stone'){f.fillStyle=m==='brick'?'#3a2f2a':'#34322e';f.fillRect(x,y0,CS,h);const bh=m==='brick'?6:8,bw=m==='brick'?13:20;
  for(let r=0;r*bh<h;r++){const off=(r%2)*bw/2;for(let bx=-off;bx<CS;bx+=bw){const t=H2(cx*9+((bx+20)|0),r+((y0/CS)|0)*7);f.fillStyle=m==='brick'?shade(t<.33?'#7a5142':t<.66?'#6a4638':'#83594a',.85+t*.3):shade('#6d685e',.8+t*.35);f.fillRect(x+Math.max(0,bx)+1,y0+r*bh+1,Math.min(bw-1,CS-Math.max(0,bx)-1),bh-1.5);}}}
 else if(m==='damask'){f.fillStyle='#3a1012';f.fillRect(x,y0,CS,h);f.fillStyle='rgba(200,150,70,.26)';for(let k=2;k<CS;k+=10)for(let j=y0+2;j<y0+h-9;j+=7){f.beginPath();f.moveTo(x+k+3,j);f.lineTo(x+k+6,j+3);f.lineTo(x+k+3,j+6);f.lineTo(x+k,j+3);f.fill();}
  f.fillStyle='#3a2416';f.fillRect(x,y0+h-9,CS,9);f.fillStyle='rgba(214,170,90,.55)';f.fillRect(x,y0+h-10,CS,1.5);}
 else if(m==='wood'){for(let k=0;k<CS;k+=8){const t=H2(cx*5+k,y0);f.fillStyle=shade('#5a3a24',.75+t*.35);f.fillRect(x+k,y0,8,h);f.fillStyle='rgba(0,0,0,.35)';f.fillRect(x+k,y0,1,h);}f.fillStyle='rgba(255,220,170,.08)';f.fillRect(x,y0+h*.45,CS,1);}
 else if(m==='tile'){const g=f.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#b7c3c2');g.addColorStop(1,'#8e9a99');f.fillStyle=g;f.fillRect(x,y0,CS,h);f.fillStyle='rgba(40,52,52,.5)';for(let k=0;k<CS;k+=8)f.fillRect(x+k,y0,.8,h);for(let k=0;k<h;k+=8)f.fillRect(x,y0+k,CS,.8);if(H2(cx,y0)>.8){f.fillStyle='rgba(60,50,30,.25)';f.fillRect(x+rand(0,30),y0+h*.4,rand(4,10),h*.6);}}
 else if(m==='metal'){const g=f.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#6c737d');g.addColorStop(1,'#40454c');f.fillStyle=g;f.fillRect(x,y0,CS,h);for(let k=0;k<CS;k+=5){f.fillStyle='rgba(255,255,255,.07)';f.fillRect(x+k,y0,1.5,h);f.fillStyle='rgba(0,0,0,.18)';f.fillRect(x+k+2.5,y0,1.5,h);}
  f.fillStyle='rgba(0,0,0,.4)';f.fillRect(x,y0+3,CS,1);f.fillStyle='rgba(200,200,210,.35)';for(let k=6;k<CS;k+=13)f.fillRect(x+k,y0+5,1.6,1.6);if(H2(cx,y0+1)<.3){f.fillStyle='rgba(120,64,30,.25)';f.fillRect(x+rand(0,30),y0+h*.3,rand(3,8),h*.7);}}
 else{const g=f.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#6e737a');g.addColorStop(1,'#464a50');f.fillStyle=g;f.fillRect(x,y0,CS,h);f.fillStyle='rgba(0,0,0,.25)';if(cx%2===0)f.fillRect(x,y0,1,h);f.fillRect(x,y0+h*.5,CS,1);
  for(let k=0;k<3;k++){f.fillStyle=`rgba(0,0,0,${rand(.06,.16)})`;f.fillRect(x+rand(0,CS-3),y0,rand(1.5,4),h*rand(.4,1));}}
 f.fillStyle='rgba(255,255,255,.16)';f.fillRect(x,y0,CS,1.5);f.fillStyle='rgba(0,0,0,.5)';f.fillRect(x,y0+h-3,CS,3);}
function paintBase(){
 const f=fctx;f.fillStyle='#101215';f.fillRect(0,0,WW,WH);
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const i=cy*GW+cx;if(!grid[i])continue;const z=zoneOf[i];paintFloorCell(f,z<0?0:z,cx,cy);}
 for(let i=0;i<900;i++){f.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${rand(.01,.03)})`;f.beginPath();f.arc(rand(0,WW),rand(0,WH),rand(8,46),0,7);f.fill();}
 for(let i=0;i<34;i++){const x=rand(0,WW),y=rand(0,WH);const g=f.createRadialGradient(x,y,0,x,y,rand(50,120));g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(x-130,y-130,260,260);}
 for(const zi of OUTZ()){const r=ZR[zi];for(let n=0;n<11;n++){const cx=Math.floor(rand(r[0]+1,r[1])),cy=Math.floor(rand(r[2]+1,r[3])),i=cy*GW+cx;if(!grid[i]||zoneOf[i]!==zi)continue;const x=(cx+.5)*CS+rand(-12,12),y=(cy+.5)*CS+rand(-12,12),rx=rand(26,60),q=rand(.42,.68);
  f.save();f.translate(x,y);f.rotate(rand(-.4,.4));f.scale(1,q);const g=f.createRadialGradient(0,0,rx*.15,0,0,rx);g.addColorStop(0,'rgba(14,19,28,.62)');g.addColorStop(.72,'rgba(18,24,34,.46)');g.addColorStop(1,'rgba(18,24,34,0)');f.fillStyle=g;f.beginPath();f.arc(0,0,rx,0,7);f.fill();
  f.strokeStyle='rgba(170,190,220,.12)';f.lineWidth=2.5;f.beginPath();f.arc(0,0,rx*.74,Math.PI*1.08,Math.PI*1.72);f.stroke();f.restore();}}
 // walls: a cap seen from above and, where a room lies to the south, the wall's face
 const open=(cx,cy)=>cx>=0&&cy>=0&&cx<GW&&cy<GH&&grid[cy*GW+cx]===1;
 const isProp=new Uint8Array(GW*GH);for(const r of PROPS)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)if(x>=0&&y>=0&&x<GW&&y<GH)isProp[y*GW+x]=1;
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const i=cy*GW+cx;if(grid[i]||isProp[i])continue;const x=cx*CS,y=cy*CS;
  let z=-1;for(let k=0;k<8&&z<0;k++){const nx=cx+DX[k],ny=cy+DY[k];if(open(nx,ny))z=zoneOf[ny*GW+nx];}
  if(z<0){f.fillStyle=shade('#17191c',.85+H2(cx,cy)*.3);f.fillRect(x,y,CS,CS);if(H2(cx+3,cy)<.2){f.fillStyle='rgba(255,255,255,.025)';f.fillRect(x+rand(0,30),y+rand(0,30),rand(4,10),rand(4,10));}continue;}
  const S=open(cx,cy+1),N=open(cx,cy-1),E=open(cx+1,cy),Wl=open(cx-1,cy);
  f.fillStyle=shade('#4a4f57',.86+H2(cx,cy)*.26);f.fillRect(x,y,CS,CS);
  speck(f,x,y,4,['#5c626b','#363a40'],.3,.6,1,2.4);
  f.fillStyle='rgba(0,0,0,.18)';f.fillRect(x,y+CS-2,CS,2);f.fillRect(x+CS-2,y,2,CS);
  if(N){f.fillStyle='rgba(255,255,255,.18)';f.fillRect(x,y,CS,2);f.fillStyle='rgba(0,0,0,.3)';f.fillRect(x,y+2,CS,1);}
  if(E){f.fillStyle='rgba(0,0,0,.4)';f.fillRect(x+CS-4,y,4,CS);f.fillStyle='rgba(255,255,255,.1)';f.fillRect(x+CS-5,y,1,CS);}
  if(Wl){f.fillStyle='rgba(0,0,0,.4)';f.fillRect(x,y,4,CS);f.fillStyle='rgba(255,255,255,.1)';f.fillRect(x+4,y,1,CS);}
  if(S)wallFace(f,WMAT[z]||'concrete',x,y+CS-FACE,FACE,cx);}
 paintDecals(f);paintProps(f);
 // door floors
 for(const d of DOORS){f.save();f.beginPath();f.rect(d.px,d.py,d.pw,d.ph);f.clip();for(let k=-300;k<300;k+=24){f.fillStyle=(k/24)%2?'rgba(214,170,40,.18)':'rgba(0,0,0,.25)';f.beginPath();f.moveTo(d.px+k,d.py);f.lineTo(d.px+k+12,d.py);f.lineTo(d.px+k+12+d.ph,d.py+d.ph);f.lineTo(d.px+k+d.ph,d.py+d.ph);f.fill();}f.restore();}
 // trap grates
 for(const t of TRAPS){f.fillStyle='rgba(0,0,0,.3)';f.fillRect(t.x0,t.y0,t.x1-t.x0,t.y1-t.y0);f.strokeStyle=t.kind==='fire'?'rgba(255,107,44,.18)':'rgba(95,212,255,.18)';f.lineWidth=2;for(let x=t.x0+10;x<t.x1;x+=20){f.beginPath();f.moveTo(x,t.y0+6);f.lineTo(x,t.y1-6);f.stroke();}f.strokeRect(t.x0+2,t.y0+2,t.x1-t.x0-4,t.y1-t.y0-4);}
 // grit: wall grime, cracks, debris, old blood, room clutter
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const i=cy*GW+cx;if(!grid[i])continue;const x=cx*CS,y=cy*CS;
  if(cy>0&&!grid[i-GW]){const g=f.createLinearGradient(0,y,0,y+26);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(x,y,CS,26);}
  if(cx>0&&!grid[i-1]){const g=f.createLinearGradient(x,0,x+18,0);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(x,y,18,CS);}
  if(cx<GW-1&&!grid[i+1]){const g=f.createLinearGradient(x+CS,0,x+CS-18,0);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(x+CS-18,y,18,CS);}
  if(Math.random()<.18&&(!grid[i-GW]||!grid[i+GW]||!grid[i-1]||!grid[i+1]))for(let k=0;k<4;k++){f.fillStyle=pick(['#3a3f46','#2b2f35','#4a4f56']);f.beginPath();f.arc(x+rand(0,CS),y+rand(0,CS),rand(1,3.5),0,7);f.fill();}
 }
 for(let i=0;i<160;i++){let x=rand(0,WW),y=rand(0,WH);if(blockedCellRaw(x,y))continue;f.strokeStyle=`rgba(0,0,0,${rand(.25,.5)})`;f.lineWidth=rand(.6,1.6);f.beginPath();f.moveTo(x,y);let a=rand(0,6.28);for(let k=0;k<rand(4,10);k++){a+=rand(-.7,.7);x+=Math.cos(a)*rand(6,18);y+=Math.sin(a)*rand(6,18);f.lineTo(x,y);}f.stroke();}
 for(let i=0;i<34;i++){const x=rand(0,WW),y=rand(0,WH);if(blockedCellRaw(x,y))continue;
  if(Math.random()<.5){f.fillStyle='rgba(42,8,5,.35)';for(let k=0;k<7;k++){f.beginPath();f.ellipse(x+rand(-20,20),y+rand(-14,14),rand(6,22),rand(4,12),rand(0,3),0,7);f.fill();}}
  else{let a=rand(0,6.28),px=x,py=y;f.fillStyle='rgba(48,8,5,.22)';for(let k=0;k<26;k++){a+=rand(-.15,.15);px+=Math.cos(a)*7;py+=Math.sin(a)*7;f.beginPath();f.ellipse(px,py,rand(5,9),rand(3,6),a,0,7);f.fill();}}}
 for(let i=0;i<60;i++){const s=pick(SPAWNS);f.fillStyle=pick(['#3a3f46','#2b2f35','#5a4a38']);f.beginPath();f.arc(s.x+rand(-40,40),s.y+rand(-40,40),rand(1.5,5),0,7);f.fill();}
 if(MAPID==='eisenhof'){for(let i=0;i<40;i++){const x=rand(100,700)+OX(1),y=rand(500,1420)+OY(1);if(blockedCellRaw(x,y))continue;f.save();f.translate(x,y);f.rotate(rand(0,6.28));f.fillStyle=`rgba(200,190,160,${rand(.05,.12)})`;f.fillRect(-7,-9,14,18);f.restore();}
 for(let i=0;i<14;i++){const x=rand(1880,2440)+OX(2),y=rand(500,1420)+OY(2);if(blockedCellRaw(x,y))continue;{const R=rand(14,26),g=f.createRadialGradient(x,y,R*.2,x,y,R);g.addColorStop(0,'rgba(8,8,6,.34)');g.addColorStop(.7,'rgba(8,8,6,.2)');g.addColorStop(1,'rgba(8,8,6,0)');f.fillStyle=g;f.beginPath();for(let k=0;k<=12;k++){const a=k/12*6.283,rr=R*(.78+.22*Math.sin(a*3+x)*Math.cos(a*2+y));f.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72);}f.fill();f.fillStyle='rgba(8,8,6,.16)';for(let k=0;k<3;k++){f.beginPath();f.arc(x+rand(-R,R),y+rand(-R*.6,R*.6),rand(2,5),0,7);f.fill();}}f.fillStyle='rgba(60,70,90,.08)';f.beginPath();f.ellipse(x-4,y-3,rand(6,14),rand(4,8),0,0,7);f.fill();}
 for(let i=0;i<30;i++){const cx=Math.floor(rand(6,57))+ZOFF[4].dx,cy=Math.floor(rand(38,45))+ZOFF[4].dy;if(!grid[cy*GW+cx])continue;f.fillStyle=Math.random()<.5?'rgba(0,0,0,.35)':'rgba(90,110,60,.12)';f.fillRect(cx*CS+2,cy*CS+2,CS-4,CS-4);}}else lsMarquee(f);
 // pack-a-punch circle
 f.strokeStyle='rgba(255,138,31,.12)';f.lineWidth=6;f.setLineDash([20,14]);f.beginPath();f.arc(FORGE.x,FORGE.y,150,0,7);f.stroke();f.setLineDash([]);
 // stencils
 f.font='72px Bungee, Impact, sans-serif';f.fillStyle='rgba(230,233,237,.06)';f.textAlign='center';f.textBaseline='middle';
 STENCILS.forEach(t=>f.fillText(t[0],t[1]+OX(t[3]),t[2]+OY(t[3])));
}

function paintDecals(f){
 HINTPOS.length=0;for(const [x,y,a] of HINTS){const tx=x+rand(-30,30),ty=y+rand(-30,30),ta=a+rand(-.12,.12);HINTPOS.push([tx,ty,ta]);f.save();f.translate(tx,ty);f.rotate(ta);f.strokeStyle='rgba(120,44,36,.2)';f.lineWidth=2.8;f.lineCap='round';
  for(let pass=0;pass<2;pass++){const j=pass?1.2:0;f.beginPath();[[-28,-5],[-6,-10],[-11,-1],[10,-5],[4,4],[28,0]].forEach((q,i)=>{const x=q[0]+rand(-j,j),y=q[1]+rand(-j,j);i?f.lineTo(x,y):f.moveTo(x,y);});f.stroke();}
  f.beginPath();f.moveTo(28,0);f.lineTo(19,-6);f.moveTo(28,0);f.lineTo(20,7);f.stroke();
  f.restore();}
 if(MAPID!=='eisenhof'){lsDecals(f);return;}
 // train rails
 f.save();f.translate(OX(9),OY(9));for(const rx of [94*CS+20,101*CS+20]){f.fillStyle='rgba(40,30,22,.8)';for(let y=36*CS;y<73*CS;y+=22)f.fillRect(rx-26,y,52,8);f.fillStyle='#55504a';f.fillRect(rx-16,36*CS,4,37*CS);f.fillRect(rx+12,36*CS,4,37*CS);f.fillStyle='rgba(255,255,255,.08)';f.fillRect(rx-16,36*CS,1,37*CS);f.fillRect(rx+12,36*CS,1,37*CS);}f.restore();
 // power cables snaking across the station
 f.save();f.translate(OX(8),OY(8));f.lineCap='round';for(let i=0;i<6;i++){f.strokeStyle=i%2?'#14161a':'#1d1f24';f.lineWidth=rand(4,7);f.beginPath();let x=rand(90,105)*CS,y=4*CS;f.moveTo(x,y);while(y<30*CS){y+=rand(40,90);x=clamp(x+rand(-80,80),90*CS,105*CS);f.lineTo(x,y);}f.stroke();}f.restore();
 // stained glass shards in the Chapel
 for(let i=0;i<70;i++){const x=rand(62,85)*CS+OX(6),y=rand(40,60)*CS+OY(6);if(blockedCellRaw(x,y))continue;f.fillStyle=pick(['rgba(180,40,40,.35)','rgba(40,90,180,.35)','rgba(200,160,40,.35)','rgba(60,140,80,.3)']);f.beginPath();f.moveTo(x,y);f.lineTo(x+rand(-8,8),y+rand(4,10));f.lineTo(x+rand(4,10),y+rand(-6,6));f.fill();}
 // a worn rug in the Barracks
 f.save();f.translate(OX(1),OY(1));f.fillStyle='rgba(90,30,24,.35)';f.fillRect(5*CS,21*CS,8*CS,5*CS);f.strokeStyle='rgba(200,160,90,.18)';f.lineWidth=3;f.strokeRect(5*CS+8,21*CS+8,8*CS-16,5*CS-16);f.restore();
 // bones and skulls in the Catacombs
 for(let i=0;i<90;i++){const x=rand(6,85)*CS+OX(10),y=rand(64,72)*CS+OY(10);if(blockedCellRaw(x,y))continue;f.fillStyle=`rgba(210,200,175,${rand(.25,.6)})`;f.save();f.translate(x,y);f.rotate(rand(0,6.3));
  if(Math.random()<.2){f.beginPath();f.arc(0,0,5,0,7);f.fill();f.fillStyle='rgba(20,15,10,.8)';f.beginPath();f.arc(-2,-1,1.3,0,7);f.arc(2,-1,1.3,0,7);f.fill();}else{f.fillRect(-7,-1,14,2.4);f.beginPath();f.arc(-7,0,2,0,7);f.arc(7,0,2,0,7);f.fill();}f.restore();}
 // chemical spills in the Lab, puddles in the Sewers
 for(let i=0;i<10;i++){const x=rand(6,57)*CS+OX(4),y=rand(38,45)*CS+OY(4);if(blockedCellRaw(x,y))continue;f.fillStyle='rgba(110,170,60,.12)';f.beginPath();f.ellipse(x,y,rand(14,34),rand(8,18),rand(0,3),0,7);f.fill();}
 for(let i=0;i<18;i++){const x=rand(6,57)*CS+OX(7),y=rand(50,60)*CS+OY(7);if(blockedCellRaw(x,y))continue;f.fillStyle='rgba(30,60,60,.35)';f.beginPath();f.ellipse(x,y,rand(16,40),rand(8,20),0,0,7);f.fill();f.fillStyle='rgba(160,210,210,.06)';f.beginPath();f.ellipse(x-4,y-3,rand(6,14),rand(3,6),0,0,7);f.fill();}
 // scorch around the burned car
 {f.save();f.translate(OX(0),OY(0));const g=f.createRadialGradient(30.5*CS,22*CS,10,30.5*CS,22*CS,150);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.fillRect(26*CS,18*CS,10*CS,8*CS);f.restore();}
}

function paintProps(f){
 for(const r of PROPS){const x=r.x0*CS,y=r.y0*CS,w=(r.x1-r.x0+1)*CS,h=(r.y1-r.y0+1)*CS,cx=x+w/2,cy=y+h/2,z=zoneOf[(r.y0)*GW+r.x0]>=0?zoneOf[r.y0*GW+r.x0]:0;
  f.save();f.shadowColor='rgba(0,0,0,.62)';f.shadowBlur=TALLPROPS.has(r.t)?22:13;f.shadowOffsetX=TALLPROPS.has(r.t)?7:4;f.shadowOffsetY=TALLPROPS.has(r.t)?12:7;f.fillStyle=ZONES[Math.max(0,zoneAt(cx,cy))].c;f.fillRect(x,y,w,h);f.restore();
  f.fillStyle='rgba(0,0,0,.22)';f.fillRect(x+4,y+6,w,h);
  f.save();
  switch(r.t){
   case 'planter':f.fillStyle='#4a4d52';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='#2a221b';f.fillRect(x+8,y+8,w-16,h-16);f.strokeStyle='#3b2e22';f.lineWidth=2;for(let k=0;k<7;k++){f.beginPath();f.moveTo(cx,cy);let a=rand(0,6.3),px=cx,py=cy;for(let j=0;j<3;j++){a+=rand(-.6,.6);px+=Math.cos(a)*rand(8,16);py+=Math.sin(a)*rand(8,16);f.lineTo(px,py);}f.stroke();}f.fillStyle='rgba(255,255,255,.08)';f.fillRect(x+2,y+2,w-4,3);break;
   case 'car':f.fillStyle='#1a1512';f.beginPath();f.roundRect?f.roundRect(x+4,y+6,w-8,h-12,14):f.rect(x+4,y+6,w-8,h-12);f.fill();f.fillStyle='#3a2a20';f.fillRect(x+30,y+12,w-60,h-24);f.fillStyle='#4e3626';for(let k=0;k<12;k++)f.fillRect(x+rand(10,w-20),y+rand(10,h-20),rand(4,12),rand(3,8));
    f.fillStyle='rgba(150,170,180,.25)';f.fillRect(x+w-44,y+14,10,h-28);f.fillRect(x+34,y+14,8,h-28);f.fillStyle='#0b0b0b';for(const wx of [x+22,x+w-30])for(const wy of [y+2,y+h-10])f.fillRect(wx,wy,16,8);break;
   case 'sandbag':for(let row=0;row<2;row++)for(let k=0;k<7;k++){f.fillStyle=pick(['#6b5d43','#5e523b','#75664a']);f.beginPath();f.ellipse(x+10+k*17+(row?8:0),y+12+row*14,10,7,0,0,7);f.fill();f.strokeStyle='rgba(0,0,0,.35)';f.lineWidth=1;f.stroke();}break;
   case 'bed':f.fillStyle='#2b2e33';f.fillRect(x+2,y+3,w-4,h-6);f.fillStyle='#6c6a5e';f.fillRect(x+6,y+6,w-12,h-12);f.fillStyle='#8e8a7a';f.fillRect(x+8,y+8,26,h-16);f.fillStyle=pick(['#3d4a35','#4a3a30','#35404a']);f.fillRect(x+44,y+5,w-52,h-10);
    f.strokeStyle='rgba(0,0,0,.3)';f.lineWidth=1.5;for(let k=0;k<4;k++){f.beginPath();f.moveTo(x+50+k*24,y+6);f.quadraticCurveTo(x+60+k*24,cy,x+52+k*24,y+h-6);f.stroke();}f.fillStyle='rgba(90,10,6,.5)';f.beginPath();f.ellipse(x+rand(50,w-20),cy,rand(6,12),rand(4,8),0,0,7);f.fill();break;
   case 'bench':f.fillStyle='#4a3826';f.fillRect(x+2,y+3,w-4,h-6);f.fillStyle='rgba(0,0,0,.25)';for(let k=12;k<w;k+=16)f.fillRect(x+k,y+3,1,h-6);f.fillStyle='#55595f';f.fillRect(x+6,y+8,14,h-16);f.fillStyle='#8a8f96';f.fillRect(x+40,y+12,30,4);f.fillRect(x+64,y+9,6,10);
    f.fillStyle='#6b6f75';f.fillRect(x+90,y+10,22,6);f.fillStyle='#3a2a1a';f.fillRect(x+90,y+16,8,12);f.fillStyle='rgba(200,170,110,.25)';for(let k=0;k<12;k++)f.fillRect(x+rand(4,w-4),y+h-6+rand(0,8),2,2);break;
   case 'generator':{f.fillStyle='#3a2a22';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='rgba(0,0,0,.35)';for(let ry=y+6;ry<y+h-4;ry+=10)for(let rx=x+4+((ry/10)%2)*8;rx<x+w-6;rx+=16)f.fillRect(rx,ry,14,1.5);
    f.fillStyle='#14100c';f.fillRect(x+16,y+h-34,w-32,26);f.fillStyle='#e0601c';f.fillRect(x+20,y+h-30,w-40,18);f.fillStyle='#ffb347';for(let k=x+22;k<x+w-22;k+=8)f.fillRect(k,y+h-30,3,18);f.fillStyle='#14100c';for(let k=x+20;k<x+w-20;k+=8)f.fillRect(k,y+h-30,2,18);
    f.fillStyle='#22262c';f.fillRect(x+w/2-6,y-6,12,22);f.fillStyle='#2e333b';f.fillRect(x+w/2-8,y-8,16,5);break;}
   case 'labtable':f.fillStyle='#5a6068';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='#7b828b';f.fillRect(x+4,y+4,w-8,h-8);f.fillStyle='rgba(255,255,255,.1)';f.fillRect(x+4,y+4,w-8,3);
    for(let k=0;k<6;k++){const bx=x+16+k*24,by=y+16+(k%2)*28;f.fillStyle='rgba(200,220,230,.5)';f.beginPath();f.arc(bx,by,7,0,7);f.fill();f.fillStyle=pick(['#7fe06a','#5fd4ff','#ff6b8a','#e8c547']);f.beginPath();f.arc(bx,by+1,4.5,0,7);f.fill();}
    f.fillStyle='rgba(230,225,210,.6)';f.save();f.translate(x+w-40,y+h-26);f.rotate(.2);f.fillRect(0,0,26,18);f.restore();break;
   case 'cellwall':f.fillStyle='#30353d';f.fillRect(x+4,y,w-8,h);f.fillStyle='#3b414a';f.fillRect(x+6,y,4,h);f.strokeStyle='#14161a';f.lineWidth=2;for(let k=y+6;k<y+h;k+=24){f.beginPath();f.moveTo(x+4,k);f.lineTo(x+w-4,k);f.stroke();}break;
   case 'pew':f.fillStyle='#3d2a1a';f.fillRect(x+2,y+6,w-4,h-14);f.fillStyle='#55391f';f.fillRect(x+2,y+6,w-4,6);f.fillStyle='rgba(0,0,0,.3)';for(let k=x+20;k<x+w;k+=30)f.fillRect(k,y+12,2,h-20);f.fillStyle='#2a1c10';f.fillRect(x+2,y+h-10,w-4,5);break;
   case 'pillar':f.fillStyle='#3a3f3d';f.fillRect(x+4,y+4,w-8,h-8);f.fillStyle='#4a504d';f.fillRect(x+8,y+8,w-16,h-16);f.fillStyle='#2b6158';f.fillRect(x+w-14,y,6,h);f.fillStyle='rgba(60,120,80,.35)';f.beginPath();f.ellipse(x+12,y+h-10,10,6,0,0,7);f.fill();break;
   case 'transformer':f.fillStyle='#2f343c';f.fillRect(x+2,y+2,w-4,h-4);f.fillStyle='#4a515b';f.fillRect(x+10,y+10,w-20,h-20);f.fillStyle='#262a30';for(let k=x+14;k<x+w-14;k+=9)f.fillRect(k,y+12,4,h-24);
    f.fillStyle='#8f8a7a';for(const ix of [x+22,cx,x+w-22]){f.beginPath();f.arc(ix,y+8,6,0,7);f.fill();f.fillStyle='#6b665a';f.beginPath();f.arc(ix,y+8,3,0,7);f.fill();f.fillStyle='#8f8a7a';}
    f.fillStyle='#d6a92a';f.beginPath();f.moveTo(cx,y+h-30);f.lineTo(cx+12,y+h-10);f.lineTo(cx-12,y+h-10);f.fill();f.fillStyle='#111';f.fillRect(cx-1.5,y+h-24,3,8);break;
   case 'coil':f.fillStyle='#22262c';f.beginPath();f.arc(cx,cy,w/2-4,0,7);f.fill();for(let k=0;k<4;k++){f.strokeStyle=k%2?'#b8743a':'#d08a46';f.lineWidth=4;f.beginPath();f.arc(cx,cy,w/2-12-k*7,0,7);f.stroke();}f.fillStyle='#c9ced6';f.beginPath();f.arc(cx,cy,9,0,7);f.fill();break;
   case 'traincar':{f.fillStyle='#2a1e18';f.fillRect(x+2,y+2,w-4,h-4);const g=f.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#5a3424');g.addColorStop(.5,'#6e4430');g.addColorStop(1,'#432619');f.fillStyle=g;f.fillRect(x+6,y+6,w-12,h-12);
    f.fillStyle='rgba(0,0,0,.35)';for(let k=y+40;k<y+h-20;k+=40)f.fillRect(x+6,k,w-12,3);f.fillStyle='#3a2a1e';f.fillRect(cx-6,y+6,12,h-12);f.fillStyle='rgba(30,15,8,.5)';for(let k=0;k<20;k++)f.fillRect(x+rand(8,w-12),y+rand(8,h-30),rand(2,4),rand(10,30));break;}
   case 'crate':f.fillStyle='#5a4128';f.fillRect(x+3,y+3,w-6,h-6);f.strokeStyle='#3a2a18';f.lineWidth=3;f.strokeRect(x+5,y+5,w-10,h-10);f.beginPath();f.moveTo(x+5,y+5);f.lineTo(x+w-5,y+h-5);f.moveTo(x+w-5,y+5);f.lineTo(x+5,y+h-5);f.stroke();break;
   case 'locker':for(let k=x;k<x+w-2;k+=20){f.fillStyle=pick(['#3d4a52','#46535c','#36424a']);f.fillRect(k+1,y+2,18,h-6);f.fillStyle='rgba(0,0,0,.4)';f.fillRect(k+3,y+6,14,2);f.fillRect(k+3,y+10,14,2);f.fillStyle='#9aa3ab';f.fillRect(k+14,y+18,2,6);if(Math.random()<.25){f.fillStyle='rgba(0,0,0,.6)';f.fillRect(k+1,y+2,18,h-6);}}break;
   case 'gymbench':f.fillStyle='#4a3826';f.fillRect(x+2,y+12,w-4,16);f.fillStyle='rgba(0,0,0,.3)';for(let k=x+10;k<x+w;k+=24)f.fillRect(k,y+12,1.5,16);f.fillStyle='#2b2e33';for(const lx of [x+10,x+w-14])f.fillRect(lx,y+28,4,6);if(Math.random()<.6){f.fillStyle='rgba(200,200,190,.35)';f.fillRect(x+rand(20,w-40),y+14,18,8);}break;
   case 'coffin':f.fillStyle='#3a2a1c';f.beginPath();f.moveTo(x+4,cy);f.lineTo(x+22,y+3);f.lineTo(x+w-8,y+6);f.lineTo(x+w-4,cy);f.lineTo(x+w-8,y+h-6);f.lineTo(x+22,y+h-3);f.closePath();f.fill();
    f.fillStyle='#4a3420';f.beginPath();f.moveTo(x+10,cy);f.lineTo(x+24,y+8);f.lineTo(x+w-12,y+10);f.lineTo(x+w-10,cy);f.lineTo(x+w-12,y+h-10);f.lineTo(x+24,y+h-8);f.closePath();f.fill();f.fillStyle='#b8933a';for(const hx of [x+40,x+w-40]){f.fillRect(hx,y+2,8,3);f.fillRect(hx,y+h-5,8,3);}break;
   default:if(PROPART[r.t])PROPART[r.t](f,x,y,w,h,cx,cy,r);
  }
  if(r.t!=='coil'){if(TALLPROPS.has(r.t)){f.fillStyle='rgba(0,0,0,.36)';f.fillRect(x+2,y+h-14,w-4,12);f.fillStyle='rgba(255,255,255,.14)';f.fillRect(x+2,y+h-14,w-4,1.5);f.fillStyle='rgba(0,0,0,.5)';f.fillRect(x+2,y+h-3,w-4,3);}
   else{f.fillStyle='rgba(0,0,0,.32)';f.fillRect(x+2,y+h-5,w-4,4);f.fillStyle='rgba(255,255,255,.1)';f.fillRect(x+2,y+2,w-4,1.5);}}
  f.restore();}
}
function zoneAt(x,y){const cx=Math.floor(x/CS),cy=Math.floor(y/CS);let best=-1;for(let r=1;r<4&&best<0;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const z=zoneOf[ny*GW+nx];if(z>=0&&grid[ny*GW+nx]){best=z;}}return best;}
function blockedCellRaw(x,y){const cx=Math.floor(x/CS),cy=Math.floor(y/CS);return cx<0||cy<0||cx>=GW||cy>=GH||!grid[cy*GW+cx];}

 paintBase();
 return {floor,scale,doors:DOORS,screen:SCREENR,grid,zoneOf,doorOf};
}

export const RIG=(()=>{
 const PHI=.7,CP=Math.cos(PHI),SPH=Math.sin(PHI),NB=22,TAU=Math.PI*2;
 let cv=null,gl=null,pr=null,U={},PRS=[],lite=false,ok=false,failed=false,AW=0,AH=0;
 const MESH={},GUNS={},TILE=new Map(),BW=new Float32Array(NB*16),PK=new Float32Array(NB*12),VP=new Float32Array(16);
 /* ---------- matrices (column-major 4x4, affine) ---------- */
 const I4=()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;};
 function mul(o,a,b){const a0=a[0],a1=a[1],a2=a[2],a4=a[4],a5=a[5],a6=a[6],a8=a[8],a9=a[9],a10=a[10],a12=a[12],a13=a[13],a14=a[14];
  for(let i=0;i<16;i+=4){const b0=b[i],b1=b[i+1],b2=b[i+2],b3=b[i+3];o[i]=a0*b0+a4*b1+a8*b2+a12*b3;o[i+1]=a1*b0+a5*b1+a9*b2+a13*b3;o[i+2]=a2*b0+a6*b1+a10*b2+a14*b3;o[i+3]=b3;}return o;}
 function eul(o,x,y,z,tx,ty,tz){const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
  o[0]=cy*cz+sy*sx*sz;o[1]=cx*sz;o[2]=-sy*cz+cy*sx*sz;o[3]=0;o[4]=-cy*sz+sy*sx*cz;o[5]=cx*cz;o[6]=sy*sz+cy*sx*cz;o[7]=0;o[8]=sy*cx;o[9]=-sx;o[10]=cy*cx;o[11]=0;o[12]=tx||0;o[13]=ty||0;o[14]=tz||0;o[15]=1;return o;}
 const xf=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
 const xn=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z];
 const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
 const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 // bone frame whose local -Y runs along dir, local +Z biased toward hint
 function frame(o,p,dir,hint){const y=[-dir[0],-dir[1],-dir[2]];let x=crs(y,hint);if(Math.hypot(x[0],x[1],x[2])<1e-4)x=crs(y,[1,0,0]);x=nrm(x);const z=crs(x,y);
  o[0]=x[0];o[1]=x[1];o[2]=x[2];o[3]=0;o[4]=y[0];o[5]=y[1];o[6]=y[2];o[7]=0;o[8]=z[0];o[9]=z[1];o[10]=z[2];o[11]=0;o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o;}
 /* ---------- mesh builder ---------- */
 const RM=I4();let SEGK=1;
 function Mb(){this.v=[];this.i=[];}
 // loft: rings [y, rx, rz, cx, cz, p] along the bone's local Y; optional rounded caps and placement matrix
 Mb.prototype.loft=function(bone,mat,rings,o={}){
  const seg=Math.max(4,Math.round((o.seg||12)*SEGK)),base=this.v.length/9,M=o.m,R=rings.map(r=>r.slice());
  if(o.cap!==false){const n=SEGK<1?2:3,f=R[0],l=R[R.length-1],dir=Math.sign(l[0]-f[0])||1,cs=o.capS??1,pre=[],post=[];
   for(let k=n;k>=1;k--){const t=k/n*Math.PI/2,c=Math.cos(t),s=Math.sin(t),r=Math.min(f[1],f[2])*cs;if(o.capA!==false)pre.push([f[0]-dir*r*s,f[1]*c,f[2]*c,f[3]||0,f[4]||0,f[5]]);}
   for(let k=1;k<=n;k++){const t=k/n*Math.PI/2,c=Math.cos(t),s=Math.sin(t),r=Math.min(l[1],l[2])*cs;if(o.capB!==false)post.push([l[0]+dir*r*s,l[1]*c,l[2]*c,l[3]||0,l[4]||0,l[5]]);}
   R.unshift(...pre);R.push(...post);}
  const nr=R.length,P=[],C=[];
  for(let j=0;j<nr;j++){const [y,rx,rz,cx=0,cz=0,p=o.p||2]=R[j],e=2/p,ao=o.ao0!==undefined?o.ao0+(o.ao1-o.ao0)*j/(nr-1):(o.ao??1);
   for(let k=0;k<seg;k++){const a=k/seg*TAU+(o.rot||0),c=Math.cos(a),s=Math.sin(a);P.push([cx+rx*Math.sign(c)*Math.pow(Math.abs(c),e),y,cz+rz*Math.sign(s)*Math.pow(Math.abs(s),e),ao]);C.push([cx,y,cz]);}}
  const N=P.map(()=>[0,0,0]),idx=[];
  for(let j=0;j<nr-1;j++)for(let k=0;k<seg;k++){const a=j*seg+k,b=j*seg+(k+1)%seg,c=a+seg,d=b+seg;idx.push(a,c,b,b,c,d);}
  for(let t=0;t<idx.length;t+=3){const A=P[idx[t]],B=P[idx[t+1]],Cc=P[idx[t+2]],n=crs(sub(B,A),sub(Cc,A));for(let q=0;q<3;q++){const w=N[idx[t+q]];w[0]+=n[0];w[1]+=n[1];w[2]+=n[2];}}
  const cen=[0,0,0];for(const p of P){cen[0]+=p[0]/P.length;cen[1]+=p[1]/P.length;cen[2]+=p[2]/P.length;}
  let sg=0;for(let q=0;q<P.length;q++)sg+=dot(N[q],sub(P[q],cen));const fl=sg<0?-1:1;
  for(let q=0;q<P.length;q++){let n=[N[q][0]*fl,N[q][1]*fl,N[q][2]*fl];if(Math.hypot(n[0],n[1],n[2])<1e-12)n=sub(P[q],cen);n=nrm(n);
   let p=P[q];if(M){const pp=xf(M,p[0],p[1],p[2]);n=nrm(xn(M,n[0],n[1],n[2]));p=[pp[0],pp[1],pp[2],p[3]];}
   this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],bone,mat,p[3]);}
  for(const t of idx)this.i.push(base+t);return this;};
 Mb.prototype.ball=function(bone,mat,x,y,z,rx,ry,rz,o={}){const n=Math.max(3,Math.round((o.n||6)*(SEGK<1?.7:1))),R=[];for(let k=0;k<=n;k++){const a=-Math.PI/2+k/n*Math.PI;R.push([Math.sin(a)*ry,Math.cos(a)*rx+1e-6,Math.cos(a)*rz+1e-6]);}
  return this.loft(bone,mat,R,{seg:o.seg||10,m:eul(I4(),o.rx||0,o.ry||0,o.rz||0,x,y,z),ao:o.ao,cap:false});};
 Mb.prototype.box=function(bone,mat,x,y,z,sx,sy,sz,o={}){const cr=Math.min(sx,sy,sz)*(o.r??.35),h=Math.max(.0004,sy-cr);
  const m=eul(I4(),o.rx||0,o.ry||0,o.rz||0,x,y,z);return this.loft(bone,mat,[[-h,sx,sz],[h,sx,sz]],{seg:o.seg||12,p:o.p||5,m,ao:o.ao,capS:cr/Math.min(sx,sz),capA:o.capA,capB:o.capB});};
 // capsule between two local points (for straps, ribs, spikes): tapered tube
 Mb.prototype.tube=function(bone,mat,a,b,r0,r1,o={}){const d=sub(b,a),L=Math.hypot(d[0],d[1],d[2]),m=frame(I4(),a,nrm([-d[0],-d[1],-d[2]]),o.hint||[0,0,1]);
  return this.loft(bone,mat,[[0,r0,r0*(o.flat||1)],[L,r1,r1*(o.flat||1)]],{seg:o.seg||8,m,ao:o.ao,capB:o.capB,capA:o.capA});};
 Mb.prototype.done=function(){return {v:new Float32Array(this.v),i:this.i.length<65536*3&&this.v.length/9<65536?new Uint16Array(this.i):null,n:this.i.length};};
 /* ---------- skeletons ---------- */
 function skel(q){const s=new Array(NB),t=q.tor;
  s[0]=[-1,0,0,0];s[1]=[0,0,q.th+q.sn+.1,0];s[2]=[1,0,.1*t,0];s[3]=[2,0,.22*t,0];s[4]=[3,0,.25*t,q.nz||0];s[5]=[4,0,.09,.015];s[6]=[5,0,.04,.015];
  s[7]=[3,q.sh,.2*t,0];s[8]=[7,0,-q.ua,0];s[9]=[8,0,-q.fa,0];s[10]=[3,-q.sh,.2*t,0];s[11]=[10,0,-q.ua,0];s[12]=[11,0,-q.fa,0];
  s[13]=[1,q.hw,-.03,0];s[14]=[13,0,-q.th,0];s[15]=[14,0,-q.sn,0];s[16]=[1,-q.hw,-.03,0];s[17]=[16,0,-q.th,0];s[18]=[17,0,-q.sn,0];
  s[19]=[1,0,.02,-.12*q.w];s[20]=[-1,0,0,0];s[21]=[-1,0,0,0];return s;}
 const BASEQ={nk:1,th:.44,sn:.42,tor:1,sh:.19,ua:.28,fa:.26,hw:.1,w:1,arm:1,leg:1,head:1};
 /* material slots: 0 skin 1 top 2 pants 3 boots 4 hair 5 eyes 6 mouth 7 leather 8 metal 9 flesh 10 bone 11 accent 12 gunmetal 13 wood 14 glow 15 cloth2 */
 /* ---------- body construction ---------- */
 function human(b,q,o){
  const W=q.w,A=q.arm,L=q.leg,top=o.top??1,legs=o.legs??2,feet=o.feet??3,fore=o.fore??top,hands=o.hands??0;
  // pelvis & legs
  b.loft(1,legs,[[-.13,.145*W,.1*W],[-.05,.162*W,.112*W],[.04,.158*W,.108*W],[.11,.15*W,.104*W]],{p:2.6,seg:14,ao0:.75,ao1:1});
  for(const [th,sn,ft,sx] of [[13,14,15,1],[16,17,18,-1]]){
   b.loft(th,legs,[[.05,.088*L*W,.09*L*W],[-.08,.084*L*W,.086*L*W],[-.26,.068*L*W,.07*L*W],[-q.th,.056*L*W,.058*L*W]],{seg:12,ao0:.85,ao1:1});
   b.ball(sn,legs,0,-.005,.012,.055*L*W,.05,.05*L*W,{ao:.95});
   b.loft(sn,legs,[[0,.054*L*W,.056*L*W],[-.1,.058*L*W,.062*L*W,0,-.008],[-.26,.046*L*W,.048*L*W],[-q.sn+.04,.041*L*W,.043*L*W]],{seg:12});
   if(feet===0){b.box(ft,0,0,-.03,.04,.038*L,.03,.085*L,{ao:.9});for(let k=0;k<4;k++)b.ball(ft,0,(k-1.5)*.017*L,-.04,.12*L,.009,.012,.014,{n:4});}
   else{if(!o.noShaft)b.loft(sn,feet,[[-.22,.05*L*W,.052*L*W],[-q.sn-.02,.049*L*W,.05*L*W]],{seg:12,capA:false,ao:.9});
    b.box(ft,feet,0,-.035,.045,.047*L*W,.036,.108*L,{ao:.85,r:.5});b.box(ft,feet,0,-.068,.045,.05*L*W,.007,.112*L,{ao:.55,r:.3});}}
  // torso
  if(o.belly){b.loft(2,o.bellyMat??top,[[-.04,.15*W,.11*W],[.04,.2*W,.21*W,0,.06],[.12,.215*W,.24*W,0,.09],[.2,.19*W,.17*W,0,.05],[.26,.17*W,.12*W]],{seg:16,p:2,ao0:.8,ao1:1});}
  else b.loft(2,top,[[-.03,.145*W,.1*W],[.1,.15*W*(o.waist||1),.104*W],[.23,.165*W,.11*W]],{seg:14,p:2.6});
  const ch=o.chest||1;
  b.loft(3,top,[[-.03,.163*W,.108*W],[.07,.178*W*ch,.12*W*ch],[.16,.195*W*ch,.122*W*ch],[.235,.182*W*ch,.11*W],[.29,.12*W,.085*W]],{seg:16,p:2.8,ao0:.88,ao1:1});
  b.loft(4,o.neck??0,[[-.03,.05*q.nk,.052*q.nk],[.1,.044*q.nk,.046*q.nk]],{seg:10,ao:.8});
  // arms
  for(const [ua,fa,hd,sx] of [[7,8,9,1],[10,11,12,-1]]){
   b.ball(ua,top,sx*.008,-.015,0,.072*A*W,.07*A,.068*A*W,{ao:.95});
   const sl=(sx>0?o.sleeveL:o.sleeveR)??top;
   b.loft(ua,sl,[[.02,.062*A*W,.06*A*W],[-.06,.062*A*W,.058*A*W],[-.17,.054*A*W,.05*A*W],[-q.ua+.02,.046*A*W,.044*A*W]],{seg:12});
   const fm=(sx>0?o.foreL:o.foreR)??fore;
   b.loft(fa,fm,[[.01,.046*A*W,.044*A*W],[-.08,.048*A*W,.044*A*W],[-q.fa+.03,.032*A*W,.03*A*W]],{seg:12});
   if(fm!==sl&&o.cuff!==false)b.loft(ua,sl,[[-q.ua+.06,.05*A*W,.048*A*W],[-q.ua-.005,.052*A*W,.05*A*W,0,0]],{seg:12,capA:false,capB:false,ao:.8});
   // hand: palm, fingers, thumb
   const hs=o.handS||1,hm=hands;b.box(hd,hm,0,-.045*hs,.005,.016*hs,.042*hs,.036*hs,{ao:.95,r:.5});
   for(let f=0;f<4;f++){const z=(f-1.5)*.017*hs+.004;b.tube(hd,hm,[0,-.08*hs,z],[sx*.004,-.125*hs*(o.claw?1.25:1),z+.004],.0085*hs,.0065*hs,{seg:6});if(o.claw)b.tube(hd,10,[sx*.004,-.124*hs*1.25,z+.004],[sx*.006,-.15*hs*1.3,z+.008],.006*hs,.0005,{seg:5,capB:false});}
   b.tube(hd,hm,[sx*.012,-.03*hs,.03*hs],[sx*.02,-.07*hs,.055*hs],.01*hs,.008*hs,{seg:6});}
  // head
  const hs=q.head,H=(y,rx,rz,cz=0)=>[y*hs,rx*hs,rz*hs,0,cz*hs];
  b.loft(5,0,[H(.0,.05,.055,.02),H(.035,.074,.084,.018),H(.075,.086,.096,.014),H(.12,.09,.1,.008),H(.165,.087,.097,0),H(.205,.072,.082,-.006),H(.235,.04,.048,-.01)],{seg:16,p:2.2,ao0:.85,ao1:1});
  b.loft(6,0,[H(-.06,.035,.042,.025),H(-.03,.058,.065,.02),H(.0,.066,.07,.012)],{seg:12,p:2.4,capB:false,ao:.9}); // jaw
  b.box(6,6,0,-.024*hs,.08*hs,.028*hs,.006*hs,.008*hs,{r:.5});                                         // mouth
  b.box(5,0,0,.09*hs,.106*hs,.012*hs,.024*hs,.014*hs,{r:.6,rx:-.25});                                   // nose
  b.box(5,0,0,.136*hs,.094*hs,.068*hs,.013*hs,.012*hs,{r:.6,ao:.8});                                     // brow
  for(const sx of [1,-1]){b.ball(5,0,sx*.088*hs,.1*hs,.005*hs,.012*hs,.026*hs,.018*hs,{ao:.85});         // ears
   b.ball(5,6,sx*.034*hs,.113*hs,.093*hs,.022*hs,.015*hs,.013*hs,{n:5});                                // eye socket
   b.ball(5,5,sx*.034*hs,.113*hs,.1*hs,.011*hs,.009*hs,.008*hs,{n:5});}                                  // eye
  if(o.hair!==false&&!o.helmet&&!o.cap)b.loft(5,4,[H(.11,.094,.104,-.004),H(.17,.093,.103,-.004),H(.215,.077,.087,-.008),H(.245,.042,.05,-.012)],{seg:16,p:2.2,capA:false,ao:.9});
 }
 function helmet(b,hs,mat){b.loft(5,mat,[[.085*hs,.125*hs,.14*hs,0,-.015*hs],[.1*hs,.112*hs,.125*hs,0,-.01*hs],[.13*hs,.1*hs,.112*hs],[.19*hs,.096*hs,.106*hs],[.24*hs,.072*hs,.08*hs],[.27*hs,.03*hs,.035*hs]],{seg:18,p:2.2,ao0:.7,ao1:1});}
 function build(kind,v){
  const b=new Mb(),q={...BASEQ},o={};
  if(kind==='player'){Object.assign(q,{nk:1,th:.46,sn:.43,sh:.205,ua:.30,fa:.27,hw:.108,arm:1.08,leg:1.06});
   human(b,q,{top:1,legs:2,feet:3,hands:7,cap:true,fore:1});
   // beanie, scarf, collar, webbing, belt, pouches, pack, canteen, gaiters, coat tail
   b.loft(5,4,[[.1,.097,.107,0,-.004],[.15,.098,.108,0,-.004],[.2,.086,.096,0,-.008],[.235,.07,.078,0,-.011],[.262,.046,.052,0,-.012]],{seg:16,p:2.2,capA:false,ao0:.8,ao1:1});
   b.loft(5,4,[[.085,.099,.109,0,-.004],[.11,.1,.11,0,-.004]],{seg:16,capA:false,capB:false,ao:.7});
   b.loft(4,9,[[-.02,.078,.08],[.05,.07,.072]],{seg:14,ao:.85});b.box(3,9,.05,.22,.12,.024,.07,.01,{rz:.2,rx:.15});
   b.loft(3,1,[[.25,.12,.095],[.31,.1,.085]],{seg:14,capA:false,ao:.8});
   for(const sx of [1,-1]){b.box(3,7,sx*.085,.12,.118,.017,.13,.008,{rz:-sx*.12});b.box(3,7,sx*.085,.12,-.115,.017,.13,.008,{rz:-sx*.12});b.box(3,8,sx*.085,.06,.124,.012,.01,.004);}
   b.loft(1,7,[[.06,.166,.116],[.1,.164,.114]],{seg:16,capA:false,capB:false,ao:.85});b.box(1,8,0,.08,.118,.028,.022,.006,{r:.4});
   for(const [x,z] of [[.09,.112],[-.09,.112],[.155,.04],[-.155,.04]]){b.box(1,15,x,.03,z,.034,.04,.024,{ry:Math.atan2(x,z)*.5});b.box(1,7,x,.07,z*1.02,.036,.008,.026,{ry:Math.atan2(x,z)*.5});}
   b.box(3,15,0,.13,-.17,.13,.15,.065,{r:.45,ao:.85});b.box(3,7,0,.06,-.24,.1,.06,.015,{ao:.8});b.tube(3,15,[-.14,.3,-.16],[.14,.3,-.16],.045,.045,{seg:10,hint:[0,1,0]});
   b.loft(1,8,[[-.06,.04,.04,.0,.0]],{cap:true,m:eul(I4(),0,0,0,-.17,0,-.06)});b.ball(1,8,-.17,-.02,-.06,.04,.055,.035);
   for(const s of [14,17])b.loft(s,15,[[-.2,.054,.056],[-.36,.048,.05]],{seg:12,capA:false,capB:false,ao:.9});
   b.box(19,1,0,-.14,0,.15,.14,.012,{ao:.8});
  }
  else if(kind==='brute'||kind==='warden'||kind==='boss'){
   if(kind==='brute'){Object.assign(q,{sh:.25,ua:.31,fa:.29,th:.42,sn:.4,w:1.4,arm:1.45,leg:1.25,hw:.14,head:.95,nk:1.6,tor:1.05});
    human(b,q,{top:1,legs:2,feet:3,hands:8,helmet:true,handS:1.5,chest:1.08});
    helmet(b,q.head,8);b.box(5,8,0,.1*q.head,.098*q.head,.072,.075,.02,{r:.4});
    for(const sx of [1,-1]){b.box(5,5,sx*.03,.115*q.head,.118*q.head,.018,.006,.004,{r:.6});
     b.ball(7,8,sx*.01,.0,0,.13,.09,.12,{ao:.9});b.ball(7,8,sx*.02,.04,0,.11,.06,.1);}
    b.box(3,8,0,.12,.13,.2,.15,.03,{r:.3,ao:.9});b.box(2,8,0,.1,.15,.17,.08,.03,{r:.3,ao:.9});b.box(3,8,0,.12,-.13,.2,.15,.03,{r:.3,ao:.8});
    for(let k=0;k<6;k++)b.ball(3,10,(k%3-1)*.14,.04+Math.floor(k/3)*.18,.163,.012,.012,.008,{n:4});
    b.loft(1,7,[[.06,.21,.15],[.11,.21,.15]],{seg:16,capA:false,capB:false});b.box(1,8,0,.085,.156,.04,.03,.01);
    for(const s of [9,12])b.box(s,8,0,-.03,0,.05,.05,.06,{ao:.9});}
   else if(kind==='warden'){Object.assign(q,{sh:.21,w:1.18,arm:1.15,leg:1.1,head:1,nk:1.2,tor:1.05});
    human(b,q,{top:15,legs:2,feet:3,hands:7,cap:true,chest:1.04});
    b.loft(1,15,[[.08,.17,.12],[-.1,.2,.15],[-.3,.24,.19],[-.52,.27,.22]],{seg:18,capA:false,capB:false,ao0:1,ao1:.7});
    b.box(19,15,0,-.25,0,.2,.24,.015,{ao:.8});
    b.loft(5,4,[[.12,.1,.11,0,-.004],[.17,.103,.112],[.22,.114,.124,0,.01],[.25,.118,.128,0,.012],[.26,.06,.06,0,.0]],{seg:16,capA:false,ao0:.8,ao1:1});b.box(5,7,0,.15,.1,.08,.008,.06,{rx:-.18,r:.3});b.box(5,8,0,.2,.115,.02,.012,.006);
    b.loft(3,15,[[.25,.14,.11],[.32,.12,.095]],{seg:14,capA:false,ao:.8});for(let k=0;k<4;k++)b.ball(3,8,0,.04+k*.07,.124,.01,.01,.006,{n:4});
    b.loft(1,7,[[.06,.172,.122],[.1,.17,.12]],{seg:16,capA:false,capB:false});
    // lantern on prop bone 20
    b.box(20,7,0,.0,0,.012,.03,.012);b.box(20,8,0,-.06,0,.055,.008,.055);b.box(20,14,0,-.13,0,.045,.06,.045,{r:.25});b.box(20,8,0,-.2,0,.058,.01,.058);
    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]])b.tube(20,8,[x*.048,-.07,z*.048],[x*.048,-.19,z*.048],.005,.005,{seg:5});}
   else{Object.assign(q,{sh:.27,ua:.36,fa:.34,th:.42,sn:.4,w:1.5,arm:1.5,leg:1.35,hw:.15,head:.85,nk:1.8,tor:1.1});
    human(b,q,{top:9,legs:2,feet:0,hands:0,claw:true,handS:1.7,chest:1.15,hair:false,neck:9,fore:0});
    // exposed ribcage over the flesh torso, bone spikes, glowing core, loincloth
    for(let k=0;k<5;k++){const y=.02+k*.05;for(const sx of [1,-1])b.tube(3,10,[sx*.02,y,.135],[sx*.17,y-.03,.06],.012,.009,{seg:6,hint:[0,1,0]});}
    b.box(3,10,0,.12,.14,.018,.12,.012,{r:.5});b.ball(3,14,0,.1,.12,.045,.045,.03);
    for(const [bn,x,y,z,ax,ay,az,l] of [[7,.02,.03,0,.1,.0,1.1,.24],[10,-.02,.03,0,.1,0,-1.1,.24],[3,.08,.26,-.08,-.6,0,.4,.3],[3,-.08,.26,-.08,-.6,0,-.4,.3],[3,0,.15,-.14,-1.2,0,0,.28],[2,0,.1,-.13,-1.3,0,0,.22],[5,.05,.2,-.02,-.4,0,.5,.12],[5,-.05,.2,-.02,-.4,0,-.5,.12]]){
     const m=eul(I4(),ax,ay,az,x,y,z),tip=xf(m,0,l,0);b.tube(bn,10,[x,y,z],tip,.035*(l/.24),.002,{seg:7,capB:false});}
    b.loft(1,15,[[.06,.17,.12],[-.08,.2,.15],[-.24,.17,.13]],{seg:16,capA:false,capB:false,ao0:1,ao1:.75});
    b.box(6,10,0,-.03,.07,.05,.01,.01,{r:.3});}
  }
  else{
   // shamblers: walker variants, runner, screamer, bloater
   const r=k=>{let s=Math.sin((v+1)*91.7+k*12.9898)*43758.5;return s-Math.floor(s);};
   q.nk=1;
   if(kind==='screamer'){Object.assign(q,{ua:.34,fa:.33,w:.78,arm:.8,leg:.85,head:.95,th:.45,sn:.44});
    human(b,q,{top:1,legs:0,feet:0,hands:0,claw:true,handS:1.25,hair:false,waist:.8,fore:0,sleeveL:0,sleeveR:0});
    b.loft(1,1,[[.1,.15,.105],[-.05,.18,.14],[-.25,.23,.19],[-.4,.25,.2]],{seg:16,capA:false,capB:false,ao0:1,ao1:.7,rot:.3});
    for(let k=0;k<7;k++){const a=-1.2+k*.4;b.tube(5,4,[Math.sin(a)*.08,.2,Math.cos(a)*.08-.02],[Math.sin(a)*.12,-.12-.05*r(k),Math.cos(a)*.11-.06],.022,.008,{seg:5,flat:.5});}
    b.loft(5,4,[[.12,.094,.104,0,-.006],[.2,.08,.09,0,-.01],[.245,.044,.052,0,-.014]],{seg:14,capA:false});}
   else if(kind==='bloater'){Object.assign(q,{w:1.35,arm:1.3,leg:1.3,th:.38,sn:.38,head:.95,nk:1.4});
    human(b,q,{top:1,legs:2,feet:3,hands:0,belly:true,bellyMat:0,fore:0,sleeveL:0,sleeveR:0,hair:false});
    for(let k=0;k<9;k++){const a=-1.3+r(k)*2.6,y=.03+r(k+9)*.18,rr=.018+r(k+20)*.022;b.ball(2,14,Math.sin(a)*.2,y,.08+Math.cos(a)*.17,rr,rr,rr*.8,{n:5});}
    b.loft(3,1,[[-.02,.17*q.w,.12*q.w],[.12,.2*q.w,.13*q.w]],{seg:14,capA:false,capB:false});}
   else{const run=kind==='runner',helm=!run&&r(1)<.35,torn=r(2),bare=run?r(3)<.6:r(3)<.2;
    if(run)Object.assign(q,{w:.92,arm:.95,leg:.95,th:.45,sn:.43});else Object.assign(q,{w:1+(r(4)-.5)*.16});
    human(b,q,{top:1,legs:2,feet:bare?0:3,hands:0,claw:run,helmet:helm,fore:torn<.5||run?0:1,foreL:torn<.25?0:undefined,sleeveR:run?0:undefined,sleeveL:run?0:undefined,hair:!helm});
    if(helm)helmet(b,1,8);
    if(!run&&r(5)<.5)for(const sx of [1,-1]){b.box(3,7,sx*.08,.12,.118,.014,.13,.006,{rz:-sx*.06});b.box(3,7,sx*.08,.12,-.112,.014,.13,.006,{rz:sx*.06});}
    if(!run&&r(6)<.55)b.loft(1,7,[[.06,.166,.116],[.095,.164,.114]],{seg:16,capA:false,capB:false,ao:.85});
    if(r(7)<.6){const sx=r(8)<.5?1:-1;b.box(2,9,sx*.1,.1,.09,.045,.06,.02,{ry:sx*.6,r:.6});for(let k=0;k<3;k++)b.tube(2,10,[sx*.07,.06+k*.035,.1],[sx*.14,.05+k*.035,.06],.007,.006,{seg:5});}
    if(r(9)<.5)b.box(3,9,-.06,.2,.105,.04,.03,.015,{r:.6});
    if(run)for(const s of [8,14])b.loft(s,15,[[-.05,.05,.048],[-.12,.05,.048]],{seg:10,capA:false,capB:false,ao:.9});}
  }
  const m=b.done();m.sk=skel(q);m.q=q;m.kind=kind;return m;}
 /* ---------- guns (prop bone, +Z forward, grip at origin) ---------- */
 function gunMesh(type,bone){const b=new Mb(),Z=(x,y,z,sx,sy,sz,mat,o={})=>b.box(bone,mat,x,y,z,sx,sy,sz,{rx:Math.PI/2,...o,r:o.r??.3}),
  C=(x,y,z0,z1,r,mat,seg=10)=>b.tube(bone,mat,[x,y,z0],[x,y,z1],r,r,{seg,hint:[0,1,0]});
  if(type==='pistol'){Z(0,.035,.06,.014,.09,.018,12);Z(0,.012,.045,.013,.065,.012,12);b.box(bone,13,0,-.035,-.012,.013,.042,.02,{rx:.28});Z(0,.047,.06,.015,.06,.004,11);C(0,.035,.15,.158,.006,12,8);}
  else if(type==='smg'){Z(0,.03,.07,.022,.12,.03,12);C(0,.036,.18,.3,.01,12);b.box(bone,12,0,-.055,.12,.012,.06,.018,{rx:.15});b.box(bone,13,0,-.035,-.01,.014,.04,.02,{rx:.28});Z(0,.02,-.1,.01,.07,.02,12);Z(0,.062,.07,.012,.07,.004,11);}
  else if(type==='rifle'){Z(0,.03,.09,.022,.15,.034,12);Z(0,.03,.32,.024,.12,.026,13);C(0,.036,.42,.6,.009,12);b.box(bone,12,0,-.065,.13,.013,.06,.022,{rx:.12});b.box(bone,13,0,-.04,-.01,.014,.042,.02,{rx:.28});Z(0,.0,-.19,.02,.13,.045,13,{rx:Math.PI/2-.12});Z(0,.07,.09,.012,.1,.004,11);}
  else if(type==='shotgun'){C(0,.047,.05,.62,.015,12,10);C(0,.022,.12,.5,.012,12,8);Z(0,.022,.33,.023,.07,.022,13);Z(0,.03,.04,.023,.09,.035,12);b.box(bone,13,0,-.04,-.01,.015,.042,.02,{rx:.28});Z(0,-.01,-.18,.022,.15,.05,13,{rx:Math.PI/2-.12});Z(0,.065,.05,.012,.07,.004,11);}
  else if(type==='sniper'){C(0,.042,.2,.72,.01,12);Z(0,.035,.08,.022,.15,.034,12);C(0,.1,-.02,.2,.024,12,12);C(0,.1,.2,.23,.028,8,12);b.box(bone,12,0,.066,.09,.008,.018,.01);b.box(bone,13,0,-.04,-.01,.014,.042,.02,{rx:.28});Z(0,.0,-.2,.024,.16,.05,13,{rx:Math.PI/2-.1});Z(0,.072,.1,.012,.1,.004,11);}
  else if(type==='launcher'){C(0,.065,-.25,.32,.055,12,14);C(0,.065,.32,.36,.062,8,14);C(0,.065,-.29,-.25,.06,8,14);b.box(bone,13,0,-.03,0,.014,.045,.02,{rx:.28});b.box(bone,12,0,.13,.05,.012,.02,.03);Z(0,.065,.0,.058,.04,.058,11,{r:.6});}
  else if(type==='wonder'){Z(0,.045,.08,.036,.14,.046,12,{r:.5});for(let k=0;k<4;k++)b.loft(bone,14,[[-.012,.032,.032],[.012,.032,.032]],{seg:12,m:eul(I4(),Math.PI/2,0,0,0,.05,.16+k*.035)});C(0,.05,.16,.3,.014,8);b.ball(bone,14,0,.05,.31,.03,.03,.03);b.box(bone,13,0,-.04,-.01,.014,.042,.02,{rx:.28});Z(0,.0,-.12,.02,.08,.04,12);}
  else if(type==='knife'){b.box(bone,13,0,0,-.01,.012,.016,.045,{rx:Math.PI/2});b.box(bone,8,0,0,.11,.004,.012,.08,{rx:Math.PI/2,r:.2});}
  else if(type==='bottle'){C(0,.0,-.04,.08,.03,11,12);C(0,.0,.08,.12,.012,11,8);b.box(bone,8,0,0,.13,.014,.014,.012,{rx:Math.PI/2});}
  return b.done();}
 /* ---------- GL ---------- */
 const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec3 aX;uniform vec4 uB[${NB*3}];uniform mat4 uVP;uniform vec4 uM[16];
 varying vec3 vN;varying vec3 vP;varying vec3 vW;varying vec4 vC;varying float vT;varying float vA;
 void main(){int b=int(aX.x+.5)*3;vec4 r0=uB[b],r1=uB[b+1],r2=uB[b+2];vec4 p=vec4(aP,1.);vec3 w=vec3(dot(r0,p),dot(r1,p),dot(r2,p));
  vN=vec3(dot(r0.xyz,aN),dot(r1.xyz,aN),dot(r2.xyz,aN));vW=w;vP=aP*1.0+vec3(aX.x*.731,aX.x*1.37,aX.x*.29);vec4 m=uM[int(aX.y+.5)];vC=vec4(m.rgb,fract(m.a)*2.);vT=floor(m.a);vA=aX.z;gl_Position=uVP*vec4(w,1.);}`;
 const FS=`
precision mediump float;varying vec3 vN;varying vec3 vP;varying vec3 vW;varying vec4 vC;varying float vT;varying float vA;
 uniform vec3 uKey;uniform vec3 uKeyC;uniform vec3 uRimD;uniform vec3 uRimC;uniform vec4 uTint;uniform float uFlash;uniform float uSeed;uniform float uBlood;uniform float uRot;uniform float uGlow;uniform float uWet;
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 bump(vec3 n,vec3 q,float a){
#ifdef LITE
 return n;
#endif
 float e=.3,b0=n3(q);vec3 g=vec3(n3(q+vec3(e,0,0))-b0,n3(q+vec3(0,e,0))-b0,n3(q+vec3(0,0,e))-b0)/e;return normalize(n-(g-n*dot(g,n))*a);}
 void main(){vec3 n=normalize(vN);vec3 c=vC.rgb;float sp=vC.a,t=vT,big=n3(vP*6.+uSeed),mid=n3(vP*15.+uSeed*1.3),gl=0.,ao=1.;
  if(t>4.5&&t<5.5){gl_FragColor=vec4(c*(1.+uGlow),1.);return;}
  if(t>7.5){float pu=.75+.25*sin(uSeed*3.+vP.y*40.);gl_FragColor=vec4(c*(.9+uGlow*pu),1.);return;}
  vec3 q=vP+uSeed*.13;
  if(t<.5){ // skin: mottling, veins and bruises that grow with decay
   n=bump(n,q*22.,.18+uRot*.3);c*=.92+.12*big;float vein=1.-smoothstep(.0,.045,abs(n3(q*13.)-.5));
   c=mix(c,c*vec3(.6,.48,.64),(vein*.4+smoothstep(.58,.8,n3(q*7.))*.45)*uRot);c=mix(c,c*vec3(1.08,.92,.86),(1.-uRot)*.3);ao=.93+.07*mid;sp*=.6+.6*mid;}
  else if(t<1.5){ // cloth: vertical folds, grime, ragged dark tears on the dead
   float fold=n3(q*vec3(22.,6.,22.));n=bump(n,q*vec3(22.,6.,22.),.42);c*=(.9+.14*big)*(.95+.08*mid)*(.92+.14*fold);
   c*=1.-.12*smoothstep(.3,1.,n3(q*5.))*uRot;ao=.9+.1*fold;}
  else if(t<2.5){n=bump(n,q*26.,.2);c*=(.9+.14*big)*(.95+.08*mid);sp*=.7+.6*mid;}
  else if(t<3.5){ // metal with rust and chips
   n=bump(n,q*12.,.12);float rust=smoothstep(.56,.76,n3(q*8.)+uRot*.12);c=mix(c*(.9+.15*big),vec3(.3,.15,.08)*(.85+.25*mid),rust*.75);sp*=1.-rust*.85;}
  else if(t<4.5){n=bump(n,q*vec3(70.,10.,70.),.8);c*=.75+.45*n3(q*vec3(70.,10.,70.));}
  else if(t<6.5){ // wet flesh / dark: fibres, glossy
   n=bump(n,q*vec3(34.,10.,34.),.4);float fib=n3(q*vec3(34.,10.,34.));c=mix(c*.72,c*1.18,fib)*(.9+.15*big);sp=max(sp,.7);}
  else{n=bump(n,q*20.,.35);c*=.82+.25*mid;float cr=1.-smoothstep(.0,.03,abs(n3(q*18.)-.5));c*=1.-cr*.5;}
  float gnd=smoothstep(-.05,.5,vW.y);c*=mix(.55,1.,gnd);
  if(t<6.5){float bl=n3(q*8.+uSeed*5.)*.72+n3(q*27.+uSeed)*.28;float bm=smoothstep(1.-uBlood*.5,1.-uBlood*.5+.04,bl);c=mix(c,vec3(.22,.015,.01),bm*.95);sp=mix(sp,.95,bm);}
  vec3 L=normalize(uKey),V=vec3(0.,SPHV,CPV);float nl=dot(n,L),d=max(nl,0.),wrap=clamp(nl*.5+.5,0.,1.);
  float hemi=.5+.5*n.y;vec3 amb=mix(vec3(.13,.11,.1),vec3(.27,.29,.36),hemi);
  vec3 H=normalize(L+V);float s=pow(max(dot(n,H),0.),mix(10.,48.,sp))*sp*(.6+uWet);
  float fr=pow(1.-max(dot(n,V),0.),3.);float rim=fr*max(dot(n,normalize(uRimD))*.7+.3,0.);
  vec3 sss=t<.5?vec3(.25,.06,.03)*wrap*(1.-d)*(1.-uRot*.7):vec3(0.);
  vec3 col=c*(amb*1.1+uKeyC*(d*1.12+wrap*.12))+sss*c+uKeyC*s*.7+uRimC*rim*(.35+.65*sp)*.9;
  col*=mix(.42,1.,vA)*ao;col=col/(1.+col*.18);
  col=mix(col,uTint.rgb,uTint.a);col=mix(col,vec3(1.,.86,.8),uFlash);
  gl_FragColor=vec4(col,1.);}`.replace('SPHV',SPH.toFixed(4)).replace('CPV',CP.toFixed(4));
 function sh(tp,src){const s=gl.createShader(tp);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
 function upload(m){m.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);
  if(m.i){m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);}return m;}
 const KINDS=[['player',0],['walker',0],['walker',1],['walker',2],['walker',3],['walker',4],['runner',0],['runner',1],['screamer',0],['bloater',0],['brute',0],['boss',0],['warden',0]];
 function init(){if(ok||failed)return ok;try{
  cv=document.createElement('canvas');cv.width=AW=512;cv.height=AH=256;
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl)throw new Error('no webgl');
  const vs=sh(gl.VERTEX_SHADER,VS);
  for(const [i,src] of [[0,FS],[1,'#define LITE 1\n'+FS]]){const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,src));gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.bindAttribLocation(p,2,'aX');gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(const n of ['uB','uVP','uM','uKey','uKeyC','uRimD','uRimC','uTint','uFlash','uSeed','uBlood','uRot','uGlow','uWet'])u[n]=gl.getUniformLocation(p,n);PRS[i]={p,u};}
  pr=PRS[0].p;
  for(const [k,v] of KINDS){SEGK=1;const m=upload(build(k,v));SEGK=.6;m.lo=upload(build(k,v));SEGK=1;(MESH[k]=MESH[k]||[])[v]=m;if(!m.i)throw new Error('mesh too big');}
  for(const t of ['pistol','smg','rifle','shotgun','sniper','launcher','wonder','knife','bottle']){GUNS[t]=[upload(gunMesh(t,20)),upload(gunMesh(t,21))];}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;failed=true;},false);
  ok=true;}catch(e){console.warn('3D characters off:',e&&e.message);failed=true;ok=false;}return ok;}
 /* ---------- palettes ---------- */
 const hex=(h,k=1)=>{const n=parseInt(h.slice(1),16);return [((n>>16)&255)/255*k,((n>>8)&255)/255*k,(n&255)/255*k];};
 // type codes: 0 skin 1 cloth 2 leather 3 metal 4 hair 5 eye(emissive) 6 dark 7 bone 8 glow ; spec 0..1 packed in fract*2
 const TYPES=[0,1,1,2,4,5,6,2,3,6,7,1,3,2,8,1],SPEC=[.35,.08,.06,.45,.15,0,.1,.5,.9,.85,.4,.1,.8,.25,0,.08];
 function pal(c){const p=new Float32Array(64);for(let i=0;i<16;i++){const col=c[i]||[.5,.5,.5];p[i*4]=col[0];p[i*4+1]=col[1];p[i*4+2]=col[2];p[i*4+3]=TYPES[i]+Math.min(.49,SPEC[i]*.49);}return p;}
 const lin=h=>hex(h).map(x=>Math.pow(x,.95));
 function palFor(kind,cfg){const sk=lin(cfg.skin||'#c9a27e'),cl=lin(cfg.cloth||'#3d3529'),pa=lin(cfg.pants||'#23211d'),bo=lin(cfg.boots||'#16130f'),ha=lin(cfg.hair||'#1d1610');
  const z=kind!=='player',boost=(x,k=1.28)=>x.map(v=>Math.min(1,v*k+.02)),grey=(x,a)=>{const g=(x[0]+x[1]+x[2])/3;return x.map(v=>v+(g-v)*a);};
  const skin=kind==='boss'?[.36,.29,.33]:kind==='bloater'?[.47,.5,.27]:z?grey(sk,.3).map((v,i)=>v*[.92,1,.93][i]):sk;
  const metal=kind==='brute'?lin('#565b60'):kind==='warden'?lin('#7a6a44'):lin('#505848');
  const P_=pal([skin,boost(grey(cl,.15)),boost(grey(pa,.1),1.2),bo.map(v=>v*1.3+.025),z?ha:lin('#2b2722'),z?hex('#ff3a1c'):[.06,.05,.045],[.06,.015,.015],lin('#3d2b1b'),metal,
   kind==='player'?lin('#8a2219'):kind==='boss'?[.12,.03,.035]:[.17,.035,.03],[.82,.78,.68],[.85,.87,.9],[.12,.125,.13],lin('#5a3e22'),kind==='bloater'?[.78,.88,.26]:kind==='boss'?[1,.22,.28]:[1,.74,.34],
   boost(kind==='player'?lin('#3a3a2c'):kind==='warden'?lin('#2a2620'):kind==='screamer'?lin('#6a5a58'):lin('#4a4a40'))]);
  if(!z)P_[39]=1+.05;return P_;}
 /* ---------- posing ---------- */
 const RX=new Float32Array(NB),RY=new Float32Array(NB),RZ=new Float32Array(NB),TMP=I4(),LOC=I4(),PROP=[I4(),I4()];
 const ROOT={x:0,y:0,z:0,yaw:0,rx:0,rz:0,lx:0,lz:0};
 // screen-space facing (game angle) -> yaw so the model visibly points that way under the tilted camera
 const yawOf=a=>Math.atan2(Math.cos(a),Math.sin(a)/SPH);
 function rootM(){const Ry=eul(I4(),0,ROOT.yaw,0,ROOT.x,ROOT.y,ROOT.z),Tl=eul(I4(),0,0,0,ROOT.lx,0,ROOT.lz),Rp=eul(I4(),ROOT.rx,0,ROOT.rz,0,0,0);return mul(I4(),mul(I4(),Ry,Tl),Rp);}
 function fk2(m){const sk=m.sk;BW.set(rootM(),0);for(let i=1;i<20;i++){const s=sk[i];eul(LOC,RX[i],RY[i],RZ[i],s[1],s[2],s[3]);mul(TMP,BW.subarray(s[0]*16,s[0]*16+16),LOC);BW.set(TMP,i*16);}}
 const bw=i=>BW.subarray(i*16,i*16+16),bpos=i=>{const m=bw(i);return [m[12],m[13],m[14]];};
 // two-bone IK for an arm: shoulder bone sb (upper), its child (fore) and hand; target t, pole p
 function ik(m,ub,fb,hb,t,pole,handDir,handUp){const S=bpos(ub),a=m.sk[fb][2]*-1,b=m.sk[hb][2]*-1;let d=sub(t,S),dl=Math.hypot(d[0],d[1],d[2]);const mx=(a+b)*.999,mn=Math.abs(a-b)+.01;
  const dc=Math.max(mn,Math.min(mx,dl)),u=nrm(d),ca=(a*a+dc*dc-b*b)/(2*a*dc),sa=Math.sqrt(Math.max(0,1-ca*ca));
  let v=sub(pole,[u[0]*dot(pole,u),u[1]*dot(pole,u),u[2]*dot(pole,u)]);v=nrm(v);
  const E=add(add(S,u,a*ca),v,a*sa),T=add(S,u,dc);
  frame(bw(ub),S,nrm(sub(E,S)),pole);const fd=nrm(sub(T,E));frame(bw(fb),E,fd,pole);
  frame(bw(hb),T,handDir||fd,handUp||pole);}
 function zero(){RX.fill(0);RY.fill(0);RZ.fill(0);ROOT.x=ROOT.y=ROOT.z=ROOT.rx=ROOT.rz=ROOT.lx=ROOT.lz=0;ROOT.yaw=0;}
 /* ---------- animation ----------
    Gait comes from keyframed joint curves (shaped on human walking/running data), with the pelvis
    height solved from whichever leg is planted and the cycle advanced by distance travelled, so feet
    stay put on the ground. Everything secondary (lean, head lag, loose arms, hit reactions, recoil,
    the lantern) runs on damped springs kept per character, and states blend instead of snapping. */
 const D=Math.PI/180,lerp=(a,b,t)=>a+(b-a)*t,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=x=>x*x*(3-2*x),hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
 const eOut=x=>1-(1-x)*(1-x),eIn=x=>x*x,eIO=x=>x<.5?2*x*x:1-2*(1-x)*(1-x),seg=(x,a,b)=>cl((x-a)/(b-a),0,1),bell=(x,a,b)=>Math.sin(Math.PI*seg(x,a,b));
 function nz(x){const i=Math.floor(x),f=x-i;return lerp(hsh(i),hsh(i+1),f*f*(3-2*f))*2-1;}
 function crv(k,p){p=((p%1)+1)%1;const n=k.length,x=p*n,i=Math.floor(x),f=x-i,a=k[(i-1+n)%n],b=k[i],c=k[(i+1)%n],d=k[(i+2)%n];
  return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);}
 // joint curves in degrees, 8 keys per cycle, phase 0 = left heel strike. st = stance fraction
 const GAIT={
  walk:{hip:[24,18,8,-2,-12,-6,14,26],knee:[4,16,10,5,12,40,58,22],ank:[0,-6,4,9,4,-16,-4,2],st:.6,arm:17,elb:14,pel:[5,3,1.6,.018]},
  run:{hip:[34,22,6,-14,-22,6,38,46],knee:[22,38,24,14,30,88,104,52],ank:[6,12,0,-22,-8,6,10,8],st:.38,arm:38,elb:82,pel:[8,4,2.5,.02]},
  shamble:{hip:[17,14,7,0,-8,-6,4,13],knee:[12,22,17,12,14,27,36,18],ank:[-2,-5,2,6,2,-6,-7,-3],st:.64,arm:9,elb:22,pel:[7,6,4,.035]},
  stomp:{hip:[22,15,5,-4,-12,-4,18,26],knee:[8,26,14,8,14,36,52,20],ank:[-4,-8,4,10,4,-14,-6,0],st:.6,arm:22,elb:30,pel:[9,5,3,.03]},
  waddle:{hip:[12,9,4,-1,-7,-4,6,11],knee:[8,15,10,7,9,20,26,12],ank:[-2,-3,2,5,2,-5,-4,-2],st:.66,arm:8,elb:30,pel:[6,9,7,.06]}};
 const gv=(g,key,p,g2,w)=>{const a=crv(GAIT[g][key],p);return g2&&w>0?lerp(a,crv(GAIT[g2][key],p),w):a;};
 const gp=(g,key,g2,w)=>{const a=GAIT[g][key];if(!g2||!(w>0))return a;const b=GAIT[g2][key];return Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],w)):lerp(a,b,w);};
 // cycle length that keeps the planted foot still: how far it slides back during stance, per stance fraction
 function strideL(m,g){const c=m._L||(m._L={});if(c[g])return c[g];const th=m.q.th,sn=m.q.sn,G=GAIT[g],fz=p=>{const h=crv(G.hip,p)*D,k=crv(G.knee,p)*D;return th*Math.sin(h)+sn*Math.sin(h-k);};
  return c[g]=Math.max(.25,(fz(0)-fz(G.st))/G.st);}
 /* ---------- springs & per-character state ---------- */
 const AN=new WeakMap();
 function stateFor(k){let s=AN.get(k);if(!s){s={at:Math.random()*20};AN.set(k,s);}return s;}
 function spr(s,k,tg,K,Z,dt){const v=k+'_v';let x=s[k]??tg,vv=s[v]||0;if(dt>0){const n=dt>.018?3:1,h=dt/n,c=2*Z*Math.sqrt(K);for(let i=0;i<n;i++){vv+=(K*(tg-x)-c*vv)*h;x+=vv*h;}}s[k]=x;s[v]=vv;return x;}
 const sprA=(s,k,tg,K,Z,dt)=>{const c=s[k]??tg;return spr(s,k,c+wrapA(tg-c),K,Z,dt);};
 const kick=(s,k,v)=>{s[k+'_v']=(s[k+'_v']||0)+v;};
 function motion(st,sp,S){const dt=sp.frozen?0:Math.min(.05,Math.max(sp.dt||1/60,1e-3));st.dt=dt;st.at+=dt;
  if(sp.wx===undefined){st.dist=0;st.spd=0;st.aF=st.aL=0;return;}
  const dx=st.wx===undefined?0:sp.wx-st.wx,dy=st.wy===undefined?0:sp.wy-st.wy;st.wx=sp.wx;st.wy=sp.wy;
  let gx=dx/S,gz=dy/(S*SPH);if(Math.hypot(gx,gz)>.7)gx=gz=0;st.dist=Math.hypot(gx,gz);
  if(dt>0){const k=Math.min(1,dt*10);const vx=lerp(st.vx||0,gx/dt,k),vz=lerp(st.vz||0,gz/dt,k);const ax=(vx-(st.vx||0))/dt,az=(vz-(st.vz||0))/dt;st.vx=vx;st.vz=vz;
   st.ax=lerp(st.ax||0,ax,Math.min(1,dt*6));st.az=lerp(st.az||0,az,Math.min(1,dt*6));}
  st.spd=Math.hypot(st.vx||0,st.vz||0);}
 // body-relative acceleration for lean and inertia
 function bodyAcc(st,yaw){const s=Math.sin(yaw),c=Math.cos(yaw);st.aF=(st.ax||0)*s+(st.az||0)*c;st.aL=(st.ax||0)*c-(st.az||0)*s;}
 /* ---------- locomotion ---------- */
 function locomote(m,st,g,g2,w,amp,o={}){
  const th=m.q.th,sn=m.q.sn,ph=st.ph||0,P=gp(g,'pel',g2,w);let hL=0,hR=0;
  for(const [T,Sn,F,off,side] of [[13,14,15,0,1],[16,17,18,.5,-1]]){const p=ph+off,lame=o.limp&&side===o.limpSide;
   let h=gv(g,'hip',p,g2,w)*amp,k=gv(g,'knee',p,g2,w)*amp,a=gv(g,'ank',p,g2,w)*amp;
   if(lame){h*=.62;k=k*.35+6;a=a*.4-8;RY[T]+=side*.3;}
   h+=o.crouch||0;k+=(o.crouch||0)*1.9;a-=(o.crouch||0)*.9;
   RX[T]+=-h*D;RX[Sn]+=k*D;RX[F]+=-a*D;RZ[T]+=side*(o.wide||0);
   const hd=h*D,kd=k*D,ht=th*Math.cos(hd)+sn*Math.cos(hd-kd);if(side>0)hL=ht;else hR=ht;}
  // pelvis rides on the planted leg: this is where the bob and the heel-strike drop come from
  ROOT.y-=th+sn-Math.max(hL,hR);
  const c2=Math.cos(2*Math.PI*ph),s2=Math.sin(2*Math.PI*ph),A=amp;
  RY[1]+=-P[0]*D*c2*A;RZ[1]+=P[1]*D*s2*A;RZ[13]-=P[1]*D*s2*A;RZ[16]-=P[1]*D*s2*A;ROOT.lx+=P[3]*s2*A*(o.sway||1);
  RY[3]+=P[0]*D*1.5*c2*A;RZ[3]-=P[2]*D*s2*A;RZ[2]-=P[2]*D*.5*s2*A;
  // arms swing against the legs, a touch late like a pendulum
  const pa=ph-.06,arm=gp(g,'arm',g2,w)*D*A*(o.armK??1),elb=gp(g,'elb',g2,w)*D;
  if(!o.noArms){const sw=Math.cos(2*Math.PI*pa);RX[7]+=sw*arm;RX[10]-=sw*arm;RX[8]-=elb*(.55+.45*Math.max(0,-sw))*(o.elbK??1);RX[11]-=elb*(.55+.45*Math.max(0,sw))*(o.elbK??1);}
  // heel strikes jolt the springs (head nod, arm bounce)
  const half=Math.floor(ph*2);if(st.hs!==undefined&&half!==st.hs&&amp>.2){kick(st,'hdP',(o.jolt??1)*1.2*amp);kick(st,'arL',.9*amp);kick(st,'arR',.9*amp);kick(st,'gY',-.15*amp);}st.hs=half;}
 /* ---------- zombies ---------- */
 const Z_={walker:{g:'shamble',lean:.3,crouch:6,head:.18},runner:{g:'run',lean:.42,crouch:4,head:-.05},screamer:{g:'shamble',g2:'run',w:.45,lean:.38,crouch:8,head:.05},
  bloater:{g:'waddle',lean:-.08,crouch:6,head:.05,wide:.12,sway:1.3},brute:{g:'stomp',lean:.22,crouch:8,head:.1,wide:.08},boss:{g:'stomp',lean:.34,crouch:10,head:.12,wide:.1},warden:{g:'walk',lean:.03,crouch:2,head:.02}};
 function poseZombie(sp,m,st){const k=sp.kind,s=sp.seed,dt=st.dt,t=st.at,Zc=Z_[k]||Z_.walker,yaw=ROOT.yaw;bodyAcc(st,yaw);
  const L=strideL(m,Zc.g)*(Zc.g2?1-Zc.w:1)+(Zc.g2?strideL(m,Zc.g2)*Zc.w:0);
  const walking=sp.mode==='walk'&&!(sp.atk>=0);
  st.mv=spr(st,'mv',walking?cl(st.spd/(k==='runner'?1.8:.45),0,1):0,40,1,dt);
  // uneven, lurching cadence for the shamblers
  const irr=Zc.g==='shamble'?1+.3*nz(t*.8+s*17):1;st.ph=(st.ph??s*3)+st.dist/L*irr;
  const limp=sp.limp||(k==='walker'&&s>.6),limpSide=s>.8?1:-1;
  locomote(m,st,Zc.g,Zc.g2,Zc.w||0,st.mv,{limp,limpSide,crouch:Zc.crouch*(1-.4*st.mv),wide:Zc.wide,sway:Zc.sway,noArms:k==='walker'||k==='screamer'||k==='warden',armK:k==='bloater'?.5:1.3,jolt:k==='brute'||k==='boss'?1.8:1});
  // posture, idle sway and lean from inertia
  const lean=Zc.lean+(k==='walker'?(s-.5)*.2:0),breathe=Math.sin(t*1.7+s*6)*.025;
  const lp=spr(st,'lnP',cl(st.aF*.05,-.3,.3),70,.55,dt),lr=spr(st,'lnR',cl(-st.aL*.045,-.35,.35),70,.55,dt);
  RX[2]+=lean*.45+lp*.5+breathe;RX[3]+=lean*.55+lp*.5;RZ[2]+=lr*.5;RZ[3]+=lr*.5;
  if(st.mv<.6){const id=1-st.mv;RZ[1]+=nz(t*.35+s*9)*.05*id;ROOT.lx+=nz(t*.3+s*7)*.03*id;RX[3]+=nz(t*.5+s*3)*.06*id;}
  // hit reactions: an impulse pushed along the bullet, then the springs settle it with overshoot
  if(sp.hits!==undefined){if(st.hits!==undefined&&sp.hits>st.hits){const hy=yawOf(sp.hitDir||0)-yaw,f=Math.cos(hy),sd=Math.sin(hy),mag=k==='brute'||k==='boss'?.5:1;
    kick(st,'hP',f*2.6*mag);kick(st,'hR',-sd*2.2*mag);kick(st,'hdP',f*3.6*mag);kick(st,'hdR',-sd*3.2*mag);kick(st,'arL',-f*2.4*mag);kick(st,'arR',-f*2.4*mag);if(Math.abs(f)>.3)kick(st,'stg',f*.55*mag);
    for(const q of ['hP_v','hR_v','hdP_v','hdR_v','stg_v'])st[q]=cl(st[q],-7,7);}st.hits=sp.hits;}
  const hP=spr(st,'hP',0,95,.32,dt),hR=spr(st,'hR',0,95,.32,dt),stg=spr(st,'stg',0,60,.6,dt);
  RX[2]+=hP*.4;RX[3]+=hP*.6;RZ[3]+=hR;ROOT.lz+=stg;
  // twitches: sudden jerks on screamers (and now and then on the others)
  const twitchy=k==='screamer'?.55:k==='walker'?.9:2;const jr=nz(t*2.1+s*31);if(jr>twitchy&&!st.jk){st.jk=1;const d=hsh(t*7)>.5?1:-1;kick(st,'hdR',d*9);kick(st,'hdY',-d*7);kick(st,'arL',d*6);kick(st,'arR',-d*5);}else if(jr<twitchy-.25)st.jk=0;
  // head: lolls and lags behind the body, tracks the player
  const look=sp.look!==undefined?cl(wrapA(yawOf(sp.look)-yaw),-.9,.9):0;
  const hdP=spr(st,'hdP',Zc.head+nz(t*.33+s*5)*.12,k==='walker'?45:70,.3,dt),hdR=spr(st,'hdR',(k==='walker'?(s-.5)*.6:0)+nz(t*.4+s*11)*.2,40,.3,dt),hdY=spr(st,'hdY',look*.8+nz(t*.27+s*2)*.15,55,.45,dt);
  RX[4]+=hdP*.4-lean*.5;RX[5]+=hdP*.6-lean*.25;RZ[5]+=hdR;RY[5]+=hdY;RY[4]+=hdY*.3;
  RX[6]+=.08+Math.max(0,nz(t*1.1+s*4))*.32+(k==='screamer'?.5+nz(t*9)*.15:k==='boss'?.25:0);
  // arms
  const arL=spr(st,'arL',cl(st.aF*.06,-.4,.4),k==='brute'||k==='boss'?35:45,.22,dt),arR=spr(st,'arR',cl(st.aF*.06,-.4,.4),k==='brute'||k==='boss'?35:45,.22,dt);
  const cyc=Math.cos(2*Math.PI*((st.ph||0)-.06))*st.mv;
  if(k==='walker'){for(const [u,f,h,sx,i,ar] of [[7,8,9,1,0,arL],[10,11,12,-1,1,arR]]){const up=(sp.reach>>i)&1;
    if(up){RX[u]+=-1.22+nz(t*.6+s*7+i*3)*.16+ar+sx*cyc*.07;RX[f]+=-.32+nz(t*.9+i*5+s)*.2;RZ[u]+=sx*(.08+nz(t*.45+i)*.08);RX[h]+=.45+Math.max(0,nz(t*1.4+i*9))*.5;RZ[h]+=sx*.15;}
    else{RX[u]+=sx*cyc*.18+ar*.9+.06;RX[f]+=-.22-Math.max(0,sx*cyc)*.2;RZ[u]+=sx*(.1+Math.abs(ar)*.1);RZ[h]+=sx*.25;RX[h]+=.2;}}}
  else if(k==='runner'){RX[7]+=arL*.6;RX[10]+=arR*.6;RX[8]-=.25;RX[11]-=.25;RZ[7]+=.12;RZ[10]-=.12;RX[9]+=.4;RX[12]+=.4;}
  else if(k==='screamer'){for(const [u,f,sx,ar] of [[7,8,1,arL],[10,11,-1,arR]]){RX[u]+=-1.45+ar+nz(t*1.2+sx*4)*.2+sx*cyc*.12;RZ[u]+=sx*(.55+nz(t*.8+sx)*.15);RX[f]+=-.18;RX[f+1]+=.5;}}
  else if(k==='bloater'){for(const [u,f,sx,ar] of [[7,8,1,arL],[10,11,-1,arR]]){RZ[u]+=sx*(.55+.08*Math.sin(2*Math.PI*st.ph));RX[u]+=-.3+ar*.7;RX[f]+=-.45;}}
  else if(k==='brute'||k==='boss'){for(const [u,f,sx,ar] of [[7,8,1,arL],[10,11,-1,arR]]){RZ[u]+=sx*(k==='boss'?.24:.2);RX[u]+=-.12+ar*.8;RX[f]+=-.35;RY[u]+=sx*.18;}}
  else if(k==='warden'){RX[7]+=cyc*.3+arL*.6+.04;RX[8]-=.18;RZ[7]+=.08;RX[10]+=-.78+arR*.3;RX[11]+=-.6;RZ[10]+=-.12;}
  if(sp.charge>0){st.chg=spr(st,'chg',1,60,.8,dt);}else st.chg=spr(st,'chg',0,30,.8,dt);
  if(st.chg>.01){const c=st.chg;RX[2]+=.25*c;RX[3]+=.3*c;RX[7]+=.5*c;RX[10]+=.5*c;RX[5]-=.3*c;}
  // windows, vaults and climbing out of the ground
  const tearW=spr(st,'tw',sp.mode==='tear'?1:0,50,.9,dt);
  if(tearW>.01){const cyc2=t*1.25+s,ph2=cyc2-Math.floor(cyc2),yank=ph2<.55?eOut(ph2/.55):1-eIO((ph2-.55)/.45),alt=Math.floor(cyc2)%2?1:-1;
   for(const [u,f,sx] of [[7,8,1],[10,11,-1]]){const lead=sx===alt?1:.6;RX[u]=lerp(RX[u],-1.55+yank*.55*lead,tearW);RX[f]=lerp(RX[f],-.25-yank*.9*lead,tearW);RZ[u]=lerp(RZ[u],sx*.12,tearW);}
   RX[2]+=(.3-yank*.38)*tearW;RX[3]+=(.25-yank*.3)*tearW;ROOT.lz+=(.06-yank*.1)*tearW;RZ[3]+=alt*yank*.12*tearW;}
  if(sp.mode==='vault'){const fl=nz(t*6);RX[13]=-1.25+fl*.15;RX[16]=-.9-fl*.15;RX[14]=1.7;RX[17]=1.4;RX[7]=-1.9+fl*.3;RX[10]=-1.7-fl*.3;RX[3]+=.35;RX[2]+=.2;}
  if(sp.mode==='emerge'){const u=cl(sp.eu||0,0,1);
   const a1=1-seg(u,.35,.55),a2=bell(u,.3,.85);
   for(const [uu,f,sx,i] of [[7,8,1,0],[10,11,-1,1]]){const cl2=nz(t*5+i*7);RX[uu]=lerp(-2.7+cl2*.35,-1.05+cl2*.12,1-a1)*(1-seg(u,.85,1))+RX[uu]*seg(u,.85,1);RZ[uu]=sx*lerp(.3,.45,a2);RX[f]=lerp(-.5+cl2*.4,-.1,1-a1);}
   RX[2]+=.45*a2;RX[3]+=.4*a2;RX[5]-=.5*a2;RZ[3]+=nz(t*7)*.15*(1-u);}
  // attacks: wind-up, a fast strike, follow-through, recovery; four variations
  if(sp.atk>=0){const a=cl(sp.atk,0,1);if(st.la===undefined||sp.atk<st.la-.05||st.la<0)st.av=Math.floor(hsh(t*13+s*7)*4)%4;st.la=sp.atk;
   const w=a<.12?eOut(a/.12):a<.6?1:1-eIO((a-.6)/.4),u2=a<.2?0:a<.34?eIn((a-.2)/.14):1,v=st.av,mir=v===1?-1:1;
   const ST=(i,val)=>{RX[i]=lerp(RX[i],val,w);},SZ=(i,val)=>{RZ[i]=lerp(RZ[i],val,w);},SY=(i,val)=>{RY[i]=lerp(RY[i],val,w);};
   if(v<2){const A=mir>0?10:7,B=mir>0?11:8,O=mir>0?7:10;ST(A,lerp(-2.4,-.45,u2));SZ(A,-mir*lerp(.95,-.5,u2));SY(A,mir*lerp(.35,-.55,u2));ST(B,lerp(-1.3,-.15,u2));ST(O,-1.05);ST(O+1,-.4);
    RY[3]+=mir*lerp(-.42,.55,u2)*w;RY[2]+=mir*lerp(-.2,.25,u2)*w;RX[3]+=lerp(-.12,.4,u2)*w;RX[5]+=lerp(-.2,.2,u2)*w;}
   else if(v===2){for(const [A,B,sx] of [[7,8,1],[10,11,-1]]){ST(A,lerp(-2.85,-.65,u2));SZ(A,sx*.18);ST(B,lerp(-.7,-.12,u2));}RX[2]+=lerp(-.22,.3,u2)*w;RX[3]+=lerp(-.25,.5,u2)*w;RX[5]+=lerp(-.35,.3,u2)*w;}
   else{for(const [A,B,sx] of [[7,8,1],[10,11,-1]]){ST(A,lerp(-1.25,-1.62,u2));SZ(A,sx*lerp(.55,.12,u2));ST(B,lerp(-.85,-.3,u2));}RX[4]+=lerp(-.25,.55,u2)*w;RX[5]+=lerp(-.3,.25,u2)*w;RX[6]+=lerp(.25,.95,u2)*w;RX[3]+=lerp(-.1,.45,u2)*w;}
   RX[6]+=.4*w;ROOT.lz+=.14*u2*w;RX[13]+=-.25*u2*w;RX[14]+=.35*u2*w;}
 }
 // lantern on the warden: a pendulum driven by his steps and turns
 function lanternPose(st,yaw){const dt=st.dt,lp=spr(st,'lp',cl(-(st.aF||0)*.06,-.6,.6),22,.12,dt),lr=spr(st,'lr',cl((st.aL||0)*.06,-.6,.6),22,.12,dt);
  if(st.hs!==st.lhs){kick(st,'lp',.25*(st.mv||0));st.lhs=st.hs;}const hb=bw(12);eul(PROP[0],lp,yaw,lr,0,0,0);const p=xf(hb,0,-.12,0);PROP[0][12]=p[0];PROP[0][13]=p[1];PROP[0][14]=p[2];}
 /* ---------- deaths: three kinds, picked by the zombie's seed; k runs 0..1 ---------- */
 function poseDead(sp,k){const s=sp.seed,side=sp.side||1,type=Math.floor(s*30)%3,r1=hsh(s*7.7),r2=hsh(s*3.1),ag=x=>Math.exp(-x*6)*Math.sin(x*20);
  if(type===0){ // shot back: torso snaps back, arms thrown forward, sits into the fall, slaps down and settles
   const rec=eOut(seg(k,0,.18))*(1-seg(k,.18,.5)),fall=eIn(seg(k,.14,.58)),land=seg(k,.58,1),bo=k>.58?ag(land):0;
   RX[2]=-.3*rec+.1*fall;RX[3]=-.35*rec+.05*fall;RX[4]=-.3*rec;RX[5]=-.55*rec+(.2+r1*.3)*fall+bo*.4;RY[5]=(r2-.5)*1.6*seg(k,.4,.9);RX[6]=.15+.35*fall;
   // arms: thrown forward and up by the hit, trail overhead as he goes down, flop out on landing
   const up=bell(k,0,.62),fl=eOut(land);RX[7]=-1.1*up-lerp(.15,2.75,r1)*fl-.15*(1-fl);RZ[7]=.25+.25*up+lerp(1.15,.25,r1)*fl;RX[8]=-.9*up-.25*fl;
   RX[10]=-.8*up-lerp(.15,2.6,r2)*fl-.15*(1-fl);RZ[10]=-.25-.2*up-lerp(1.05,.3,r2)*fl;RX[11]=-1.1*up-.4*fl;
   RX[7]+=bo*.6;RX[10]-=bo*.5;
   // legs: a step back, knees give, then slide straight; one knee stays up
   RX[13]=-.25*rec-.55*bell(k,.12,.62)-.1*land;RX[14]=.35*rec+.85*bell(k,.12,.62)+.08;
   RX[16]=.25*rec-.45*bell(k,.12,.62)-(r1>.5?.55:.08)*land;RX[17]=.2*rec+.75*bell(k,.12,.62)+(r1>.5?1.0:.1)*land;RZ[13]=.1*land;RZ[16]=-.16*land;
   ROOT.lz=-.18*seg(k,0,.3);ROOT.rx=-Math.PI/2*.985*fall+bo*.06;ROOT.y=.13*fall+Math.abs(bo)*.035;ROOT.rz=side*.12*fall;}
  else if(type===1){ // legs go: drops to the knees, sways, folds forward onto the face
   const kn=eOut(seg(k,0,.3)),sway=bell(k,.25,.45),top=eIn(seg(k,.38,.75)),land=seg(k,.75,1),bo=k>.75?ag(land):0;
   RX[13]=RX[16]=-1.4*kn*(1-top)-.08*top;RX[14]=RX[17]=2.05*kn*(1-top)+.3*top;RX[15]=RX[18]=-.7*kn*(1-top);RZ[16]=-.1*top;RZ[13]=.06*top;
   RX[2]=.3*kn+.1*sway;RX[3]=.4*kn-.15*top;RX[4]=.2*kn;RX[5]=.4*kn-.5*top+bo*.3;RY[5]=side*(.6+r1*.5)*top;RZ[3]=side*.15*sway;
   RX[7]=.2*kn-(1.6+r2*.8)*top;RZ[7]=.25+.3*top;RX[8]=-.4-.4*top;RX[10]=.15*kn+.35*top;RZ[10]=-.2-.2*top;RX[11]=-.5;
   ROOT.y=-.5*kn*(1-top)+.12*top+Math.abs(bo)*.03;ROOT.lz=.08*kn+.06*top;ROOT.rx=Math.PI/2*.97*top+bo*.05;}
  else{ // spun by the hit: twists, legs buckle, drops on the side and curls
   const tw=eOut(seg(k,0,.36)),fall=eIn(seg(k,.28,.72)),land=seg(k,.72,1),bo=k>.72?ag(land):0;
   ROOT.yaw+=side*(1.1+r1*.5)*tw;RY[3]=-side*.45*tw*(1-fall);RZ[3]=side*.25*tw;RX[5]=-.3*tw+.35*fall+bo*.3;RY[5]=-side*.5*fall;
   const lead=side>0?7:10,trail=side>0?10:7,ls=side>0?1:-1;
   RX[lead]=-.9*tw-.6*fall;RZ[lead]=ls*(-.5*tw*(1-fall)+.2);RX[lead+1]=-1.2*tw;RX[trail]=.5*tw-1.2*fall;RZ[trail]=-ls*(.6*tw*(1-fall)+.15);RX[trail+1]=-.6-.4*fall;
   RX[13]=-.2*tw-.9*fall;RX[14]=.5*tw+1.1*fall;RX[16]=-.45*fall;RX[17]=.45*tw+1.35*fall;
   ROOT.rz=side*Math.PI/2*.96*fall+bo*.05;ROOT.y=.19*fall+Math.abs(bo)*.03;ROOT.lz=-.06*tw;}}
 function poseFly(sp,st){const t=st.at,s=sp.seed;for(const [u,f,sx,i] of [[7,8,1,0],[10,11,-1,1]]){RZ[u]=sx*(1.2+nz(t*4+i*5)*.6);RX[u]=nz(t*3.3+i*2)*1.2;RX[f]=-.4-Math.abs(nz(t*5+i))*.9;}
  RX[13]=-.6+nz(t*3.1)*.8;RX[16]=-.2+nz(t*2.7+4)*.8;RX[14]=.6+Math.abs(nz(t*4.1))*.9;RX[17]=.6+Math.abs(nz(t*3.6+2))*.9;RX[3]=-.3+nz(t*2)*.3;RX[5]=-.4+nz(t*3+1)*.5;RZ[5]=(s-.5)+nz(t*2.5)*.4;RX[6]=.6;}
 /* ---------- the player ---------- */
 const GRIP={pistol:[.035,0,.02],smg:[0,.0,.2],rifle:[0,.0,.3],shotgun:[0,.0,.31],sniper:[0,.0,.33],launcher:[0,-.01,.26],wonder:[0,-.01,.17]};
 const KICK={pistol:.75,smg:.45,rifle:.8,shotgun:1.7,sniper:1.9,launcher:1.5,wonder:1.1};
 function posePlayer(sp,m,st){const dt=st.dt,t=st.at,aimY=yawOf(sp.aim);
  // chest snaps to the aim, hips follow the travel direction more lazily
  const moving=st.spd>.35,mvY=moving?Math.atan2(st.vx,st.vz):(st.mvY??aimY);st.mvY=mvY;
  const sprint=sp.sprint&&moving;const sw=cl(spr(st,'spw',sprint?1:0,65,1,dt),0,1);
  const aY=sprA(st,'aY',sprint?mvY:aimY,sprint?95:280,1,dt);
  let rel=wrapA(mvY-aY); // continuous backward and lateral gait, without flipping phase at a sharp angle
  const dir=Math.cos(rel),side=Math.sin(rel);
  st.mv=cl(spr(st,'mv',cl(st.spd/2.8,0,1),48,1,dt),0,1);
  const hY=sprA(st,'hY',aY+side*.62*st.mv*(1-sw),110,1,dt);ROOT.yaw=hY;bodyAcc(st,hY);
  const gb=sw,L=lerp(strideL(m,'walk'),strideL(m,'run'),gb);
  // World units intentionally move faster than a life-size figure. Bound cadence to human steps,
  // preserving distance-driven phase and smooth acceleration rather than spinning the legs.
  st.ph=(st.ph||0)+Math.min(st.dist/L,dt*lerp(1.65,2.55,gb))*st.mv;
  const gaitDir=lerp(dir,1,sw),lateral=side*(1-sw);
  locomote(m,st,'walk','run',gb,st.mv,{noArms:true,crouch:2+2*sw,jolt:.32});
  for(const [th,sn,off,sign] of [[13,14,0,1],[16,17,.5,-1]]){
   RX[th]*=gaitDir;RX[sn]*=lerp(.5,1,Math.abs(gaitDir));
   RZ[th]+=lateral*Math.sin(2*Math.PI*(st.ph+off))*.20*st.mv+sign*.035;
  }
  const tw=wrapA(aY-hY);RY[2]+=tw*.35;RY[3]+=tw*.45;RY[5]+=tw*.2-(RY[1]+RY[3])*.5;
  RY[3]*=.8; // keep upper body steady relative to the sight line
  // posture, breathing, weight shift, lean from inertia
  const lp=spr(st,'lnP',cl(st.aF*.025,-.16,.16),55,1,dt),lr=spr(st,'lnR',cl(-st.aL*.022,-.18,.18),55,1,dt);
  const br=Math.sin(t*1.6)*(1-st.mv*.6);RX[2]+=.05+.2*sw+lp*.5+br*.012;RX[3]+=.04+.18*sw+lp*.5+br*.02;RZ[3]+=lr*.6;RZ[2]+=lr*.4;
  const idle=1-st.mv;ROOT.lx+=nz(t*.22)*.022*idle;RZ[1]+=nz(t*.22)*.04*idle;
  // hit and hurt reactions
  if(st.hp!==undefined&&sp.hp<st.hp-.5){const d=hsh(t)>.5?1:-1;kick(st,'hP',-5);kick(st,'hR',d*4);kick(st,'hdP',-6);}st.hp=sp.hp;
  const hP=spr(st,'hP',0,140,.4,dt),hR=spr(st,'hR',0,140,.4,dt),hdP=spr(st,'hdP',0,90,.45,dt);
  RX[3]+=hP*.5;RZ[3]+=hR*.5;RX[5]+=-.05+hdP*.5-.25*sw;RX[4]-=.05+.2*sw;
  if(sp.reload>0)RX[5]+=.32*bell(sp.reload,0,1);
  if(sp.prone>0){const k=sm(sp.prone);ROOT.rx=Math.PI/2*k*.97;ROOT.y=ROOT.y*(1-k)+.12*k;RX[5]-=1.1*k;RX[4]-=.3*k;for(const i of [13,14,15,16,17,18])RX[i]*=1-k;}
  fk2(m);
  // ---- gun: aim frame, bob with the steps, recoil spring, sprint carry, reload ----
  const g=sp.gun,tp=g?(g.ww?'wonder':g.type):'pistol',up=[0,1,0],H=sp.gunH+.19; // chest-height carry keeps both hand targets within arm reach
  if(st.shots===undefined)st.shots=sp.shots||0;if((sp.shots||0)>st.shots){const n=Math.min(3,sp.shots-st.shots),K=(KICK[tp]||.8)*(n>1?1.2:1);kick(st,'kz',-1.3*K);kick(st,'kp',-4*K);kick(st,'kr',(hsh(t*3)-.5)*3*K);kick(st,'hP',-1.4*K);kick(st,'gY',-.4*K);st.shots=sp.shots;}
  const kz=spr(st,'kz',0,420,.5,dt),kp=spr(st,'kp',0,380,.42,dt),kr=spr(st,'kr',0,300,.5,dt);
  const gY=spr(st,'gY',0,160,.4,dt),swayY=nz(t*.6)*.012*(1-st.mv*.5),swayP=nz(t*.5+9)*.01;
  const aim=aY+swayY,f=[Math.sin(aim),0,Math.cos(aim)],l=[Math.cos(aim),0,-Math.sin(aim)],bob=Math.cos(4*Math.PI*(st.ph||0))*.014*st.mv;
  let gy=aim,gpch=kp+swayP,gr=kr,G=tp==='pistol'?[f[0]*.38-l[0]*.04,H+.04,f[2]*.38-l[2]*.04]:[f[0]*.24-l[0]*.1,H,f[2]*.24-l[2]*.1];
  G=add(add(G,f,kz),[0,bob+gY*.02,0]);
  if(sw>.01){const bY=hY,Gs=[Math.sin(bY)*.22-Math.cos(bY)*.02,H-.12+bob,Math.cos(bY)*.22+Math.sin(bY)*.02];G=[lerp(G[0],Gs[0],sw),lerp(G[1],Gs[1],sw),lerp(G[2],Gs[2],sw)];gy+=wrapA(bY+.45-gy)*sw;gpch=lerp(gpch,-.38,sw);}
  const rl=sp.reload>0?sp.reload:0,rlw=cl(spr(st,'rlw',rl>0?1:0,85,1,dt),0,1);
  if(rlw>.01){const b=rlw*bell(rl,0,1);gr+=-.65*b;gpch+=-.3*b;G=add(add(G,[0,-.05*b,0]),f,-.07*b);}
  if(sp.knife>0){const a=sp.knife,kw=a<.85?1:1-(a-.85)/.15;gpch+=-.8*kw;G=add(G,[0,-.2*kw,0]);G=add(G,l,.12*kw);}
  if(sp.prone>0){const k=sm(sp.prone);G=add(G,[0,-H*k*.82,0]);G=add(G,f,.25*k);}
  if(sp.drink){const k=sm(Math.min(1,sp.drinkK*1.4));gy=aim;gpch=lerp(gpch,1.2,k);G=[lerp(G[0],-l[0]*.18,k),lerp(G[1],H-.28,k),lerp(G[2],-l[2]*.18,k)];}
  const GM=PROP[0];eul(GM,gpch,gy,gr,G[0],G[1],G[2]);
  const gx=v=>xf(GM,v[0],v[1],v[2]),gdir=nrm(xn(GM,0,0,1)),gup=nrm(xn(GM,0,1,0)),out=sx=>[l[0]*sx*.6,-.8,l[2]*sx*.6];
  if(g&&g.dual){const G2=PROP[1];eul(G2,gpch,aim,-gr,G[0]+l[0]*.26,G[1],G[2]+l[2]*.26);ik(m,10,11,12,gx([0,-.01,-.01]),add(out(-1),f,-.3),gdir,gup);ik(m,7,8,9,xf(G2,0,-.01,-.01),add(out(1),f,-.3),gdir,gup);return;}
  ik(m,10,11,12,add(gx([0,-.015,-.01]),gdir,-.05),add(out(-1),f,-.4),gdir,gup);
  if(sp.drink){const hd=bpos(5),k=sp.drinkK,lift=eOut(Math.min(1,k*1.6));const tgt=sp.thrown?add(add(hd,f,.55*eOut(sp.thrownK)),[0,.12*sp.thrownK,0]):add(add(hd,f,lerp(.3,.12,lift)),[0,lerp(-.38,-.03,lift),0]);
   RX[5]-=.35*lift*(sp.thrown?0:1);ik(m,7,8,9,tgt,out(1),nrm(add([0,1,0],f,-.6)),f);
   eul(PROP[1],-.3-1.7*lift,aim,0,0,0,0);const bp=xf(bw(9),0,-.09,.02);PROP[1][12]=bp[0];PROP[1][13]=bp[1];PROP[1][14]=bp[2];return;}
  if(sp.knife>0){const a=sp.knife,wind=a<.25?eOut(a/.25):1,cut=a<.25?0:a<.6?eIn((a-.25)/.35):1,rec=a>.75?eIO((a-.75)/.25):0;
   const ang=lerp(lerp(-.4,-1.5,wind),1.3,cut),r=.48+.1*cut,ht=H+.22-.15*cut+.1*rec;
   const tgt=[f[0]*r*Math.cos(ang)+l[0]*r*Math.sin(ang),ht,f[2]*r*Math.cos(ang)+l[2]*r*Math.sin(ang)];
   ik(m,7,8,9,tgt,out(1),nrm(sub(tgt,[0,H+.1,0])),up);const kd=nrm(sub(tgt,[0,H+.1,0]));frame(PROP[1],xf(bw(9),0,-.06,0),[-kd[0],-kd[1],-kd[2]],up);return;}
  // support hand: on the foregrip, or running a magazine change
  const gpnt=GRIP[tp]||GRIP.rifle;let tgt=gx(gpnt);
  if(rlw>.01&&rl>0){const well=gx([0,-.06,tp==='pistol'?.0:.1]),out2=gx([0,-.24,.04]),pouch=add(add([0,H-.18,0],l,.17),f,.12),r=rl;
   let p;if(tp==='shotgun'){const c=(r*3)%1,port=gx([0,-.03,.12]);p=r>.92?tgt:c<.5?[lerp(port[0],pouch[0],eIO(c/.5)),lerp(port[1],pouch[1],eIO(c/.5)),lerp(port[2],pouch[2],eIO(c/.5))]:[lerp(pouch[0],port[0],eIO((c-.5)/.5)),lerp(pouch[1],port[1],eIO((c-.5)/.5)),lerp(pouch[2],port[2],eIO((c-.5)/.5))];}
   else{const K=[[0,tgt],[.12,well],[.28,out2],[.46,pouch],[.6,out2],[.76,well],[.84,add(well,[0,.03,0])],[1,tgt]];let i=0;while(i<K.length-2&&r>K[i+1][0])i++;const u=eIO(seg(r,K[i][0],K[i+1][0])),A=K[i][1],B=K[i+1][1];p=[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)];}
   tgt=[lerp(tgt[0],p[0],rlw),lerp(tgt[1],p[1],rlw),lerp(tgt[2],p[2],rlw)];}
  ik(m,7,8,9,tgt,add(out(1),f,-.2),gdir,gup);}
 /* ---------- frame rendering ---------- */
 let list=[],need=0,scale=1,A2=null,a2x=null,used=[0,0];
 const KEY=[.35,.82,.62],KEYN=(()=>{const l=Math.hypot(...KEY);return KEY.map(v=>v/l);})();
 function begin(){list.length=0;TILE.clear();}
 function add_(key,sp){list.push([key,sp]);}
 function tileDims(sp){const H=sp.H,w=sp.wide||1;if(sp.mode==='dead'||sp.mode==='fly')return [H*3.1*Math.max(1,w*.8),H*2.3,H*1.55*Math.max(1,w*.8),H*1.3];if(sp.player)return [H*2.4,H*1.5,H*1.2,H*1.17];return [H*2*Math.max(1,w*.75),H*1.42,H*Math.max(1,w*.75),H*1.15];}
 function flush(devScale,L=list){if(!ok||!L.length)return;
  let s=Math.min(3,Math.max(.4,devScale));
  // shelf-pack; shrink the scale until everything fits a 2048 atlas
  let tiles,maxW=512;for(let tries=0;tries<10;tries++){let area=0;for(const [k,sp] of L){const d=tileDims(sp);area+=(d[0]*s+2)*(d[1]*s+2);}
   maxW=Math.max(AW,Math.min(2048,Math.pow(2,Math.ceil(Math.log2(Math.sqrt(area*1.3)||1)))),512);
   tiles=[];let x=1,y=1,row=0,fit=true;
   for(const [k,sp] of L){const [tw,th,ox,oy]=tileDims(sp),pw=Math.ceil(tw*s)+2,ph=Math.ceil(th*s)+2;if(x+pw>maxW){x=1;y+=row;row=0;}if(y+ph>2048||pw>maxW){fit=false;break;}tiles.push({k,sp,x,y,pw,ph,tw,th,ox,oy});x+=pw;row=Math.max(row,ph);}
   if(fit){need=y+row;break;}s*=.82;}
  scale=s;const nh=Math.min(2048,Math.ceil(need/128)*128);
  if(nh>AH||maxW>AW){AW=Math.max(AW,maxW);AH=Math.max(AH,nh);cv.width=AW;cv.height=AH;}
  gl.viewport(0,0,AW,AH);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const PRG=PRS[lite?1:0];U=PRG.u;gl.useProgram(PRG.p);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.enable(gl.SCISSOR_TEST);
  let lastMesh=null;
  for(const T of tiles){const sp=T.sp,m0=sp.mesh;if(!m0)continue;const m=(lite||T.ph<130)&&m0.lo?m0.lo:m0;m.sk=m0.sk;m.q=m0.q;
   zero();const st=stateFor(T.k);motion(st,sp,sp.H/(1.8*CP));
   if(sp.player)posePlayer(sp,m,st);else{ROOT.yaw=yawOf(sp.face);if(sp.mode==='dead')poseDead(sp,sp.k);else if(sp.mode==='fly')poseFly(sp,st);else poseZombie(sp,m,st);const by=ROOT.yaw;fk2(m);
    if(sp.kind==='warden')lanternPose(st,by);}
   BW.set(PROP[0],20*16);BW.set(PROP[1],21*16);
   for(let i=0;i<NB;i++){const b=i*16,o=i*12;PK[o]=BW[b];PK[o+1]=BW[b+4];PK[o+2]=BW[b+8];PK[o+3]=BW[b+12];PK[o+4]=BW[b+1];PK[o+5]=BW[b+5];PK[o+6]=BW[b+9];PK[o+7]=BW[b+13];PK[o+8]=BW[b+2];PK[o+9]=BW[b+6];PK[o+10]=BW[b+10];PK[o+11]=BW[b+14];}
   // projection for this tile: meters -> world px -> tile clip space
   const S=sp.H/(1.8*CP),tw=T.tw,th=T.th,ox=T.ox,oy=T.oy;
   VP.fill(0);VP[0]=2*S/tw;VP[5]=2*S*CP/th;VP[6]=-SPH/5;VP[9]=-2*S*SPH/th;VP[10]=-CP/5;VP[12]=2*ox/tw-1;VP[13]=1-2*oy/th;VP[15]=1;
   const vx=T.x,vy=AH-T.y-T.ph+2;gl.viewport(vx,vy,T.pw-2,T.ph-2);gl.scissor(vx,vy,T.pw-2,T.ph-2);
   gl.uniform4fv(U.uB,PK);gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform4fv(U.uM,sp.pal);
   const kd=sp.keyDir||KEYN;gl.uniform3f(U.uKey,kd[0],kd[1],kd[2]);const kc=sp.keyC||[1.05,.98,.9];gl.uniform3f(U.uKeyC,kc[0],kc[1],kc[2]);
   const rd=sp.rimDir||[-.4,.5,-.75];gl.uniform3f(U.uRimD,rd[0],rd[1],rd[2]);const rc=sp.rimC||[.45,.55,.75];gl.uniform3f(U.uRimC,rc[0],rc[1],rc[2]);
   const ti=sp.tint||[0,0,0,0];gl.uniform4f(U.uTint,ti[0],ti[1],ti[2],ti[3]);gl.uniform1f(U.uFlash,sp.flash||0);gl.uniform1f(U.uSeed,sp.seed*37.1);gl.uniform1f(U.uBlood,sp.blood||0);gl.uniform1f(U.uRot,sp.rot||0);gl.uniform1f(U.uGlow,sp.glow||0);gl.uniform1f(U.uWet,sp.wet||0);
   const draw=mm=>{if(mm!==lastMesh){gl.bindBuffer(gl.ARRAY_BUFFER,mm.vb);gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,36,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mm.ib);lastMesh=mm;}gl.drawElements(gl.TRIANGLES,mm.n,gl.UNSIGNED_SHORT,0);};
   draw(m);
   if(sp.player){const g=sp.gun;if(sp.drink){if(!sp.thrown)draw(GUNS.bottle[1]);}else if(sp.knife>0)draw(GUNS.knife[1]);
    if(g){const gm=GUNS[g.ww?'wonder':g.type]||GUNS.pistol;draw(gm[0]);if(g.dual)draw(GUNS.pistol[1]);}}
   // eye anchors (world px offsets from the feet), for the glow pass
   let eyes=null;if(sp.eyes){const hb=bw(5),hs=m.q.head;eyes=[];for(const sx of [1,-1]){const p=xf(hb,sx*.034*hs,.112*hs,.09*hs);const fz=dot(nrm(xn(hb,0,0,1)),[0,SPH,CP]);if(fz>-.15)eyes.push(p[0]*S,(p[2]*SPH-p[1]*CP)*S);}}
   let muz=null;if(sp.player&&sp.gun){const g=sp.gun,len={pistol:.16,smg:.31,rifle:.61,shotgun:.63,sniper:.73,launcher:.37,wonder:.33}[g.ww?'wonder':g.type]||.3,p=xf(PROP[0],0,.04,len);muz=[p[0]*S,(p[2]*SPH-p[1]*CP)*S];}
   TILE.set(T.k,{sx:T.x,sy:T.y,sw:T.pw-2,sh:T.ph-2,ox,oy,tw,th,eyes,muz});}
  gl.disable(gl.SCISSOR_TEST);
  // one copy per frame into a 2D canvas: every tile is then drawn from it, so the browser never reads WebGL back per sprite
  if(!A2){A2=document.createElement('canvas');a2x=A2.getContext('2d');}
  const uw=Math.min(AW,Math.ceil(Math.max(...tiles.map(t=>t.x+t.pw),8))),uh=Math.min(AH,Math.ceil(need));
  if(A2.width<uw||A2.height<uh){A2.width=Math.max(A2.width,AW);A2.height=Math.max(A2.height,AH);}
  a2x.clearRect(0,0,uw,uh);a2x.drawImage(cv,0,0,uw,uh,0,0,uw,uh);}
 const SNAP=document.createElement('canvas'),snx=SNAP.getContext('2d'),SK={};
 function snap(sp,sc){if(!ok)return null;const keep=new Map(TILE);TILE.clear();flush(sc,[[SK,sp]]);const t=TILE.get(SK);TILE.clear();for(const [k,v] of keep)TILE.set(k,v);if(!t)return null;
  if(SNAP.width<t.sw||SNAP.height<t.sh){SNAP.width=Math.max(SNAP.width,t.sw);SNAP.height=Math.max(SNAP.height,t.sh);}snx.clearRect(0,0,SNAP.width,SNAP.height);snx.drawImage(cv,t.sx,t.sy,t.sw,t.sh,0,0,t.sw,t.sh);return {c:SNAP,w:t.sw,h:t.sh,ox:t.ox,oy:t.oy,tw:t.tw,th:t.th};}
 const CYC={walker:1.25,runner:2.2,screamer:1.9,bloater:.95,brute:1.35,boss:1.45,warden:1.15};
 function draw(c,key,x,y){const t=TILE.get(key);if(!t)return null;c.drawImage(A2||cv,t.sx,t.sy,t.sw,t.sh,x-t.ox,y-t.oy,t.tw,t.th);return t;}
 return {forget:k=>AN.delete(k),init,begin,add:add_,flush,draw,snap,palFor,yawOf,rgb:hex,cycle:k=>CYC[k]||1.25,get failed(){return failed;},get ok(){return ok;},set lite(v){lite=!!v;},get canvas(){return cv;},MESH,CP,SPH,TILE,get scale(){return scale;}};
})();


const ZH={walker:57,runner:55,screamer:53,bloater:55,brute:69,boss:96,warden:74};
export function zCfg(z){
 const k=z.kind,st=[];for(let i=0;i<5;i++)st.push({x:rand(-.8,.8),y:rand(.1,.95),r:rand(1.4,3.4)});
 return {h:ZH[k]||50,wide:k==='bloater'?1.45:k==='brute'?1.45:k==='boss'?1.7:k==='warden'?1.3:k==='screamer'?.78:1,
  lean:k==='screamer'?9:k==='runner'?7:k==='brute'?3:k==='boss'?6:k==='warden'?2:5,limp:k==='walker'&&Math.random()<.6,stride:k==='screamer'?10:k==='runner'?9:k==='bloater'?4.5:k==='boss'?6:7,
  cloth:k==='screamer'?'#6a3a32':z.cloth,pants:pick(['#2b2a26','#2f3338','#3a3026','#25221f','#33302a']),boots:'#16130f',skin:z.skin,stains:st,kind:k,coat:k==='warden',
  eye:k==='screamer'?'#ff3b1f':k==='boss'?'#ff5a6e':k==='warden'?'#ffcf6a':null,headS:k==='brute'?.85:k==='boss'?.8:1,hair:pick(['#1d1610','#2a2118','#3b3027','#141414'])};
}
export const PCFG={h:60,wide:1.05,lean:1,stride:7.5,cloth:'#3d3529',pants:'#23211d',boots:'#141210',skin:'#c9a27e',coat:true,player:true,headS:1};
// Draws an upright character in a 3/4 top-down view, origin at the feet.
export function drawBiped(c,o){
 const H=o.h,k=H/50,f=o.face,fx=Math.cos(f),fy=Math.sin(f),s=Math.abs(fx),flip=fx<0?-1:1,mv=o.mv,ph=o.ph;
 const bob=-Math.abs(Math.sin(ph))*1.6*k*mv,lean=(o.lean||0)*k*(.4+.6*s),tw=k*(6+3.6*(1-s))*(o.wide||1);
 const hipY=-.46*H,shY=-.8*H+bob,A=(o.stride||7)*k*mv;
 c.save();c.translate(o.x,o.y);
 if(!o.noShadow){c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,1,tw*1.35+5,4.5*k+2,0,0,7);c.fill();}
 c.scale(flip,1);
 // legs: two-segment with a walking cycle, knees bend forward
 for(let i=0;i<2;i++){const pi=ph+i*Math.PI,amp=A*(i===1&&o.limp?.5:1),side=(i?1:-1);
  const hx=side*3.4*k*(1-s*.75)*(o.wide>1.2?1.3:1),fxp=hx+Math.sin(pi)*amp*s,lift=Math.max(0,Math.cos(pi))*3.4*k*mv,fyp=-lift+Math.sin(pi)*amp*.32*(1-s)*(fy>=0?1:-1);
  const kx=(hx+fxp)/2+(2.2*k+lift*.7)*s,ky=(hipY+fyp)/2+1,dark=i===0&&s>.3;
  c.strokeStyle=dark?shade(o.pants,.65):o.pants;c.lineCap='round';c.lineWidth=4.8*k*(o.kind==='screamer'?.75:1);c.beginPath();c.moveTo(hx,hipY);c.lineTo(kx,ky);c.lineTo(fxp,fyp-1.5);c.stroke();
  c.fillStyle=dark?shade(o.boots,.6):o.boots;c.beginPath();c.ellipse(fxp+1.8*k*s,fyp-1,3.3*k*(.65+.35*s),2.3*k,0,0,7);c.fill();}
 const shoulders=[{x:-tw*.88*(1-s*.55)+lean-1.5*k*s,y:shY+2.5*k},{x:tw*.88*(1-s*.55)+lean+1.5*k*s,y:shY+2.5*k}];
 const hands=o.hands?o.hands.map(h=>({x:h.x*flip,y:h.y})):shoulders.map((sh,i)=>({x:sh.x+(13*k*s+(i?2:-2)*k*(1-s))+Math.sin(ph*.5+i*2)*1.5*k*mv,y:shY+4*k+fy*7*k*(1-s*.5)+Math.sin(ph+i)*1.2*k*mv}));
 const arm=(i,dark)=>{const sh=shoulders[i],hd=hands[i],ex=(sh.x+hd.x)/2,ey=(sh.y+hd.y)/2+2.6*k;c.strokeStyle=dark?shade(o.cloth,.6):shade(o.cloth,.9);c.lineCap='round';c.lineWidth=3.7*k*(o.kind==='brute'||o.kind==='boss'?1.35:o.kind==='screamer'?.7:1);
  c.beginPath();c.moveTo(sh.x,sh.y);c.lineTo(ex,ey);c.lineTo(hd.x,hd.y);c.stroke();c.fillStyle=dark?shade(o.skin,.65):o.skin;c.beginPath();c.arc(hd.x,hd.y,1.9*k*(o.kind==='boss'?1.5:1),0,7);c.fill();
  if(o.kind==='boss'){c.fillStyle='#e8dcc4';for(let j=0;j<3;j++){c.beginPath();c.arc(hd.x+2*k,hd.y-1.5*k+j*1.5*k,.9*k,0,7);c.fill();}}
  if(o.kind==='warden'&&i===1){c.fillStyle='#2a241a';c.fillRect(hd.x-2.4*k,hd.y,4.8*k,6.5*k);c.fillStyle='#ffcf6a';c.fillRect(hd.x-1.6*k,hd.y+1.2*k,3.2*k,4*k);}};
 const front=fy>.35,back=fy<-.35;
 if(o.preGun&&back){c.scale(flip,1);o.preGun(c);c.scale(flip,1);}
 if(!front)arm(0,true);if(back)arm(1,true);
 if(back&&o.player){c.fillStyle='#2b2a1f';c.fillRect(-tw*.7+lean,shY+3*k,tw*1.4,H*.26);c.fillStyle='#3a382a';c.fillRect(-tw*.6+lean,shY+4*k,tw*1.2,3*k);}
 // torso
 {if(QL.cheap)c.fillStyle=shade(o.cloth,.95);else{const g=c.createLinearGradient(-tw,shY,tw*.6,hipY);g.addColorStop(0,shade(o.cloth,1.4));g.addColorStop(1,shade(o.cloth,.55));c.fillStyle=g;}
  c.beginPath();c.moveTo(-tw*.8,hipY+3*k);c.lineTo(-tw+lean,shY+3*k);c.quadraticCurveTo(lean,shY-3.4*k,tw+lean,shY+3*k);c.lineTo(tw*.8,hipY+3*k);c.closePath();c.fill();
  if(o.coat){const sw=Math.sin(ph)*2.2*k*mv;c.fillStyle=shade(o.cloth,.78);c.beginPath();c.moveTo(-tw*.84,hipY);c.lineTo(-tw*1.08+sw,hipY+13*k);c.lineTo(-tw*.1+sw*.5,hipY+11*k);c.lineTo(tw*.1+sw*.5,hipY+11*k);c.lineTo(tw*1.08+sw,hipY+13*k);c.lineTo(tw*.84,hipY);c.fill();
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.moveTo(sw*.5,hipY+1);c.lineTo(sw*.5,hipY+11*k);c.stroke();}
  c.fillStyle='rgba(0,0,0,.45)';c.fillRect(-tw*.82,hipY-1*k,tw*1.64,2.2*k);
  if(o.player&&!back){c.strokeStyle='#1a1714';c.lineWidth=1.8*k;c.beginPath();c.moveTo(-tw*.7+lean,shY+3*k);c.lineTo(tw*.6,hipY);c.stroke();c.fillStyle='#4a3b22';for(let j=0;j<4;j++)c.fillRect(-tw*.5+lean*.6+j*2.6*k,shY+6*k+j*2.4*k,1.6*k,3*k);}
  if(o.stains)for(const st of o.stains){c.fillStyle='rgba(90,8,5,.7)';c.beginPath();c.ellipse(st.x*tw+lean*st.y,shY+(hipY-shY)*st.y,st.r*k,st.r*k*.7,0,0,7);c.fill();}
  if(o.kind==='bloater'){const bg=c.createRadialGradient(tw*.4*s,hipY-6*k,1,tw*.4*s,hipY-6*k,tw*.9);bg.addColorStop(0,'#c8c46c');bg.addColorStop(1,'#5f6326');c.fillStyle=bg;c.beginPath();c.ellipse(tw*.35*s+lean*.4,hipY-6*k,tw*.85,8.5*k,0,0,7);c.fill();c.fillStyle='#d8c86c';for(let j=0;j<3;j++){c.beginPath();c.arc(tw*.3*s+(j-1)*4*k,hipY-8*k+j*2*k,1.3*k,0,7);c.fill();}}
  if(o.kind==='brute'||o.kind==='warden'){c.fillStyle=o.kind==='warden'?'#1d1c17':'#262a31';for(const sx of [-1,1]){c.beginPath();c.ellipse(sx*tw*.8+lean,shY+3*k,tw*.42,4*k,0,0,7);c.fill();}c.fillStyle='rgba(255,255,255,.08)';c.fillRect(-tw*.5+lean,shY+5*k,tw,H*.16);}
  if(o.kind==='boss'){c.fillStyle='#e8dcc4';for(const sx of [-1,1])for(let j=0;j<3;j++){c.beginPath();c.moveTo(sx*tw*(.5+j*.18)+lean,shY+1);c.lineTo(sx*tw*(.58+j*.18)+lean,shY-8*k);c.lineTo(sx*tw*(.66+j*.18)+lean,shY+1);c.fill();}c.strokeStyle='rgba(30,0,0,.7)';c.lineWidth=1.2;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-tw*.4+lean,shY+8*k+j*3*k);c.quadraticCurveTo(lean,shY+10*k+j*3*k,tw*.4+lean,shY+8*k+j*3*k);c.stroke();}}
  if(o.kind==='screamer'){c.strokeStyle='rgba(30,8,6,.7)';c.lineWidth=1;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-tw*.6+lean,shY+5*k+j*3*k);c.lineTo(tw*.6+lean,shY+5*k+j*3*k);c.stroke();}}}
 if(front)arm(0,false);if(!back)arm(1,false);
 // head
 {const hs=o.headS||1,hr=5.4*k*hs,hx=lean*1.2+1.8*k*s,hy=shY-4.8*k*hs;
  if(o.player){c.fillStyle='#6d1f1a';c.fillRect(hx-4.2*k,hy+3.2*k,8.4*k,2.6*k);}
  if(QL.cheap)c.fillStyle=shade(o.skin,.92);else{const g=c.createRadialGradient(hx-hr*.3,hy-hr*.4,hr*.1,hx,hy,hr);g.addColorStop(0,shade(o.skin,1.25));g.addColorStop(1,shade(o.skin,.6));c.fillStyle=g;}c.beginPath();c.arc(hx,hy,hr,0,7);c.fill();
  if(o.player){c.fillStyle='#2b2722';c.beginPath();if(back){c.arc(hx,hy,hr*1.18,0,7);}else{c.arc(hx-hr*.45*s,hy-hr*.15,hr*1.15,Math.PI*.95,Math.PI*2.25);c.lineTo(hx+hr*.2,hy+hr*.9);}c.fill();
   if(!back){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(hx+hr*.25*s,hy-hr*.1,hr*.75,Math.PI,Math.PI*2);c.fill();c.fillStyle='#d8d2c4';for(const ex of [-1,1]){if(s>.6&&ex<0)continue;c.beginPath();c.arc(hx+hr*.45*s+ex*hr*.32*(1-s),hy+hr*.05,hr*.11,0,7);c.fill();}}}
  else{c.fillStyle=o.hair||'#1d1610';c.globalAlpha=.85;c.beginPath();c.arc(hx-hr*.3*s,hy-hr*.35,hr*.75,0,7);c.fill();if(back){c.beginPath();c.arc(hx,hy,hr*.95,0,7);c.fill();}c.globalAlpha=1;
   if(!back){const rec=false,m=null;for(const ex of [-1,1]){if(s>.6&&ex<0)continue;const ex2=hx+hr*.45*s+ex*hr*.34*(1-s),ey=hy+hr*.05;c.fillStyle='rgba(10,4,2,.9)';c.beginPath();c.arc(ex2,ey,hr*.2,0,7);c.fill();if(o.eye){c.fillStyle=o.eye;c.beginPath();c.arc(ex2,ey,hr*.1,0,7);c.fill();}}
    c.fillStyle='rgba(30,8,5,.85)';c.beginPath();c.ellipse(hx+hr*.4*s,hy+hr*.55,hr*.3*(1-s*.5),o.kind==='screamer'?hr*.4:hr*.14,0,0,7);c.fill();}
   c.fillStyle='rgba(110,10,8,.8)';c.beginPath();c.arc(hx-hr*.2,hy-hr*.3,hr*.18,0,7);c.fill();}}
 if(o.postGun&&!back){c.scale(flip,1);o.postGun(c);c.scale(flip,1);}
 c.restore();
}

const MSHAPE={qr:{w:50,h:84,top:'round'},fleet:{w:48,h:100,top:'fin'},iron:{w:62,h:92,top:'dome'},quick:{w:44,h:96,top:'flat',stripes:1},over:{w:56,h:86,top:'flat',hoops:1},mule:{w:58,h:84,top:'flat',planks:1},dead:{w:54,h:88,top:'thatch'}};
export function perkEmblem(c,id,x,y,s,col){c.save();c.translate(x,y);c.scale(s/20,s/20);c.fillStyle=col;c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.beginPath();
 if(id==='iron'){c.moveTo(0,-14);c.lineTo(12,-9);c.lineTo(10,6);c.lineTo(0,14);c.lineTo(-10,6);c.lineTo(-12,-9);c.closePath();c.fill();}
 else if(id==='quick'){c.moveTo(4,-15);c.lineTo(-8,2);c.lineTo(0,2);c.lineTo(-4,15);c.lineTo(9,-3);c.lineTo(1,-3);c.closePath();c.fill();}
 else if(id==='over'){for(const o of [-6,6]){c.moveTo(o-3,12);c.lineTo(o-3,-5);c.lineTo(o,-13);c.lineTo(o+3,-5);c.lineTo(o+3,12);c.closePath();}c.fill();}
 else if(id==='fleet'){for(const o of [-9,0,9]){c.moveTo(o-3,-10);c.lineTo(o+5,0);c.lineTo(o-3,10);}c.stroke();}
 else if(id==='qr'){c.fillRect(-4,-13,8,26);c.fillRect(-13,-4,26,8);}
 else if(id==='mule'){c.lineWidth=5;c.arc(0,2,10,Math.PI*.15,Math.PI*.85,true);c.stroke();}
 else if(id==='dead'){c.arc(0,0,10,0,7);c.stroke();c.beginPath();c.moveTo(0,-15);c.lineTo(0,15);c.moveTo(-15,0);c.lineTo(15,0);c.stroke();}
 c.restore();}
export function drawMachine(ctx,p,power,own){
 const m=MSHAPE[p.id]||{w:52,h:88,top:'flat'},on=(power||p.np),w=m.w,H=m.h,bx=p.x-w/2,by=p.y+18,col=p.c,dk=shade(col,.35);
 const fl=on?(Math.random()<.02?.4:1):0;
 ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(p.x+6,by+2,w*.75,9,0,0,7);ctx.fill();
 ctx.fillStyle=shade(col,.22);ctx.beginPath();ctx.moveTo(bx+w,by);ctx.lineTo(bx+w+10,by-7);ctx.lineTo(bx+w+10,by-H-7);ctx.lineTo(bx+w,by-H);ctx.closePath();ctx.fill();
 const g=ctx.createLinearGradient(bx,0,bx+w,0);g.addColorStop(0,shade(col,on?.75:.35));g.addColorStop(.5,shade(col,on?.55:.28));g.addColorStop(1,shade(col,on?.4:.2));ctx.fillStyle=g;ctx.fillRect(bx,by-H,w,H);
 ctx.fillStyle=shade(col,.3);ctx.beginPath();ctx.moveTo(bx,by-H);ctx.lineTo(bx+w,by-H);ctx.lineTo(bx+w+10,by-H-7);ctx.lineTo(bx+10,by-H-7);ctx.closePath();ctx.fill();
 if(m.top==='dome'){ctx.fillStyle=shade(col,.5);ctx.beginPath();ctx.ellipse(p.x+4,by-H-4,w/2,14,0,Math.PI,0);ctx.fill();}
 if(m.top==='fin'){ctx.fillStyle=shade(col,.5);ctx.beginPath();ctx.moveTo(p.x-6,by-H-4);ctx.lineTo(p.x+6,by-H-26);ctx.lineTo(p.x+14,by-H-4);ctx.fill();}
 if(m.top==='round'){ctx.fillStyle=on?'#d23a2e':'#3a1a18';ctx.beginPath();ctx.arc(p.x+4,by-H-8,5,0,7);ctx.fill();}
 if(m.top==='thatch'){ctx.fillStyle='#6b5530';ctx.beginPath();ctx.moveTo(bx-8,by-H+4);ctx.lineTo(p.x+4,by-H-20);ctx.lineTo(bx+w+16,by-H+4);ctx.fill();ctx.strokeStyle='#4a3a1e';ctx.lineWidth=1;for(let k=0;k<10;k++){ctx.beginPath();ctx.moveTo(bx-6+k*(w+20)/10,by-H+4);ctx.lineTo(p.x+4,by-H-18);ctx.stroke();}}
 if(m.stripes){ctx.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(bx,by-H*.35-k*14);ctx.lineTo(bx+w,by-H*.35-k*14-18);ctx.lineTo(bx+w,by-H*.35-k*14-12);ctx.lineTo(bx,by-H*.35-k*14+6);ctx.fill();}}
 if(m.hoops){ctx.fillStyle='rgba(0,0,0,.35)';for(const f of [.22,.55,.85])ctx.fillRect(bx,by-H*f,w,4);}
 if(m.planks){ctx.fillStyle='rgba(0,0,0,.28)';for(let k=bx+8;k<bx+w;k+=10)ctx.fillRect(k,by-H,1.5,H);ctx.fillStyle='#8a8f96';for(const cx2 of [bx+2,bx+w-6])for(const cy2 of [by-H+2,by-8])ctx.fillRect(cx2,cy2,4,6);}
 // sign
 ctx.fillStyle='#0e0f12';ctx.fillRect(bx+5,by-H+6,w-10,26);
 if(on){ctx.globalAlpha=fl*(own?.45:1);ctx.fillStyle=col;ctx.fillRect(bx+6,by-H+7,w-12,24);ctx.globalAlpha=1;perkEmblem(ctx,p.id,p.x,by-H+19,15,on&&fl?'#fff8e8':'#3a3d42');}
 else perkEmblem(ctx,p.id,p.x,by-H+19,15,'#2a2d31');
 // bottle window
 ctx.fillStyle='rgba(8,10,12,.85)';ctx.fillRect(bx+8,by-H+38,w-16,H*.3);for(let k=0;k<3;k++){const xx=bx+14+k*(w-28)/2;ctx.fillStyle=on?col:shade(col,.4);ctx.globalAlpha=.8;ctx.fillRect(xx-3,by-H+44,6,H*.3-12);ctx.fillRect(xx-1.5,by-H+40,3,5);ctx.globalAlpha=1;}
 ctx.fillStyle='#0a0b0d';ctx.fillRect(bx+w/2-10,by-18,20,10);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(bx+2,by-H,2,H);
}
