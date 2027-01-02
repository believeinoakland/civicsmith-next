import { browser, say, can, end, fold, inner, fields, flat, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const ben = await browser.as("ben"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0007");
// from the suggestion
await p.getByRole("button",{name:/Say whether they are the same/}).click(); await ann.quiet();
await say(ann,"from suggestion","SAME PERSON?",2000); await ann.shot("same-names"); await can(ann,"can",/radio|text|Record|Look|Choose|Cancel/);
await ben.go("/app/person/ENT-2027-0017"); await say(ben,"T Fenn page","",3500);
await end();
