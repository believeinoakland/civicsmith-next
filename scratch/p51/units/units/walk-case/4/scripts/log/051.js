const a=await who("ann"); await pw(a); await a.page.locator("main button[data-confirms]:visible").first().click(); await slow(a,2000); await main(a,"HOLDS HERE",1500); say(await a.shot("12-released"));
await slow(a,3000);
for(const n of ["cleo","dan","ann","sol","ben","fay","gil"]){const h=await who(n); await h.go("/app/queue"); await slow(h,800); const t=flat(await h.words()); say("==",n,t.match(/Queue \| \d+/)?.[0]); for(const m of t.matchAll(/asked to keep|released this|litigation hold covers|litigation hold covered/g)) say("  ",t.slice(Math.max(0,m.index-60),m.index+330));}
