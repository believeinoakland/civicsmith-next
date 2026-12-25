// copy of along/Paths/pathsTo/linesRead over n first lines by n second lines, each on its own document
class Paths{kept=[];#n=new Set();add(p){const c=[...p.needs].sort().reduce((s,i)=>[...s,...s.map(o=>`${o} ${i}`)],[""]);if(c.some(o=>this.#n.has(o)))return;this.#n.add(c.at(-1));this.kept.push(p)}}
const n=+process.argv[2];const id=(k,i)=>`${k}-2026-${String(i).padStart(6,"0")}`;
const L=(k,b)=>Array.from({length:n},(_,i)=>({id:id("LIN",b+i),doc:id("DOC",b+i)}));
const al=(p,l)=>({lines:[...p.lines,l.id],needs:[...new Set([...p.needs,l.doc])]});
const [a,b]=[L("a",0),L("b",n)];global.gc();const m0=process.memoryUsage().heapUsed;const t=performance.now();
const firsts=a.map(l=>al({lines:[],needs:[]},l));
const further=b.flatMap(l=>firsts.map((p,at)=>({at,path:al(p,l)})));
const P=new Paths();for(const{path}of further.sort((x,y)=>x.at-y.at))P.add(path);
const read=P.kept.map(({lines})=>({lines,since:"2026-12-25T06:00:00.000Z"}));
global.gc();const m=process.memoryUsage().heapUsed-m0;
let bytes=0;for(let i=0;i<read.length;i+=500)bytes+=JSON.stringify(read.slice(i,i+500)).length;
console.log(n,P.kept.length,(m/1e6).toFixed(0)+" MB held",(bytes/1e6).toFixed(0)+" MB written",(performance.now()-t|0)+" ms",further.length);
