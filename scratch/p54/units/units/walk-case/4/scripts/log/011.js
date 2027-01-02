for (const n of ["gil","dan"]) {const h=await who(n); await snap(h,n+"-4",ALL); say("==",n); same(n+"-0",n+"-4");}
