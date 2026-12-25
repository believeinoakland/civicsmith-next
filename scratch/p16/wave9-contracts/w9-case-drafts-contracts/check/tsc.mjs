import {readFileSync,writeFileSync,readdirSync,existsSync} from "node:fs";
const R="/home/user/w9-case-drafts-contracts/",W=process.argv[2];const paths={};
for(const t of readdirSync(R+"packages"))for(const p of readdirSync(R+"packages/"+t)){const j=R+`packages/${t}/${p}/package.json`;if(existsSync(j)&&existsSync(R+`packages/${t}/${p}/contract.ts`))paths[JSON.parse(readFileSync(j)).name]=[R+`packages/${t}/${p}/contract.ts`]}
for(const p of ["slice-publication","slice-public-docket","slice-case-drafts","slice-review-copies"])paths["@civicsmith/"+p]=[R+`docs/engineering/slices/splits/contracts/${p}.ts`];
const base=JSON.parse(readFileSync(R+"packages/slice/case-drafts/tsconfig.json","utf8").replace(/^\s*\/\/.*$/gm,""));
writeFileSync(W+"/tsc/tsconfig.json",JSON.stringify({compilerOptions:{strict:true,noUncheckedIndexedAccess:true,verbatimModuleSyntax:true,module:"nodenext",moduleResolution:"nodenext",target:"es2024",lib:["es2024"],allowImportingTsExtensions:true,noEmit:true,skipLibCheck:true,types:[],paths},files:[R+"docs/engineering/slices/splits/contracts/slice-case-drafts.ts",R+"docs/engineering/slices/splits/contracts/slice-review-copies.ts"]}));
