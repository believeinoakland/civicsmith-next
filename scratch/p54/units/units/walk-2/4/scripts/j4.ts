import {browser,end,PP,say,can,why,ops,D} from "./lib.ts";
const a=await browser.as("ann"); const p=PP(a); ops(a,/"hand|"vouch/); 
for (const who of ["gil","ben"]) { await a.go("/app/document/"+D.told); await p.locator("main").getByText("Hand it to another member",{exact:true}).first().click(); await a.quiet(); await p.getByLabel(/^The member's handle/).fill(who); await p.getByRole("button",{name:/^Hand over to/}).first().click(); await a.quiet(); await why(a,"I am away."); await say(a,"to "+who,"Hand over to another",500); await say(a,"holder","hold",260); await a.shot("j4-"+who); }
// Ben holds it now; then vouch for the letter that Ann brought in.
const b=await browser.as("ben"); const q=PP(b); ops(b,/vouch/); await b.go("/app/document/"+D.told); await say(b,"ben holds","hold",200);
await b.go("/app/document/"+D.letter); await q.getByRole("button",{name:/^Vouch for this/}).click(); await b.quiet(); await say(b,"vouch","Vouch for this",900); await why(b,"I held it beside the paper she keeps."); await say(b,"vouched","Why this copy",900); await b.shot("j4-vouched"); await end();
