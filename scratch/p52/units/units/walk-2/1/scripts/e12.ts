import { browser, say, can, end, main, openRow } from "./lib.ts";
const ann = await browser.as("ann"); await ann.go("/app/money/MNY-2027-4iw7krbenh2fz4nb"); await openRow(ann,/^\s*Payment/,0); const t=await main(ann); console.log(t.slice(t.indexOf("PICK |"))); await can(ann,"x",/timeline/); await ann.shot("e12");
await ann.press("What authorized it"); await say(ann,"auth","What authorized it",1500);
await ann.go("/app/timeline/EVT-2027-fwkirq51ndkb3y91"); await say(ann,"event","",2500);
await end();
