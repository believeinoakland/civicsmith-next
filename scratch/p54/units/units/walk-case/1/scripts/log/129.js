const ann=await who("ann"); await ann.go(C2); await vis(ann,/^Draw the evidence again/); await slow(ann,9000); 
await stmt(ann,"WHAT THIS CASE SAYS","The contract for the decking was signed before the Selectboard approved it.","Fact"); await ann.go(C2); await slow(ann,4000);
await stmt(ann,"WHY THIS SUBJECT","We chose it since a member asked who had approved the price.","The team's own reason"); await ann.go(C2); await slow(ann,4000);
await cut(ann,"WHAT IT STILL NEEDS","One of the statements",1300); await cut(ann,"WHAT THIS CASE SAYS","WHAT IT LEAVES",1500); await cut(ann,"WHAT HAS CHANGED","THE TIMELINE",900);
