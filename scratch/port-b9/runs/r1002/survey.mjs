import fs from "node:fs"; const P="/home/user/sm-b5-pdftime/packages/found/formats-pdf/";
const {ObjectTable}=await import(P+"src/object-table.ts");const {parseWindow}=await import(P+"src/values.ts");const {loadPdf,PdfDoc}=await import(P+"src/document.ts");
let best=[0];const put=ObjectTable.prototype.put;ObjectTable.prototype.put=function(n,p,w,stm,g,v){if(w>3000){const src=stm===-1?this.src.fileBytes():null;const {weightOf}=W;const x=weightOf(v);if(x>best[0])best=[x,w,n,stm]}return put.apply(this,arguments)};
const W=await import(P+"src/object-table.ts");
for(const f of fs.readFileSync("../../../p19/b5-pdftime/plist","utf8").trim().split("\n")){best=[0];try{await loadPdf(new Uint8Array(fs.readFileSync(f)))}catch(e){}console.log(best.join("\t"),f.split("/").pop())}
