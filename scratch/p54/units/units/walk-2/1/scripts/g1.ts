import { browser, say, can, end, doing, reason, main, flat, P, tab } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
const side=async(l:string)=>console.log(`\n## ${l} @${p.url().slice(28)}\n`+(flat(await ann.words()).match(/The wizard's guide.*/)?.[0]??"no guide").slice(0,700));
await ann.go("/app/wizards"); await ann.press("Check a claim"); await ann.press("Start it"); await side("1");
for(let i=0;i<7;i++){ if(await p.getByRole("button",{name:"Show me where"}).count()){ await ann.press("Show me where"); await side("where"); await ann.shot("g1-"+i,true);} const n=p.getByRole("button",{name:"Next",exact:true}); if(!(await n.count()))break; await n.click(); await ann.quiet(); await side("next "+(i+2)); }
await end();
