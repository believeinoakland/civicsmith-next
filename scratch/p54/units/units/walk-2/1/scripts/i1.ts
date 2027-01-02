import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const dan=await browser.as("dan"); const q=dan.page as any; await dan.go("/app/queue"); const d=await fold(dan,"Say what you found"); await d.getByLabel("Checked, with a concern").check(); await d.locator("textarea").fill("The list ends on 23 July. The claim speaks of the whole year."); await doing(dan,"said",()=>d.getByRole("button").last().click(),900);
const ann=await browser.as("ann"); const p=ann.page as any; await ann.go("/app/question/INQ-2027-jobltkzrol4fgmto/PROJ-2027-slyzuf6w2xcbm63w"); await say(ann,"ann sees","Checks asked for",700); await ann.shot("i1"); 
const T="table-28ebb5c415e8fc03e8fbf88903b380b92afafad35c8f0676a41fe7d74b638a44"; await ann.go("/app/calculation/"+T); await say(ann,"made from","WORKED OUT FROM THIS",300); await doing(ann,"draw",()=>ann.press("Draw a random sample"),1500); await can(ann,"d",/input|select|textarea|button/);
await ann.shot("i1-draw");
await end();
