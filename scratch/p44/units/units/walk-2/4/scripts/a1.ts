import {browser,say,can,end,bring,P} from "./lib.ts";
const a=await browser.as("ann"); await bring(a,"letter-nell-orrin.pdf"); await say(a,"add pdf"); await can(a,"add"); await a.shot("a1-add");
await a.press(/^Add this/); await say(a,"without saying how"); await end();
