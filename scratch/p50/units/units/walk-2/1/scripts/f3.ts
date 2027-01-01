import { browser, say, can, end, doing, reason, main, flat, P, bringFrom, inOut } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); await ann.press("Money trail"); await ann.fill("Name of the trail","Paid to Dray and Sons"); await reason(ann,"trail",()=>p.getByRole("button",{name:/^Start a money trail/}).click(),"What was paid, alone."); const trail=p.url().split("/").pop(); console.log(trail);
await bringFrom(ann,"Pier 7 decking, second half",/payments-2026/); const a=await p.locator("main a[href*='MNY-']").evaluateAll((x:any)=>x.map((y:any)=>y.getAttribute("href").split("/").pop()));
for(const i of a){ await inOut(ann,i,"Include","Paid on the decking."); await bringFrom(ann,"Pier 7 decking, second half",/payments-2026/);}
await ann.go("/app/calculation/"+trail);
await ann.fill("What is worked out","Paid to Dray and Sons, last quarter of 2026"); await p.getByLabel("From",{exact:true}).fill("2026-10-01"); await p.getByLabel("To",{exact:true}).fill("2026-12-31"); await ann.fill("What counts","Payments on Contract No. 2026-14"); await p.getByLabel("Over which period are they taken?").selectOption({label:"Quarter"}); await ann.quiet(); await p.getByLabel(/made one/).first().selectOption({label:"Add up"});await ann.quiet();
await doing(ann,"look first",()=>ann.press("Look at its figures first"),3000); await ann.shot("f3");
await reason(ann,"worked out",()=>p.getByRole("button",{name:/^Work it out/}).first().click(),"To see what the last quarter cost.",500); console.log(p.url()); await say(ann,"calc","",5000); await can(ann,"c"); await ann.shot("f3-2");
await end();
