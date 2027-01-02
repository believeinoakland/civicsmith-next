const b=await who("ben"); await pick(b,/^I was handed it/); await b.page.getByLabel(/^B: they could/).first().click(); await fields(b,"I was handed",2200); await cut(b,"How you got it",null,1800);
