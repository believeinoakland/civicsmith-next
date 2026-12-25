import {sourcesIndex} from "./lib.mjs"; import {readFileSync} from "node:fs";
const idx=sourcesIndex(); const mine=["slice/docket","slice/docket-inbox","slice/docket-signing"];
for(const m of mine)for(const n of idx.get(m)??[]){const o=[...idx].filter(([k,v])=>!mine.includes(k)&&v.includes(n)).map(x=>x[0]);const o2=mine.filter(k=>k!==m&&idx.get(k)?.includes(n));if(o.length||o2.length)console.log(m,n,"<-",o.join(" "),"|",o2.join(" "))}
