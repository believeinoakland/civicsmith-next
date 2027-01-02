import { browser, say, can, end, on, docs, flat, guide, rung } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/home"); await p.getByRole("button",{name:/A payment or contract/}).click(); await ann.quiet(); await say(ann,"payment","Something someone handed you",900);
await ann.press("Follow the money"); await say(ann,"wiz","",2000); await guide(ann,"wiz"); await can(ann,"wiz"); await ann.shot("a5-wiz",true);
await end();
