import fs from 'node:fs';
export function parse(file){
 const L=fs.readFileSync(file,'utf8').split('\n');
 let i=L.findIndex(l=>l==='// ---- binding ----');
 const items=[];let section=null;let pend=[];let secText={};
 while(i<L.length){
  const l=L[i];
  const m=/^\/\/ ---- (.*) ----$/.exec(l);
  if(m){section=m[1];secText[section]=[];i++;while(/^\/\//.test(L[i]??'')){secText[section].push(L[i]);i++}continue}
  if(l===''){if(pend.length) throw new Error('comment without item '+pend[0]);i++;continue}
  if(l.startsWith('export ')){
   let depth=0,buf=[];
   for(;;){const x=L[i];buf.push(x);const c=x.replace(/^\s*(\/\*\*.*|\*.*|\/\/.*)$/,'').replace(/=>/g,'  ').replace(/"[^"]*"/g,'""');
    for(const ch of c){if('({[<'.includes(ch))depth++;if(')}]>'.includes(ch))depth--;}
    i++;if(depth===0&&c.trimEnd().endsWith(';'))break;}
   const decl=buf.join('\n');const name=/^export (?:const|type) (\w+)/.exec(decl)[1];
   items.push({name,section,comment:pend,decl});pend=[];continue}
  pend.push(l);i++;
 }
 return {items,secText};
}
export function assignment(){
 const s=fs.readFileSync('/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/acquisition.md','utf8').split('## Every item, by piece')[1];
 const out={};let pkg=null;const secs={};
 for(const l of s.split('\n')){let m=/^### `intake\/(\w+)`/.exec(l);if(m){pkg=m[1];secs[pkg]=[];continue}
  m=/^- \*\*(.*?)\*\* \(\d+\): (.*)$/.exec(l);if(m){secs[pkg].push(m[1]);for(const n of m[2].split(',').map(x=>x.trim())) {if(out[n])throw n;out[n]={pkg,sec:m[1]}}}}
 return {of:out,secs};
}
