import {browser,end,PP,say,can,fold,reasoned} from "./lib.ts";
const a=await browser.as("ann"); const p=PP(a); const S="/app/source/SRC-2027-8fmpz34ale5ug6ms"; await a.go(S); await can(a,"source",/radio|input|textarea|select|button/);
await p.getByLabel("What became known").selectOption({label:"A name"}).catch((e:any)=>console.log("no select",e.message.slice(0,200)));
await a.quiet(); await can(a,"name",/radio|input|textarea|select/); await end();
