import { browser, say, can, end, event, on } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0007"); await say(ann,"again","",1200); await ann.shot("tl-two");
const ph = await browser.as("ann","phone"); await ph.go("/app/timeline/ENT-2027-0007"); await ph.shot("tl-two-phone");
await ann.go("/app/timeline/"+on.timeline[0]); await say(ann,"seed's timeline","",2500);
await ann.go("/app/proceeding"); await say(ann,"proceedings","",1500);
await end();
