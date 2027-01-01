import { browser, say, can, end, readIn, cap } from "./lib.ts";
const ann = await browser.as("ann"); const T="MSR-2027-0001", city=["Port Ellery",/^City of Port Ellery/] as [string,RegExp];
for(const [d,f] of [["2026-09-04","£36,000.00"],["2026-11-27","£36,000.00"],["2026-12-04","£9,500.00"]]) await readIn(ann,{trail:T,words:"Pier 7 decking, second half",paper:/payments-2026/,figure:f,stage:"Paid",from:d,to:d,payer:city,payee:["Dray",/^Dray and Sons/],about:["2026-14",/2026-14/]});
await cap(ann,"2026-14",/2026-14/,"e15-2026");
await end();
