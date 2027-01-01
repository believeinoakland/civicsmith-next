import { browser, say, can, end, on, fold, inner, flat, guide, where } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/home"); await p.getByText("Something I read").first().click(); await ann.quiet(); await ann.press("Follow a proceeding"); await ann.press("Start it"); await guide(ann,"started",900); await say(ann,"page","",300);
await where(ann,"step 1");
await p.getByRole("tab",{name:"A file or photo"}).click(); await ann.quiet(); await guide(ann,"file tab"); await where(ann,"step 1 file"); await say(ann,"file tab","From an address",1800); await can(ann,"file",/./,2500);
await ann.give("/home/user/walk-2-data/to-bring-in/second-order-MC-26-0142.pdf"); await say(ann,"given","From an address",1800); await ann.shot("add-file");
await end();
