const a=await who("ann"); await vis(a,/^Place a hold for this/); await pick(a,/^The project: The decking/); say("checked",await a.page.evaluate("[...document.querySelectorAll('main input:checked')].map(x=>x.labels[0].innerText).join(';')"));
await vis(a,/^Place a litigation hold/); await cut(a,"Your reason is kept with",  "PRESSURE FROM",600);
await typ(a,"What the dispute is about, in one sentence","Dray and Sons may sue us over what we say of the decking contract.");
await vis(a,/^Place a litigation hold/); await cut(a,"Your reason is kept with",  "PRESSURE FROM",600); await fields(a,"Nobody else",300);
