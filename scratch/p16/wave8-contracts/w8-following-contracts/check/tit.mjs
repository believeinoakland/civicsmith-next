import {readFileSync as r} from 'node:fs';const t={};for(const l of r(process.argv[2],'utf8').split('\n')){const m=l.match(/^([a-z0-9]{6})  \S+ · \S+\s+(.*)$/);if(m)t[m[1]]=m[2]}
for(const f of process.argv.slice(3))for(const [i,l] of r(f,'utf8').split('\n').entries()){const m=l.match(/canon:(\w+) — (.*)$/);if(m&&t[m[1]]!==m[2])console.log(f.split('/').pop(),i+1,l,'|| now:',t[m[1]])}
