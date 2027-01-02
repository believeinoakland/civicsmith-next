import { browser, can, end, say, on, fold, after, passage, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/proceeding/ENT-2027-0020");
await p.getByLabel("A name").first().fill("Marlow"); await (await after(ann,"The court, commission or other forum","button")).click(); await ann.quiet(); await p.locator("label:visible",{hasText:/Marlow County Court/}).first().click(); await ann.quiet();
await p.getByLabel(/^Its number/).fill("MC-26-0142"); await p.getByLabel("A neutral label").fill("The Pier 7 notice case"); await passage(ann,"Its caption","plaintiff, against the City of Port Ellery, defendant",/complaint/);
const go = async (l:string)=>{ const b=p.getByRole("button",{name:/Register the proceeding/}); await b.first().click(); await ann.quiet(); if(await p.locator("textarea[data-first]:visible").count()){ await p.locator("textarea[data-first]:visible").fill("From its caption."); await p.getByRole("button",{name:"Register the proceeding",exact:true}).last().click(); await ann.quiet(); } await say(ann,l,"",400); await say(ann,l,"Register the proceeding",700); };
await go("no kind chosen"); await p.getByRole("button",{name:"Choose this"}).first().click(); await ann.quiet(); await go("same court and number");
await ann.go("/app/proceeding"); await say(ann,"list","",700);
// objective naming the Harbour Master and contract
await ann.go("/app/objective/"+on.project[0]); const d=await fold(ann,"State the objective"); await p.getByLabel("What this project is to establish").fill("Whether the Selectboard approved Contract No. 2026-14 before it was signed"); await p.getByLabel("Words in a name to look for").fill("Fenn"); await d.getByRole("button",{name:"Look for it"}).click(); await ann.quiet(); console.log((await d.innerText()).replace(/\n+/g," | ").slice(0,1200)); await ann.shot("objective-look");
await end();
