import {browser,end,PP,say,can,fold,ops,inner,fields} from "./lib.ts";
const a=await browser.as("ann"); const q=PP(a); ops(a,/expunge/); await a.go("/app/question/INQ-2027-gf5qaxurle2beqse"); await q.locator("main summary",{hasText:/^More you can do/}).click(); const d=await fold(a,"Remove words of it for good"); await inner(d,"remove words",2500); await fields(d);
const r=d.locator("label",{hasText:/velvetanchor|note/i}); console.log(await r.allInnerTexts()); await a.shot("y5"); await end();
