import {browser,end,PP,fold,say,D,reasoned} from "./lib.ts";
// Ben approves: the whole-page copy and the address copy of Nell's; each has then a page of its own.
const a=await browser.as("ben"); const p=PP(a);
for (const [doc,i] of [["INFO-2027-6ui0prlx56slntdf",1],[D.letter,0]] as const) { await a.go("/app/document/"+doc); const d=await fold(a,"Make a copy with parts covered"); const b=d.getByRole("button",{name:/^Approve this/}).nth(i); await b.click(); await a.quiet(); const dl=p.locator("dialog:visible,[role=dialog]:visible"); console.log("ASKS",(await dl.count())?(await dl.first().innerText()).replace(/\n+/g," | "):"-", (await b.locator("xpath=ancestor::*[.//button][1]").innerText().catch(()=>"")).replace(/\n+/g," | ").slice(0,900)); await a.shot("f4-asks-"+i);
const y=p.getByRole("button",{name:/^(Yes|Approve|Go on)/}); console.log(await y.allInnerTexts()); } await end();
