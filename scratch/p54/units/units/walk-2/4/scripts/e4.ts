import {browser,say,end,PP,D,fold,takeIn} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a);
await a.go("/app/document/"+D.letter); const d=await fold(a,"Make a copy with parts covered"); const l=d.getByRole("link",{name:"Look at the copy"}); const href=await l.getAttribute("href"); console.log(href, await l.evaluate((e:any)=>e.outerHTML));
await takeIn(a,href,"../own/covered-draft.pdf");
const [pop]=await Promise.all([p.context().waitForEvent("page",{timeout:5000}).catch(()=>null), l.click()]); await p.waitForTimeout(1500); console.log("opens", pop?.url?.(), p.url()); await (pop??p).screenshot({path:"/home/user/walk-2-data/shots/s4/e4-look.png"}); await end();
