import fs from 'node:fs';import {execFileSync,spawnSync} from 'node:child_process';
const S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-determinations-contracts',R='/home/user/six-determinations-contracts';
const mode=process.argv[2]; // new | base
const D=`${S}/tc-${mode}`;fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
execFileSync('cp',['-r',`${R}/packages`,`${D}/packages`]);
fs.symlinkSync(`${R}/node_modules`,`${D}/node_modules`);
const paths={};for(const t of fs.readdirSync(`${D}/packages`)){const p=`${D}/packages/${t}`;if(!fs.statSync(p).isDirectory())continue;for(const d of fs.readdirSync(p)){fs.rmSync(`${p}/${d}/node_modules`,{recursive:true,force:true});if(fs.existsSync(`${p}/${d}/contract.ts`))paths[`@civicsmith/${t}-${d}`]=[`${p}/${d}/contract.ts`];}}
const roots=[];const P=`${R}/docs/engineering/slices/splits/contracts`;fs.mkdirSync(`${D}/papers`);
for(const f of fs.readdirSync(P))if(f.endsWith('.ts')&&!f.includes('success')&&f!=='slice-determinations.ts'){fs.copyFileSync(`${P}/${f}`,`${D}/papers/${f}`);paths[`@civicsmith/${f.replace('.ts','')}`]=[`${D}/papers/${f}`];roots.push(`${D}/papers/${f}`);}
if(mode==='new'){fs.copyFileSync(`${S}/lower.ts`,`${D}/papers/slice-determinations.ts`);fs.copyFileSync(`${S}/upper.ts`,`${D}/papers/slice-success-records.ts`);for(const n of ['determinations','success-records']){paths[`@civicsmith/slice-${n}`]=[`${D}/papers/slice-${n}.ts`];roots.push(`${D}/papers/slice-${n}.ts`);}
 for(const f of (process.argv[3]||'').split(',').filter(Boolean)){const [from,to]=f.split('=');fs.copyFileSync(from,to.startsWith('/')?to:`${D}/${to}`);}}
fs.writeFileSync(`${D}/package.json`,'{"type":"module"}');
// route a name to whichever contract declares or passes it on
const ex={};const expo=(m)=>{if(ex[m])return ex[m];const x=fs.readFileSync(paths['@civicsmith/'+m][0],'utf8');const s=new Set([...x.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(y=>y[1]));for(const y of x.matchAll(/^export (?:type )?\{([^}]*)\}/gm))for(const z of y[1].split(','))if(z.trim())s.add(z.trim().split(/\s+as\s+/).pop().replace(/^type /,''));return ex[m]=s;};
const alt={'slice-action':['slice-action-dates','slice-litigation-holds','slice-action-keeping'],'slice-determinations':['slice-success-records'],'slice-projects':['slice-project-stances']};
const route=(f)=>{let x=fs.readFileSync(f,'utf8');const moved=[];x=x.replace(/import type \{([^}]*)\} from "@civicsmith\/(slice-(?:action|determinations|projects))";/g,(a,n,m)=>{const g={};for(const q of n.split(',').map(z=>z.trim()).filter(Boolean)){const nm=q.split(' as ')[0];let w=m;if(!expo(m).has(nm))for(const k of alt[m])if(paths['@civicsmith/'+k]&&expo(k).has(nm)){w=k;break;}if(w!==m)moved.push(nm+' -> '+w);(g[w]??=[]).push(q);}return Object.entries(g).map(([k,v])=>`import type { ${v.join(', ')} } from "@civicsmith/${k}";`).join('\n');});fs.writeFileSync(f,x);if(moved.length)console.log(f.split('/').slice(-3).join('/'),moved.join('; '));};
for(const u of ['filings','plans','escalation'])route(`${D}/packages/slice/${u}/contract.ts`);
if(mode==='new')for(const u of ['slice-action','slice-action-keeping','slice-action-dates'])route(`${D}/papers/${u}.ts`);
for(const u of ['filings','plans','escalation'])roots.push(`${D}/packages/slice/${u}/contract.ts`);
fs.writeFileSync(`${D}/tsconfig.json`,JSON.stringify({compilerOptions:{strict:true,exactOptionalPropertyTypes:true,erasableSyntaxOnly:true,noUncheckedIndexedAccess:true,verbatimModuleSyntax:true,target:'es2024',lib:['es2024'],module:'nodenext',moduleResolution:'nodenext',allowImportingTsExtensions:true,noEmit:true,skipLibCheck:true,types:[],paths,incremental:false},files:roots}));
const r=spawnSync(`${R}/node_modules/.bin/tsc`,['-p',`${D}/tsconfig.json`,'--pretty','false'],{encoding:'utf8',maxBuffer:1e9});
fs.writeFileSync(`${S}/tc-${mode}.txt`,r.stdout+r.stderr);
const L=r.stdout.split('\n').filter(x=>/error TS/.test(x));console.log(mode,'errors',L.length);
const by={};for(const l of L){const k=l.replace(/^.*?(packages|papers)\//,'$1/').split('(')[0];by[k]=(by[k]||0)+1;}console.log(Object.entries(by).filter(([k])=>k.startsWith('papers')||/slice\/(filings|plans|escalation|action)\//.test(k)));
