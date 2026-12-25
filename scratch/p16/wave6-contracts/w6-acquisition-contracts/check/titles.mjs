import {readFileSync} from "node:fs"
const T=new Map;for(const f of ["aa","ab","ac","ad"])for(const l of readFileSync(`kp.${f}.out`,"utf8").split("\n")){const m=l.match(/^([0-9a-z]{6})  \w[^·]*· (\w+)\s+(.*)$/);if(m)T.set(m[1],m[3])}
console.log(T.size)
for(const n of ["text","interpretation","acquisition"])for(const [i,l] of readFileSync(`/home/user/w6-acquisition-contracts/docs/engineering/slices/splits/contracts/intake-${n}.ts`,"utf8").split("\n").entries()){const m=l.match(/canon:(\w+) — (.*)$/);if(m&&T.get(m[1])!==m[2])console.log(n,i+1,m[1],"|",m[2],"|",T.get(m[1]))}
