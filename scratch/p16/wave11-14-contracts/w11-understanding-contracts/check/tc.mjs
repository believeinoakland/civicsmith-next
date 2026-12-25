import {readdirSync,existsSync,writeFileSync,copyFileSync,readFileSync,mkdirSync} from 'fs';import {execSync} from 'child_process';
const R='/home/user/w11-understanding-contracts/';const paths={};
for(const t of readdirSync(R+'packages'))for(const p of readdirSync(R+'packages/'+t)){const f=R+'packages/'+t+'/'+p+'/contract.ts';if(existsSync(f))paths['@civicsmith/'+t+'-'+p]=[f]}
mkdirSync('tc/p',{recursive:true});
for(const f of readdirSync(R+'docs/engineering/slices/splits/contracts')){copyFileSync(R+'docs/engineering/slices/splits/contracts/'+f,'tc/p/'+f);}
for(const f of ['slice-docket','slice-docket-signing','slice-docket-inbox'])writeFileSync('tc/p/'+f+'.ts',execSync('git show claude/w10-docket-contracts:docs/engineering/slices/splits/contracts/'+f+'.ts',{cwd:R,maxBuffer:1e8}));
for(const f of readdirSync('tc/p')){const n='@civicsmith/'+f.replace('.ts','');const landed=paths[n];paths[n]=[process.cwd()+'/tc/p/'+f];}
writeFileSync('tc/tsconfig.json',JSON.stringify({compilerOptions:{strict:true,noUncheckedIndexedAccess:true,verbatimModuleSyntax:true,noEmit:true,noUnusedLocals:true,module:'esnext',moduleResolution:'bundler',target:'es2024',lib:['es2024','dom'],skipLibCheck:true,types:[],allowImportingTsExtensions:true,paths},files:['p/slice-understanding.ts','p/slice-reevaluation.ts','p/slice-aspirations.ts']}));
