import {browser,say,end,bring,D,PP,ops} from "./lib.ts";
// Gil, the same file as Ann's limited one, in no project.
const g=await browser.as("gil"); ops(g,/upload|capture|bring|file/); const p=PP(g);
for (let i=0;i<2;i++){ await g.go("/app/add"); await p.getByRole("tab",{name:"A file or photo"}).click(); await g.quiet(); await g.give("/home/user/walk-2-data/to-bring-in/told-at-the-harbour-office.docx"); 
await p.getByLabel(/^Somebody sent it/).check(); await g.quiet(); await p.getByLabel("Who or where it came from").first().fill("A letter in my box"); await p.getByLabel(/^C: only/).check(); await g.press("Add this file"); await p.waitForTimeout(2500); await g.quiet(); await say(g,"gil adds "+i,"Add to the record",900); await g.shot("b1-gil-"+i);}
await g.press("Open it"); await say(g,"gil opens his","",5000); await end();
