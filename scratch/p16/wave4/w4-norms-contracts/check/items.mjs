import {createRequire} from "module"; import fs from "fs";
const req=createRequire(import.meta.url);const ts=req("/home/user/w4-norms-contracts/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript");
const C="/home/user/w4-norms-contracts/docs/engineering/slices/splits/contracts/";
export function parse(f){const t=fs.readFileSync(f,"utf8");const s=ts.createSourceFile(f,t,99,true);const m=new Map();
for(const n of s.statements){if(ts.isImportDeclaration(n))continue;let names=[];if(n.name)names=[n.name.text];else if(ts.isVariableStatement(n))names=n.declarationList.declarations.map(d=>d.name.text);else names=["?"+n.getText().slice(0,60)];
const exp=(n.modifiers||[]).some(x=>x.kind===ts.SyntaxKind.ExportKeyword);
m.set(names.join(","),{exp,text:t.slice(n.getFullStart(),n.end).trim()})}return m}
const s=parse("source.ts"),a=parse(C+"substrate-norms.ts"),b=parse(C+"substrate-norm-binding.ts");
console.log(s.size,a.size,b.size);
let same=0;const out=[];
for(const [k,v] of s){const A=a.get(k),B=b.get(k);if(A&&B)console.log("BOTH",k);if(!A&&!B)console.log("NEITHER",k);const x=A||B;if(x){if(x.text===v.text)same++;else out.push([k,A?"norms":"binding",v.text,x.text])}}
console.log("same",same,"changed",out.map(o=>o[0]+":"+o[1]).join(" "));
for(const [n,m] of [["norms",a],["binding",b]])console.log("NEW",n,[...m].filter(([k])=>!s.has(k)).map(([k,v])=>(v.exp?"":"!")+k).join(" "));
import {execSync} from "child_process";
let r="";for(const [k,w,o,n] of out){fs.writeFileSync("o.txt",o.replace(/\/\/ ?|\*\//g,"").split(/\s+/).join("\n")+"\n");fs.writeFileSync("n.txt",n.replace(/\/\/ ?/g,"").split(/\s+/).join("\n")+"\n");
let d="";try{d=execSync("git diff --no-index --word-diff=plain --no-color -U100000 o.txt n.txt",{encoding:"utf8"})}catch(e){d=e.stdout}
r+=`##### ${k} (${w})\n`+d.split("\n").slice(5).join(" ")+"\n\n"}
fs.writeFileSync("changed.txt",r);
let nn="";for(const [n,m] of [["norms",a],["binding",b]])for(const [k,v] of m)if(!s.has(k))nn+=`##### ${n} ${k}\n${v.text}\n\n`;fs.writeFileSync("new.txt",nn);
