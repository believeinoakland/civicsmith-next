import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/explore/ENT-2027-0009"); await p.getByLabel("Money",{exact:true}).check(); await p.getByLabel("As of this day").fill("2026-09-04"); await ann.press("Explore"); console.log(p.url()); await say(ann,"on 4 sept","AS A PICTURE",2200); await ann.shot("j2");
await doing(ann,"check",()=>ann.press("Check this chain"),900); await doing(ann,"sources",()=>ann.press("Show each step's source"),900); 
await p.getByLabel("As of this day").fill("2026-09-01"); await ann.press("Explore"); await say(ann,"on 1 sept","EVERY CHAIN",900); await doing(ann,"sources",()=>ann.press("Show each step's source"),900); await ann.shot("j2-1");
const ph=await browser.as("ann","phone"); const q=ph.page as any; await ph.go(p.url().replace("https://team.example.org","")); await say(ph,"phone","EVERY CHAIN",500); await ph.shot("j2-phone");
await end();
