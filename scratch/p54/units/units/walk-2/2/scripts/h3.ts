import { browser, can, end, duty, say, fold, fields, inner, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await duty(ann,{order:/14 December/,who:"City of",pick:/^City of Port Ellery/,what:"File with the court a list of every closing of Pier 7 since 1 January 2026",para:"paragraph 2",words:"shall file with the court a list of every closing",paper:/second-order/,day:"2027-01-15"},"city ¶2");
await ann.press("Look at what kind of organization it is"); await say(ann,"city page","",3500); await ann.shot("city");
for (const t of ["sector","part of government","What kind"]) console.log(t, flat(await ann.words()).split("|").filter((x:string)=>x.toLowerCase().includes(t.toLowerCase())).join(" // "));
await p.goBack(); await ann.quiet(); await say(ann,"back","HOLD AN ORDER",500);
await end();
