const a=await who("ann"); 
say("left in the pressure form:",await a.page.evaluate("[...document.querySelectorAll('main select,main input[type=date],main textarea')].map(x=>x.labels[0]?.innerText+'='+x.value).join(' ; ')"));
await typ(a,"What the dispute is about, in one sentence","");
const go=async(r)=>{ if(!(await a.page.getByRole("textbox",{name:/^Your reason/}).count())) await vis(a,/^Place a litigation hold/); const q=a.page.getByRole("textbox",{name:/^Your reason/}); if(await q.count()) await q.first().fill(r); await conf(a); await slow(a,900); await cut(a,"Your reason is kept with",  "PRESSURE FROM",600);};
await go("Their lawyer wrote that they will sue."); say("--- now with the sentence");
await typ(a,"What the dispute is about, in one sentence","Dray and Sons may sue us over what we say of the decking contract."); await go("Their lawyer wrote that they will sue."); say(await a.shot("02-missing"));
