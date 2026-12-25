import {readFileSync,existsSync,readdirSync} from "node:fs"
const R="/home/user/w6-acquisition-contracts/",P=R+"docs/engineering/slices/splits/contracts/"
for(const n of ["text","interpretation","acquisition"]){const t=readFileSync(P+`intake-${n}.ts`,"utf8")
 const body=t.replace(/import type[\s\S]*?from "[^"]+";/g,"")
 for(const m of t.matchAll(/import type \{([\s\S]*?)\} from "@civicsmith\/(\w+)-([^"]+)"/g)){
  const paper=P+`${m[2]}-${m[3]}.ts`, main=R+`packages/${m[2]}/${m[3]}/contract.ts`
  for(const x of m[1].split(",").map(s=>s.trim()).filter(Boolean)){
   const re=new RegExp(`\\b(type|const|interface|function) ${x}\\b|^  ${x},$`,"m")
   const a=existsSync(paper)&&re.test(readFileSync(paper,"utf8")),b=existsSync(main)&&re.test(readFileSync(main,"utf8"))
   if(!(existsSync(paper)?a:b))console.log(n,m[2]+"/"+m[3],x,"paper",a,"main",b)
   if(!new RegExp(`\\b${x}\\b`).test(body))console.log("UNUSED",n,x)
  }}}
