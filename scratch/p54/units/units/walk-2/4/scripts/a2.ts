import {browser,say,can,end,bring,PP} from "./lib.ts";
const a=await browser.as("ann"); await bring(a,"letter-nell-orrin.pdf");
await PP(a).getByLabel(/^Somebody sent it/).check(); await a.quiet(); await PP(a).getByLabel(/^C: only/).check(); await a.quiet();
await can(a,"sent",/radio|checkbox|input|textarea|select|button/); await say(a,"sent","How you got it",3000);
await a.press(/^Add this/); await say(a,"nothing filled","Add this file",800); await end();
