import {browser,say,end,can,PP} from "./lib.ts";
for (const [f,w] of [["knock-decking.txt","ropes and boards at low tide"],["knock-boats.txt","ropes and boards at low tide"]]) {
 const o=await browser.somebody(); const p=PP(o); await o.go("/"); if(f==="knock-decking.txt") await say(o,"front","",900);
 await p.getByRole("link",{name:/hand|send/i}).first().click(); await o.quiet(); if(f==="knock-decking.txt"){ await say(o,"door","",3000); await can(o,"door"); }
 await o.give("/home/user/walk-2-data/to-bring-in/"+f);
 const t=p.locator("input[type=text]:visible,input[type=password]:visible,textarea:visible"); for(let i=0;i<await t.count();i++) console.log(i, await t.nth(i).evaluate((e:any)=>(e.labels?.[0]?.innerText||e.getAttribute("aria-label"))+" ["+e.type+"]"));
 await o.shot("d1-"+f); }
await end();
