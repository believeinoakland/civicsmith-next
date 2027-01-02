const ann=await who("ann"); await ann.go(C); await slow(ann,3000);
for(const t of ["The Selectboard wrote","The mooring fee was set","£75,000"]){ await near(ann,"Take out",t); await conf(ann).catch(()=>0); await slow(ann,3000); await ann.go(C); await slow(ann,2500);}
await near(ann,"Take out","Finding 2"); await slow(ann,3000); await ann.go(C); await slow(ann,4000); await cut(ann,"WHAT IT STILL NEEDS","WHAT IT COVERS",1500);
const kp=async(h)=>{ await vis(h,"Keep it in this browser"); await slow(h,1500);}; const mk=async(h,p)=>{await pick(h,/^A personal key/); await h.page.getByLabel("A passphrase for this key").first().fill(p); await h.page.getByLabel("The same passphrase again").first().fill(p); await vis(h,"Make and register this key"); await slow(h,2500); await kp(h);};
await ann.go(PUB); await slow(ann,3000); await cut(ann,"WHAT WOULD STOP IT NOW","SUGGESTED",600); await mk(ann,KA); const sol=await who("sol"); await sol.go("/app/account"); await slow(sol,2500); await mk(sol,KS);
