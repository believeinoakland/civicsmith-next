import fs from "node:fs"; const D=new URL(".",import.meta.url).pathname;
const src=fs.readFileSync(D+"source.ts","utf8"); const map=new Map();
for(const m of src.matchAll(/import type \{([^}]*)\} from "([^"]+)"/g)) for(const n of m[1].split(",").map(s=>s.trim()).filter(Boolean)) map.set(n,m[2]);
const c="@civicsmith/";
for(const [n,p] of Object.entries({QuestionReading:"slice-question-reading",Citing:"slice-citing",HunchUncleared:"slice-citing",QuestionOver:"slice-inquiry",Transaction:"kernel-store",FileSafety:"intake-file-safety",TextKeeping:"intake-text",Interpreting:"intake-interpretation",OffendingItems:"kernel-ops",WorkRequestId:"kernel-work"})) map.set(n,c+p);
const code=t=>t.replace(/\/\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/.*$/gm,"");
export function importsFor(text,extra=new Map()){
  const t=code(text); const all=new Map([...map,...extra]); const declared=new Set([...t.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));
  const by=new Map(); for(const [n,p] of all) if(!declared.has(n)&&new RegExp(`\\b${n}\\b(?!\\??:)`).test(t)) by.set(p,[...(by.get(p)??[]),n]);
  return [...by].sort(([a],[b])=>a<b?-1:1).map(([p,ns])=>`import type { ${ns.sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1).join(", ")} } from "${p}";`).join("\n");
}
if(process.argv[2]){ 
  fs.writeFileSync(D+"new/lower-imports.txt","//IMPORTS"); fs.writeFileSync(D+"new/upper-imports.txt","//IMPORTS");
  await import("./build.mjs");
  const lo=fs.readFileSync(D+"lower.ts","utf8"), up=fs.readFileSync(D+"upper.ts","utf8");
  const loNames=new Map([...lo.matchAll(/^export (?:declare )?(?:const|type) (\w+)/gm)].map(m=>[m[1],c+"slice-contradiction"])); loNames.delete("RegistrationRefused");
  fs.writeFileSync(D+"lower.ts",lo.replace("//IMPORTS",()=>importsFor(lo)));
  const pass='\n\nexport type { JudgedNoConflict, QuoteAbsent } from "@civicsmith/slice-contradiction";';
  fs.writeFileSync(D+"upper.ts",up.replace("//IMPORTS",()=>importsFor(up,loNames)+pass));
}
