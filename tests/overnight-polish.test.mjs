import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document={createElement:()=>({getContext:()=>({})})};
const {layoutPlayerTags,nearestLiving}=await import('../coop/renderer.js');
test('four overlapping player names remain distinct; downed and local labels have priority',()=>{
 const tags=Array.from({length:4},(_,slot)=>({slot,text:'Player '+slot,x:160,y:180,down:slot===3,local:slot===0}));
 const boxes=layoutPlayerTags(tags,320,420,t=>t.length*8);
 assert.equal(boxes.length,4);assert.deepEqual(boxes.map(b=>b.slot),[3,0,1,2]);
 for(const a of boxes)for(const b of boxes)if(a!==b)assert.ok(a.y+a.h<=b.y||b.y+b.h<=a.y);
});
test('tags clamp to small viewport without crossing edges',()=>{
 const boxes=layoutPlayerTags([{slot:0,text:'Very Long Callsign',x:0,y:2,local:true}],120,90,t=>t.length*8);
 assert.equal(boxes.length,1);const [b]=boxes;assert.ok(b.x>=6&&b.x+b.w<=114&&b.y>=6&&b.y+b.h<=84);
});
test('nearest living player matches Euclidean order and preserves ties and fallback',()=>{
 const p=[{x:1,y:0},{x:-1,y:0},{x:20,y:0}];assert.equal(nearestLiving(p,0,0,null),p[0]);assert.equal(nearestLiving(p,19,1,null),p[2]);assert.equal(nearestLiving([],0,0,p[1]),p[1]);
});
