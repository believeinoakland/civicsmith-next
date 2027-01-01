import { browser, say, can, end, on, fold, inner, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const body = async (l: string, n=1200) => { const t = flat(await p.evaluate("(document.querySelector('aside')||[...document.querySelectorAll('[role=complementary],section')].pop()).innerText")); const all=flat(await ann.words()); const i = all.indexOf("The wizard's guide"); console.log(`\n== ${l} @ ${p.url().slice(24)}\n` + (i<0?"(no guide) "+all.slice(-500):all.slice(i,i+n))); const q=ann.troubles(); if(q.length) console.log("!!",q.join(";").slice(0,400)); };
await ann.go("/app/timeline/ENT-2027-0007"); await ann.press("Show me how"); await ann.press("Start it"); await body("started"); 
for (let i=0;i<7;i++) {
  const w = p.getByRole("button",{name:/Show me where/}); 
  if (await w.count()) { await w.first().click(); await p.waitForTimeout(700); console.log("RUNG:", await p.evaluate(`(()=>{const e=[...document.querySelectorAll('main *')].filter(x=>{const c=getComputedStyle(x);return x.getAttributeNames().some(a=>/ring|point|shown|guid/.test(a))||[...x.classList].some(k=>/ring|pointed|guide|rung/.test(k))});return e.map(x=>x.tagName+':'+x.innerText.slice(0,50)+':'+x.className).slice(0,5).join(' || ')})()`), "| focus", await p.evaluate("document.activeElement.outerHTML.slice(0,120)")); await p.screenshot({path:`/home/user/walk-2-data/shots/s2/guide-tl-${i+1}.png`}); await body("after where "+(i+1)); }
  const n = p.getByRole("button",{name:/^(Next|Next step|Finish|Done|Go on)/}); if (!(await n.count())) break; await n.first().click(); await ann.quiet(); await body("next "+(i+2));
}
await can(ann,"guide buttons",/Next|where|Leave|Stop|Finish|Back|Close/);
await end();
