import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const R="/home/user/p16-subjects-lists/";
const { chromium } = createRequire(R+"tools/design/draw.mjs")("playwright");
const esbuild = createRequire(R+"packages/dist/bundler/package.json")("esbuild");
const { pageHtml } = await import(R+"packages/ui/shell/contract.ts");
const { ASSETS, assetFile } = await import(R+"packages/ui/assets/contract.ts");
const J = await import(R+"packages/found/jurisdictions/contract.ts");
const L = await import(R+"packages/kernel/instance/src/place-lists.ts");
const [mode, address, device, out, ...steps] = process.argv.slice(2);
const js = (await esbuild.build({ entryPoints:[import.meta.dirname+"/entry.ts"], bundle:true, format:"esm", write:false, platform:"browser", conditions:["browser"], logLevel:"error" })).outputFiles[0].text;
const oak = J.get("oakland-alameda");
const port = J.get("test-port-ellery");
const alt = structuredClone(port); alt.id="altered";
{ const e=alt.deadlines.find(x=>x.rule==="examiner_reply"); e.amount=30; e.owed_by="group"; Object.assign(alt.deadlines.find(x=>x.rule==="service_lapse"),{applies_to:"claim",amount:3}); alt.deadlines.find(x=>x.rule==="claim_notice").roll=false; alt.proceeding_kinds.find(k=>k.kind==="harbour_inquiry").forum_kind="court"; }
const ps = mode==="oak"?[oak]:mode==="differ"?[port,alt]:[];
const g = ps.length?J.combine(ps):null; if(g&&!g.ok) throw new Error(JSON.stringify(g.errors));
const names = ps.map(p=>p.id==="altered"?"Altered Harbour":J.list().find(x=>x.id===p.id).name);
const held=[...J.list().map(p=>({profile:p.id,name:p.name,covers:[],language:"en",test:p.test})),{profile:"altered",name:"Altered Harbour",covers:[],language:"en",test:true}];
const ok=(value)=>({ok:true,value});
const ops={ own_facts:ok({member:'ana',active:true,administrator:true,founder:true,capabilities:['contribute','publish','create_projects','administer'],expertise:[],cover:null}), own_settings:ok({language:'en',pace:'promptly',theme:process.env.THEME??'light',sounds:false}), see_team:ok({name:"Lakeshore Tenants",shortName:"lakeshore",logo:null}), see_zone:ok("America/Los_Angeles"),
 held_places:ok(held), deadline_rules:mode==="unread"?{ok:false,code:"failed"}:ok({places:names,rules:g?L.rulesOf(g,ps):[]}), proceeding_kinds:mode==="unread"?{ok:false,code:"failed"}:ok({places:names,kinds:g?L.kindsOf(g):[]}),
 facts_due:ok({items:[],next:null,read:{sources:1,refused:[]}}),
 read_entity:ok({id:"ENT-5",kind:"proceeding",label:"Lakeshore Tenants Assn. v. City",aliases:[]}), read_proceeding:{ok:false,code:"proceeding_absent"},
};
const seen=new Set();
const b=await chromium.launch(); const page=await b.newPage({viewport:device==="phone"?{width:390,height:+(process.env.H??844)}:{width:1180,height:+(process.env.H??930)}});
page.on("console",m=>console.log("console",m.text().slice(0,300))); page.on("pageerror",e=>console.log("error",String(e.stack).slice(0,600)));
await page.route("**/*",async r=>{ const u=new URL(r.request().url()); const as=ASSETS.find(a=>a.address===u.pathname);
 if(as) return r.fulfill({body:readFileSync(fileURLToPath(new URL(assetFile(as.name)))),contentType:as.type});
 if(u.pathname==="/see.js") return r.fulfill({body:js,contentType:"text/javascript"});
 if(u.pathname==="/api/ask"){ const q=r.request().postDataJSON(); const a=ops[q.op]; if(!seen.has(q.op??"target")){seen.add(q.op??"target"); if(!a) console.log("unanswered",JSON.stringify(q).slice(0,200));} return r.fulfill({json:a??{ok:false,code:"failed"}}); }
 if(u.pathname==="/api/offered") return r.fulfill({json:ok(['register_proceeding','correct_proceeding','create_entity'].map(name=>({name,owner:'substrate/judgments',classes:['interface'],nature:'authored',weight:{rung:'reasoned',neverUndone:false,effectOutside:false},asksPassword:'never',applies:'one',target:null,dryRun:true,model:null})))});
 if(u.pathname.startsWith("/api")){console.log("api",u.pathname);return r.fulfill({json:{ok:false,code:"failed"}});}
 return r.fulfill({body:pageHtml("/see.js"),contentType:"text/html"}); });
await page.goto("https://team.example"+address); await page.waitForTimeout(1500);
for(const s of steps){ const [how,...w]=s.split(":"); const what=w.join(":"); if(how==="click") await page.getByText(what,{exact:false}).first().click(); if(how==="hover") await page.getByText(what).first().hover(); if(how==="fill"){const [l,v]=what.split("=");await page.getByLabel(l).first().fill(v);} await page.waitForTimeout(1200); }
await page.screenshot({path:out,fullPage:true}); await b.close();
