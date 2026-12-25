import fs from 'node:fs';import {execSync} from 'node:child_process';
const R='/home/user/w6-acquisition-contracts/';const T=process.cwd()+'/tc/';
const papers={};for(const f of fs.readdirSync(R+'docs/engineering/slices/splits/contracts'))papers[f.replace('.ts','')]=R+'docs/engineering/slices/splits/contracts/'+f;
for(const p of ['text','interpretation','acquisition'])papers['intake-'+p]=R+`docs/engineering/slices/splits/contracts/intake-${p}.ts`;
// wave 5's and norms' own are not needed beside today's; take only capture's family and ours
const use=['intake-captured-files','intake-capture','intake-gathering','intake-review','intake-withholding','intake-text','intake-interpretation','intake-acquisition'];
const paths={};
for(const f of execSync('git ls-files "packages/*/*/contract.ts"',{cwd:R}).toString().trim().split('\n')){
 const n=f.split('/').slice(1,3).join('-');let s=fs.readFileSync(R+f,'utf8');
 if(use.includes(n)&&papers[n]&&n!=='intake-file-safety')s=fs.readFileSync(papers[n],'utf8');
 if(n==='intake-file-safety')s+=fs.readFileSync('filesafety.add.ts','utf8');
 s=s.replace(/^import (type )?\{[^}]*\} from "\.\/src[^"]*";\n/gm,'').replace(/^import .* from "\.\/src[^"]*";\n/gm,'');
 s=s.replace(/^export const /gm,'export declare const ').replace(/\s*=\s*\w+Impl;/g,';');
 fs.writeFileSync(T+n+'.ts',s);paths['@civicsmith/'+n]=['./'+n+'.ts'];}
fs.writeFileSync(T+'tsconfig.json',JSON.stringify({compilerOptions:{noEmit:true,strict:true,exactOptionalPropertyTypes:true,noUnusedLocals:true,skipLibCheck:true,allowImportingTsExtensions:true,module:'esnext',moduleResolution:'bundler',target:'esnext',lib:['esnext','dom'],types:[],paths},files:['intake-text.ts','intake-interpretation.ts','intake-acquisition.ts']}));
