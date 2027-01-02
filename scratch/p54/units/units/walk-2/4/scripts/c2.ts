import {browser,say,end,bring,PP,P,tab,IN,ops} from "./lib.ts";
// Ann, a recording of 18 MB whose sending is broken off: the connection drops after the first part.
const OWN="/tmp/claude-0/s/039668340740/scratchpad/p19/units/walk-2/4/own/recording-at-the-gate-2.wav"; const a=await browser.as("ann"); const p=PP(a); ops(a,/begin_upload|finish/);
await bring(a,"empty.txt"); await a.give(OWN);  await p.getByLabel(/^I made it/).check(); await a.quiet(); await p.getByLabel(/^C: only/).check(); 
const t=p.locator("main input[type=text]:visible, main textarea:visible"); for(let i=0;i<await t.count();i++) console.log(i, await t.nth(i).evaluate((e:any)=>(e.labels?.[0]?.innerText||e.getAttribute("aria-label"))+" ["+e.type+"]"));
await p.locator("main input[type=date]").first().fill("2026-12-30"); await t.nth(0).fill("9:10 AM"); await t.nth(1).fill("My phone, at the gate of Pier 7"); await t.nth(2).fill("Only me"); await t.nth(3).fill("I made it and changed nothing."); await p.getByLabel("What kind of evidence it is").selectOption({label:"Recording of an event"});
let n=0; await p.route("**/*", (r:any)=>{ const q=r.request(); const b=q.postDataBuffer?.(); if(q.method()==="POST" && b && b.subarray(0,4000).toString("latin1").includes("put_upload_part")){ n++; if(n>1) return r.abort("connectionreset"); } return r.continue(); });
await a.press("Add this file"); await p.waitForTimeout(3000); await a.quiet(); console.log("parts tried",n); await say(a,"broken","Add to the record",2500); await a.shot("c1-broken");
await p.unroute("**/*"); await a.go(P); await a.press("Add a document"); await tab(a,"A file or photo"); await say(a,"come back","Add to the record",3000); await a.shot("c1-back"); await a.go("/app/held"); await say(a,"held","",1200); await end();
