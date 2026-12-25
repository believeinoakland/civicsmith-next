import {readFileSync} from "node:fs";
// Splits a formatted contract into chunks: {name, section, text, exported, start}
export function chunks(text){
  const L=text.split("\n"); const out=[]; let buf=[],depth=0,inDecl=false,section="head",blk=false;
  const strip=(l)=>{ // remove comments and strings
    let r="",i=0;
    while(i<l.length){
      if(blk){const e=l.indexOf("*/",i); if(e<0) return r; blk=false;i=e+2;continue;}
      if(l.startsWith("/*",i)){blk=true;i+=2;continue;}
      if(l.startsWith("//",i)) return r;
      const c=l[i]; if(c==='"'||c==='`'||c==="'"){let j=i+1; while(j<l.length&&l[j]!==c){if(l[j]==="\\")j++;j++;} r+='""'; i=j+1; continue;}
      r+=c;i++;
    } return r;};
  for(let n=0;n<L.length;n++){const l=L[n];
    const m=/^\/\/ ---- (.*) ----$/.exec(l);
    if(m&&!inDecl){ if(buf.some(x=>x.trim())) out.push({name:null,section,text:buf.join("\n").trim()}); section=m[1]; buf=[]; continue;}
    if(!inDecl&&!buf.length&&!l.trim()) continue;
    if(!inDecl&&!blk&&!l.trim()&&buf.length){ out.push({name:null,section,text:buf.join("\n").trim(),start:n}); buf=[]; continue;}
    buf.push(l); const s=strip(l);
    if(s.trim()) inDecl=true;
    for(const c of s){ if("([{".includes(c))depth++; if(")]}".includes(c))depth--; }
    if(inDecl&&depth===0&&/;\s*$/.test(s)){
      const t=buf.join("\n"); const d=/^(export )?(?:declare )?(?:type|const) ([A-Za-z_0-9]+)/m.exec(t);
      const imp=/^(import|export) (type )?\{|^export \*/m.exec(t);
      out.push({name:d&&!imp?d[2]:null,section,text:t,exported:!!(d&&d[1]),imp:!!imp}); buf=[];inDecl=false;}
  }
  return out;
}
if(process.argv[1].endsWith("items.mjs")){
  const [,,f,...names]=process.argv; const c=chunks(readFileSync(f,"utf8"));
  if(!names.length){ let s=""; for(const x of c){ if(x.section!==s){s=x.section;console.log("## "+s);} if(x.name) console.log("  "+x.name+" "+Buffer.byteLength(x.text)+(x.exported?"":" private"));}}
  else for(const n of names){const x=c.find(y=>y.name===n); console.log(x?x.text:"-- none: "+n);console.log()}
}
