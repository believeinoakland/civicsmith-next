import {browser,end,add} from "./lib.ts";
const a=await browser.as("ann"); let n=0;
for (const f of ["letter-nell-orrin.pdf","from-the-harbour-office.zip","empty.txt","second-invoice-infected.txt"]) { await add(a,f,{b:true}); await a.shot("a3-"+n++); }
await add(a,"told-at-the-harbour-office.docx",{keep:true}); await a.shot("a3-told");
await add(a,"letter-nell-orrin.pdf",{b:true}); await a.shot("a3-again"); await end();
