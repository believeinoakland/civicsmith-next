import {readFileSync} from 'fs';
const t={};for(const l of readFileSync('canon.txt','utf8').split('\n')){const m=/^([a-z0-9]{5,7})  \S+ · \S+   (.*)$/.exec(l);if(m)t[m[1]]=m[2]}
for(const p of['understanding','reevaluation','aspirations'])readFileSync('/home/user/w11-understanding-contracts/docs/engineering/slices/splits/contracts/slice-'+p+'.ts','utf8').split('\n').forEach((l,i)=>{const m=/canon:(\w+) — (.*)$/.exec(l);if(m&&t[m[1]]!==m[2])console.log(p,i+1,m[1],'|',m[2],'|',t[m[1]]); if(l.length>120&&!/canon:/.test(l))console.log('long',p,i+1)});
