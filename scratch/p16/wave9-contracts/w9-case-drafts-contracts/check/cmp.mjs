import {readFileSync} from "node:fs";
const R="/home/user/w9-case-drafts-contracts/";
function items(p){const L=readFileSync(R+p,"utf8").split("\n");let out=[],buf=[],i=0,sec="";
 // strip head: until first "// ---- "
 while(!L[i].startsWith("// ---- "))i++;
 for(;i<L.length;i++){const l=L[i];
  if(l.startsWith("// ---- ")){sec=l.slice(8,-5);buf=[];continue}
  const m=l.match(/^(?:export )?(?:declare )?(?:const|type) (\w+)/);
  if(m){let c=buf.join("\n").trim();let code=[l];
    // find end: line ending with ; at depth 0
    let depth=s=>[...s].reduce((a,ch)=>a+("({[".includes(ch)?1:")}]".includes(ch)?-1:0),0);
    let d=depth(l);while(!(d<=0&&/;\s*$/.test(L[i]))){i++;code.push(L[i]);d+=depth(L[i])}
    out.push({name:m[1],exp:l.startsWith("export"),c,code:code.join("\n"),sec});buf=[];}
  else if(/^export \{/.test(l)||/^export type \{/.test(l)){let s=l;while(!s.includes(";")){s+=L[++i]}console.log("REEXPORT",p.slice(-22),s);buf=[]}
  else buf.push(l)}
 return out}
const S=items("packages/slice/case-drafts/contract.ts"),A=items("docs/engineering/slices/splits/contracts/slice-case-drafts.ts"),B=items("docs/engineering/slices/splits/contracts/slice-review-copies.ts");
console.log(S.length,S.filter(x=>x.exp).length,A.length,B.length);
const md=readFileSync(R+"docs/engineering/slices/splits/case-drafts.md","utf8");const [,x]=md.split("# Every item, by piece");const [a,b]=x.split("## `slice/review-copies`: 74 items");
const list=t=>new Set([...t.matchAll(/^- \*\*.*$/gm)].flatMap(m=>[...m[0].split("): ")[1].matchAll(/`(\w+)`/g)].map(m=>m[1])));
const la=list(a),lb=list(b);console.log("drawn",la.size,lb.size);
const norm=s=>s.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim();
const canon=s=>(s.match(/canon:\w+[^\n]*/g)||[]).sort().join("\n");
const cn=s=>norm(s).replace(/^export declare const/,"export const").replace(/ = \w+Impl;$/,";");
for(const s of S){const ia=A.filter(y=>y.name==s.name),ib=B.filter(y=>y.name==s.name);const n=ia.length+ib.length;
 const inn=ia.length?"A":"B";if(n!==1)console.log("COUNT",s.name,ia.length,ib.length);
 if(s.exp&&!(la.has(s.name)||lb.has(s.name)))console.log("not drawn",s.name);
 if(la.has(s.name)&&!ia.length||lb.has(s.name)&&!ib.length)console.log("WRONG PIECE",s.name);
 for(const y of [...ia,...ib]){
  if(canon(s.c)!==canon(y.c))console.log("CANON",s.name,"\n -",canon(s.c),"\n +",canon(y.c));
  const cs=norm(s.c.replace(/^\/\/ canon.*$/gm,"")),cy=norm(y.c.replace(/^\/\/ canon.*$/gm,""));
  if(cs!==cy)console.log("COMMENT",inn,s.name,"\n --- "+cs+"\n +++ "+cy);
  if(cn(s.code)!==cn(y.code))console.log("CODE",inn,s.name,"\n --- "+cn(s.code)+"\n +++ "+cn(y.code));
 }}
const sn=new Set(S.map(x=>x.name));
for(const [k,P] of [["A",A],["B",B]])for(const y of P)if(!sn.has(y.name))console.log("NEW",k,y.exp?"export":"local",y.name,y.sec);
