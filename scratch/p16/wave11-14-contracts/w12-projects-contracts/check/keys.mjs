import {src,P} from './cmp.mjs';
const keys=t=>new Set([...t.matchAll(/canon:([0-9a-z]{6})/g)].map(x=>x[1]));
const all=new Set();for(const k in P)for(const x of keys(P[k].t))all.add(x);
console.log('keys lost',[...keys(src.t)].filter(k=>!all.has(k)));console.log('keys new',[...all].filter(k=>!keys(src.t).has(k)));
for(const [n,t] of src.m)for(const k in P)if(P[k].m.has(n)){const a=[...keys(t)],b=keys(P[k].m.get(n));const l=a.filter(x=>!b.has(x));if(l.length)console.log(n,k,'lost',l.join())}
const lines=t=>new Set(t.split('\n').filter(l=>/canon:/.test(l)).map(l=>l.trim()));const sl=lines(src.t);for(const k in P)for(const l of lines(P[k].t))if(!sl.has(l))console.log(k,l);
// unused imports
for(const k in P){const names=P[k].imp.flatMap(([m,t])=>t.replace(/import type \{|\} from.*/gs,'').split(',').map(x=>x.trim()).filter(Boolean));const body=P[k].imp.reduce((s,[m,t])=>s.replace(t,''),P[k].t).replace(/\/\*\*[\s\S]*?\*\//g,'').replace(/\/\/.*/g,'');for(const n of names)if(!new RegExp('\\b'+n+'\\b').test(body))console.log('unused',k,n)}
for(const k in P){const b=Buffer.byteLength(P[k].t);console.log(k,b, P[k].t.split('\n').filter(l=>l.length>120&&!/canon:/.test(l)).length)}
