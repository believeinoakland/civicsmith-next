import fs from 'fs';
const W='/home/user/six-plans-contracts/';const [pkg,...names]=process.argv.slice(2);
let f=W+'docs/engineering/slices/splits/contracts/'+pkg+'.ts';if(!fs.existsSync(f)){const i=pkg.indexOf('-');f=W+'packages/'+pkg.slice(0,i)+'/'+pkg.slice(i+1)+'/contract.ts'}
const L=fs.readFileSync(f,'utf8').split('\n');
for(const n of names){const i=L.findIndex(l=>new RegExp(`^(export )?(declare )?(const|type|function) ${n}\\b`).test(l));if(i<0){console.log('!!',pkg,n,'MISSING');continue}
let a=i;while(a>0&&/^(\/\/ canon|\/\*\*| \*)/.test(L[a-1]))a--;let b=i;while(!(/;$/.test(L[b])&&!/^\s/.test(L[b]))&&b<L.length)b++;console.log(`--- ${pkg}:${a+1}`);console.log(L.slice(a,b+1).filter(l=>!/^\/\/ canon/.test(l)).join('\n'))}
