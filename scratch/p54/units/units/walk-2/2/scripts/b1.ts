import { browser, say, can, end, on, docs, choose } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go(`/app/document/${docs["contract-2026-14.pdf"]}`);
await p.getByRole("link",{name:"Tobias Fenn"}).first().click(); await ann.quiet();
await say(ann, "fenn", "", 12000); await can(ann,"fenn",/./,6000); await ann.shot("person-fenn");
const ph = await browser.as("ann","phone"); await ph.go("/app/person/ENT-2027-0007"); await ph.shot("person-fenn-phone");
await end();
