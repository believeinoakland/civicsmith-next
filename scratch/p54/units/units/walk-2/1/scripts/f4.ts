import { browser, say, can, end, doing, reason, main, flat, P } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/calculation/MSR-2027-0003");
await ann.fill("What is worked out","Paid to Dray and Sons, last quarter of 2026"); await p.getByLabel("From",{exact:true}).fill("2026-10-01"); await p.getByLabel("To",{exact:true}).fill("2026-12-31"); await ann.fill("What counts","Payments on Contract No. 2026-14");
await doing(ann,"own period",()=>ann.press("Look at its figures first"),900);
await p.getByLabel("Over which period are they taken?").selectOption({label:"Year"}); await ann.quiet(); await p.getByLabel(/made one/).first().selectOption({label:"Add up"});await ann.quiet();
await doing(ann,"year",()=>ann.press("Look at its figures first"),2500);
await p.getByLabel("Over which period are they taken?").selectOption({label:"A period you name, such as an election cycle"}); await doing(ann,"named",()=>ann.quiet(),1500); await can(ann,"n",/input|select/); await ann.shot("f4");
await end();
