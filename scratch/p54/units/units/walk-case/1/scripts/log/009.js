const ann=await who("ann"); await ann.page.waitForTimeout(25000); await ann.quiet(); await main(ann,"What counts for this question",900); await fields(ann,"Choose another",500);
