import { browser, say, can, end, doing, flat, main } from "./lib.ts";
const gil=await browser.as("gil"); const p=gil.page as any;
const see=async(l:string,path:string,n=900)=>{await gil.go(path); console.log(`\n== ${l} ${path.slice(0,50)}\n`+(await main(gil)).slice(0,n)); const t=gil.troubles(); if(t.length)console.log("!!",t.join(";").slice(0,300));};
await see("hidden table","/app/calculation/table-c69d5b8197516a42fa84f5290a7eaf2523d237af3f0abeb1f2e02bba77674788",400); await see("no such table","/app/calculation/table-c69d5b8197516a42fa84f5290a7eaf2523d237af3f0abeb1f2e02bba77674789",400);
await see("hidden calc","/app/calculation/CALC-2027-s558r63fqpm2z864",400); await see("calc w hidden figure","/app/calculation/CALC-2027-6a76jaabvmeqsrgd",500); await see("no such calc","/app/calculation/CALC-2027-s558r63fqpm2z865",400);
await see("trail","/app/money/MSR-2027-0003",2600); await gil.shot("m1-trail"); await see("hidden figure","/app/money/MNY-2027-5mce6fdfobkh0liw",600); await see("no such figure","/app/money/MNY-2027-5mce6fdfobkh0liv",600); await see("no such trail","/app/money/MSR-2027-0099",500);
await see("city money","/app/money/ENT-2027-0005",200); console.log("£45 told:",(await main(gil)).includes("45.00")); await see("explore Dray","/app/explore/ENT-2027-0009",300); const t=await main(gil); console.log(t.match(/Chains: \d+/)?.[0]);
await gil.go("/app/calculation"); await say(gil,"tables","TABLES YOUR",300);
await gil.go("/app/find"); const q=p.locator("main input[type=text]").first(); for(const w of ["All of it, 2026","Times that a harbour hand told us","45.00"]){await q.fill(w); await q.press("Enter"); await gil.quiet(); const f=await main(gil); console.log("FIND",w,"->",f.slice(f.indexOf("Waiting for review")+18,f.indexOf("WHAT THIS SEARCH")).slice(0,500));}
await end();
