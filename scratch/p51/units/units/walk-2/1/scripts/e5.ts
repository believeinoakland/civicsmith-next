import { browser, say, can, end, on, docs, flat, P, main, doing, after, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0013"); await ann.press("Record an event"); await p.getByLabel("What happened").selectOption({label:"Award"}); await p.getByLabel("What became of it").selectOption({index:1}); await p.getByText("A document",{exact:true}).first().click(); await ann.quiet();
await p.getByLabel("Words the document uses").fill("approved contract 2026-14"); await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); await say(ann,"passages","The passage that says so",1800);
const l=p.locator("label:visible",{hasText:/minutes-2026-09-14/}); await l.first().click(); await ann.quiet(); await say(ann,"chosen","The passage that says so",1800); await can(ann,"x",/select|input|button/);
await ann.shot("e5");
await end();
