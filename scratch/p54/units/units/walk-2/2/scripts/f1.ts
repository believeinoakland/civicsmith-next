import { browser, say, can, end, on, fold, inner, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/home"); await p.getByText("Something I read").first().click(); await ann.quiet(); await say(ann,"something I read","WHAT HAPPENED?",1800); await can(ann,"s",/radio|button|a \|/,1500);
await ann.go("/app/add/"+on.project[0]); await say(ann,"add","",2500); await can(ann,"add",/./,3000);
await end();
