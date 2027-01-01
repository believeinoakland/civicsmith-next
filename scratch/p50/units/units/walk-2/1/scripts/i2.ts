import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any; const T="table-28ebb5c415e8fc03e8fbf88903b380b92afafad35c8f0676a41fe7d74b638a44"; await ann.go("/app/calculation/"+T); await ann.press("Draw a random sample");
const go=()=>p.locator("main button:visible",{hasText:/^\s*Draw a random sample/}).last().click();
await ann.fill("How many to draw","250"); await ann.fill("A starting word for the draw","harbour 1 January"); await ann.fill("The question each is judged by","Was the pothole mended by the day given?"); await doing(ann,"250",go,1200); await ann.shot("i2-250");
await ann.fill("How many to draw","0"); await doing(ann,"0",go,800);
await ann.fill("How many to draw","10"); await doing(ann,"10",go,2500); console.log(p.url()); await can(ann,"s",/sample|SMPL|button/i); await ann.shot("i2-10");
await end();
