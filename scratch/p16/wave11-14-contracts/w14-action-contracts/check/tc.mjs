import fs from 'node:fs';import path from 'node:path';
const R=process.cwd(),C=process.argv[2];const paths={};
for(const t of fs.readdirSync('packages'))for(const p of fs.readdirSync('packages/'+t)){const f=`${R}/packages/${t}/${p}/contract.ts`;if(fs.existsSync(f))paths[`@civicsmith/${t}-${p}`]=[f]}
const D='docs/engineering/slices/splits/contracts';for(const f of fs.readdirSync(D))paths['@civicsmith/'+f.replace('.ts','')]=[`${R}/${D}/${f}`];
for(const n of ['case-checks','case-preparation','case-evidence','case-drafts'])paths['@civicsmith/slice-'+n]=[`${C}/w13-${n}.ts`];
fs.writeFileSync(C+'/tsconfig.json',JSON.stringify({compilerOptions:{strict:true,noUncheckedIndexedAccess:true,exactOptionalPropertyTypes:true,verbatimModuleSyntax:true,module:'esnext',moduleResolution:'bundler',target:'es2023',lib:['es2023','dom'],noEmit:true,skipLibCheck:true,allowImportingTsExtensions:true,noUnusedLocals:true,types:[],paths},files:['slice-action','slice-action-keeping','slice-litigation-holds','slice-action-dates'].map(n=>`${R}/${D}/${n}.ts`)}));
