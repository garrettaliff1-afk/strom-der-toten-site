import {DATA,AUGMENTS,PERKS} from './data.js';
import {CoopRenderer,drawTacticalMap,TEAM_COLORS,PERK_COLORS} from './renderer.js';
import {gunIcon,perkEmblem} from './original-art.js';
const $=id=>document.getElementById(id), names={eisenhof:'Eisenhof',lichtspiel:'Lichtspielhaus'},colors=TEAM_COLORS;
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let session=null,socket=null,lobby=null,snap=null,retry=0,reconnectTimer=null,offline=false,leaving=false,choiceKey='',ready=false;
const STORAGE='strom-coop-session-v1';
function store(){try{if(session)sessionStorage.setItem(STORAGE,JSON.stringify(session));else sessionStorage.removeItem(STORAGE);}catch{}}
function status(s){$('status').textContent=s;}
function send(data){if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data));}
function act(action,value){send({type:'action',action,value});}
function resetInput(){keys.clear();mouse.fire=false;moveTouch=null;aimTouch=null;touchUse=false;}
function reset(message=''){leaving=true;clearTimeout(reconnectTimer);try{socket?.close();}catch{}socket=null;session=null;store();snap=null;lobby=null;choiceKey='';renderer.reset();mapId=null;lastWeapon=lastPerks=null;lastMapRev=-10;resetInput();$('game').hidden=true;$('menu').hidden=false;$('setup').hidden=false;$('lobby').hidden=true;$('connection').hidden=true;$('choices').hidden=true;$('results').hidden=true;status(message);leaving=false;}
async function enter(create){if(session)return;const name=$('name').value.trim();if(!name){status('Enter a callsign first.');$('name').focus();return;}
 const code=$('code').value.trim().toUpperCase();if(!create&&!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){status('Enter the eight-character invite code.');return;}
 for(const b of document.querySelectorAll('#setup button'))b.disabled=true;status(create?'Creating room…':'Joining room…');
 try{const r=await fetch(create?'/api/coop/create':'/api/coop/'+code+'/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,map:$('map').value})}),d=await r.json();if(!r.ok)throw Error(d.error||'Unable to join');if(!d.id||!d.token||!d.code)throw Error('Invalid response');session=d;store();try{history.replaceState(null,'','/coop?room='+d.code);}catch{}retry=0;try{localStorage.setItem('strom-coop-name',name);}catch{}connect();}catch(e){status(e.message||'Room unavailable.');}finally{for(const b of document.querySelectorAll('#setup button'))b.disabled=false;}
}
function connect(){if(!session)return;const s=session;const scheme=location.protocol==='https:'?'wss:':'ws:';let ws;try{ws=new WebSocket(scheme+'//'+location.host+'/api/coop/'+s.code+'/socket',['strom-coop-v1','token.'+s.token]);}catch{reset('Could not open connection.');return;}socket=ws;
 ws.onopen=()=>{if(socket!==ws)return;retry=0;offline=false;status('Connected');$('connection').hidden=true;};
 ws.onmessage=e=>{if(socket!==ws)return;let v;try{v=JSON.parse(e.data);}catch{return;}if(v.type==='lobby'){lobby=v;renderLobby();}else if(v.type==='snapshot'){snap=v;renderHud();}else if(v.type==='error'){status(v.message);if(snap)$('announcement').textContent=v.message;}else if(v.type==='ended'){reset(v.reason||'Match ended');}};
 ws.onclose=e=>{if(socket!==ws||leaving||!session)return;if(e.code===4001){reset('This session was opened elsewhere.');return;}offline=true;resetInput();if(snap?.phase==='ended')return;if(++retry>6){reset('Could not reconnect. The lobby may have expired.');return;}status('Reconnecting ('+retry+'/6)…');if(snap)$('connection').hidden=false;reconnectTimer=setTimeout(connect,Math.min(4000,550*2**(retry-1)));};
}
function renderLobby(){if(!lobby||!session)return;$('setup').hidden=true;$('lobby').hidden=false;$('room-code').textContent=lobby.code;$('room-map').textContent=names[lobby.map]||lobby.map;const list=$('roster');list.replaceChildren();
 for(let i=0;i<4;i++){const m=lobby.members[i],row=node('div',undefined,'member'),dot=node('i',undefined,m?.online?'online':'');row.append(dot,node('strong',m?m.name+(m.id===lobby.host?' · Host':'')+(m.id===session.id?' (you)':''):'Open slot'),node('span',m?(m.online?(m.ready?'Ready':'Not ready'):'Connecting…'):'Waiting'));list.append(row);}
 ready=!!lobby.members.find(m=>m.id===session.id)?.ready;$('ready').textContent=ready?'Not ready':'Ready up';$('start').hidden=lobby.host!==session.id;$('start').disabled=lobby.members.length<2||lobby.members.some(m=>!m.ready||!m.online);status('Share the invite with your team.');
}
$('create').addEventListener('submit',e=>{e.preventDefault();enter(true);});$('join').addEventListener('submit',e=>{e.preventDefault();enter(false);});$('ready').onclick=()=>send({type:'ready',ready:!ready});$('start').onclick=()=>send({type:'start'});$('leave').onclick=()=>{send({type:'leave'});reset('You left the lobby.');};
$('copy').onclick=async()=>{const url=new URL('/coop',location.origin);url.searchParams.set('room',session.code);try{await navigator.clipboard.writeText(url.href);status('Invite link copied.');}catch{status('Share this code: '+session.code);}};
$('quit').onclick=()=>{if(confirm('Leave this live match? Your team will keep playing.')){send({type:'leave'});reset('You left the match.');}};$('return').onclick=()=>{send({type:'leave'});reset();};
try{$('name').value=localStorage.getItem('strom-coop-name')||'';}catch{}const roomCode=new URL(location.href).searchParams.get('room');if(roomCode)$('code').value=roomCode.toUpperCase().slice(0,8);
const field=$('field'),ctx=field.getContext('2d');let vw=1,vh=1,zoom=1,camera={x:0,y:0},mapId=null,lastWeapon=null,lastPerks=null,lastMapRev=-10;const renderer=new CoopRenderer(ctx,{mapScale:Math.min(innerWidth,innerHeight)<650?.75:1});const keys=new Set(),mouse={x:0,y:0,fire:false,active:false};let moveTouch=null,aimTouch=null,touchUse=false,gamepadButtons=[];
const self=()=>snap?.players.find(p=>p.id===session?.id);
function resize(){const dpr=Math.min(devicePixelRatio||1,2);vw=field.clientWidth||innerWidth;vh=field.clientHeight||innerHeight;field.width=Math.round(vw*dpr);field.height=Math.round(vh*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);zoom=clamp(Math.min(vw,vh)/600,.65,1.35);}
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',resetInput);window.addEventListener('blur',resetInput);
const editable=e=>['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target?.tagName);
window.addEventListener('keydown',e=>{if(!snap||snap.phase==='ended'||editable(e)||!$('choices').hidden)return;const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e','q','r','g','shift'].includes(k))e.preventDefault();keys.add(k);if(!e.repeat){const a={e:'interact',r:'reload',q:'swap',g:'grenade'}[k];if(a)act(a);}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));field.addEventListener('contextmenu',e=>e.preventDefault());
field.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){mouse.active=true;mouse.x=e.clientX;mouse.y=e.clientY;mouse.fire=e.button===0;return;}field.setPointerCapture(e.pointerId);const touch={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY};if(e.clientX<vw/2&&!moveTouch)moveTouch=touch;else if(!aimTouch)aimTouch=touch;});
field.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true;}else for(const t of [moveTouch,aimTouch])if(t?.id===e.pointerId){t.x=e.clientX;t.y=e.clientY;}});
function release(e){if(e.pointerType==='mouse')mouse.fire=false;if(moveTouch?.id===e.pointerId)moveTouch=null;if(aimTouch?.id===e.pointerId)aimTouch=null;}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);field.addEventListener('lostpointercapture',release);
for(const b of document.querySelectorAll('#touch-controls button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(b.dataset.act==='interact')touchUse=true;act(b.dataset.act);});const up=()=>{if(b.dataset.act==='interact')touchUse=false;};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);}
let lastAngle=0;
function input(){if(!snap||!self()||offline||snap.phase==='ended')return;const blocked=!$('choices').hidden||document.hidden;let x=0,y=0,fire=false,use=false,sprint=false;
 if(!blocked){x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));fire=mouse.fire;use=keys.has('e')||touchUse;sprint=keys.has('shift');
  if(moveTouch){x=(moveTouch.x-moveTouch.sx)/45;y=(moveTouch.y-moveTouch.sy)/45;}
  if(aimTouch){const dx=aimTouch.x-aimTouch.sx,dy=aimTouch.y-aimTouch.sy;if(Math.hypot(dx,dy)>10){lastAngle=Math.atan2(dy,dx);fire=true;}}
  else if(mouse.active){const p=self();lastAngle=Math.atan2(camera.y+(mouse.y-vh/2)/zoom-p.y,camera.x+(mouse.x-vw/2)/zoom-p.x);}
  const gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard');if(gp){const dead=v=>Math.abs(v)>.17?v:0;const lx=dead(gp.axes[0]),ly=dead(gp.axes[1]),rx=dead(gp.axes[2]),ry=dead(gp.axes[3]);if(lx||ly){x=lx;y=ly;}if(rx||ry)lastAngle=Math.atan2(ry,rx);fire=fire||gp.buttons[7]?.pressed;use=use||gp.buttons[0]?.pressed;sprint=sprint||gp.buttons[10]?.pressed;for(const [i,a] of [[0,'interact'],[2,'reload'],[3,'swap'],[5,'grenade']])if(gp.buttons[i]?.pressed&&!gamepadButtons[i])act(a);gamepadButtons=gp.buttons.map(b=>b.pressed);}
 }
 const m=Math.max(1,Math.hypot(x,y));send({type:'input',x:x/m,y:y/m,a:lastAngle,fire:!!fire,use:!!use,sprint:!!sprint});
}
setInterval(input,50);
function renderHud(){const s=snap,p=self();if(!p){reset('Session no longer belongs to this match.');return;}if($('game').hidden){$('menu').hidden=true;$('game').hidden=false;resize();}if(mapId!==s.map){mapId=s.map;camera={x:p.x,y:p.y};renderer.reset();lastMapRev=-10;}
 $('map-label').textContent=names[s.map];$('round').textContent=s.round;$('remaining').textContent=s.phase==='play'?s.remaining+' remaining':s.phase==='intermission'?'Starts in '+s.delay+'s':s.phase==='choose'?'Augments · '+s.delay+'s':'Match ended';
 $('objective').textContent=s.objectives+' / 7';
 const goals=[['Power',s.power],['Forge',s.forge>=3],['Lanterns',s.lanterns.every(Boolean)],['Armory',s.armory],['Ritual',s.altar===2],['Pads',s.pads.every(Boolean)],['Vault',s.vault]];
 $('objective-list').textContent=goals.map(([n,on])=>(on?'✓ ':'')+n).join(' · ')+(s.forge===2?' · Souls '+s.souls+'/15':'')+(s.altar===1?' · Ritual '+s.ritual+'/30':'')+(s.valveT>0?' · Valve '+s.valveT+'s':'')+(s.linking>=0?' · Link '+s.linkT+'s':'');
 const team=$('team');team.replaceChildren();for(const q of s.players){if(q.id===p.id)continue;const d=node('div',undefined,'teammate');d.style.setProperty('--pcolor',colors[q.slot]);d.append(node('strong',q.name),node('span',(!q.connected?'Offline · ':'')+(q.out?'Out until next round':q.down?'DOWN · '+q.bleed+'s':q.hp+' HP · '+q.pts.toLocaleString()+' pts')));team.append(d);}
 $('announcement').textContent=p.out?'Spectating · return next round':p.down?'DOWN · '+p.bleed+'s'+(p.revive>0?' · Reviving '+Math.round(p.revive/2.3*100)+'%':''):s.notice;
 $('prompt').textContent=p.prompt?(p.prompt.startsWith('Hold')?p.prompt:'Use · '+p.prompt):'';$('callsign').textContent=p.name;$('points').textContent=p.pts.toLocaleString()+' PTS';$('health').textContent=p.hp+' / '+p.maxHp+' HP'+(p.shield?' · '+p.shield+' shield':'');$('health-bar').style.width=clamp(p.hp/p.maxHp*100,0,100)+'%';$('stamina').style.width=clamp(p.stam/4.5*100,0,100)+'%';const pk=p.perks.join(',');if(pk!==lastPerks){lastPerks=pk;$('perks').replaceChildren(...p.perks.map(k=>{const canvas=node('canvas');canvas.width=canvas.height=34;canvas.className='perk-icon';canvas.title=PERKS[k]?.name||k;canvas.setAttribute('aria-label',canvas.title);const c=canvas.getContext('2d');c.fillStyle='#171c21';c.fillRect(0,0,34,34);perkEmblem(c,k,17,17,23,PERK_COLORS[k]||'#ddd');return canvas;}));}
 if(s.rev<lastMapRev||s.rev-lastMapRev>=5){drawTacticalMap($('minimap'),s,p);lastMapRev=s.rev;}
 const g=p.guns[p.gun];$('gun-name').textContent=g.name;const rarity=DATA.rarity[g.rarity]?.c||'#fff';$('gun-name').style.color=rarity;$('weapon-hud').style.setProperty('--rarity',rarity);const wk=g.id+':'+g.rarity+':'+g.name;if(wk!==lastWeapon){lastWeapon=wk;const icon=$('weapon-icon'),c=icon.getContext('2d');c.clearRect(0,0,icon.width,icon.height);gunIcon(c,g.type||'pistol',icon.width/2,icon.height/2,icon.width*.84,rarity);}$('ammo').textContent=p.reload>0?'RELOADING':g.ammo+' / '+g.mag;$('stock').textContent='Reserve '+(g.infinite?'∞':g.reserve)+' · Slot '+(p.gun+1)+'/'+p.guns.length;$('grenades').textContent='Grenades '+p.nade;$('notice').textContent=p.notice;
 const ck=s.phase==='choose'&&p.offers.length?s.round+':'+p.offers.join(','):'';
 $('choices').hidden=!ck;if(ck){$('choice-time').textContent='Choose before the timer expires · '+s.delay+'s';if(ck!==choiceKey){resetInput();$('offer-list').replaceChildren();for(const id of p.offers){const a=AUGMENTS.find(a=>a.id===id);if(!a)continue;const b=node('button');b.style.setProperty('--rar',({common:'#bcbcbc',rare:'#65a6f2',epic:'#bd79e8',mythic:'#f6a340',cursed:'#e15f60'})[a.rarity]);b.append(node('strong',a.name),node('span',a.desc));b.onclick=()=>{act('choose',id);for(const child of $('offer-list').children)child.disabled=true;setTimeout(()=>{if(choiceKey===ck)for(const child of $('offer-list').children)child.disabled=false;},700);};$('offer-list').append(b);}}}choiceKey=ck;
 if(s.phase==='ended'){resetInput();$('results').hidden=false;$('result-title').textContent='Rounds survived: '+s.cleared+' · Objectives: '+s.objectives+'/7';$('result-list').replaceChildren(...s.players.map(q=>{const r=node('div',undefined,'result-row');r.append(node('strong',q.name),node('span',q.kills+' kills · '+q.shots+' shots'));return r;}));}
}
function circle(x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function draw(now){requestAnimationFrame(draw);const s=snap,p=self();if(!s||!p||$('game').hidden)return;const dpr=field.width/vw;renderer.draw(s,p,{vw,vh,zoom,dpr,camera,now});ctx.setTransform(dpr,0,0,dpr,0,0);
 for(const t of [moveTouch,aimTouch])if(t){circle(t.sx,t.sy,42,'#ffffff15','#ffffff50');const dx=t.x-t.sx,dy=t.y-t.sy,n=Math.max(1,Math.hypot(dx,dy)/42);circle(t.sx+dx/n,t.sy+dy/n,17,'#e1d8bf66','#ffffff66');}
}
requestAnimationFrame(draw);
try{const saved=JSON.parse(sessionStorage.getItem(STORAGE));if(saved?.code&&saved.token&&saved.id&&(!roomCode||roomCode.toUpperCase()===saved.code)){session=saved;status('Restoring session…');connect();}}catch{}
