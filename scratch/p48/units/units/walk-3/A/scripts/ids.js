let M="/app/matter/DETR-2027-ed2os4m6pt0p08om"; const P="PROJ-2027-bui3rjrai906k493", D1=P+"/DRAFT-2027-c3g9hzbjb6hsbr4x"; const C="/app/case/"+D1, PUB="/app/publish/"+D1, RC="/app/review-copy/"+D1;
const DOC={cert:"zdzfq9gnbqi07mfw",pdf:"2h6a2ws13m44tui8",zip:"4mqvq90x4vy06cbi",contract:"85xtbo0u2pojap71",b1231:"saqz2svutzwoe5sl",b1241:"a0im0gezxkp6wa3m",reg:"sjzt2g3x541gztre",wilf:"rl49bghdrsxewo3d"}; const A="/tmp/claude-0/s/578150189813/scratchpad/p19/units/walk-3/A/papers/";
const txt=async h=>flat(await h.page.evaluate("(document.querySelector('main')??document.body).innerText"));
const grep=async(h,re,b=100,a=250,max=6)=>{const t=await txt(h); let n=0; for(const m of t.matchAll(re)){ if(n++>=max)break; say("~",t.slice(Math.max(0,m.index-b),m.index+a));} if(!n) say("[none "+re+"]");};
const links=async(h,re)=>say((await h.pressable()).split("\n").filter(x=>re.test(x)).slice(0,25).join("\n"));
Object.assign(DOC,{sheet:"y7fax32202ppq7dt",fee:"cgvc0sc0cqnv92fp",res:"4z2ff6xgou3190rk"});
const CALC="/app/calculation/CALC-2027-s67msrkuv5y2hsht";
const Q2="/app/question/INQ-2027-ac09zctl8kx2z317";
const MON="/app/money/MSR-2027-0002";
