import { browser, say, can, end, on, docs, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/project/"+on.project[0]);
await ann.press("Show me how"); const all=async(l:string,n=2500)=>{const d=p.locator('dialog:visible,[role=dialog]:visible,aside:visible');const k=await d.count();for(let i=0;i<k;i++)console.log(`\n## ${l} [${i}] @${p.url().slice(28)}\n`+flat(await d.nth(i).innerText()).slice(0,n));if(!k)console.log(l,"no dialog",flat(await ann.words()).slice(-2500))};
await all("howlist",4000); await ann.shot("a2-how",true);
const b=p.getByRole("button",{name:/Follow the money/}); console.log("btn",await b.count());
if(await b.count()){await b.first().click();await ann.quiet();await all("guide");await can(ann,"g",/Show me|Next|Begin|Start|Done|Back|Skip|Close|Leave/); await ann.shot("a2-g1",true);}
console.log(ann.troubles());
await end();
