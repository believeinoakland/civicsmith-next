import { browser, say, can, end, fold, inner, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0007");
for (const f of ["Follow from here","Add a fact from a document","State a connection","Say that a passage names them","Say whether another record is this person"]) { const d = await fold(ann, f); await inner(d, f, 1800); await fields(d); }
await end();
