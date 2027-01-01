import { browser, can, end, say, guide, where, on, after, passage, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/proceeding"); const f=p.getByLabel("What it is called"); await f.fill("Orrin v. City of Port Ellery"); await ann.quiet(); await say(ann,"typed","ENTER A PROCEEDING",700);
await p.getByRole("button",{name:/Enter a proceeding/}).click(); await ann.quiet(); await say(ann,"entered","",2500); await can(ann,"new case",/./,3000);
await ann.shot("case-new");
await end();
