import {createRequire} from "node:module";import {existsSync,readdirSync} from "node:fs"
const R="/home/user/w6-acquisition-contracts/",ts=createRequire(import.meta.url)(R+"node_modules/.pnpm/typescript@5.9.3/node_modules/typescript")
const P=R+"docs/engineering/slices/splits/contracts/",paths={}
for(const t of readdirSync(R+"packages"))for(const n of readdirSync(R+"packages/"+t)){const f=R+`packages/${t}/${n}/contract.ts`;if(existsSync(f))paths[`@civicsmith/${t}-${n}`]=[f]}
for(const f of readdirSync(P))if(/^intake-(text|interp|acq)/.test(f))paths["@civicsmith/"+f.slice(0,-3)]=[P+f]
const files=["text","interpretation","acquisition"].map(n=>P+`intake-${n}.ts`)
const p=ts.createProgram(files,{noEmit:true,strict:true,target:99,module:200,moduleResolution:100,skipLibCheck:true,baseUrl:"/",paths,allowImportingTsExtensions:true,exactOptionalPropertyTypes:true,lib:["lib.esnext.d.ts"],types:[]})
for(const f of files){const s=p.getSourceFile(f);for(const d of [...p.getSyntacticDiagnostics(s),...p.getSemanticDiagnostics(s)])console.log(f.split("/").pop(),s.getLineAndCharacterOfPosition(d.start).line+1,ts.flattenDiagnosticMessageText(d.messageText,"\n").slice(0,300))}
