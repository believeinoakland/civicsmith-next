const ann=await who("ann"), ben=await who("ben"); const p=ben.page.locator("main");
await ben.go("/app/document/INFO-2027-"+DOC.cert); await cut(ben,"THE RECORD OF THIS COPY",null,700);
await ben.go(M); await cut(ben,"How your team got this paper","Bring a passage",500); say(await p.getByRole("button",{name:"I have looked at the paper, and I agree"}).count());
await near(ben,"I have looked at the paper, and I agree","certificate-2026"); await yes(ben); await slow(ben,3000); await ben.go(M); await main(ben,"Outcome |",1900); await cut(ben,"As a case","WHAT IT RESTS",900);
await ann.go("/app/document/INFO-2027-"+DOC.pdf); await main(ann,"READ IT",600); for (const t of ["From 1 May 2017 to 1 September 2026 no vote was taken.","I certify","14 December 2026"]){ await mark(ann,t); await btn(ann,"Mark to cite");} await main(ann,"Passages marked to be cited",150);
