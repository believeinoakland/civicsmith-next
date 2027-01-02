const a=await some("out"); await a.press("Send a response"); await see(a,"02-respond",{most:7000,pmost:2500}); await fields(a);say(flat(await a.words()).slice(0,300));
