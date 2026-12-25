import {readFileSync,writeFileSync} from "node:fs";import {execFileSync} from "node:child_process";
import {chunks} from "./items.mjs";import {parts,join,rep} from "./lib.mjs";
const R="/home/user/w12-projects-contracts",D=R+"/docs/engineering/slices/splits/contracts/";
const T=JSON.parse(readFileSync("titles.json","utf8"));
T["6qe22n"]="The answer is asked for on demand by a member at the citation, never when a page is drawn";
const wrap=(p)=>p.split("\n//\n").map(x=>{const w=x.split("\n").map(l=>l.replace(/^\/\/ ?/,"")).join(" ").split(" ");let o=[],l="//";for(const y of w){if((l+" "+y).length>120){o.push(l);l="// "+y;}else l+=" "+y;}o.push(l);return o.join("\n");}).join("\n//\n");
function run(f,items,raw){
  let t=readFileSync(D+f+".ts","utf8");
  for(const [a,b] of raw)t=rep(t,[[a,b]],f);
  const by=new Map(chunks(t).filter(c=>c.name).map(c=>[c.name,c]));
  for(const [n,e] of Object.entries(items)){const c=by.get(n);if(!c)throw new Error("no "+n);
    const q=parts(c.text);if(e.doc)q.doc=rep(q.doc,e.doc,n);if(e.code)q.code=rep(q.code,e.code,n);for(const k of e.canon??[])q.canon.push(`// canon:${k} — ${T[k]}`);
    if(t.split(c.text).length!==2)throw new Error("twice "+n);t=t.replace(c.text,()=>join(q));}
  t=execFileSync(R+"/node_modules/.bin/biome",["format","--stdin-file-path=packages/x/contract.ts"],{input:t,cwd:R,encoding:"utf8"});
  const long=t.split("\n").filter(l=>l.length>120&&!l.includes("canon:"));if(long.length)console.log(f,long);
  writeFileSync(D+f+".ts",t);console.log(f,Buffer.byteLength(t));
}

run("slice-project-journal",{Milestone:{doc:[["(`Moved`)","(`Moved` of `slice/project-stances`)"]]}},[]);
run("slice-projects",{ProjectShown:{doc:[["(`Moved`)","(`Moved` of `slice/project-stances`)"],["`null` alike for none and for one the caller may not learn of, so that it never tells that there is one;","which is given only where that one too is in the caller's sight, as `projectOrigin` of `kernel/authority` gives a clone's, and is `null` alike for none and for any other, so that it never tells that there is one;"]]},
 startFrom:{doc:[["to whoever may learn of that one (`ProjectShown.begunFrom`)","to whoever sees that one too (`ProjectShown.begunFrom`)"]]}},[
 ["// project is closed and its watches still go on until the act is repeated. Reopening is written here first, and\n// authority is called last. Each step repeated changes nothing.","// project is closed and its watches still go on, which `readProject` says, until the act is repeated. Reopening is\n// written here first, and authority is called last. Each step repeated changes nothing."]]);
