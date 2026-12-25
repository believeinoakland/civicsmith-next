import {readdirSync,existsSync,writeFileSync} from "node:fs";
const R="/home/user/w10-docket-contracts";const P=R+"/docs/engineering/slices/splits/contracts/";const paths={};
for(const t of readdirSync(R+"/packages"))for(const p of readdirSync(R+"/packages/"+t)){const f=`${R}/packages/${t}/${p}/contract.ts`;if(existsSync(f))paths[`@civicsmith/${t}-${p}`]=[f];}
for(const f of readdirSync(P))paths["@civicsmith/"+f.slice(0,-3)]=[P+f];
writeFileSync(new URL("./tsconfig.json",import.meta.url),JSON.stringify({compilerOptions:{target:"es2024",lib:["es2024","dom","dom.iterable","esnext"],module:"nodenext",moduleResolution:"nodenext",strict:true,noEmit:true,skipLibCheck:true,exactOptionalPropertyTypes:true,noUnusedLocals:true,allowImportingTsExtensions:true,types:[],paths},files:["slice-docket.ts","slice-docket-inbox.ts","slice-docket-signing.ts","slice-reevaluation.ts","slice-understanding.ts","slice-aspirations.ts"].map(x=>P+x)}));
