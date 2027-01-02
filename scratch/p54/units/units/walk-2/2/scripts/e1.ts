import { browser, say, can, end, on, fold, inner, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const body = async (l: string) => console.log(`\n== ${l} @ ${p.url().slice(24)}\n` + flat(await ann.words()).slice(-2200));
await ann.go("/app/timeline/ENT-2027-0007"); await ann.press("Show me how"); await body("show me how, timeline"); await can(ann,"wiz",/uide|tep|how|how me|Next|Start|Close|Stop/); await p.screenshot({path:"/home/user/walk-2-data/shots/s2/wiz1.png"});
await ann.go("/app/home"); await say(ann,"home problem","WHAT HAPPENED?",1600); await can(ann,"home",/rocee|imeline|uide|izard/);
await end();
