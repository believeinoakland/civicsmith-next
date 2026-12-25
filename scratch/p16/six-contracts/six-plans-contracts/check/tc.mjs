import fs from 'fs';import path from 'path';
const W='/home/user/six-plans-contracts/',D=process.argv[2];const P=W+'docs/engineering/slices/splits/contracts/';
const paths={};for(const t of fs.readdirSync(W+'packages'))for(const p of fs.readdirSync(W+'packages/'+t)){const f=W+`packages/${t}/${p}/contract.ts`;if(fs.existsSync(f))paths[`@civicsmith/${t}-${p}`]=[f]}
fs.rmSync(D+'/pp',{recursive:true,force:true});fs.mkdirSync(D+'/pp');
for(const f of fs.readdirSync(P)){fs.copyFileSync(P+f,D+'/pp/'+f);const n='@civicsmith/'+f.slice(0,-3);const main=paths[n]&&fs.readFileSync(paths[n][0],'utf8');paths[n]=[D+'/pp/'+f]}
fs.writeFileSync(D+'/tsconfig.json',JSON.stringify({compilerOptions:{strict:true,noUncheckedIndexedAccess:true,exactOptionalPropertyTypes:true,target:'es2023',lib:['es2023'],module:'nodenext',moduleResolution:'nodenext',allowImportingTsExtensions:true,noEmit:true,skipLibCheck:true,types:[],paths},files:[D+'/pp/slice-plans.ts',D+'/pp/slice-plan-replies.ts']}));
