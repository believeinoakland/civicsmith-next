import {readFileSync} from 'node:fs'
const src=readFileSync(new URL('./lower.js',import.meta.url),'utf8').replace(/^export const meta/,'const meta')
const calls=[]
const agent=async(prompt,o)=>{calls.push({label:o.label,prompt});
 if(o.label.startsWith('compacted?')){const m=/compacted\.ts "([^"]+)"/.exec(prompt);return `OK 100K ${m[1]}`}
 if(o.schema)return{findings:[{id:'V1',severity:'defect',where:'x:1',what:'w'}]}
 return 'said '+o.label}
const parallel=(fs)=>Promise.all(fs.map(f=>f()))
const AF=Object.getPrototypeOf(async()=>{}).constructor
const r=await new AF('agent','parallel','phase','log','pipeline',src)(agent,parallel,()=>{},console.log,null)
console.log(JSON.stringify(r,null,1));for(const c of calls){console.log(c.label,c.prompt.length,/undefined|\[object/.test(c.prompt)?'BAD '+/.{60}(undefined|\[object).{40}/.exec(c.prompt)?.[0]:'')}
if(process.argv[2])console.log(calls.find(c=>c.label===process.argv[2]).prompt)
