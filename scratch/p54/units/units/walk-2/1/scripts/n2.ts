import { browser, end, flat } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any;
const side=async(l:string)=>console.log(`\n## ${l} @${p.url().slice(28)}\n`+(flat(await ann.words()).match(/The wizard's guide.*/)?.[0]??"no guide").slice(0,600));
await ann.go("/app/wizards/money"); await ann.press("Start it"); await ann.press("Next"); await side("2"); await p.locator("main a",{hasText:"Pier 7 decking"}).first().click(); await ann.quiet(); await ann.press("Next"); await side("3"); await ann.press("Show me where"); await side("3 where"); await ann.shot("n2-3",true); await ann.press("Next"); await side("4"); await ann.press("Show me where"); await side("4 where"); await ann.shot("n2-4",true); await ann.press("Next"); await side("5"); const n=p.getByRole("button",{name:/^(Done|Finish|Next)/}); console.log(await n.allInnerTexts());
await end();
