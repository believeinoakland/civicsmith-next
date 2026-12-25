import fs from "node:fs";
export const src=fs.readFileSync("source.ts","utf8");
const T=new Map();
for(const m of (src+fs.readFileSync("p/slice-determinations.ts","utf8")+fs.readFileSync("p/slice-filings.ts","utf8")+fs.readFileSync("p/slice-escalation.ts","utf8")).matchAll(/\/\/ canon:(\w{6}) — (.*)/g)) T.set(m[1],m[2]);
for(const m of fs.readFileSync("canon.txt","utf8").matchAll(/^(\w{6})  \w+ · \w+   (.*)$/gm)) T.set(m[1],m[2]);
export const canon=k=>{if(!T.has(k))throw Error("no title "+k);return `// canon:${k} — ${T.get(k)}`};
function wrapPara(words,first,rest,w=120){const out=[];let line=first;let empty=true;for(const x of words){if(!empty&&line.length+1+x.length>w){out.push(line);line=rest;empty=true}line+=(empty?"":" ")+x;empty=false}out.push(line);return out}
const toks=s=>{ // keep `a b` spans whole
  const o=[];for(const m of s.trim().matchAll(/(?:`[^`]*`|[^\s`])+/g))o.push(m[0]);return o};
export function doc(text){const paras=text.trim().split(/\n\s*\n/);const L=[];paras.forEach((p,i)=>{if(i)L.push(" *");
  if(/^\s*\|/.test(p)){p.split("\n").forEach(r=>L.push(" *  "+r.trim()))} else L.push(...wrapPara(toks(p),i?" *  ":"/** "," *  ",i===paras.length-1?117:120))});
  L[L.length-1]+=" */";return L.join("\n")}
export function head(text){const L=[];text.trim().split(/\n\s*\n/).forEach((p,i)=>{if(i)L.push("//");
  if(/^\s*\|/.test(p))p.split("\n").forEach(r=>L.push("// "+r.trim()));else L.push(...wrapPara(toks(p),"// ","// "))});return L.join("\n")}
// ---- the source's items, each with its section
export const items=[];{const L=src.split("\n");let sec=null;const {items:its}=await import("./x.mjs");const all=its(src);
  const secs=[];L.forEach((l,i)=>{const m=/^\/\/ ---- (.*) ----$/.exec(l);if(m)secs.push([i,m[1]])});
  for(const it of all){const s=[...secs].reverse().find(([i])=>i<it.s);const t=it.text.split("\n");
    const cm=t.filter(l=>/^(\/\*\*| \*)/.test(l));const ks=t.filter(l=>/^\/\/ canon:/.test(l)).map(l=>l.slice(9,15));const code=t.filter(l=>!/^(\/\*\*| \*|\/\/ canon:)/.test(l)).join("\n");
    const text=cm.join("\n").replace(/^\/\*\* ?/,"").replace(/ ?\*\/$/,"").split("\n").map(l=>l.replace(/^ \* ? ?/,"")).join("\n").split(/\n\s*\n/).map(p=>p.split("\n").join(" ")).join("\n\n");
    items.push({name:it.name,sec:s[1],raw:it.text,text,ks,code})}}
export const by=new Map(items.map(i=>[i.name,i]));
