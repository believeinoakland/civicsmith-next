import { browser, say, can, end, on, docs, choose } from "./lib.ts";
const ann = await browser.as("ann");
await ann.go(`/app/document/${docs["contract-2026-14.pdf"]}`);
await choose(ann, "For the Town: Tobias Fenn, Harbour Master");
await say(ann, "chosen", "Choose a passage", 900); 
await ann.page.getByText("Say whom a passage names").first().click(); await ann.quiet();
await say(ann, "form", "Say whom a passage names", 900); await can(ann, "form", /radio|Who|whom|text|Say/); await ann.shot("doc-name-form");
await end();
