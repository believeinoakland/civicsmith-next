import {browser,say,end,PP} from "./lib.ts";
// Two handed over by one sender with one phrase, and a third by another without.
for (const [f,w,note] of [["knock-decking.txt","ropes and boards at low tide","About the new boards"],["knock-boats.txt","ropes and boards at low tide","About the boats"],["../papers/reply-refusing-letter.pdf","","Found on a bench"]]) {
 const o=await browser.somebody(); const p=PP(o); await o.go("/"); await o.press(/^Hand material/); await o.give("/home/user/walk-2-data/to-bring-in/"+f);
 await p.getByLabel(/^A note/).fill(note); if(w) await p.getByLabel(/^A secret phrase/).fill(w);
 await o.press("Hand it over"); await p.waitForTimeout(800); await o.quiet(); await say(o,"receipt "+f,"",1500); await o.shot("d2-"+f.replace(/\W/g,"-")); }
const a=await browser.as("ann"); await a.go("/app/inbox"); await say(a,"inbox","",3500); await a.shot("d2-inbox");
console.log(await a.page.evaluate<string>(`[...document.querySelectorAll('main a[href]')].map(a=>a.innerText.replace(/\\s+/g,' ')+' -> '+a.getAttribute('href')).join('\\n')`)); await end();
