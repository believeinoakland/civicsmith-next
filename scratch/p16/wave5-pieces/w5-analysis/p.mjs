import {parseFigure as p,relate,divide} from "/home/user/w5-analysis/packages/found/calc/contract.ts";
for (const t of ["1,500-2,000","1 234.5","1.2340","$1.2340","-1.2340","1.000,-","1,000.-","1.234,5","1,234,567","1.234.567","1.2E-5","0.125","5.","1,5-2,5"]) console.log(t, JSON.stringify(p(t)));
const f=(value,sign="+",precision="exact")=>({value,sign,precision});
const r={low:"10",high:"20",sign:"+",precision:"range"};
for (const x of ["9","10","15","20","21"]) console.log(x, JSON.stringify(relate(f(x),r)));
for (const m of ["half_up","half_even","down","up"]) console.log(m, JSON.stringify(divide(f("5","-"),f("2"),{places:0,mode:m})), JSON.stringify(divide(f("5"),f("2"),{places:0,mode:m})));
