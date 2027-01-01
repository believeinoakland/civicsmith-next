import { browser, say, can, end, on, docs, flat, guide, rung } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/home"); await p.getByRole("button",{name:/A payment or contract/}).click(); await ann.quiet(); await say(ann,"payment","",1500); await guide(ann,"payment"); await can(ann,"pm",/^input|^button|money/i);
await ann.go("/app/project/"+on.project[0]); await ann.press("Add a document"); await say(ann,"add","",3000); await can(ann,"add");
await ann.press("Show me how"); await guide(ann,"how");await can(ann,"how",/button/);
await end();
