import { browser, can, end, say, on, fold, after, event, hear } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/objective/"+on.project[0]); const d=await fold(ann,"State the objective"); await p.getByLabel("What this project is to establish").fill("Whether the Selectboard approved Contract No. 2026-14 before it was signed"); await p.getByLabel("Words in a name to look for").fill("Selectboard"); await d.getByRole("button",{name:"Look for it"}).click(); await ann.quiet(); await d.getByRole("button",{name:"It is about this"}).last().click(); await ann.quiet();
await d.getByRole("button",{name:/State the objective/}).last().click(); await ann.quiet(); const t=p.locator("textarea[data-first]:visible"); if(await t.count()){ await t.fill("It is what we set out to learn."); await d.getByRole("button",{name:"State the objective",exact:true}).last().click(); await ann.quiet(); }
await say(ann,"objective","",900);
await ann.go("/app/project/"+on.project[0]); await say(ann,"project","THIS PROJECT'S WORK",250); await ann.press("Timeline").catch(()=>console.log("no Timeline")); await ann.quiet(); await say(ann,"project timeline","",1800); await can(ann,"pt",/button/,900); await ann.shot("tl-project");
const ph = await browser.as("ann","phone"); await ph.go(p.url().replace("https://team.example.org","")); await ph.shot("tl-project-phone");
await end();
