import { browser, can, end, say, duty, reasoned, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const late = async (l: string) => { for (const a of ["/app/proceeding/ENT-2027-0016","/app/home","/app/queue","/app/person/ENT-2027-0005","/app/actions/PROJ-2027-slyzuf6w2xcbm63w"]) { await ann.go(a); const w=flat(await ann.words()).split(" | "); console.log(l,a,"::",w.map((x,i)=>/verdue|past its date|Past its date|answer to the complaint/i.test(x)?w.slice(Math.max(0,i-1),i+3).join(" ¦ "):"").filter(Boolean).join("  ||  ").slice(0,900)); } };
const open = async () => { await ann.go("/app/proceeding/ENT-2027-0016"); await p.locator("li,article,div").filter({hasText:/File its answer to the complaint/}).filter({has:p.getByRole("link",{name:/How was this/})}).last().getByRole("link",{name:/How was this/}).first().click(); await ann.quiet(); };
await open(); const at = p.url().replace("https://team.example.org","");
await reasoned(ann,p.getByRole("button",{name:/Withdraw this duty/}).first(),"The City's answer was filed; I saw the register."); await say(ann,"withdrawn","",1600); await ann.shot("withdrawn");
await p.waitForTimeout(3000); await late("withdrawn"); await ann.go("/app/proceeding/ENT-2027-0016"); await say(ann,"case","ORDERS, HELD",1500); await ann.shot("case-withdrawn");
await ann.go(at.replace(/\/OCC.*/,"")); await say(ann,"duty itself","",900);
await end();
