import { writeFileSync } from "node:fs"; import { deflateSync } from "node:zlib"; import {pdf,stm,objstm,pages,enc} from "./mk2.mjs";
const one=v=>pdf([...pages(1,()=>""),objstm(5,[[20,v]])]);const N=4_190_000;const rep=(s,n=N)=>s.repeat(Math.floor(n/s.length));
const w=(k,b)=>{writeFileSync(`h_${k}.pdf`,b)};
w("strs",one(`[${rep("()")}]`));w("dicts",one(`[${rep("<<>>")}]`));w("arrs",one(`[${rep("[]")}]`));w("arr1",one(`[${rep("[1]")}]`));w("names",one(`[${rep("/A ")}]`));w("name",one(`/${rep("A")}`));w("nums",one(`[${rep("1 ")}]`));w("mix",one(`[/A ${rep("1.5 ")}]`));w("esc",one(`(${rep("\\(")})`));w("hex",one(`<${rep("41")}>`));w("utf",one(`<feff${rep("4141")}>`));w("digits",one(rep("1")));w("deep",one(rep("[")));w("ddeep",one(rep("<</A")));
w("keys",one(`<<${Array.from({length:380000},(_,i)=>`/K${i} 1`).join("")}>>`));
// many heavy ones, of each just under the bound
const heavy=`[${"()".repeat(76_000)}]`;w("many",pdf([...pages(1,()=>`/Annots[${Array.from({length:60},(_,i)=>`${20+i} 0 R`).join(" ")}]`),objstm(5,Array.from({length:60},(_,i)=>[20+i,heavy]))]));
w("res",pdf([...pages(1,()=>"/Contents 4 0 R/Resources 20 0 R"),stm(4,"","BT /A 9 Tf (a)Tj ET /X Do"),objstm(5,[[20,`<</Font 21 0 R/XObject 22 0 R/Y ${heavy}>>`],[21,`<</A 23 0 R/Y ${heavy}>>`],[22,`<</X 24 0 R/Y ${heavy}>>`],[23,`<</Type/Font/Subtype/Type0/DescendantFonts 25 0 R/Y ${heavy}>>`],[25,`[<</W ${heavy}/Y ${[]}]>>]`]])]));
// object stream header
w("objhead",pdf([...pages(1,()=>""),stm(5,"/Type/ObjStm/N 90000000/First 30000000",rep("1 ",30_000_000)+" ()")]));
w("objects",pdf([...pages(1,()=>""),stm(5,"/Type/ObjStm/N 1900000/First 26000000",Array.from({length:1900000},(_,i)=>`${5000+i} 0 `).join("").padEnd(26_000_000)+"[]")]));
// index
const xs=(d,data)=>{const objs=[...pages(1,()=>"")];const out=[enc("%PDF-1.7\n")];for(const[n,dd]of objs)out.push(enc(`${n} 0 obj\n${dd}\nendobj\n`));const at=Buffer.concat(out).length;const z=deflateSync(data,{level:9});out.push(enc(`9 0 obj\n<</Type/XRef/Root 1 0 R${d}/Filter/FlateDecode/Length ${z.length}>>\nstream\n`),z,enc(`\nendstream\nendobj\nstartxref\n${at}\n%%EOF\n`));return Buffer.concat(out)};
const rows=8_000_000;const b=Buffer.alloc(rows*4);for(let i=0;i<rows;i++){b[i*4]=2;b.writeUIntBE(i,i*4+1,3)}
w("xstms",xs(`/W[1 3 0]/Size ${rows}`,b));
const ob=xs;w("xruns",xs(`/W[1 0 0]/Size 5/Index[${rep("1 0 ",4_100_000)}]`,Buffer.alloc(10)));
w("table",Buffer.concat([enc("%PDF-1.7\n1 0 obj<</Type/Catalog>>endobj\nxref\n"),enc(rep("0 0\n",16_000_000)),enc("trailer <</Root 1 0 R>>\nstartxref\n38\n%%EOF\n")]));
w("trailers",Buffer.concat([enc("%PDF-1.7\n1 0 obj<</Type/Catalog>>endobj\n"),enc(rep(`trailer<</Root 1 0 R/A[${"()".repeat(100_000)}]>>\n`,16_000_000)),enc("%%EOF\n")]));
// content
const F=[[6,"<</Type/Font/Subtype/Type1/BaseFont/H/FirstChar 97/LastChar 97/Widths[500]/ToUnicode 7 0 R>>"],stm(7,"","1 begincodespacerange <00> <ff> endcodespacerange 1 beginbfchar <61> <0061> endbfchar")];
const C=(c,x="",o=[])=>pdf([...pages(1,()=>`/Contents 4 0 R/Resources<</Font<</A 6 0 R>>>>${x}`),stm(4,"",c),...F,...o]);const M=60_000_000;
const L=["/Annots[8 0 R]",[[8,"<</Subtype/Link/Rect[0 0 9 9]/A<</S/URI/URI(http://a.b/)>>>>"]]];
w("cnums",C(rep("0 ",M)));w("cname",C("/"+rep("A",M)));w("cop",C(rep("A",M)));w("cstr",C(`BT /A 9 Tf (${rep("a",M)}) Tj ET`));w("cstresc",C(`BT /A 9 Tf (${rep("\\a",M)}) Tj ET`));w("chex",C(`BT /A 9 Tf <${rep("61",M)}> Tj ET`));w("cplaced",C(`BT /A 9 Tf ${rep("(a)Tj ",M)} ET`,...L));w("cunmapped",C(`BT /A 9 Tf (${rep("b",M)}) Tj ET`));w("cnofont",C(rep("(a)Tj ",M)));w("cdistinct",C("BT "+Array.from({length:4_000_000},(_,i)=>`<${(i+1e7).toString(16)}>Tj `).join("")));w("cempties",C(rep("()",M)));
const big="0041".repeat(60000);w("cmapbig",pdf([...pages(1,()=>"/Contents 4 0 R/Resources<</Font<</A 6 0 R>>>>"),stm(4,"","BT /A 9 Tf <00410041> Tj ET"),F[0],stm(7,"",`1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfrange <0000> <ffff> <${big}> endbfrange`)]));
w("ligs",pdf([...pages(1,()=>"/Contents 4 0 R/Resources<</Font<</A 6 0 R>>>>"),stm(4,"",`BT /A 9 Tf (${rep("a",10_000_000)}) Tj ET`),F[0],stm(7,"",`1 begincodespacerange <00> <ff> endcodespacerange 1 beginbfchar <61> <${"0041".repeat(1000)}> endbfchar`)]));
w("forms",pdf([...pages(1,()=>"/Contents 4 0 R/Resources 30 0 R"),stm(4,"","/X Do"),objstm(5,Array.from({length:8},(_,i)=>[30+i,`<</XObject<</X ${40+i} 0 R>>/Y ${heavy}>>`])),...Array.from({length:8},(_,i)=>stm(40+i,`/Subtype/Form/Resources ${31+i} 0 R`,"/X Do"))]));
w("tree",pdf([[1,"<</Type/Catalog/Pages 30 0 R>>"],objstm(5,Array.from({length:60},(_,i)=>[30+i,`<</Type/Pages/Kids[${31+i} 0 R]/Y ${heavy}>>`]))]));
w("xfer",Buffer.concat([enc("%PDF-1.7\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 9 9]>>endobj\n")]));
