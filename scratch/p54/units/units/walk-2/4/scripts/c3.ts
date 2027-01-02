import {browser,say,end,PP,P,tab,IN,ops} from "./lib.ts";
const O="/tmp/claude-0/s/039668340740/scratchpad/p19/units/walk-2/4/own/recording-at-the-gate-2.wav";
const a=await browser.as("ann"); const p=PP(a); ops(a,/finish_upload|drop|stop|abandon/);
const open=async()=>{await a.go(P); await a.press("Add a document"); await tab(a,"A file or photo");};
await open(); const f=p.locator('input[type=file]'); console.log("file fields",await f.count());
await f.last().setInputFiles(IN+"recording-at-the-gate.wav"); await a.press("Go on with it"); await p.waitForTimeout(1500); await a.quiet(); await say(a,"another file","See held captures",1200);
await f.last().setInputFiles(O); await a.press("Go on with it"); await p.waitForTimeout(3000); await a.quiet(); await say(a,"the same file","Add to the record",900); await say(a,"end","See held",900); await a.shot("c3-goon");
await end();
