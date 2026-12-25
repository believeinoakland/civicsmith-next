import {readdirSync as d,existsSync as e,writeFileSync as w} from 'node:fs';const R='/home/user/w8-following-contracts/';const p={};
for(const l of d(R+'packages'))for(const n of d(R+'packages/'+l)){const f=R+`packages/${l}/${n}/contract.ts`;if(e(f))p[`@civicsmith/${l}-${n}`]=[f]}
const D=R+'docs/engineering/slices/splits/contracts/';for(const f of d(D)){const n=f.replace('.ts','');if(n!=='intake-file-safety')p['@civicsmith/'+n]=[D+f]}
w(process.argv[2],JSON.stringify({compilerOptions:{noEmit:true,strict:true,target:'esnext',module:'nodenext',moduleResolution:'nodenext',allowImportingTsExtensions:true,skipLibCheck:true,types:[],lib:['esnext','webworker'],paths:p},files:['found-row-changes','slice-follow-readings','slice-following','slice-watches'].map(x=>D+x+'.ts')}))
