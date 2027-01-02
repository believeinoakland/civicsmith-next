await btn(ann2,"Mark to cite"); await main(ann2,"Passages marked to be cited",300);
await mark(ann2,"From 1 May 2017 to 1 September 2026 no emergency order was made."); await btn(ann2,"Mark to cite"); await main(ann2,"Passages marked to be cited",400);
const ann=await who("ann"); await ann.page.waitForTimeout(25000); await ann.quiet(); await main(ann,"What counts for this question",900);
