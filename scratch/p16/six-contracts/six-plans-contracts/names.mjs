import fs from "node:fs";const R="/home/user/six-plans-contracts";const all=new Map();
const files=[];for(const t of fs.readdirSync(R+"/packages"))for(const p of fs.readdirSync(`${R}/packages/${t}`)){const c=`${R}/packages/${t}/${p}/contract.ts`;const n=t+"-"+p;if(fs.existsSync(c)&&n!=="slice-plans"&&!fs.existsSync(`p/${n}.ts`))files.push([n,c])}
for(const f of fs.readdirSync("p"))files.push([f.slice(0,-3),"p/"+f]);
for(const [n,f] of files)for(const m of fs.readFileSync(f,"utf8").matchAll(/^export (?:declare )?(?:const|type|function) (\w+)/gm))(all.get(m[1])??all.set(m[1],[]).get(m[1])).push(n);
for(const f of ["slice-plans","slice-plan-replies"]){const s=fs.readFileSync(`out/${f}.ts`,"utf8");for(const m of s.matchAll(/^export (?:declare )?(const|type) (\w+)/gm))if(all.has(m[2]))console.log(f,m[1],m[2],all.get(m[2]).join())}
