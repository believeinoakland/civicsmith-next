import fs from "node:fs";const D=process.argv[2];
const ids=new Set(fs.readFileSync(D+"/below.txt","utf8").match(/\bn[0-9a-z]{8}\b/g));
const seen=new Set();let o="";
for(const f of fs.readdirSync(D).filter(f=>f.startsWith("n-"))){let on=false,skip=false;
 for(const l of fs.readFileSync(D+"/"+f,"utf8").split("\n")){const m=/^(n[0-9a-z]{8})\s/.exec(l);
  if(m){on=ids.has(m[1])&&!seen.has(m[1]);if(on){seen.add(m[1]);o+="\n"+f.slice(2,8)+" "+l.replace("  (open)","")+"\n"}continue}
  if(!on||!l.trim())continue;
  if(/^  cited at/.test(l)){o+="  "+l.trim().slice(0,160)+"\n";continue}
  if(/^\s*(body|title|text)? ?before/.test(l)){skip=true;continue} if(/^    \S.*(now|after):/.test(l))skip=false; if(/^  \S/.test(l))skip=false; if(skip)continue;
  o+="  "+l.trim().slice(0,330)+"\n"}}
fs.writeFileSync(D+"/read.txt",o);console.log(o.length,seen.size,[...ids].filter(i=>!seen.has(i)))
