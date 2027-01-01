import { browser, say, can, end, doing, fields, flat, main, reason, P } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); await p.locator("main a",{hasText:"Did the Town repair 90%"}).first().click(); await ann.quiet(); console.log(p.url()); await say(ann,"q","",4500); await fields(p.locator("main")); await p.locator("main summary").allInnerTexts().then((x:any)=>console.log(x)); await ann.shot("h1");
await end();
