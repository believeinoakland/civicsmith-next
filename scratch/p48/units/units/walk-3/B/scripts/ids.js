let M="/app/matter/DETR-2027-ed2os4m6pt0p08om"; const P="PROJ-2027-bui3rjrai906k493", D1=P+"/DRAFT-2027-c3g9hzbjb6hsbr4x"; const C="/app/case/"+D1, PUB="/app/publish/"+D1, RC="/app/review-copy/"+D1;
const DOC={cert:"zdzfq9gnbqi07mfw",pdf:"2h6a2ws13m44tui8",zip:"4mqvq90x4vy06cbi",contract:"85xtbo0u2pojap71",b1231:"saqz2svutzwoe5sl",b1241:"a0im0gezxkp6wa3m",reg:"sjzt2g3x541gztre",wilf:"rl49bghdrsxewo3d"}; const A="/tmp/claude-0/s/578150189813/scratchpad/p19/units/walk-3/B/papers/";
const txt=async h=>flat(await h.page.evaluate("(document.querySelector('main')??document.body).innerText"));
const grep=async(h,re,b=100,a=250,max=6)=>{const t=await txt(h); let n=0; for(const m of t.matchAll(re)){ if(n++>=max)break; say("~",t.slice(Math.max(0,m.index-b),m.index+a));} if(!n) say("[none "+re+"]");};
const links=async(h,re)=>say((await h.pressable()).split("\n").filter(x=>re.test(x)).slice(0,25).join("\n"));
const ACT="ACTN-2027-pc9j2bcf91so69k8", SEND="/app/start-and-send/"+ACT;
const CORIN="/app/document/INFO-2027-rjf7j3hml5cq8dfh";

const QN="/app/question/INQ-2027-hqtu7xd87ds6doc4", HOLD="/app/litigation-hold/";
const SN=["/app/home","/app/queue","/app/projects",HOLD+P,HOLD+"PROJ-2027-r6m2prp8r0qv65k4","/app/find","/app/members",CORIN,"/app/document/INFO-2027-hv7jnpuu5wigjdh5",QN,"/app/actions/"+P,"/app/notes"];
const snap=async(h,f)=>{const o={}; for(const a of SN){await h.go(a); await slow(h,700); o[a]=await txt(h);} process.getBuiltinModule("node:fs").writeFileSync("/tmp/claude-0/s/578150189813/scratchpad/p19/units/walk-3/B/scripts/"+f,JSON.stringify(o));};
const diff=(a,b)=>{const fs=process.getBuiltinModule("node:fs"),p="/tmp/claude-0/s/578150189813/scratchpad/p19/units/walk-3/B/scripts/"; const x=JSON.parse(fs.readFileSync(p+a)),y=JSON.parse(fs.readFileSync(p+b)); for(const k in x) if(x[k]!==y[k]){const s=new Set(x[k].split(" | ")),t=new Set(y[k].split(" | ")); say(k,"\n  - ",[...s].filter(q=>!t.has(q)).join(" | ").slice(0,700),"\n  + ",[...t].filter(q=>!s.has(q)).join(" | ").slice(0,900));} };
const EV="/app/timeline/EVT-2027-g4uktx6wlfbqor40", HM="/app/person/ENT-2027-0008";
