import { browser, say, can, end, on, docs, flat, guide, rung } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/project/"+on.project[0]);
await ann.go("/app/wizards/money"); await ann.press("Start it"); console.log(p.url()); await guide(ann,"started"); await can(ann,"st",/^button/); await ann.shot("a6-g",true);
if (await p.getByRole("button",{name:/^Show me where/}).count()) {await p.getByRole("button",{name:/^Show me where/}).first().click(); await ann.quiet(); await guide(ann,"shown"); console.log("RUNG",await rung(ann)); await ann.shot("a6-rung",true);}
await say(ann,"page","",900);
await end();
