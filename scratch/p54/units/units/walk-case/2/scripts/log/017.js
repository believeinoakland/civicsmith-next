const ann=await who("ann"); await sel(ann,"The date read in it",{index:2}); await btn(ann,"Record an event"); await conf(ann); await slow(ann,2500); await main(ann,null,2200); await ann.shot("2-event-kept");
await btn(ann,"Add who took part"); await main(ann,"ADD WHO",1500); await fields(ann,"Add another source",1800);
