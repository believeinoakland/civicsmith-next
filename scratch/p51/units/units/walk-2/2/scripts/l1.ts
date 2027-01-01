import { browser, can, end, say, on, fold, after, event, inner, docs } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0002"); const d=await fold(ann,"Show something else beside it"); await inner(d,"beside"); await d.locator("input[type=text]").first().fill("Fenn"); await d.getByRole("button",{name:"Look"}).click(); await ann.quiet(); await inner(d,"beside looked"); await d.locator("label",{hasText:/Harbour Master, from/}).first().click(); await ann.quiet(); const b=d.getByRole("button",{name:/[Ss]how|[Aa]dd/}); if(await b.count()){ await b.last().click(); await ann.quiet(); } await say(ann,"two beside","",900);
await ann.go("/app/people"); await p.getByLabel("Show").selectOption({label:"Contracts"}); await ann.quiet(); await say(ann,"contracts","PEOPLE AND|WHAT WAS",300); await say(ann,"contracts","Who holds",700); const e=await fold(ann,"Add something the record follows"); await inner(e,"add contract");
await e.locator("input[type=text]").first().fill("Contract No. 2026-14"); const c=e.getByText(/contract/i); console.log(await c.allInnerTexts());
await end();
