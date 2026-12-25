// the inner loop of evaluate(), one segment: F first facts x 1 second x J joining lines each on its own document
const [F,J]=process.argv.slice(2).map(Number);
const joining=Array.from({length:J},(_,j)=>({lines:[`LIN-2026-${String(j).padStart(6,"0")}`]}));
const found=new Map();const t=Date.now();
for(let f=0;f<F;f++) for(const [j,join] of joining.entries()){
 const inputs=[{owner:"money",id:`MNY-2026-${f}`},{owner:"line",id:"LIN-2026-999999"},...join.lines.map(id=>({owner:"line",id}))];
 found.set(JSON.stringify(inputs),{inputs,rests:[],ways:[{says:[],before:joining.slice(0,j).map(({lines})=>lines),leading:0}]});
}
let bytes=0;for(const {ways} of found.values())bytes+=JSON.stringify(ways).length;
console.log(F,J,"results",found.size,"heap MB",Math.round(process.memoryUsage().heapUsed/1e6),"ways JSON MB",Math.round(bytes/1e6),"ms",Date.now()-t);
