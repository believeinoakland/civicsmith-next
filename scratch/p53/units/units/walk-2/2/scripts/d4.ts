import { browser, say, can, end, event, on, fold, fields, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0007");
await event(ann,{kind:"Communication",words:"closed Pier 7 on 3 August",paper:/letter-scanned/,day:"2026-08-20",dayKind:"Received",known:/August 20/},"false day");
await ann.go("/app/timeline/ENT-2027-0007"); await say(ann,"false day, anew","",1500);
await ann.press("Add who took part"); await say(ann,"who form","Add another source",2500); await can(ann,"who",/./);
await ann.shot("tl-who");
await end();
