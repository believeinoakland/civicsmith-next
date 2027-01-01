import { browser, say, can, end, doing, reason, main, flat, P, tab, choose, docs } from "./lib.ts";
const ben = await browser.as("ben"); const b=ben.page as any;
await ben.go("/app/document/INFO-2027-7jagl070zbrqe4tw"); await reason(ben,"vouch",()=>b.getByRole("button",{name:/^Vouch for this copy/}).click(),"I compared it with the town's press page.",700);
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); await p.locator("summary",{hasText:/^\s*Ask a question/}).click(); await ann.fill("Your question","Did the Town repair 90% of reported potholes within 10 days in 2026?"); await p.getByRole("button",{name:"Ask a question",exact:true}).click(); await ann.quiet(); console.log(p.url()); await say(ann,"q","",900);
await ann.go("/app/document/INFO-2027-7jagl070zbrqe4tw"); await choose(ann,"In 2026 the Town repaired 90% of potholes within 10 days after they were reported."); await p.getByLabel("Cite in which question").selectOption({label:"Did the Town repair 90% of reported potholes within 10 days in 2026?"}); await p.getByLabel("Supports",{exact:true}).check(); await doing(ann,"cited",()=>ann.press("Cite this"),900);
await ann.go("/app/document/"+docs["pothole-reports-2026.csv"]); await say(ann,"csv","",500);
await ann.go("/app/calculation"); await doing(ann,"declare",()=>ann.press("Declare the table"),2000); await can(ann,"d",/input|select|button/); await ann.shot("g3");
await end();
