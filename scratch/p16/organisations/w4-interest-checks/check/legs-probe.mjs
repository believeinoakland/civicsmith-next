import assert from "node:assert/strict";
const {legsRead,linesTold,linesSince}=await import(process.argv[2]);
const r=n=>Math.floor(Math.random()*n);
let two=0,merged=0;
for(let t=0;t<20000;t++){
 let held=[],chains=new Map(),legs,pairs;
 const nf=1+r(4),ns=1+r(4); const via={};
 for(let i=0;i<nf;i++)via["f"+i]="M"+r(3); for(let i=0;i<ns;i++)via["s"+i]="M"+r(3);
 for(let run=1;run<=4;run++){
  if(run>1&&r(2)){const[a,b]=["M"+r(3),"M"+r(3)];for(const k in via)if(via[k]===a)via[k]=b;merged++}
  const F=[...Array(nf).keys()].map(i=>"f"+i).filter(()=>r(5)),Q=[...Array(ns).keys()].map(i=>"s"+i).filter(()=>r(5)),W=r(6)?[]:["w"];
  const met=new Set(Q.map(k=>via[k]));
  legs=[...W.map(line=>({line,step:0,via:null})),...F.filter(k=>met.has(via[k])).map(line=>({line,step:1,via:via[line]})),...Q.map(line=>({line,step:2,via:via[line]}))];
  pairs=[...W.map(w=>[w]),...F.flatMap(f=>Q.filter(q=>via[q]===via[f]).map(q=>[f,q]))];
  held=legsRead(JSON.parse(JSON.stringify(held)),legs,"t"+run);
  chains=new Map(pairs.map(p=>[p.join(" "),chains.get(p.join(" "))??"t"+run]));
  const hid=new Set([...F,...Q,...W].filter(()=>r(2)));
  const want=pairs.find(p=>p.every(x=>!hid.has(x)))??null;
  assert.deepEqual(linesTold(held,x=>!hid.has(x)),want);
  for(const p of pairs){if(p.length===2)two++;assert.equal(linesSince(held,p),chains.get(p.join(" ")),JSON.stringify([held,p]))}
 }}
console.log("agree",two,merged);
const n=5000;const legs=[1,2].flatMap(step=>Array.from({length:n},(_,i)=>({line:`LIN-2026-${step}${String(i).padStart(6,"0")}`,step,via:"PER-2026-000001"})));
global.gc();const m=process.memoryUsage().heapUsed,t0=performance.now();const h=legsRead([],legs,"2026-12-25T06:00:00.000Z");global.gc();
console.log("5000 by 5000:",((process.memoryUsage().heapUsed-m)/1e6).toFixed(1),"MB held",(JSON.stringify(h).length/1e6).toFixed(1),"MB written; row of 100:",JSON.stringify(h.slice(0,100)).length);
console.log(linesTold(h,x=>x.endsWith("4999")),(performance.now()-t0|0)+" ms");
