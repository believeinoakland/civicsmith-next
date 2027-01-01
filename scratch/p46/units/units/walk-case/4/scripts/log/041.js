const q=await browser.as("cleo","phone"); await q.go("/app/queue"); await slow(q,800); await last(q,"You are asked to keep",620); say(await q.shot("11-cleo-phone")); const d=await who("dan"); await d.go("/app/queue"); await slow(d,800); await last(d,"You are asked to keep",620); await d.go(H+HOLD); await main(d,null,400);
const a=await who("ann"); await a.go("/app/queue"); say(flat(await a.words()).match(/asked to keep.{100}/)?.[0]??"Ann: not asked");
await a.go("/app/hold-notice/"+HOLD); await main(a,null,1800); say(await a.shot("11-notice"));
