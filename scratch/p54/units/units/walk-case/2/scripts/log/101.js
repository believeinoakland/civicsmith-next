const ann=await who("ann"); await ann.go("/app/docket/"+CASE); await slow(ann,3000); await main(ann,null,5000); await fields(ann,null,3500);
