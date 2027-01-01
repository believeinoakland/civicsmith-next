import {browser,end,PP,say,why,P,ops,seek} from "./lib.ts";
const g=await browser.as("gil"); await seek(g,"padlock","gil padlock"); await seek(g,"zanzibar","gil zanzibar");
const a=await browser.as("ann"); const p=PP(a); ops(a,/"(record|withdraw|expunge|open)_observation/); await seek(a,"padlock","ann padlock");
await a.go(P); await a.press("Add a document"); await p.getByRole("tab",{name:"What I saw or heard"}).click(); await a.quiet(); await p.getByRole("button",{name:/^Take back my account/}).last().click(); await a.quiet(); console.log((await p.locator("textarea[data-first]:visible").first().locator("xpath=ancestor::*[.//button][1]").innerText()).replace(/\n+/g," | ")); await why(a,"It was 4471, not 4417."); await say(a,"taken back","WHAT YOU RECORDED",900); await a.shot("i2");
await seek(a,"padlock","ann padlock after"); await end();
