import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/person/ENT-2027-0009"); const d=await fold(ann,"State a connection"); await inner(d,"state",1500); await fields(d); await ann.shot("k1");
await ann.go("/app/explore/ENT-2027-9999"); await say(ann,"false start","",900); await ann.shot("k1-false"); await ann.go("/app/explore/nonsense"); await say(ann,"nonsense","",500);
await end();
