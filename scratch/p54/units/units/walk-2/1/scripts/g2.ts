import { browser, say, can, end, doing, reason, main, flat, P, tab, choose } from "./lib.ts";
const ben = await browser.as("ben"); const b=ben.page as any;
await ben.go("/app/document/INFO-2027-7jagl070zbrqe4tw"); await say(ben,"ben sees","",700); await b.getByRole("button",{name:/^Vouch for this copy/}).click(); await ben.quiet(); await can(ben,"v",/textarea|Vouch|checkbox|radio/); await ben.shot("g2-vouch");
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); await p.locator("summary",{hasText:"Ask a question"}).click(); await ann.quiet(); await can(ann,"ask",/input \| text|textarea|Ask/); await say(ann,"ask","Ask a question",600);
await ann.go("/app/document/INFO-2027-7jagl070zbrqe4tw"); await doing(ann,"chosen",()=>choose(ann,"In 2026 the Town repaired 90% of potholes within 10 days after they were reported."),2500); await can(ann,"ch",/button|select|radio/); await ann.shot("g2-pass",true);
await end();
