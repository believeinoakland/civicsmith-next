import fs from 'node:fs';import path from 'node:path';
const W='/home/user/six-case-signing-contracts',T='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts/tc';
fs.rmSync(T,{recursive:true,force:true});fs.mkdirSync(T,{recursive:true});
fs.cpSync(W+'/packages',T+'/packages',{recursive:true,filter:p=>!/node_modules|\/dist-out|\.tsbuildinfo|\/test(\/|$)/.test(p)});
const P=W+'/docs/engineering/slices/splits/contracts';const paths={};
for(const t of fs.readdirSync(T+'/packages'))for(const d of fs.readdirSync(`${T}/packages/${t}`)){const f=`${T}/packages/${t}/${d}/contract.ts`;if(fs.existsSync(f))paths[`@civicsmith/${t}-${d}`]=[f];}
const papers=[];for(const f of fs.readdirSync(P))if(f.endsWith('.ts')){const n=f.slice(0,-3),i=n.indexOf('-'),t=n.slice(0,i),d=n.slice(i+1);const dir=`${T}/papers/${t}/${d}`;fs.mkdirSync(dir,{recursive:true});const o=dir+'/contract.ts';fs.copyFileSync(P+'/'+f,o);paths[`@civicsmith/${n}`]=[o];papers.push(o);}
const mine=T+'/papers/slice/case-signing';fs.mkdirSync(mine,{recursive:true});0;paths['@civicsmith/slice-case-signing']=[mine+'/contract.ts'];papers.push(mine+'/contract.ts');
for(const x of fs.existsSync(path.dirname(T)+'/fits.ts')?['fits.ts']:[]){fs.copyFileSync(path.dirname(T)+'/'+x,T+'/'+x);papers.push(T+'/'+x);}
fs.symlinkSync(W+'/node_modules',T+'/node_modules');
const base=JSON.parse(fs.readFileSync(W+'/tsconfig.base.json','utf8').replace(/^\s*\/\/.*$/gm,''));const c=base.compilerOptions;delete c.composite;delete c.incremental;delete c.declaration;delete c.declarationMap;delete c.isolatedDeclarations;delete c.emitDeclarationOnly;delete c.rewriteRelativeImportExtensions;
fs.writeFileSync(T+'/tsconfig.json',JSON.stringify({compilerOptions:{...c,noEmit:true,skipLibCheck:true,allowImportingTsExtensions:true,paths},files:papers},null,1));
fs.writeFileSync(T+'/package.json','{"type":"module"}');
