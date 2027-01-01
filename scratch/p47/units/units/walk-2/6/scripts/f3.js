const Q="When was the lease of Pier 7 signed?",P="f3-broken";
const h=await who("cleo"); await h.go("/app/home"); await asks(h,Q,1800,20000); await h.shot(P,true);
