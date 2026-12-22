import {DurableObject} from 'cloudflare:workers';
import leaderboard from './worker.js';
import {CoopRoom,routeCoop} from './coop/room.js';
export class StromCoopRoom extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.room=new CoopRoom(ctx,env);}
 fetch(request){return this.room.fetch(request);}
 webSocketMessage(ws,message){return this.room.webSocketMessage(ws,message);}
 webSocketClose(ws){return this.room.webSocketClose(ws);}
 webSocketError(ws){return this.room.webSocketError(ws);}
 alarm(){return this.room.alarm();}
}
export default {fetch(request,env){return new URL(request.url).pathname.startsWith('/api/coop/')?routeCoop(request,env):leaderboard.fetch(request,env);}};
