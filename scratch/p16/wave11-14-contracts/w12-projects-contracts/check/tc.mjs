import fs from 'node:fs';import {createRequire} from 'node:module';import path from 'node:path';
const R='/home/user/w12-projects-contracts/',C=R.replace(/.*/,'')+process.argv[2]+'/tc/';
const ts=createRequire(R+'package.json')(R+'node_modules/.pnpm/typescript@5.9.3/node_modules/typescript');
const map={};for(const t of fs.readdirSync(R+'packages'))for(const p of fs.readdirSync(R+'packages/'+t)){const pj=R+`packages/${t}/${p}/package.json`;if(fs.existsSync(pj)){const j=JSON.parse(fs.readFileSync(pj));map[j.name]=R+`packages/${t}/${p}/contract.ts`}}
for(const f of fs.readdirSync(C))if(f.endsWith('.ts'))map['@civicsmith/'+f.slice(0,-3)]=C+f;
const o={strict:true,noEmit:true,target:99,module:99,moduleResolution:100,skipLibCheck:true,types:[],lib:['lib.esnext.d.ts','lib.dom.d.ts'],allowImportingTsExtensions:true,noUnusedLocals:true};
const h=ts.createCompilerHost(o);h.resolveModuleNames=(ns,from)=>ns.map(n=>map[n]&&fs.existsSync(map[n])?{resolvedFileName:map[n]}:ts.resolveModuleName(n,from,o,h).resolvedModule);
const root=['slice-project-stances','slice-project-journal','slice-projects'].map(x=>C+x+'.ts');
const p=ts.createProgram(root,o,h);
for(const r of root)for(const d of [...p.getSyntacticDiagnostics(p.getSourceFile(r)),...p.getSemanticDiagnostics(p.getSourceFile(r))]){const l=d.file.getLineAndCharacterOfPosition(d.start).line+1;console.log(path.basename(r),l,ts.flattenDiagnosticMessageText(d.messageText,' ').slice(0,300))}
// cycles
const g={};const deps=f=>{if(g[f])return;g[f]=[...fs.readFileSync(map[f],'utf8').matchAll(/from "(@civicsmith\/[^"]+)"/g)].map(m=>m[1]);for(const d of g[f])if(map[d]&&fs.existsSync(map[d]))deps(d)};
['@civicsmith/slice-project-stances','@civicsmith/slice-project-journal','@civicsmith/slice-projects'].forEach(deps);
const st={};const v=(n,pth)=>{if(st[n]===1){console.log('CYCLE',[...pth.slice(pth.indexOf(n)),n].join(' > '));return}if(st[n])return;st[n]=1;for(const d of g[n]||[])v(d,[...pth,n]);st[n]=2};Object.keys(g).forEach(n=>v(n,[]));
for(const[n,d]of Object.entries(g))if(d.some(x=>/slice-project/.test(x)))console.log('uses',n,d.filter(x=>/slice-project/.test(x)).join());
