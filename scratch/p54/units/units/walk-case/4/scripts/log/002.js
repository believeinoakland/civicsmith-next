const c=await who("cleo"); await c.go("/app/notes"); await delNote(c,"Ask what the boards"); await main(c,"Ask what the boards",1500); await fields(c,"Delete",900); say(await c.shot("01-delete"));
