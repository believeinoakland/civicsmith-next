import { browser, say, can, end, fold, inner, fields, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0007");
await p.getByRole("button",{name:/Withdraw this fact/}).last().click(); await ann.quiet();
await say(ann,"after press","Death: 2026",700);
console.log(await p.evaluate("document.activeElement.outerHTML.slice(0,400)"));
const t = p.locator("textarea:visible"); console.log(await t.count());
await p.evaluate("document.activeElement.scrollIntoView({block:'center'})"); await p.screenshot({path:"/home/user/walk-2-data/shots/s2/withdraw.png"});
await end();
