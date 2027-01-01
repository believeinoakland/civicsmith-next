import {browser,end,PP,say,can,why,ops,D,fold,inner,fields,seek} from "./lib.ts";
const H="/app/document/INFO-2027-yoyguvfsvq0evr55"; const b=await browser.as("ben"); const q=PP(b);  await b.go("/app/document/"+D.told); await say(b,"ben","You hold it",160);
const g=await browser.as("gil"); await g.go(H); await say(g,"gil before","",200);
await b.go(H); await q.getByText("Keep it to some projects",{exact:true}).first().click(); await b.quiet(); await say(b,"limit","Keep it to some projects",900); await can(b,"limit",/Pier|project|Keep/); await b.shot("k1-limit"); 
const c=q.getByLabel(/^Pier 7/); if(await c.count()) await c.first().check().catch(()=>{}); await q.locator("main button",{hasText:/^Keep it to/}).last().click(); await b.quiet(); await why(b,"Given in confidence."); await say(b,"limited","It is kept to",400); 
await g.go(H); await say(g,"gil after","",300); await seek(g,"hart"); await g.go(H.replace("document","file")); await say(g,"gil file","",300); await end();
