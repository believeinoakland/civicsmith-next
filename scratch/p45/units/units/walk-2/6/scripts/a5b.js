const h=await who("ann");
await h.go("/app/your-ai"); await open(h,"Add an account of my own"); await see(h,"a5-connect",{}); 
await h.go("/app/action/ACTN-2027-2wgw6my8gj0ls531"); await fields(h,"Ask a question from this action",900); await main(h,"Ask for a look",300);
const sb=h.page.locator("main").getByRole("button",{name:"Ask for a look at this"}); say(flat(await sb.evaluate(x=>x.parentElement.parentElement.parentElement.innerText)).slice(0,600));
await h.go("/app/calculation/CALC-2027-g926c0be3t2v4rur"); await news(h,"calc",()=>btn(h,"Ask how to work it out"));
await h.go("/app/question/INQ-2027-jnmbu9lc9te8bpsj"); await open(h,"Checks asked for").catch(()=>0); await main(h,"Checks asked for",500);
const b=await who("ben"); await b.go("/app/queue"); await main(b,"Show",1800);
await b.go("/app/question/INQ-2027-jnmbu9lc9te8bpsj"); await main(b,"HUNCHES",1500);
