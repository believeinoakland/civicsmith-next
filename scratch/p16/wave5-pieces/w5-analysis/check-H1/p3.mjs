const R='/home/user/w5-analysis/packages/';
const f=await import(R+'found/formats/contract.ts');
const c=await import(R+'found/calc/contract.ts');
const w=f.writeSpreadsheet([{name:"L",rows:[[{number:"12.345"}],[{number:"1234.5"}],[{number:"0.125"}]]}],null);
console.log(w.ok, w.code??'');
const r=await f.readCells(w.bytes??w.value??w.file,{sheet:"L",range:null});
console.log(JSON.stringify(r));
for (const [x] of r.rows??[]) {const y=x.replace(/[.,]/g,m=>m==='.'?',':'.'); console.log(x,'->',y,JSON.stringify(c.parseFigure(y)));}
