import { browser, can, end, say, duty, reasoned, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const late = async (l: string) => { for (const a of ["/app/proceeding/ENT-2027-0016","/app/home","/app/queue","/app/person/ENT-2027-0005","/app/actions/PROJ-2027-slyzuf6w2xcbm63w"]) { await ann.go(a); const w=flat(await ann.words()).split(" | "); console.log(l,a,"::",w.map((x,i)=>/verdue|past its date|Past its date|answer to the complaint/i.test(x)?w.slice(Math.max(0,i-1),i+3).join(" ¦ "):"").filter(Boolean).join("  ||  ").slice(0,900)); } };
await duty(ann,{order:/16 November/,who:"City of",pick:/^City of Port Ellery/,what:"File its answer to the complaint",para:"1",words:"shall file its answer to the complaint by 7 December",paper:/^(?!.*second).*order-MC/s,day:"2026-12-07"},"true past");
await p.waitForTimeout(3000); await late("held");
await ann.go("/app/proceeding/ENT-2027-0016"); const link = p.locator("li,article,div").filter({hasText:/File its answer to the complaint/}).filter({has:p.getByRole("link",{name:/How was this/})}).last().getByRole("link",{name:/How was this/}); await link.first().click(); await ann.quiet(); await say(ann,"overdue page","",1500); await ann.shot("overdue");
console.log("AT", p.url());
await end();
