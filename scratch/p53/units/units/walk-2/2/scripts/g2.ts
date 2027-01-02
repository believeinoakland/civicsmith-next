import { browser, say, can, end, on, fold, inner, flat, reasoned, after, passage } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/proceeding/ENT-2027-0016"); await p.getByRole("link",{name:/Town Clerk, City/}).first().click(); await ann.quiet(); await say(ann,"clerk","HOW IT STANDS",1200);
const w = p.locator("li,article,section,div").filter({hasText:/Orrin v/}).filter({has:p.getByRole("button",{name:/Withdraw this statement/})}).last();
await reasoned(ann,w.getByRole("button",{name:/Withdraw this statement/}).last(),"I chose the clerk where the caption names the City."); await say(ann,"withdrawn","HOW IT STANDS",900);
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Add a party by role");
await p.getByLabel("A name").first().fill("City of"); await (await after(ann,"The party","button",0,"last")).click(); await ann.quiet(); await p.locator("label:visible",{hasText:/^City of Port Ellery/}).first().click(); await ann.quiet();
await p.getByLabel("Its role").selectOption({label:"Defendant"}); await passage(ann,"The passage that says so","plaintiff, against the City of Port Ellery, defendant",/complaint/);
await p.getByRole("button",{name:"Add a party by role"}).last().click(); await ann.quiet(); await say(ann,"parties","PARTIES",400);
// the form for an order
await ann.press("Enter a decision or an order"); await say(ann,"standard","",3500); await can(ann,"standard",/./,4000); await ann.shot("standard0");
await end();
