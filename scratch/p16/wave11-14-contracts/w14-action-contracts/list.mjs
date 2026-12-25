import {parse} from "./parse.mjs";import fs from "node:fs";
const items=parse(new URL("./source.ts",import.meta.url).pathname);
const md=fs.readFileSync("/home/user/w14-action-contracts/docs/engineering/slices/splits/action.md","utf8");
const full=md.slice(md.indexOf("## The full assignment"));const A={};
for(const p of ["slice/action","slice/litigation-holds","slice/action-dates"]){const a=full.slice(full.indexOf("### `"+p+"`"));const e=a.indexOf("\n### ",5);const s=e<0?a:a.slice(0,e);for(const l of s.split("\n")){const m=l.match(/^- \*(?!Divided|Written|New|Sum)[^*]*\*(.*)$/);if(m)for(const n of m[1].matchAll(/`(\w+)`/g)){(A[n[1]]??=[]).push(p)}}}
const ex=items.filter(i=>i.exported);
console.log("exported",ex.length,"drawn",Object.keys(A).length);
console.log("new",ex.filter(i=>!A[i.name]).map(i=>i.name),"gone",Object.keys(A).filter(n=>!ex.find(i=>i.name===n)),"twice",Object.entries(A).filter(([,v])=>v.length>1).map(e=>e[0]));
console.log("private",items.filter(i=>!i.exported).map(i=>i.name), "total bytes",items.reduce((s,i)=>s+i.text.length,0));
fs.writeFileSync(new URL("./drawn.json",import.meta.url).pathname,JSON.stringify(Object.fromEntries(Object.entries(A).map(([k,v])=>[k,v[0]]))));
