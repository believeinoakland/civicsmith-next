import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const R="/home/user/sf-subjects/";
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
{ const e=alt.deadlines.find(x=>x.rule==="examiner_reply"); e.amount=30; e.owed_by="group"; Object.assign(alt.deadlines.find(x=>x.rule==="service_lapse"),{applies_to:"claim",amount:3}); alt.deadlines.find(x=>x.rule==="claim_notice").roll=false; alt.vocabulary.response_statuses[0].label="Done"; alt.vocabulary.response_statuses[2].citation="Harbour Stat. § 9"; alt.proceeding_kinds.find(k=>k.kind==="harbour_inquiry").forum_kind="court"; }
const ps = mode==="oak"?[oak]:mode==="differ"?[port,alt]:[];
const g = ps.length?J.combine(ps):null; if(g&&!g.ok) throw new Error(JSON.stringify(g.errors));
const names = ps.map(p=>p.id==="altered"?"Altered Harbour":J.list().find(x=>x.id===p.id).name);
const held=[...J.list().map(p=>({profile:p.id,name:p.name,covers:[],language:"en",test:p.test})),{profile:"altered",name:"Altered Harbour",covers:[],language:"en",test:true}];
const ok=(value)=>({ok:true,value});
const P={document:'INFO-1',extent:{kind:'pdf-page',page:3,ref:'page 4'}}; const d=(value)=>({value,precision:'day',zone:'America/Los_Angeles'}); const told=(basisKind,statedBy,on)=>({due:d(on),basisKind,lawSet:statedBy==='law',statedBy,trace:{basisKind,statedBy,date:on,runtime:{}}});
const ops={ own_facts:ok({member:'ana',active:true,administrator:true,founder:true,capabilities:['contribute','publish','create_projects','administer'],expertise:[],cover:null}), own_settings:ok({language:'en',pace:'promptly',theme:process.env.THEME??'light',sounds:false}), see_team:ok({name:"Lakeshore Tenants",shortName:"lakeshore",logo:null}), see_zone:ok("America/Los_Angeles"),
 held_places:ok(held), deadline_rules:mode==="unread"?{ok:false,code:"failed"}:ok({places:names,rules:g?L.rulesOf(g,ps):[]}), proceeding_kinds:mode==="unread"?{ok:false,code:"failed"}:ok({places:names,kinds:g?L.kindsOf(g):[]}),
 response_statuses:mode==="unread"?{ok:false,code:"failed"}:ok({places:names,statuses:g?L.statusesOf(g):[]}),
 facts_due:ok({items:[],next:null,read:{sources:1,refused:[]}}),
 read_entity:ok({id:"ENT-5",kind:"proceeding",label:"Lakeshore Tenants Assn. v. City",aliases:[]}), read_proceeding:ok({facet:{proceeding:"ENT-5",forum:"ENT-9",number:"RG26-114502",kind:"civil",description:"the lease rent case",caption:null,placeUndetermined:[],label:"x"},parties:{parties:[],undetermined:[],truncated:false},judgments:[]}),
 labels_of:(a)=>ok(a.ids.map(id=>({id,label:id==="ENT-9"?"Superior Court":"City Clerk",kind:id==="ENT-9"?"institution":"office"}))),
 judgments_in:ok({items:[{norm:"STD-1",kind:"court",form:"order",citation:"Order on demurrer, October 1, 2026",proceeding:"ENT-5"},{norm:"STD-2",kind:"court",form:"decision",citation:"Decision of March 3, 2026",proceeding:"ENT-5"}],next:"X"}),
 follows:ok({items:[],next:null}), timeline:ok({whatTheyDid:[],whatWeDid:[],refused:[],links:[]}),
 obligations_arising_in:ok({obligations:[{obligation:"DUT-1",obligor:"ENT-2",modality:"duty",occurrences:[],unread:[]}]}),
 names_of_obligations:ok([{id:"DUT-1",name:{act:"Produce the 2024 rent schedules"}}]),
 occurrences_of:ok({occurrences:[{key:"OCC-1",trigger:{kind:"date",ref:"2027-01-30",when:d("2027-01-30"),label:null},due:told("rule","law","2027-01-30"),state:"pending",reason:null,met:null,derivation:{sourceInForce:{source:"court",answer:{answer:"in_force"}},level:"meaning"}}],undated:[],unread:[]}),
 read_obligation:ok({fields:{obligor:"ENT-2",performance:{act:"Produce the 2024 rent schedules"},source:{kind:"court",norm:"STD-1",path:null},trigger:{kind:"date",date:d("2027-01-30")},due:{basis:"rule",statedBy:"law",norm:null,date:null,cites:P},reported:[{status:mode==="differ"?"implemented":"recommendation_requires_analysis",cites:P}]},adoption:{clause:"paragraph 4"},withdrawn:null}),
 held_document:ok({document:"INFO-1",name:"Order on demurrer.pdf",address:null}),
 read_norm:ok({norm:{citation:"Order on demurrer, October 1, 2026"},portions:[]}),
 subjects_named:ok({items:[{id:"ENT-2",kind:"office",label:"City Clerk",aliases:[]}],next:null}),
 search:ok({documents:[{document:"INFO-1",name:"Order on demurrer.pdf",address:null}],unread:false,lanes:[{of:"passages",searched:true,looked:"whole",next:null,hits:[{document:"INFO-1",place:{kind:"pdf-page",page:3,ref:"page 4"},excerpt:{text:"The City shall produce the 2024 rent schedules by January 30, 2027.",matches:[]}}]}]}),
 propose_deadline:({ask})=>ok(ask.basis==="window"?told("window","team",ask.date):ask.statedBy==="law"?told("rule","law",ask.anchor.at):told("commitment",ask.statedBy??"body",ask.date)),
 declare_obligation:process.env.REFUSE?{ok:false,code:process.env.REFUSE}:ok({written:{obligation:"DUT-1",version:1},by:"ana",at:"2026-12-25T05:00:00.000Z"}),
};
const P2={...P,extent:{kind:'pdf-page',page:8,ref:'page 9'}};
const S="recommendation_requires_analysis"; let rep=[{status:S,cites:P},{status:S,cites:P2}];
const base={modality:"duty",obligor:"ENT-2",performance:{act:"Answer recommendation 4"},source:{kind:"recommendation",cites:P,by:"ENT-9"},trigger:{kind:"date",date:d("2027-01-30")},due:{basis:"commitment",statedBy:"report",date:null,cites:P}};
ops.read_obligation=()=>ok({id:"DUT-1",fields:{...base,reported:rep},adoption:{clause:"recommendation 4"},withdrawn:null});
ops.revise_obligation=(a)=>{rep=a.changes.reported;return ok({written:{obligation:"DUT-1",version:3},by:"ana",at:"2026-12-25T05:00:00.000Z"});};
ops.read_text=ok({items:[{text:"This recommendation requires further analysis, to be done by June.",place:{kind:"pdf-page",ref:"page 4"}}],next:null});
const run={next:"2026-12-27T16:12:00.000Z",due:false,overdue:false,runs:true},T="2026-12-06T16:12:00.000Z";
const fo=(n,subject,failing,running=run)=>({follow:"FOLLOW-"+n,version:"v",subject,settings:{every:"weekly",page:"as_served",access:"open",archiveSave:"declined"},running,last:{reading:"r",began:T,settled:T,because:"due",whole:failing===null,asked:1,brought:0,rows:null,handed:null},lastReached:T,failing,progress:null,reliedOn:false});
const list=(mk)=>[fo(1,mk("1111111"),{times:3,since:T,heldBack:0}),fo(2,mk("2222222"),{times:0,since:T,heldBack:2}),fo(3,mk("3333333"),{times:3,since:T,heldBack:1},{...run,overdue:true}),fo(4,mk("4444444"),null),fo(5,mk("5555555"),null,{next:null,due:false,overdue:false,runs:false,why:["stopped"]})];
ops.follows=(a)=>ok({items:list(a.of==="register"?(i)=>({of:"register",address:"https://court.example/"+i,about:null}):(i)=>({of:"register_query",address:"https://netfile.com/"+i,identifier:i,is:"filer",entity:null})),next:null});
const Fo={unreachable:{found:"unreachable",reason:"timed_out",status:null},held:{found:"held_back",why:"cooling_off",until:T},stop:{found:"indeterminate",why:"browser_stopped"}};
ops.follow_looks=(a)=>ok({items:({"FOLLOW-1":[Fo.unreachable],"FOLLOW-2":[Fo.held],"FOLLOW-3":[Fo.stop,Fo.unreachable]})[a.followed].map(found=>({found})),next:null});
if(address.includes("/person/")) ops.read_entity=ok({id:"ENT-1",kind:"person",label:"Asha Rao",aliases:["Asha Rao"],identifiers:[],registered:T});
const seen=new Set();
const b=await chromium.launch(); const page=await b.newPage({viewport:device==="phone"?{width:390,height:+(process.env.H??844)}:{width:1180,height:+(process.env.H??930)}});
page.on("console",m=>console.log("console",m.text().slice(0,300))); page.on("pageerror",e=>console.log("error",String(e.stack).slice(0,600)));
await page.route("**/*",async r=>{ const u=new URL(r.request().url()); const as=ASSETS.find(a=>a.address===u.pathname);
 if(as) return r.fulfill({body:readFileSync(fileURLToPath(new URL(assetFile(as.name)))),contentType:as.type});
 if(u.pathname==="/see.js") return r.fulfill({body:js,contentType:"text/javascript"});
 if(u.pathname==="/api/ask"){ const q=r.request().postDataJSON(); let a=ops[q.op]; if(typeof a==='function') a=a(q.args??{}); if(!seen.has(q.op??"target")){seen.add(q.op??"target"); if(!a) console.log("unanswered",JSON.stringify(q).slice(0,200));} return r.fulfill({json:a??{ok:false,code:"failed"}}); }
 if(u.pathname==="/api/offered") return r.fulfill({json:ok(['register_proceeding','correct_proceeding','create_entity','record_line','declare_obligation','link_judgment','follow_subject','revise_obligation'].map(name=>({name,owner:'substrate/judgments',classes:['interface'],nature:'authored',weight:{rung:name==='revise_obligation'?'reasoned':'reversible',neverUndone:false,effectOutside:false},asksPassword:'never',applies:'one',target:null,dryRun:false,model:null})))});
 if(u.pathname.startsWith("/api")){console.log("api",u.pathname);return r.fulfill({json:{ok:false,code:"failed"}});}
 return r.fulfill({body:pageHtml("/see.js"),contentType:"text/html"}); });
await page.goto("https://team.example"+address); await page.waitForTimeout(1500);
for(const s of steps){ const [how,...w]=s.split(":"); const what=w.join(":"); if(how==="click") await page.getByText(what,{exact:false}).first().click(); if(how==="last") await page.getByText(what,{exact:false}).last().click(); if(how==="css") await page.locator(what).first().click(); if(how==="pick"){const [l,v]=what.split("=");await page.getByLabel(l).first().selectOption({index:+v});} if(how==="look"){const [n,v]=what.split("=");const f=page.locator(`[name$="${n}-words"], [data-field$="${n}-words"], [id*="${n}-words"]`).first();await f.fill(v);await f.press("Enter");} if(how==="hover") await page.getByText(what).first().hover(); if(how==="fill"){const [l,v]=what.split("=");await page.getByLabel(l).first().fill(v);} await page.waitForTimeout(1200); }
await page.screenshot({path:out,fullPage:true}); await b.close();
