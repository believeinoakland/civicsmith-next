const Q="How many potholes were repaired in time?",P="f2-refused";
const h=await who("cleo"); await h.go("/app/home"); await asks(h,Q,1800,20000); await h.shot(P,true);
