import {readdirSync,existsSync,writeFileSync,mkdirSync,readFileSync,rmSync,cpSync,symlinkSync} from "node:fs";
const R="/home/user/w14-action-contracts",T="/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts/tc";
rmSync(T,{recursive:true,force:true});mkdirSync(T+"/papers",{recursive:true});
const paths={};
for(const tier of readdirSync(R+"/packages"))for(const p of readdirSync(R+"/packages/"+tier)){const c=`${R}/packages/${tier}/${p}/contract.ts`;if(existsSync(c))paths[`@civicsmith/${tier}-${p}`]=[c];}
const P=R+"/docs/engineering/slices/splits/contracts";
const take=(d,f)=>{let t=readFileSync(d+"/"+f,"utf8");writeFileSync(T+"/papers/"+f,t);paths["@civicsmith/"+f.replace(/\.ts$/,"")]=[T+"/papers/"+f];};
for(const f of readdirSync(P))take(P,f);
const W=process.argv[2];if(W)for(const f of readdirSync(W))take(W,f);
writeFileSync(T+"/tsconfig.json",JSON.stringify({extends:R+"/tsconfig.base.json",compilerOptions:{noEmit:true,composite:false,incremental:false,emitDeclarationOnly:false,allowImportingTsExtensions:true,paths,types:[],typeRoots:[],rootDir:"/"},files:["slice-action-keeping.ts","slice-action.ts","slice-litigation-holds.ts","slice-action-dates.ts"].map(f=>T+"/papers/"+f).concat(existsSync(T+"/../use.ts")?[T+"/../use.ts"]:[])}));
symlinkSync(R+"/node_modules",T+"/node_modules");
