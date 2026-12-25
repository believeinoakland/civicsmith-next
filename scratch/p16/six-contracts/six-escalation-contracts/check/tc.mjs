import fs from 'node:fs';import {execFileSync,spawnSync} from 'node:child_process';
const S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-escalation-contracts/check/tcrun',R='/home/user/six-escalation-contracts';
const D=`${S}/tc`;fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(`${D}/papers`,{recursive:true});
execFileSync('cp',['-r',`${R}/packages`,`${D}/packages`]);fs.symlinkSync(`${R}/node_modules`,`${D}/node_modules`);
const paths={};for(const t of fs.readdirSync(`${D}/packages`)){const p=`${D}/packages/${t}`;if(!fs.statSync(p).isDirectory())continue;for(const d of fs.readdirSync(p)){fs.rmSync(`${p}/${d}/node_modules`,{recursive:true,force:true});if(fs.existsSync(`${p}/${d}/contract.ts`))paths[`@civicsmith/${t}-${d}`]=[`${p}/${d}/contract.ts`];}}
const roots=[],P='docs/engineering/slices/splits/contracts';
const put=(f,x)=>{fs.writeFileSync(`${D}/papers/${f}`,x);paths[`@civicsmith/${f.replace('.ts','')}`]=[`${D}/papers/${f}`];if(!roots.includes(`${D}/papers/${f}`))roots.push(`${D}/papers/${f}`);};
for(const f of fs.readdirSync(`${R}/${P}`))if(f.endsWith('.ts'))put(f,fs.readFileSync(`${R}/${P}/${f}`,'utf8'));
if(process.argv[2]!=='base')put('slice-escalation.ts',fs.readFileSync(`/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-escalation-contracts/paper.ts`,'utf8'));
fs.writeFileSync(`${D}/package.json`,'{"type":"module"}');
const ex={};const expo=(m)=>{if(ex[m])return ex[m];const x=fs.readFileSync(paths['@civicsmith/'+m][0],'utf8');const s=new Set([...x.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(y=>y[1]));for(const y of x.matchAll(/^export (?:type )?\{([^}]*)\}/gm))for(const z of y[1].split(','))if(z.trim())s.add(z.trim().split(/\s+as\s+/).pop().replace(/^type /,''));return ex[m]=s;};
const alt={'slice-action':['slice-action-dates','slice-litigation-holds','slice-action-keeping'],'slice-determinations':['slice-success-records'],'slice-projects':['slice-project-stances','slice-project-journal']};
const route=(f)=>{let x=fs.readFileSync(f,'utf8');const moved=[];x=x.replace(/import (type )?\{([^}]*)\} from "@civicsmith\/(slice-(?:action|determinations|projects))";/g,(a,ty,n,m)=>{const g={};for(const q of n.split(',').map(z=>z.trim()).filter(Boolean)){const nm=q.replace(/^type /,'').split(' as ')[0];let w=m;if(!expo(m).has(nm))for(const k of alt[m])if(paths['@civicsmith/'+k]&&expo(k).has(nm)){w=k;break;}if(w!==m)moved.push(nm+' -> '+w);(g[w]??=[]).push(q);}return Object.entries(g).map(([k,v])=>`import ${ty??''}{ ${v.join(', ')} } from "@civicsmith/${k}";`).join('\n');});fs.writeFileSync(f,x);if(moved.length)console.log(f.split('/').slice(-3).join('/'),moved.join('; '));};
for(const u of ['filings','plans']){route(`${D}/packages/slice/${u}/contract.ts`);roots.push(`${D}/packages/slice/${u}/contract.ts`);}
for(const u of ['slice-action','slice-action-keeping','slice-action-dates'])route(`${D}/papers/${u}.ts`);
if(process.argv[2]!=='base'){const T=`${D}/papers/escalation-types.ts`;fs.writeFileSync(T,fs.readFileSync(`${D}/packages/slice/escalation/test/contract-types.ts`,'utf8').replace(/from "[^"]*contract\.ts"/g,'from "@civicsmith/slice-escalation"').replace(/, ""\);?/,(a)=>a)+`
import { registerOutwardActSource as roas } from "@civicsmith/slice-action-dates";
import { registerRemovedUnderHold } from "@civicsmith/slice-litigation-holds";
import { registerTimelineSource } from "@civicsmith/substrate-time";
import { escalationActs as ea, escalationTimeline, escalationsExpungedUnderHold, type EscalationStart, type EscalationListed, type EscalationShown } from "@civicsmith/slice-escalation";
declare const e: Parameters<typeof ea>[0]; declare const s: EscalationStart; declare const h: Parameters<typeof registerRemovedUnderHold>[0];
roas(s.dates, "escalation", ea(e)); registerTimelineSource(s.time, "escalations", escalationTimeline(e));
registerRemovedUnderHold(h, "escalation", (a, l) => escalationsExpungedUnderHold(e, a, l));
declare const l: EscalationListed; export const en: "restored" | "no_breach" | null = l.ended; export const why: string | null | undefined = l.judgedAnew?.why.words;
declare const sh: EscalationShown; export const r: "cure" | "determination" | undefined = sh.exit?.norms[0]?.restoredBy?.shownBy; export const ev: string | undefined = sh.exit?.judgedAnew?.determination;
`);route(T);roots.push(T);}
fs.writeFileSync(`${D}/tsconfig.json`,JSON.stringify({compilerOptions:{strict:true,exactOptionalPropertyTypes:true,erasableSyntaxOnly:true,noUncheckedIndexedAccess:true,verbatimModuleSyntax:true,noUnusedLocals:true,target:'es2024',lib:['es2024'],module:'nodenext',moduleResolution:'nodenext',allowImportingTsExtensions:true,noEmit:true,skipLibCheck:true,types:[],paths},files:roots}));
const r=spawnSync(`${R}/node_modules/.bin/tsc`,['-p',`${D}/tsconfig.json`,'--pretty','false'],{encoding:'utf8',maxBuffer:1e9});
fs.writeFileSync(`${S}/tc.txt`,r.stdout+r.stderr);const L=r.stdout.split('\n').filter(x=>/error TS/.test(x)&&!/TS6133|TS6192|TS6196/.test(x)||/escalation/.test(x));console.log('errors',L.length);
const by={};for(const l of L){const k=l.replace(/^.*?(packages|papers)\//,'$1/').split('(')[0];by[k]=(by[k]||0)+1;}console.log(by);console.log(L.filter(x=>/escalation|plans|filings|papers/.test(x)).slice(0,25).join('\n'));
