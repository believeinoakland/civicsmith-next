import { browser, say, can, end, on, docs } from "./lib.ts";
const ann = await browser.as("ann");
await ann.go("/app/project/"+on.project[0]); await say(ann, "project ground", "Open the declared bias", 2500);
await ann.go(`/app/document/${docs["contract-2026-14.pdf"]}`);
await ann.press("Find the people and offices it names"); await ann.page.waitForTimeout(8000); await ann.quiet(); await say(ann, "looked", "PEOPLE AND ORG", 900);
await ann.page.getByText("Say whom a passage names").first().click(); await ann.quiet();
await say(ann, "form", "PEOPLE AND ORG", 1800); await can(ann, "form"); await ann.shot("doc-name-form");
await end();
