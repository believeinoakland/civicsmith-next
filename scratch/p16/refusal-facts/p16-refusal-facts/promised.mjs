// Lists each refusal code of an op whose comment promises a detail.
import { createRequire } from "node:module";
import fs from "node:fs";
const root="/home/user/p16-refusal-facts";
const ts=createRequire(root+"/package.json")("typescript");
const files=[];
for(const t of fs.readdirSync(root+"/packages"))for(const p of fs.readdirSync(`${root}/packages/${t}`)){const f=`${root}/packages/${t}/${p}/contract.ts`;if(fs.existsSync(f))files.push(f);}
const prog=ts.createProgram(files,{strict:true,module:99,moduleResolution:100,target:99,noEmit:true,allowImportingTsExtensions:true,skipLibCheck:true});
const ch=prog.getTypeChecker();
const lits=t=>t.isUnion()?t.types.flatMap(lits):t.isStringLiteral()?[t.value]:[];
for(const f of files){const sf=prog.getSourceFile(f);const codes=new Map();
 for(const s of sf.statements){
  if(!ts.isVariableStatement(s))continue;
  for(const d of s.declarationList.declarations){const ty=ch.getTypeAtLocation(d.name);
   const prop=ty.getProperties().find(p=>p.name.includes("opTypes"));if(!prop)continue;
   const inner=ch.getTypeOfSymbolAtLocation(prop,d);const c=inner.getProperty("codes");if(!c)continue;
   for(const l of lits(ch.getTypeOfSymbolAtLocation(c,d))){if(!codes.has(l))codes.set(l,[]);codes.get(l).push(d.name.getText());}}}
 for(const s of sf.statements){if(!ts.isTypeAliasDeclaration(s))continue;const v=lits(ch.getTypeAtLocation(s.name));if(v.length!==1)continue;
  if(!codes.has(v[0]))continue;const r=ts.getLeadingCommentRanges(sf.text,s.getFullStart())??[];const txt=r.map(x=>sf.text.slice(x.pos,x.end)).join(" ").replace(/\s*\n\s*\*?/g," ");
  const i=txt.search(/\bdetail\b/i);
  if(i<0)continue;
  console.log(f.split("/").slice(-3,-1).join("/"),s.name.text,"|",txt.slice(Math.max(0,i-90),i+190));}
}
