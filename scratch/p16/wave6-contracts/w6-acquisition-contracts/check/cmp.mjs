import {readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {createRequire} from "node:module"
const r=createRequire("/home/user/w6-acquisition-contracts/package.json")
const ts=r("/home/user/w6-acquisition-contracts/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript")
const D="/tmp/claude-0/s/952222146101/scratchpad/wave6-contracts/w6-acquisition-contracts/check/", P="/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/contracts/"
function items(f){const t=readFileSync(f,"utf8").replace(/^<<<<<<< [^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>> [^\n]*\n/gm,"$1")
 const s=ts.createSourceFile(f,t,99,true);const m=new Map;const o=[]
 for(const n of s.statements){let names=[];if(ts.isVariableStatement(n))names=n.declarationList.declarations.map(d=>d.name.getText());else if(n.name)names=[n.name.text];else if(ts.isExportDeclaration(n))names=["export:"+n.getText().slice(0,3000)];else if(ts.isImportDeclaration(n))names=["import:"+n.getText()];else names=["other:"+n.getText().slice(0,80)]
 const k=names.join(",");const exp=/^export/.test(n.getText());const e=[k,(m.get(k)?.[1]??"")+n.getFullText().trim(),exp];m.set(k,e)}
 return m}
const src=items(D+"source.ts");const ps=["text","interpretation","acquisition"].map(x=>[x,items(P+`intake-${x}.ts`)])
mkdirSync(D+"d",{recursive:true})
let out="";const used=new Set
for(const [k,e] of src){if(/^(import|export|other):/.test(k)){continue}
 const h=ps.filter(p=>p[1].has(k)).map(p=>p[0]);if(h.length!=1)console.log("COUNT",k,h.join()||"none",e[2]?"exported":"private");
 for(const [n,p] of ps)if(p.has(k)&&p.get(k)[1]!==e[1]){writeFileSync(D+"d/a",e[1]+"\n");writeFileSync(D+"d/b",p.get(k)[1]+"\n");const {spawnSync}=await import("node:child_process");out+=`\n######## ${k} [${n}]\n`+spawnSync("git",["diff","--no-index","--word-diff=plain","-U0","a","b"],{cwd:D+"d",encoding:"utf8"}).stdout.split("\n").slice(5).join("\n")}}
writeFileSync(D+"diffs.txt",out)
for(const [n,p] of ps){console.log("NEW",n,[...p.values()].filter(e=>!src.has(e[0])&&!/^(import|export|other):/.test(e[0])).map(e=>e[0]+(e[2]?"":"(priv)")).join(" "))
 console.log([...p.values()].filter(e=>/^(import|export|other):/.test(e[0])).map(e=>e[1]).join("\n").slice(0,9000))}
console.log(src.size)
