const a=await who("ann"); 
await a.page.getByLabel("cleo",{exact:true}).first().check(); await a.quiet(); say("reason still there:",await a.page.getByRole("textbox",{name:/^Your reason/}).first().evaluate(x=>x.value));
await conf(a); await slow(a,1500); await see(a,"02-placed",{most:2600,noP:1}); await fields(a,null,900); say(flat(await a.words()).match(/Queue \| \d+/)?.[0]);
