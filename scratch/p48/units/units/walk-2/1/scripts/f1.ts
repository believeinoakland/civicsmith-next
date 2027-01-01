import { browser, say, can, end, doing, reason, main } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await ann.press("Work out a total of these figures");
await ann.fill("What is worked out","Paid to Dray and Sons, last quarter of 2026"); await p.getByLabel("From",{exact:true}).fill("2026-10-01"); await p.getByLabel("To",{exact:true}).fill("2026-12-31"); await ann.fill("What counts","Payments on Contract No. 2026-14"); await p.getByLabel("Over which period are they taken?").selectOption({label:"Quarter"}); await ann.quiet(); await doing(ann,"look first",()=>ann.press("Look at its figures first"),2500); await ann.shot("f1");
await reason(ann,"worked out",()=>p.getByRole("button",{name:/^Work it out/}).first().click(),"To see what the last quarter cost.",4000); console.log(p.url()); await ann.shot("f1-2");
await end();
