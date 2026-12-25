import fs from "fs";import{execSync}from"child_process";
const t=fs.readFileSync("diff.txt","utf8").split(/^(?==== )/m);
const n=s=>s.replace(/\n \*  ?/g," ").replace(/\s+/g," ").trim().split(" ").join("\n")+"\n";
let o="";for(const b of t){const m=b.match(/^=== (.*)\n--- src\n([\s\S]*?)\n--- paper\n([\s\S]*?)$/);if(!m){o+=b;continue}
 const sec=b.match(/^SEC .*$/m);if(sec)o+=sec[0]+"\n";const p=m[3].replace(/^SEC .*$/mg,"");
 if(n(m[2])===n(p))continue;fs.writeFileSync("a",n(m[2]));fs.writeFileSync("b",n(p));
 let d="";try{execSync("diff -U4 a b")}catch(e){d=e.stdout.toString()}
 const g=d.split("\n").slice(2);let line="",mode=" ";for(const l of g){const c=l[0]||" ";if(c==="@"){line+="\n   ... ";mode=" ";continue}const w=l.slice(1);if(c!==mode){if(mode==="-")line+=" -]";if(mode==="+")line+=" +}";if(c==="-")line+=" [-";if(c==="+")line+=" {+";mode=c}line+=" "+w}
 o+="## "+m[1]+line+"\n"}
fs.writeFileSync("wd.txt",o);
