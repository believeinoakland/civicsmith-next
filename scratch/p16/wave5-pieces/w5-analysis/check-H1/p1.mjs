const R='/home/user/w5-analysis/packages/';
const c=await import(R+'found/calc/contract.ts');
const d=await import(R+'substrate/datasets/src/datasets.ts');
for (const t of ["1,234.5","1234,5","12,345","1.500-2.000","1,5E3","1.5E3","0.125","1 234,56","1234.5","1.5 - 2.0","1500-2000","1,234,5","12%","1.234.567"]) {const f=c.parseFigure(t);console.log(t,JSON.stringify(f), d.cellWhy("number",t,null), d.cellWhy("number",t,"decimal_comma"));}
const w=n=>({value:String(n),sign:"+",precision:"exact"});
const s=c.divide(w(1),w(3),c.ratioDefault); console.log(s,c.multiply(s,w(300)));
