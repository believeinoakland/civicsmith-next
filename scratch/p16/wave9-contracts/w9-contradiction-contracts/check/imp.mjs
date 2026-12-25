import fs from 'fs';
const P='/home/user/w9-contradiction-contracts/';const d=P+'docs/engineering/slices/splits/contracts/';
import {execFileSync} from 'child_process';
const pk=execFileSync('bash',['-c',`cd ${P}packages; for f in */*/package.json; do echo "$(node -p "require('./$f').name") $(dirname $f)"; done`]).toString().trim().split('\n').map(l=>l.split(' '));const M=new Map(pk);
for(const f of ['slice-contradiction','slice-contradiction-acts']){const t=fs.readFileSync(d+f+'.ts','utf8');console.log(f);
 for(const m of t.matchAll(/(?:import|export) type \{([^}]*)\} from "(@civicsmith\/([\w-]+))"/g)){const pf=d+m[3]+'.ts';let src=fs.existsSync(pf)?fs.readFileSync(pf,'utf8'):null;let w='paper';if(!src){const dir=M.get(m[2]);w='main';src=dir?fs.readFileSync(P+'packages/'+dir+'/contract.ts','utf8'):''; }
  for(const n of m[1].split(',').map(s=>s.trim()).filter(Boolean)){const ok=new RegExp(`export (declare )?(type|const) ${n}\\b`).test(src)||new RegExp(`export (type )?\\{[^}]*\\b${n}\\b[^}]*\\}`).test(src);if(!ok)console.log('  MISSING',n,m[3],w);
   const uses=(t.replace(m[0],'').match(new RegExp(`\\b${n}\\b`,'g'))||[]).length;if(!uses)console.log('  UNUSED',n)}}}
