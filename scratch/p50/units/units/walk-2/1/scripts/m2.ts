import { browser, end, flat } from "./lib.ts";
const s=await browser.somebody(); for(const a of ["/app/money/MSR-2027-0003","/app/money/MSR-2027-0099","/app/calculation/CALC-2027-6a76jaabvmeqsrgd","/app/explore/ENT-2027-0009"]){await s.go(a); console.log(a,"->",s.page.url(),flat(await s.words()).slice(0,200));} await end();
