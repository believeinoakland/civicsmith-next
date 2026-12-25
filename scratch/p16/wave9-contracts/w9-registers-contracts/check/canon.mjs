import fs from 'fs';
const t=fs.readFileSync('cmp.mjs','utf8').split("let o=''")[0];fs.writeFileSync('c2.mjs',t+`
const k2=x=>[...x.matchAll(/canon:(\\w+)/g)].map(m=>m[1]);
for(const k of S.keys()){const w=where.get(k);if(!w)continue;const n=all[papers.indexOf(w[0])].get(k);const a=k2(S.get(k)),b=k2(n);const d=a.filter(x=>!b.includes(x)),e=b.filter(x=>!a.includes(x));if(d.length||e.length)console.log(k,'DROPPED',d.join(),'ADDED',e.join())}
const A=new Set(k2(src)),B=new Set(k2(papers.map(p=>fs.readFileSync(R+P+p+'.ts','utf8')).join()));console.log('keys gone',[...A].filter(x=>!B.has(x)),'keys new',[...B].filter(x=>!A.has(x)));
`)
