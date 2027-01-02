const Q="What did the board approve for the pier?",P="f1-false";
const h=await who("cleo"); await h.go("/app/home"); await asks(h,Q,1800,20000); await h.shot(P,true);
