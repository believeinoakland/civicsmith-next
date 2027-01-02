import { browser, say, can, end, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0007");
await event(ann,{kind:"Signing",words:"Signed on 1 September 2026",paper:/contract-2026-14/,known:/Signed/},"signing");
await ann.go("/app/timeline/ENT-2027-0007");
await event(ann,{kind:"Vote",words:"The board approved contract 2026-14",paper:/minutes-2026-09-14/,day:"2026-09-14",dayKind:"Meeting",known:/2026|Sept/},"vote");
await ann.shot("tl-two");
await end();
