import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const W="/home/user/w8-find-marks", D=import.meta.dirname;
const { build } = createRequire(W+"/packages/ui/shell/package.json")("esbuild");
const { chromium } = createRequire("/opt/node22/lib/node_modules/x")("playwright");
const { ASSETS, assetFile } = await import(W+"/packages/ui/assets/contract.ts");
const { pageHtml } = await import(W+"/packages/ui/shell/contract.ts");
const entry=`import { startInterface, look } from "@civicsmith/ui-shell"; import { find } from "./src/find.ts";
const l=(name)=>look({name},{});
startInterface({window,now:()=>Date.now()},{screens:[find],assistant:null,guide:null,team:l("team"),zone:l("zone"),openItems:l("open_items"),test:l("is_test"),language:async()=>null});`;
const built=await build({stdin:{contents:entry,resolveDir:W+"/packages/ui/find",loader:"ts"},bundle:true,write:false,splitting:true,outdir:"/",entryNames:"interface",chunkNames:"[name]-[hash]",format:"esm",platform:"browser",target:"es2022"});
const files=new Map(built.outputFiles.map(({path,contents})=>[path,["text/javascript",contents]]));
for(const {name,address,type} of ASSETS) files.set(address,[type,readFileSync(assetFile(name))]);
const at="2026-12-20T18:05:00.000Z";
const item=(id,name,flagged,watched=false)=>({kind:"document",id,name,state:"collected",changed:at,awaitsReview:false,marks:{watched,flagged}});
const listed={items:[item("INFO-1","Budget 2026.pdf",{by:"bo",at,note:null,expunged:{by:"ana",at:"2026-12-24T17:30:00.000Z",ground:"confidential"}}),
 item("INFO-2","Minutes of the port board, 3 December.pdf",{by:"bo",at,note:"The total on page 4 looks wrong.",expunged:null}),item("INFO-3","Contract with Harbor Dredging.pdf",null,true)],
 next:null,limit:25,total:3,awaitingReview:0,leftOut:[],within:{in:"whole",widenedFrom:null},unread:false,at};
const ans={own_facts:{member:"ana",active:true,administrator:false,founder:false,capabilities:["contribute"],expertise:[],cover:null},own_settings:{language:null,pace:"promptly",theme:"light",sounds:false},team:{name:"Harbor Watch",shortName:"harbor",logo:null},zone:"America/Los_Angeles",open_items:{count:3,whole:true},is_test:false,browse:listed};
const {ownFacts}=await import(W+"/packages/kernel/authority/contract.ts"); ans[ownFacts.description.name]=ans.own_facts;
const op=(name,nature="authored")=>({name,owner:"x",classes:["interface"],nature,weight:nature==="look"?null:{rung:"reversible",neverUndone:false,effectOutside:false},applies:"one",target:null,dryRun:false,model:null,asksPassword:"never"});
const s=createServer(async(q,r)=>{const p=new URL(q.url,"http://h").pathname; const f=files.get(p); if(f) return r.writeHead(200,{"content-type":f[0]}).end(Buffer.from(f[1]));
 if(!p.startsWith("/api/")) return r.writeHead(200,{"content-type":"text/html"}).end(pageHtml("/interface.js"));
 let b="";for await(const c of q)b+=c; const a=JSON.parse(b||"{}"); r.writeHead(200,{"content-type":"application/json"});
 r.end(JSON.stringify(p==="/api/offered"?{ok:true,value:["clear_second_look","mark_watched","flag_second_look","hold_selection","search"].map(n=>op(n))}:a.op in ans?{ok:true,value:ans[a.op]}:a.target?{ok:true,value:[]}:(console.log("?",a.op),{ok:false,code:"op_unknown"})));});
await new Promise(r=>s.listen(0,"127.0.0.1",r));
const b=await chromium.launch({args:["--no-proxy-server"]});
for(const [n,w,h] of [["desktop",1280,900],["phone",390,844]]) for(const table of [false,true]){const c=await b.newContext({viewport:{width:w,height:h}});const t=await c.newPage();t.on("pageerror",e=>console.log(String(e)));
 await t.goto(`http://127.0.0.1:${s.address().port}/app/find`);
 await t.waitForTimeout(2500); if(table){await t.locator("select:has(option[value=table])").selectOption("table"); await t.waitForTimeout(400); const o=t.locator("main table tbody button").first(); if(await o.count()) await o.click(); await t.waitForTimeout(400);}
 await t.locator("text=second look by").count(); await t.evaluate(()=>document.querySelector("main")?.scrollTo?.(0,1e5)); await t.setViewportSize({width:w,height:1500}); await t.waitForTimeout(300); await t.screenshot({path:`${D}/built-${n}${table?"-table":""}.png`,fullPage:true});}
await b.close();s.close();s.closeAllConnections();
