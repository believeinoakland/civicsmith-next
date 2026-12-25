import {readFileSync as r,existsSync as e} from 'node:fs';
const R='/home/user/w8-following-contracts/',D=R+'docs/engineering/slices/splits/contracts/';
const has=(t,n)=>new RegExp(`export (declare )?(const|type|function) ${n}\\b`).test(t)||[...t.matchAll(/export (type )?\{([^}]*)\}/g)].some(m=>m[2].split(',').some(z=>z.trim().replace(/^type /,'').split(' as ').pop()===n));
for(const f of['found-row-changes','slice-follow-readings','slice-following','slice-watches']){const t=r(D+f+'.ts','utf8');
 for(const m of t.matchAll(/import type \{([^}]*)\} from "@civicsmith\/([\w-]+)"/g)){const p=m[2];const paper=D+p+'.ts';const pk=R+'packages/'+p.replace('-','/')+'/contract.ts';
  for(const n of m[1].split(',').map(s=>s.trim()).filter(Boolean)){const a=e(paper)?has(r(paper,'utf8'),n):null,b=e(pk)?has(r(pk,'utf8'),n):null;
   const body=t.replace(/import type[^;]*;/g,'').replace(/\/\*\*[\s\S]*?\*\//g,'');const used=new RegExp(`\\b${n}\\b`).test(body);
   if(a===false||(!a&&!b)||!used)console.log(f,p,n,'paper',a,'main',b,'used',used)}}
 for(const m of t.split('\n').entries())if(m[1].length>120)console.log('long',f,m[0]+1,m[1].length);
}
