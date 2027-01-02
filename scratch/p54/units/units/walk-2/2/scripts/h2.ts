import { browser, can, end, duty } from "./lib.ts";
const ann = await browser.as("ann");
await duty(ann,{order:/14 December/,who:"City of",pick:/^City of Port Ellery/,what:"File with the court a list of every closing of Pier 7 since 1 January 2026",para:"paragraph 2",words:"shall file with the court a list of every closing",paper:/second-order/,day:"2027-01-15"},"city ¶2");
await can(ann,"after",/./,3000); await ann.shot("hold-city");
await end();
