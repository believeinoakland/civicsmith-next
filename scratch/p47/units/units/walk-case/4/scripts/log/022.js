const g=await who("gil"); await g.go("/app/notes"); await g.page.getByLabel("New note").first().fill("Gil's own: the boat with the blue stripe."); await vis(g,/^Write a private note/); await slow(g,800); await delNote(g,"blue stripe"); await pw(g); await conf(g); await slow(g,1000); await main(g,null,500);
await rm(g,"9hytmfqpj7zd68w0",/given in confidence/i,"He took it back."); await main(g,null,700);
await g.go("/app/project/"+GP); await main(g,"THE PROJECT'S DOC",400);
await g.go("/app/wizards"); await main(g,null,2500); await fields(g,null,2500);
