import { browser, can, end, say, guide, where, on } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
// the proceeding guide on
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Show me how").catch(()=>console.log("no Show me how on the case")); await guide(ann,"case");
await ann.go("/app/wizards/proceeding"); await ann.press("Start it"); 
for (let i=1;i<=5;i++) { await guide(ann,"step "+i,420); if (i>1) await where(ann,"step "+i); if (i===2 && !/proceeding\/ENT/.test(p.url())) { await p.getByRole("link",{name:/Orrin v/}).first().click({timeout:3000}).catch(()=>{}); await ann.quiet(); await guide(ann,"step 2 on the case",300); await where(ann,"step 2b"); } const n=p.getByRole("button",{name:/^(Next|Finish)/}); if(!(await n.count())) break; await n.first().click(); await ann.quiet(); }
// objective
await ann.go("/app/objective/"+on.project[0]); await say(ann,"objective","",3500); await can(ann,"o",/./,3500);
await end();
