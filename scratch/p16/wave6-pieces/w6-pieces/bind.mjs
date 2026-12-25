import fs from "node:fs";
const P={
 text:{decl:["TEXT_PACKAGE","ACQUISITION_PAGE_MAX","ASSISTANT_READS"],read:["TEXT_READINGS"]},
 interpretation:{decl:["CLEANED_MAX","INTERPRETATION_PACKAGE","NAMES_MAX","PART_ASK_ID","PARTS_MAX","TABLE_CELLS_MAX","WHAT_IS_READ"],read:["INTERPRETATION_READINGS"]},
 acquisition:{decl:["ACQUISITION_PACKAGE","CALIBRATION_ID","PROBE_CADENCE_DAYS","REREAD_DOCUMENTS_MAX","STEP_TRIES"],read:["ACQUISITION_READINGS"]},
};
for(const [p,{decl,read}] of Object.entries(P)){
 const f=`packages/intake/${p}/contract.ts`;let t=fs.readFileSync(f,"utf8");const lines=t.split("\n");
 let n=0,late=0;
 for(let i=0;i<lines.length;i++){
  const m=/^export declare const (\w+)/.exec(lines[i]);if(!m)continue;
  let j=i;while(!lines[j].endsWith(";")||(/^\s/.test(lines[j])))j++; // the statement ends at a line of column 0 with ;
  const to=decl.includes(m[1])||read.includes(m[1])?`${m[1]}Impl`:`later("${m[1]}")`;
  if(to.startsWith("later"))late++;n++;
  lines[i]=lines[i].replace("export declare const","export const");
  lines[j]=lines[j].replace(/;$/,` = ${to};`);
 }
 t=lines.join("\n");
 const k=t.lastIndexOf('} from "@civicsmith/');const last=t.lastIndexOf('import type',t.indexOf("// ---- "));const end=t.indexOf(";\n",last)+2;
 const imp=(names,file)=>`import { ${names.map(x=>`${x} as ${x}Impl`).join(", ")} } from "${file}";\n`;
 t=t.slice(0,end)+imp(decl,"./src/declare.ts")+`import { later } from "./src/later.ts";\n`+imp(read,"./src/readings.ts")+t.slice(end);
 fs.writeFileSync(f,t);console.log(p,n,"items",late,"later");
}
