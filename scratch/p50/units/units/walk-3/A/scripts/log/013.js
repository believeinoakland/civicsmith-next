const ann=await who("ann");
await ann.go("/app/document/INFO-2027-"+DOC.contract); await main(ann,"READ IT",500); await grep(ann,/Passages marked to be cited/g,0,200,1); await mark(ann,"The total price of the works is £72,000."); await btn(ann,"Mark to cite").catch(()=>say("no mark button"));
await ann.go("/app/calculation"); await btn(ann,"Bind your spreadsheet"); await cut(ann,"YOUR OWN SPREADSHEET","SPOT-CHECK",1800); await fields(ann,"Draw a random",10); await fields(ann,"Declare the table",1500);
