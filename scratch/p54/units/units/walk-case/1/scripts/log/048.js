const ann=await who("ann"); await ann.go(M); for (const n of ["clerk-before","clerks-certificate"]){ await near(ann,"Take this back",n); await yes(ann); await ann.page.waitForTimeout(2500); await ann.quiet(); await main(ann,"Outcome |",120); await main(ann,n,300);}
await main(ann,"On the vote before",200);
