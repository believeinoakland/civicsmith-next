import {createRequire} from 'node:module'; import fs from 'node:fs';
const require=createRequire('/home/user/w12-projects-contracts/package.json');
const ts=require('/home/user/w12-projects-contracts/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript');
const R='/home/user/w12-projects-contracts/';
export function items(f){const t=fs.readFileSync(f,'utf8');const s=ts.createSourceFile(f,t,99,true);const m=new Map(),pass=[],imp=[];
for(const n of s.statements){const text=n.getFullText().trim().replace(/^(\/\/ ----.*\n\s*)+/,'');const ex=ts.canHaveModifiers(n)&&n.modifiers?.some(x=>x.kind===ts.SyntaxKind.ExportKeyword);
if(ts.isExportDeclaration(n)){pass.push([n.moduleSpecifier?.text,n.exportClause?.elements.map(e=>e.name.text),text]);continue}
if(ts.isImportDeclaration(n)){imp.push([n.moduleSpecifier.text,text]);continue}
const names=ts.isVariableStatement(n)?n.declarationList.declarations.map(d=>d.name.text):[n.name?.text];
for(const k of names)m.set(k,(m.get(k)||'')+(m.has(k)?'\n\n':'')+text+(ex?'':' /*NOEXPORT*/'))}
return {m,pass,imp,t}}
export const src=items(process.argv[2]);const D=R+'docs/engineering/slices/splits/contracts/';
export const P={S:items(D+'slice-project-stances.ts'),J:items(D+'slice-project-journal.ts'),P:items(D+'slice-projects.ts')};
