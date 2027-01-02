import {browser,end,PP,say,can,why} from "./lib.ts";
const a=await browser.as("ann"); const p=PP(a); await a.go("/app/watched/SWEEP-2027-d3ew0utrs6g8wsep");
await p.getByRole("button",{name:/^Ratify this sweep/}).first().click(); await a.quiet(); await p.locator("button:visible",{hasText:/^Ratify this sweep/}).last().click(); await p.waitForTimeout(2500); await a.quiet(); await say(a,"ratified","How it stands",700);
await p.locator("main summary",{hasText:/^Stop/}).first().click({timeout:3000}).catch(()=>{}); await can(a,"stop",/[Ss]top/); await p.locator("main button",{hasText:/^Stop/}).first().click(); await a.quiet(); await why(a,"It brings nothing."); await p.waitForTimeout(800); await say(a,"stopped","",1900); await a.shot("w5-stopped"); await end();
