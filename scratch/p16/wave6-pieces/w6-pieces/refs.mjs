import fs from "node:fs";
const own={};const refs={};
for(const p of ["text","interpretation","acquisition"]){
 const t=fs.readFileSync(`packages/intake/${p}/contract.ts`,"utf8");
 own[p]=new Set([...t.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));
 for(const m of t.matchAll(/import (?:type )?\{([^}]*)\} from "@civicsmith\/([^"]+)"/g)){const k=m[2].replace("-","/");for(const n of m[1].split(",").map(s=>s.trim()).filter(Boolean))((refs[k]??={})[n]??=new Set).add(p+":import");}
 const c=t.replace(/\n\s*(\*|\/\/) ?/g," ");
 for(const m of c.matchAll(/`([\w.("), ]+?)`(?:'s)?(?: (?:and|or|also|of|as)?[^`.;]{0,40})? of `(\w+\/[\w-]+)`/g))((refs[m[2]]??={})[m[1]]??=new Set).add(p+":says");
 for(const m of c.matchAll(/`(\w+\/[\w-]+)`(?:'s?|’s?) `([\w.]+)`/g))((refs[m[1]]??={})[m[2]]??=new Set).add(p+":says");
}
for(const k of Object.keys(refs).sort())console.log(k,Object.entries(refs[k]).map(([n,s])=>{const o=k.split("/")[1];const miss=own[o]&&k.startsWith("intake/")&&!own[o].has(n.split(".")[0])?"!!MISSING":"";return n+miss+(/import/.test([...s])?"":"*")}).join(" "));
