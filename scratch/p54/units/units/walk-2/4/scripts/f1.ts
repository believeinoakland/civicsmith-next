import {browser,say,end,PP,choose,fold,D} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a);
for (const [doc,w] of [["INFO-2027-6ui0prlx56slntdf","Ivo Tamblyn"],[D.letter,"Nell Orrin"],["INFO-2027-6ui0prlx56slntdf","5 August 2026"]]) { await a.go("/app/document/"+doc); await choose(a,w); await say(a,w,"READ IT",700); const d=await fold(a,"Make a copy with parts covered"); const t=(await d.innerText()).replace(/\n+/g," | "); console.log("FORM",t.slice(140,420)); await p.screenshot({path:"/home/user/walk-2-data/shots/s4/f1-"+w[0]+".png"}); } await end();
