import { deflateSync } from "node:zlib"; import { writeFileSync } from "node:fs";
export const enc=s=>Buffer.from(s,"latin1");
export const pdf=(objs,tail="")=>{const out=[enc("%PDF-1.7\n")];for(const[n,d,data]of objs){out.push(enc(`${n} 0 obj\n${d}\n`));if(data)out.push(enc("stream\n"),data,enc("\nendstream\n"));out.push(enc("endobj\n"));}out.push(enc((tail||"trailer <</Root 1 0 R>>")+"\nstartxref\n0\n%%EOF\n"));return Buffer.concat(out)};
export const stm=(n,d,s)=>{const z=deflateSync(enc(s),{level:9});return[n,`<<${d}/Filter/FlateDecode/Length ${z.length}>>`,z]};
export const objstm=(n,items)=>{let o=0;const p=[];for(const[k,x]of items){p.push(`${k} ${o}`);o+=x.length+1}const h=p.join(" ")+" ";return stm(n,`/Type/ObjStm/N ${items.length}/First ${h.length}`,h+items.map(x=>x[1]).join(" "))};
export const pages=(n,extra)=>[[1,"<</Type/Catalog/Pages 2 0 R>>"],[2,`<</Type/Pages/Count ${n}/Kids[${Array.from({length:n},(_,i)=>`${1000+i} 0 R`).join(" ")}]>>`],...Array.from({length:n},(_,i)=>[1000+i,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]${extra(i)}>>`])];
if(process.argv[1].endsWith("mk2.mjs")){
const rnd=(()=>{let s=1;return()=>(s=(s*48271)%2147483647)/2147483647})();
const vec=mb=>{let o="";const a=[];while(o.length<65536||a.length*65536<mb*1e6){if(o.length>65536){a.push(o);o=""}o+=`${(rnd()*600).toFixed(2)} ${(rnd()*700).toFixed(2)} m ${(rnd()*600).toFixed(2)} ${(rnd()*700).toFixed(2)} l S\n`}return a.join("")};
const font=[5,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 34/Widths[250 250 250]>>"];
const form=(p,mb)=>pdf([...pages(p,i=>`/Contents ${10000+i} 0 R/Resources<</Font<</A 5 0 R>>/XObject<</F 6 0 R>>>>`),font,stm(6,"/Type/XObject/Subtype/Form/BBox[0 0 612 792]",vec(mb)),...Array.from({length:p},(_,i)=>stm(10000+i,"",`/F Do BT /A 9 Tf 50 50 Td (Page ${i} of the plan) Tj ET`))]);
writeFileSync("form200x2.pdf",form(200,2));writeFileSync("form100x2.pdf",form(100,2));writeFileSync("form500x1.pdf",form(500,1));
const dict=(mb,pre)=>{let o="<<";const a=[];let i=0;while(a.join.length&&i<mb*1e6/20){a.push(`/${pre}${i} ${900000+i} 0 R`);i++}return "<</F 6 0 R"+a.join("")+">>"};
const dd=(p,two)=>pdf([...pages(p,i=>`/Contents ${10000+i} 0 R/Resources<</Font ${two?8:9} 0 R/XObject 7 0 R>>`),font,[7,dict(3.6,"X")],[8,"<</A 5 0 R"+dict(3.6,"Q").slice(2)],[9,"<</A 5 0 R>>"],stm(6,"/Type/XObject/Subtype/Form/BBox[0 0 612 792]","0 0 m"),...Array.from({length:p},(_,i)=>stm(10000+i,"",`/F Do BT /A 9 Tf 50 50 Td (Page ${i} of the plan) Tj ET`))]);
writeFileSync("dict2000.pdf",dd(2000,false));writeFileSync("dict2_2000.pdf",dd(2000,true));
}
