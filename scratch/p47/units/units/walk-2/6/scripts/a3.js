const h=await who("ann"); const Q="/app/question/INQ-2027-jnmbu9lc9te8bpsj";
await h.go(Q); await main(h,null,1500);
for(const b of ["Ask what might explain this","Ask for ways to argue this","Ask what could be done next"]) await news(h,b,()=>btn(h,b));
await yes(h); await h.shot("a3-question");
await h.go("/app/ask/INQ-2027-jnmbu9lc9te8bpsj"); await see(h,"a3-ask",{});
