import { browser, say, can, end, doing, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const T="table-28ebb5c415e8fc03e8fbf88903b380b92afafad35c8f0676a41fe7d74b638a44";
await ann.go("/app/calculation/"+T); await doing(ann,"form",()=>ann.press("Work it out"),3000); await fields(p.locator("main")); await ann.shot("g7");
await end();
