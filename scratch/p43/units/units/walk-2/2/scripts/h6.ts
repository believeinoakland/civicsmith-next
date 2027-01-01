import { browser, can, end, duty, say } from "./lib.ts";
const ann = await browser.as("ann");
const o2=/14 December/, p2=/second-order/, w2="shall file with the court a list of every closing";
await duty(ann,{order:o2,who:"City of",pick:/^City of Port Ellery/,what:"File with the court a list of every closing of Pier 7 since 1 January 2026",para:"paragraph 2",words:w2,paper:p2,day:"2027-01-15"},"city ¶2");
await duty(ann,{order:/16 November/,who:"City of",pick:/^City of Port Ellery/,what:"Give the plaintiff its notices of closing for 2026",para:"paragraph 2",words:"notices of closing for 2026 by 18 December",paper:/^(?!.*second).*order-MC/s,day:"2026-12-10"},"false day");
await duty(ann,{order:o2,who:"Orrin",pick:/^Nell Orrin/,what:"Reply to the list",para:"paragraph 3",words:w2,paper:p2,day:"2027-01-19"},"plaintiff ¶3");
await ann.go("/app/proceeding/ENT-2027-0016"); await say(ann,"case","DECISIONS",2500); await ann.shot("case-duties"); await can(ann,"c",/due-date|ithdraw/);
await end();
