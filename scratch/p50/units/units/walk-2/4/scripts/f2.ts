import {browser,end,PP,choose,fold,ops,files} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a); ops(a,/redact_document/); const L="/app/document/INFO-2027-6ui0prlx56slntdf"; await a.go(L);
const form=async()=>fold(a,"Make a copy with parts covered"); const tell=async(l:string)=>{const t=(await (await form()).innerText()).replace(/\n+/g," | ");const i=t.indexOf("Cover this too");console.log(`\n== ${l}\n`+t.slice(i,i+1500));};
const cover=async(k:string)=>{const d=await form(); await d.getByLabel("What is covered").selectOption({label:k}); await d.getByLabel("Why it is covered").fill("A private person"); await d.getByRole("button",{name:"Cover this too"}).click(); await a.quiet();};
const nth=async(i:number)=>{ await choose(a,"Ivo Tamblyn"); await p.getByRole("button",{name:/^Choose: Ivo/}).nth(i).click(); await a.quiet(); };
const make=async(l:string)=>{await (await form()).getByRole("button",{name:/^Make a copy/}).click(); await p.waitForTimeout(2500); await a.quiet(); await tell(l);};
await nth(0); await cover("Who somebody is"); await make("the name at one place alone"); await a.shot("f2-refused");
await p.getByRole("button",{name:"Choose nothing"}).first().click().catch(()=>{}); await nth(1); await cover("Who somebody is"); await make("the name at both places"); await a.shot("f2-both"); await end();
