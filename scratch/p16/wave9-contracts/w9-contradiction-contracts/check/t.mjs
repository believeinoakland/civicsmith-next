import fs from 'fs';
const c=fs.readFileSync(process.argv[2],'utf8');const T=new Map([...c.matchAll(/^([a-z0-9]{6})  \S+ · \S+   (.*)$/gm)].map(m=>[m[1],m[2].trim()]));
for(const f of process.argv.slice(3)){const s=fs.readFileSync(f,'utf8').split('\n');s.forEach((l,i)=>{const m=l.match(/canon:([a-z0-9]{6}) — (.*)$/);if(m&&T.get(m[1])!==m[2].trim())console.log(f.split('/').pop(),i+1,m[1],'|',T.get(m[1]));if(l.length>120&&!l.includes('canon:'))console.log(f.split('/').pop(),i+1,'len',l.length)})}
const names=f=>new Set([...fs.readFileSync(f,'utf8').matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));
const [a,b]=process.argv.slice(3);const A=names(a),B=names(b);
for(const [f,own,oth] of [[a,A,B],[b,B,A]]){fs.readFileSync(f,'utf8').split('\n').forEach((l,i)=>{for(const m of l.matchAll(/`([A-Za-z_]\w+)`/g))if(!own.has(m[1])&&oth.has(m[1]))console.log(f.split('/').pop(),i+1,'NAMES OTHER',m[1],'::',l.trim().slice(0,130))})}
