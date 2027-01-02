import { browser, say, can, end, readIn, cap } from "./lib.ts";
const ann = await browser.as("ann"); const T="MSR-2027-0002", city=["Port Ellery",/^City of Port Ellery/] as [string,RegExp];
await readIn(ann,{trail:T,words:"Paid in full by the City",paper:/invoice-marlow/,figure:"£4,125.50",stage:"Paid",from:"2026-10-30",to:"2026-10-30",payer:city,payee:["Marlow",/Marlow Rope Works/],about:["2025-31",/2025-31/]});
await say(ann,"x","The event",600);
await cap(ann,"2025-31",/2025-31/,"e14-2025"); await cap(ann,"2026-14",/2026-14/,"e14-2026");
await end();
