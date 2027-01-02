import { browser, say, can, end, on, docs } from "./lib.ts";
const ann = await browser.as("ann");
await say(ann, "home");
await ann.go("/app/projects"); await ann.press("Pier 7"); await say(ann, "project"); await can(ann, "project");
await ann.go("/app/people"); await say(ann, "people", "", 5000); await ann.shot("people");
await ann.go(`/app/document/${docs["contract-2026-14.pdf"]}`); await say(ann, "contract", "", 7000); await can(ann,"contract",/./,6000); await ann.shot("doc-contract");
await end();
