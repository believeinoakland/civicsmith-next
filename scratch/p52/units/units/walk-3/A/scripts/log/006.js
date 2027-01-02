const ann=await who("ann"), ben=await who("ben");
await ann.go(M); await open(ann,"approve the contract, by a vote").catch(()=>0); await grep(ann,/clerks-certificate/g,200,700,2); await cut(ann,"How your team got","Bring a pass",500); await fields(ann,"Is the contract",1200);
