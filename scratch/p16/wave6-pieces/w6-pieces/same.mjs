import {execSync} from "node:child_process";import fs from "node:fs";
for(const p of ["text","interpretation","acquisition"]){
 const paper=execSync(`git show claude/w4-capture-family:docs/engineering/slices/splits/contracts/intake-${p}.ts`,{maxBuffer:1e8}).toString();
 let c=fs.readFileSync(`packages/intake/${p}/contract.ts`,"utf8").replace(/^import \{[^}]*\} from "\.\/src\/[^;]*;\n/gm,"");
 const names=[...paper.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);
 for(const n of names){c=c.replace(new RegExp(`^export const ${n}\\b`,"m"),`export declare const ${n}`);c=c.replace(new RegExp(`\\s*=\\s*(later\\(\\s*"${n}",?\\s*\\)|${n}Impl);`),";");}
 const n=s=>s.replace(/\s+/g," ").split(" ").map(x=>x);
 const norm=s=>s.replace(/\n \*  ?/g," ").replace(/,(\s*[)\]>}])/g,"$1").replace(/\s+/g," ").replace(/([(<[]) /g,"$1").replace(/ ([)>\]])/g,"$1");
 const a=norm(paper),b=norm(c);if(a===b)console.log(p,"word for word");else{let i=0;while(a[i]===b[i])i++;let x=a.length,y=b.length;while(a[x-1]===b[y-1]&&x>i&&y>i){x--;y--}console.log(p,"differs\n-",a.slice(i-40,x+20),"\n+",b.slice(i-40,y+20));}
}
