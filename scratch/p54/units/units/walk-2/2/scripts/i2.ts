import { browser, can, end, say, after, passage, reasoned, on, fold, fields, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/standard/"+on.standard[0]); const d = await fold(ann,"Enter a provision"); await inner(d,"prov"); await fields(d);
await ann.shot("prov");
await end();
