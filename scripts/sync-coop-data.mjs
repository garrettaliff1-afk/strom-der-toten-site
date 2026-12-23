import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync('strom-der-toten.html','utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function section(start,end){const a=script.indexOf(start),b=script.indexOf(end,a+start.length);if(a<0||b<0)throw Error(start);return script.slice(a,b);}
function line(prefix){const l=script.split('\n').find(x=>x.startsWith(prefix));if(!l)throw Error(prefix);return l;}
const code=[line('const rand='),section('/* ================= MAP ================= */','/* ---------- Lichtspielhaus:'),line('const WMAT='),line('const HINTS='),line('function distRect('),line('const OUTDOOR='),line('const ZTINT='),section('/* ================= LAYOUT:', 'function paintProps('),line('const RAR='),section('const TYPES=','const MAKERS=')].join('\n');
const c=vm.createContext({});vm.runInContext(code,c);const data=JSON.parse(vm.runInContext(`JSON.stringify({maps:Object.fromEntries(Object.entries(MAPDEF).map(([id,m])=>[id,Object.fromEntries(['zones','rooms','doors','props','spawns','perks','crates','wallbuys','objs','caps','pads','lanterns','valves','traps','outdoor','lamps','hints','stencils','wmat','ztint'].map(k=>[k,m[k]]))])),types:TYPES,rarity:RAR.slice(0,5),wallbuys:WALLBUYS.map(o=>({type:o.type,cost:o.cost}))})`,c));
const previous=fs.readFileSync('coop/data.js','utf8'),balance=previous.slice(previous.indexOf('export const PERKS='));
if(!balance.startsWith('export const PERKS='))throw Error('Missing co-op balance data');
fs.writeFileSync('coop/data.js','// Derived from the existing Strom der Toten Standard maps and base weapon definitions.\nexport const DATA = '+JSON.stringify(data,null,2)+';\n\n'+balance);
console.log(Object.keys(data.maps),Object.keys(data.types),data.wallbuys);
