import fs from 'node:fs';const N=/^export (?:declare )?(?:const|type) (\w+)/gm;const P=['text','interpretation','acquisition'];const h={};const s={};
for(const p of P){s[p]=fs.readFileSync(`intake-${p}.ts`,'utf8');for(const m of s[p].matchAll(N))h[m[1]]=p}
for(const p of P)for(const [i,l] of s[p].split('\n').entries())if(/^\s+(\/\*\*|\*|\/\/)/.test(l)&&!/canon:/.test(l)&&/^\s\s/.test(l))for(const m of l.matchAll(/`(\w+)`/g))if(h[m[1]]&&h[m[1]]!==p)console.log(p,i+1,l.trim());
