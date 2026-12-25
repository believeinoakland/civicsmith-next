import {execSync} from 'node:child_process';import fs from 'node:fs';
const root='/home/user/w6-acquisition-contracts';
const files=execSync('git ls-files "packages/*/*/contract.ts" "docs/engineering/slices/splits/contracts/*.ts"',{cwd:root}).toString().trim().split('\n').filter(f=>!/packages\/intake\/(acquisition|text|interpretation)\/|contracts\/intake-(acquisition|text|interpretation)\.ts/.test(f));
const m=new Map();
for(const f of files){const s=fs.readFileSync(root+'/'+f,'utf8');for(const x of s.matchAll(/^export (?:declare )?(?:const|type|interface|function) (\w+)/gm)){(m.get(x[1])??m.set(x[1],[]).get(x[1])).push(f)}}
for(const n of process.argv.slice(2)) if(m.has(n)) console.log(n,m.get(n).join(' '));
const draw=fs.readdirSync(root+'/docs/engineering/slices/splits').filter(f=>f.endsWith('.md')&&f!=='acquisition.md').map(f=>[f,fs.readFileSync(root+'/docs/engineering/slices/splits/'+f,'utf8')]);
for(const n of process.argv.slice(2)) for(const [f,s] of draw) if(new RegExp('\\b'+n+'\\b').test(s)) console.log('drawing',n,f);
