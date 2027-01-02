import { browser, can, end, say, on, fold, fields, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/objective/"+on.project[0]); const d=await fold(ann,"State the objective"); await inner(d,"state"); await fields(d);
await end();
