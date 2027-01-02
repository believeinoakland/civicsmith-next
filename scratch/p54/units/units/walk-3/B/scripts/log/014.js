const ann=await who("ann"); await ann.fill("Who or where it came from","Corin Vale of Saltworks"); await ann.fill("Who has held it since","only me"); await btn(ann,"Add this file"); await slow(ann,5000); await yes(ann); await slow(ann,3000); await main(ann,"",900); await links(ann,/INFO|held/);
await ann.go("/app/held"); await main(ann,"",900); await fields(ann,"",900);
