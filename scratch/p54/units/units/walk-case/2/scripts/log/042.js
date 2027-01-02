const ann=await who("ann"); await st(ann,"Why this subject","We chose it since a member asked who had approved the price.","The team's own reason"); 
for(let i=0;i<2;i++){ await ann.page.locator("main button:visible").filter({hasText:/^Say the same again/}).first().click().catch(e=>say("none")); await slow(ann,2500); await conf(ann);} 
await cut(ann,"WHY THIS SUBJECT","WHAT IT LEAVES",300); await cut(ann,"WHAT IT LEAVES OUT","What the case doesn",300); await cut(ann,"DECLARED BIAS |","What this bias",500);
