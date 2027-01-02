import { browser, say, can, end, on, docs, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/home"); await can(ann,"home links");
await ann.go("/app/money/"+on.project[0]); await say(ann,"trail start","",5000); await can(ann,"trail");
await ann.press("Show me how"); console.log(flat(await ann.words()).slice(-1200));
await end();
