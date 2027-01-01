import {browser,say,end,PP,D,can,fold,inner,fields,ops} from "./lib.ts";
const a=await browser.as("ben"); // Ben, to keep Ann's browser free
await a.go("/app/document/"+D.letter); await say(a,"the letter","READ IT",700);
const d=await fold(a,"Make a copy with parts covered"); await inner(d,"cover",3500); await fields(d); await a.shot("e1-cover"); await end();
