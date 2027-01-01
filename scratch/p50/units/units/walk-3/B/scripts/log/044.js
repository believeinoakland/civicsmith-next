const ann=await who("ann"); await vis(ann,/^The file to send/); await slow(ann,2500); await cut(ann,"What this rests on:","The exact text",600); await cut(ann,"Who approved","The file to send",400); await grep(ann,/Capstan/g,80,120,9);
const gil=await who("gil"), cleo=await who("cleo"), nobody=await browser.somebody(); for(const [n,h] of [["gil",gil],["cleo",cleo]]) for (const a of [SEND,"/app/action/"+ACT,M,"/app/actions/"+P]) {await h.go(a); say(n,a,(await txt(h)).slice(0,160));}
await nobody.go(SEND); say((await txt(nobody)).slice(0,200));
