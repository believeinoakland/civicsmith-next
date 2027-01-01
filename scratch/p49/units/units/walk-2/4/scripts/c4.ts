import {browser,say,end,PP,P,tab,IN,ops,broken} from "./lib.ts";
const O="/tmp/claude-0/s/039668340740/scratchpad/p19/units/walk-2/4/own/recording-at-the-gate-2.wav";
const a=await browser.as("ann"); const p=PP(a); ops(a,/finish_upload|drop|stop|abandon/);
await broken(a,O); const open=async()=>{await a.go(P); await a.press("Add a document"); await tab(a,"A file or photo");};
await open(); const f=()=>p.locator('input[type=file]').last();
await a.press("Go on with it"); await say(a,"none chosen","UPLOADS",700);
await f().setInputFiles(O.replace("recording-at-the-gate-2","shorter")); await a.press("Go on with it"); await p.waitForTimeout(1500); await a.quiet(); await say(a,"another size","UPLOADS",700);
await f().setInputFiles(O); await a.press("Go on with it"); await p.waitForTimeout(3500); await a.quiet(); await say(a,"the same file","Add to the record",900); await say(a,"end","See held",900); await a.shot("c4-goon");
await broken(a,IN+"../to-bring-in/recording-at-the-gate.wav"); await open(); await say(a,"once more","UPLOADS",500); if(await p.getByRole("button",{name:"Stop the upload"}).count()){await a.press("Stop the upload"); await say(a,"stopped","See held",900);} await end();
