const h=await who("ann");
await h.go("/app/action/ACTN-2027-2wgw6my8gj0ls531"); await news(h,"look at action",()=>btn(h,"Ask for a look at this")); await yes(h);
await h.go("/app/matter/DETR-2027-4hsca3pyzebwv626"); await main(h,"Ask for it",300); const b=h.page.locator("main").getByRole("button",{name:"Ask for it"}); say(flat(await b.first().evaluate(x=>x.parentElement.parentElement.innerText)).slice(0,300)); await news(h,"matter ask",()=>b.first().click()); 
await h.go("/app/action-plan/PLAN-2027-1gtuvlj0pj4nlq0w"); await news(h,"plan",()=>btn(h,"Ask for options"));
await h.go("/app/your-ai"); await main(h,null,1500);
await h.go("/app/ask"); await main(h,null,1500);
await h.go("/app/queue"); await see(h,"a4-queue",{most:5000});
