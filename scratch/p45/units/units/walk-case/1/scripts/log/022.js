const ann=await who("ann"); const p=ann.page.locator("main"); 
for (const k of [1,2]){ if(k===2){await ann.go(M); await p.getByRole("button",{name:"Set right how it was brought"}).nth(2).click(); await ann.quiet();}
 await p.getByRole("button",{name:"Take out"}).nth(1).click(); await ann.quiet(); const c=p.getByRole("button",{name:"Choose the passage"}); say("choosers",await c.count()); await c.nth(1).click(); await ann.quiet(); await p.getByRole("button",{name:"Choose this"}).first().click(); await ann.quiet(); await main(ann,"Change the kind of document",900); await btn(ann,"Bring this to the question"); await ann.page.waitForTimeout(2500); await ann.quiet(); }
await main(ann,"Outcome |",3000);
