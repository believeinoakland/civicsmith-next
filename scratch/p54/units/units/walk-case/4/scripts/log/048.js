const c=await who("cleo"); await c.page.getByLabel("No",{exact:true}).first().check(); await c.page.locator("main button[data-confirms]:visible").first().click(); await slow(c,1200); await main(c,"KEPT",300);
const a=await who("ann"); await a.go("/app/queue"); await slow(a,4000); say("holds told to Ann:",(flat(await a.words()).match(/removed something/g)||[]).length); await a.go("/app/updates"); 
