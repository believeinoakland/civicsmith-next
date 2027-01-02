import {browser,say,end,PP,D,fold,inner,fields} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a);
await a.go("/app/document/"+D.letter); let d=await fold(a,"Make a copy with parts covered"); await inner(d,"copies",3500); await fields(d); await a.shot("e3-copies"); await end();
