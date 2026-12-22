import {CoopMatch,TICK} from './engine.js';
import {DATA} from './data.js';

const PROTOCOL='strom-coop-v1', CODE=/^[A-HJ-NP-Z2-9]{8}$/, ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const TTL=20*60*1000, RESERVE=120000;
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error,status=400)=>json({error},status);
const randomHex=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>ALPHABET[x%32]).join('');
const nameOf=(s)=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,20):'';
async function body(request){
 if(!request.headers.get('content-type')?.includes('application/json'))throw Error('Expected JSON');
 const reader=request.body?.getReader();if(!reader)throw Error('Missing body');
 let n=0,s='',decoder=new TextDecoder();try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>1024){await reader.cancel();throw Error('Request too large');}s+=decoder.decode(value,{stream:true});}s+=decoder.decode();return JSON.parse(s);}finally{reader.releaseLock();}
}
const internal=(stub,path,b)=>stub.fetch(new Request('https://room.internal/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}));
export async function routeCoop(request,env){
 const url=new URL(request.url),path=url.pathname,origin=request.headers.get('origin');
 if(origin&&origin!==url.origin)return fail('Invalid origin',403);
 if(!env.COOP_ROOMS)return fail('Co-op unavailable',503);
 const match=path.match(/^\/api\/coop\/([A-HJ-NP-Z2-9]{8})\/(join|socket)$/);
 try{
  if(request.method==='POST'&&(path==='/api/coop/create'||match?.[2]==='join')){
   const b=await body(request),name=nameOf(b?.name);if(!name)return fail('Enter a player name');
   const creating=path==='/api/coop/create';if(creating&&!Object.hasOwn(DATA.maps,b.map))return fail('Choose a map');
   const ip=request.headers.get('cf-connecting-ip')||'local';
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip))),x=>x.toString(16).padStart(2,'0')).join('');
   const rate=await internal(env.COOP_ROOMS.getByName('rate:'+hash),'limit',{kind:creating?'create':'join'});
   if(!rate.ok)return fail('Too many attempts. Try again in a few minutes.',429);
   if(!creating)return internal(env.COOP_ROOMS.getByName(match[1]),'join',{name});
   for(let i=0;i<4;i++){const code=newCode(),r=await internal(env.COOP_ROOMS.getByName(code),'init',{code,name,map:b.map});if(r.status!==409)return r;}
   return fail('Could not reserve a lobby. Try again.',503);
  }
  if(request.method==='GET'&&match?.[2]==='socket')return env.COOP_ROOMS.getByName(match[1]).fetch(request);
  return fail('Unknown co-op route',404);
 }catch{return fail('Could not complete the request',400);}
}
export class CoopRoom{
 constructor(ctx,env={}){
  this.ctx=ctx;this.env=env;this.meta=null;this.game=null;this.timer=null;this.rates=new WeakMap();this.lastTick=0;
  this.ready=ctx.blockConcurrencyWhile(async()=>{this.meta=await ctx.storage.get('meta')||null;if(this.meta?.phase==='playing'){this.meta.phase='ended';this.meta.reason='The room restarted. Create a new lobby.';await this.save();}});
 }
 async save(){if(this.meta)await this.ctx.storage.put('meta',this.meta);}
 async extend(){await this.ctx.storage.setAlarm(Date.now()+TTL);}
 sockets(){return this.ctx.getWebSockets().filter(ws=>ws.readyState===1);}
 memberId(ws){return ws.deserializeAttachment()?.id;}
 online(id){return this.sockets().some(ws=>this.memberId(ws)===id);}
 member(id){return this.meta?.members.find(m=>m.id===id);}
 seat(name){return{id:crypto.randomUUID(),name,token:randomHex(),joined:Date.now(),ready:false};}
 publicLobby(id){const m=this.meta;return{type:'lobby',code:m.code,map:m.map,phase:m.phase,host:m.host,you:id,members:m.members.map(({id,name,ready})=>({id,name,ready,online:this.online(id)}))};}
 send(ws,obj){try{ws.send(JSON.stringify(obj));}catch{}}
 broadcast(obj){const s=JSON.stringify(obj);for(const ws of this.sockets())try{ws.send(s);}catch{}}
 lobby(){for(const ws of this.sockets())this.send(ws,this.publicLobby(this.memberId(ws)));}
 prune(){if(this.meta?.phase!=='lobby')return;const now=Date.now();this.meta.members=this.meta.members.filter(m=>this.online(m.id)||now-m.joined<RESERVE);if(!this.member(this.meta.host))this.meta.host=this.meta.members[0]?.id||null;}
 async fetch(request){
  await this.ready;const path=new URL(request.url).pathname;
  if(path==='/limit'&&request.method==='POST'){
   const {kind}=await body(request);if(kind!=='create'&&kind!=='join')return fail('Invalid limit');
   const now=Date.now(),key='rate:'+kind;let r=await this.ctx.storage.get(key);if(!r||now-r.since>=600000)r={since:now,count:0};
   if(r.count>=(kind==='create'?6:30))return fail('Rate limit',429);r.count++;await this.ctx.storage.put(key,r);await this.extend();return json({ok:true});
  }
  if(path==='/init'&&request.method==='POST'){
   if(this.meta)return fail('Code already reserved',409);
   const b=await body(request);if(!CODE.test(b.code)||!Object.hasOwn(DATA.maps,b.map)||!nameOf(b.name))return fail('Invalid lobby');
   const m=this.seat(nameOf(b.name));this.meta={code:b.code,map:b.map,host:m.id,members:[m],phase:'lobby',created:Date.now()};await this.save();await this.extend();return json({code:b.code,id:m.id,token:m.token,map:b.map},201);
  }
  if(!this.meta)return fail('Lobby not found or expired',404);
  if(path==='/join'&&request.method==='POST'){
   if(this.meta.phase!=='lobby')return fail('This match already started',409);
   this.prune();if(this.meta.members.length>=4)return fail('Lobby is full',409);
   const name=nameOf((await body(request)).name);if(!name)return fail('Enter a player name');
   const m=this.seat(name);this.meta.members.push(m);if(!this.meta.host)this.meta.host=m.id;
   await this.save();await this.extend();this.lobby();return json({code:this.meta.code,id:m.id,token:m.token,map:this.meta.map});
  }
  if(path.endsWith('/socket')&&request.method==='GET'){
   if(request.headers.get('upgrade')?.toLowerCase()!=='websocket')return fail('WebSocket required',426);
   const protocols=(request.headers.get('sec-websocket-protocol')||'').split(',').map(s=>s.trim()),token=protocols.find(s=>/^token\.[a-f0-9]{48}$/.test(s))?.slice(6);
   if(!protocols.includes(PROTOCOL)||!token)return fail('Missing session',401);
   this.prune();const m=this.meta.members.find(v=>v.token===token);if(!m)return fail('Session expired',401);
   if(this.meta.phase==='ended'&&!this.game)return fail(this.meta.reason||'Match ended',410);
   const pair=new WebSocketPair(),client=pair[0],server=pair[1];
   const old=this.sockets().filter(ws=>this.memberId(ws)===m.id);this.ctx.acceptWebSocket(server);server.serializeAttachment({id:m.id});
   for(const ws of old)try{ws.close(4001,'Replaced by another connection');}catch{}
   m.joined=Date.now();await this.save();await this.extend();
   if(this.game){this.game.setConnected(m.id,true);this.send(server,this.game.snapshot());this.run();}else this.lobby();
   return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':PROTOCOL}});
  }
  return fail('Unknown room route',404);
 }
 run(){if(this.timer||!this.game||this.game.phase==='ended'||!this.sockets().length)return;this.lastTick=Date.now();
  this.timer=setInterval(()=>{if(!this.sockets().length){this.stop();return;}try{
   const now=Date.now(),elapsed=Math.min(.1,Math.max(TICK,(now-this.lastTick)/1000));this.lastTick=now;this.game.tick(elapsed);
   if(this.game.rev%2===0||this.game.phase==='ended')this.broadcast(this.game.snapshot());
   if(this.game.phase==='ended'){this.stop();this.meta.phase='ended';this.meta.reason='Team eliminated';this.ctx.waitUntil(this.save());}
  }catch{this.stop();this.meta.phase='ended';this.meta.reason='The match encountered an error. Start a new lobby.';this.broadcast({type:'ended',reason:this.meta.reason});this.ctx.waitUntil(this.save());}},50);
 }
 stop(){if(this.timer){clearInterval(this.timer);this.timer=null;}}
 async webSocketMessage(ws,message){
  await this.ready;const id=this.memberId(ws),m=this.member(id);if(!m)return;
  if(typeof message!=='string'||message.length>2048){ws.close(1009,'Message too large');return;}
  const now=Date.now(),rate=this.rates.get(ws)||{start:now,count:0};if(now-rate.start>=1000){rate.start=now;rate.count=0;}rate.count++;this.rates.set(ws,rate);if(rate.count>40)return;
  let v;try{v=JSON.parse(message);}catch{return;}if(!v||typeof v!=='object')return;
  if(v.type==='leave'){
   if(this.game){const p=this.game.find(id);if(p){p.out=true;p.down=false;p.departed=true;this.game.setConnected(id,false);}}
   this.meta.members=this.meta.members.filter(m=>m.id!==id);if(this.meta.host===id)this.meta.host=this.meta.members[0]?.id||null;
   await this.save();try{ws.close(1000,'Left room');}catch{}if(!this.game)this.lobby();return;
  }
  if(this.meta.phase==='lobby'){
   if(v.type==='ready'){m.ready=v.ready===true;await this.save();this.lobby();}
   if(v.type==='start'&&id===this.meta.host){
    this.prune();const members=this.meta.members;
    if(members.length<2||members.some(p=>!this.online(p.id)||!p.ready)){this.send(ws,{type:'error',message:'All 2–4 players must be connected and ready.'});return;}
    this.game=new CoopMatch(this.meta.map,members);this.meta.phase='playing';await this.save();this.broadcast(this.game.snapshot());this.run();
   }return;
  }
  if(!this.game||this.game.phase==='ended')return;
  if(v.type==='input')this.game.setInput(id,v);
  else if(v.type==='action'&&['interact','reload','swap','grenade','choose'].includes(v.action)){const last=rate.lastAction||0;if(now-last>=80){rate.lastAction=now;this.game.action(id,v.action,v.value);}}
 }
 async webSocketClose(ws){await this.ready;const id=this.memberId(ws),m=this.member(id);if(!m)return;
  if(this.sockets().some(s=>s!==ws&&this.memberId(s)===id))return;
  if(this.game)this.game.setConnected(id,false);else{m.ready=false;m.joined=Date.now();if(this.meta.host===id){const other=this.meta.members.find(p=>p.id!==id&&this.online(p.id));if(other)this.meta.host=other.id;}await this.save();this.lobby();}
  if(!this.sockets().some(s=>s!==ws))this.stop();await this.extend();
 }
 async webSocketError(ws){try{ws.close(1011,'Connection error');}catch{}await this.webSocketClose(ws);}
 async alarm(){await this.ready;if(this.sockets().length){await this.extend();return;}this.stop();this.meta=null;this.game=null;await this.ctx.storage.deleteAll();}
}
