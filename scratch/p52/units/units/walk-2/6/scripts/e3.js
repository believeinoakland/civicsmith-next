const h=await who("cleo"); const g=async()=>flat(await h.page.evaluate("document.querySelector('main').innerText")); const w=await g(); for(const k of ["Ask the clerk","machine","assistant","PLAN A","STEPS","ACTION PL"]){const i=w.indexOf(k); say(k,i<0?"no":w.slice(Math.max(0,i-200),i+500));}
say((await h.pressable()).split("\n").filter(x=>/project|aside|step/i.test(x)).join("\n"));
await h.go("/app/queue"); const q=await g(); say(q.slice(0,1500)); await h.shot("e3-queue");
