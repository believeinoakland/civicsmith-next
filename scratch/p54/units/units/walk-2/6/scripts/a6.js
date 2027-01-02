const h=await who("ann");
await h.go("/app/calculation/CALC-2027-g926c0be3t2v4rur"); await btn(h,"Ask how to work it out");
await h.fill("What is worked out","Days that Pier 7 was closed, August 2026"); await fields(h,"What is worked out",900);
await news(h,"calc asked",()=>h.page.locator("main").getByRole("button",{name:"Ask how to work it out"}).last().click()); await h.shot("a6-calc");
await h.go("/app/action/ACTN-2027-2wgw6my8gj0ls531"); await pick(h,"Which laws it goes under"); await news(h,"look",()=>btn(h,"Ask for a look at this")); await h.shot("a6-action");
await h.go("/app/question/INQ-2027-jnmbu9lc9te8bpsj"); await h.press("Ask the record about it"); await typ(h,"What to look for","rent"); await news(h,"search",()=>btn(h,"Search")); await h.shot("a6-search");
// one done by hand from queue
await h.go("/app/queue"); await news(h,"mark done",()=>btn(h,"Mark it done"),600);
