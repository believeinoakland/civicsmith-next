import {browser,end,PP,say,can} from "./lib.ts";
const a=await browser.as("ann"); await a.go("/app/watched"); await say(a,"watched","",3500); await can(a,"watched",/button|input|select|watched\//); await a.shot("w1"); await end();
