import fs from "node:fs";
import {src,items,by,canon,doc,head} from "./lib.mjs";
import * as Lo from "./lower.mjs"; import * as Up from "./upper.mjs";
const changed=[],kept=[],fresh=[],cites=[];
// a key cited again beside the item that cites it goes: per key, the items that lose it
const DROP=Object.fromEntries(`j69h1r PLANS_READINGS plansRebuild;343836 PlanMoved;0pn2qs MATTER_ID MatterNotLive;j4zh0b MATTER_ID;rk59kw MatterNotLive MatterAsked;6yerxn adoptInto;ep10xh startPlans;99rc80 MatterShown NotItsDetermination;dj0mga PhaseAsked;01a54q OptionTo;d5dve9 writeOption;wv4anf PLAN_TYPES PlanClosed PlanChange;dswz3g PlansConsumer;g9q390 repliesThatMarked;mqv3vn PlanMark;t6kyg6 plansRebuild;7px9v2 decideOptions;h9ewz1 MatterShown;ppqfx5 MatterShown;ewyefm MatterShown;0yfne9 MatterShown OptionShown;2r91pg PlanChange PlanShown;e49y3a PlanChange Preparation whereItStands planTimeline PlanAct PLAN_ITEMS;06k47v PlanShown;xhkyqk RequirementMissing;qmmacp PLAN_ITEMS;wksh9p Disposition OptionShown;n6t54g OptionDate planHistory;b386fv OptionOrigin AdoptedFrom;ar4tyb AdoptedFrom;peqeqq OptionOrigin;dt26kx PLAN_ITEMS;mjtjfb ScenarioShown PLAN_ITEMS PhaseAsked;ztvdcy PhaseAsked;h850gk ScenarioShown;yw3b6b PlanMark optionSeen plansResting;r366w0 StandingOffer;vgdj5n planNotes;xenz0n OptionDate DateOnClock;pdvwdd WhereItStands`.split(";").map(x=>{const [k,...n]=x.trim().split(" ");return [k,n]}));
const cut=(name,k)=>k.filter(x=>!DROP[x]?.includes(name));
function render(name,E){const it=by.get(name);const e=E[name]?.[1];if(!e||!Object.keys(e).length){const k=cut(name,it.ks);if(k.length!==it.ks.length){cites.push(name);return [...it.raw.split("\n").filter(l=>!/^\/\/ canon:/.test(l)||k.includes(l.slice(9,15)))].join("\n")}kept.push(name);return it.raw}
  let t=it.text,c=it.code,k=[...it.ks];const rep=(s,a,b)=>{if(s.split(a).length!==2)throw Error(name+": "+a);return s.replace(a,()=>b)};
  if(typeof e.t==="string")t=e.t;else for(const [a,b] of e.t??[])t=rep(t,a,b);
  for(const [a,b] of e.c??[])c=rep(c,a,b); if(e.name)c=rep(c,name+":",e.name+":");
  for(const x of e.k??[]){if(x[0]==="+"){if(!k.includes(x.slice(1)))k.push(x.slice(1))}else k=k.filter(y=>y!==x.slice(1))}
  k=cut(name,k);
  if(t===it.text&&c===it.code&&k.join()===it.ks.join()){kept.push(name);return it.raw}
  changed.push(name);return [t===it.text?it.raw.split("\n").filter(l=>/^(\/\*\*| \*)/.test(l)).join("\n"):doc(t),...k.map(canon),c].join("\n")}
const make=([n,t,k,c])=>{fresh.push(n);k=cut(n,k);return [doc(t),...k.map(canon),c].join("\n")};
// imports: whatever name a paper uses and doesn't declare, from the package that has it
const FROM={};const add=(p,s)=>s.trim().split(/[\s,]+/).forEach(n=>FROM[n]=p);
add("found-passages","PortionPath");add("intake-file-safety","AsData");add("intake-withholding","RestingReader");
add("kernel-authority","ActiveMemberReader ArgumentsMalformed CapabilityMissing ContributeReader CounselMatterReader JoinedReader KindOfWork NotASession PositionCode ProjectReader");
add("kernel-grammar","Branded Id IdKind Instant Outcome");add("kernel-notice","ItemHold ItemKind");
add("kernel-ops","CallContext DryRunMismatch ForeignCode OffendingItems Op OpNameTaken OpNotOwned PackageOps RunId StandingCheckMismatch");
add("kernel-passages","OutsideReader");add("kernel-record","BundleType RecordHold");add("kernel-scheduler","SchedulerHold");
add("kernel-store","Actor Clock ExpungeGround GroundIncomplete HoldInPlace HoldUnknown MeaningScope OwnerReadings OwnerRebuild PackageDeclaration PackageStore Randomness Transaction");
add("kernel-work","Acceptance DraftMark ProposalHeld ProposalSetAside Proposed SettingAside WorkHold WorkKind WorkProposalId WorkRequestId");
add("slice-action","ActionAsked ActionId Actions ActionUnknown AddresseeAsked AddresseeRefused DayMalformed DemandKindUnlisted EntryId EntryUnknown NothingThere PositionMalformed RegistrationRefused SlotFilled StatedRefused TextMalformed TooMany Wording");
add("slice-action-dates","ActionDates BasisMalformed ClockBasis ClockId ProposalUnknown ReplyFollower");
add("slice-ai-use","ActEstimate");add("slice-case-facts","RiskTier");
add("slice-determinations","DeterminationId Determinations DeterminationUnknown NormOutcome RestsOnHeld Standing");
add("slice-escalation","EscalationEnding EscalationId EscalationState Escalations Stage");add("slice-filings","Filings");add("slice-find","TeamText");
add("slice-guides","JurisdictionReader");add("slice-question-reading","QuestionReading");add("slice-inquiry","Inquiries QuestionId QuestionState QuestionUnknown");
add("slice-litigation-holds","LitigationHoldId LitigationHolds RemovedUnderHoldSource");add("slice-project-journal","ProjectJournal");
add("slice-project-stances","DemandKindReader ProjectStances WordsGone");add("slice-watches","MarkableReader PlanReader Watches WatchLinkId");
add("substrate-calendar","Calendar DueDate RuleUnknown VenueUnknown");add("substrate-entities","AsJson EntityId EntityUnknown");
add("substrate-norms","NormId Norms NormUnknown");add("substrate-obligations","Obligations ObligationUnknown OccurrenceState OccurrenceUnknown");add("substrate-time","EventUnknown Time");
const plansNames=[...src.matchAll(/^export (?:declare const|type) (\w+)/gm)].map(m=>m[1]).filter(n=>!Lo.UP.includes(n)&&!Lo.GONE_LOWER.includes(n));
export function imports(body,{plans}){const code=body.split("\n").filter(l=>!/^(\/\*\*| \*|\/\/)/.test(l)).join("\n").replace(/"[^"\n]*"/g,'""');
  const decl=new Set([...code.matchAll(/^(?:export )?(?:declare )?(?:const|type) (\w+)/gm)].map(m=>m[1]));const F={...FROM};
  if(plans)for(const n of plans)F[n]="slice-plans";const used=new Set([...code.matchAll(/\b[A-Za-z_]\w*\b/g)].map(m=>m[0]));
  const G={};for(const n of used)if(F[n]&&!decl.has(n))(G[F[n]]??=[]).push(n);
  return Object.keys(G).sort().map(p=>`import type { ${G[p].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1).join(", ")} } from "@civicsmith/${p}";`).join("\n")}
const sec=s=>`// ---- ${s} ----`;
const join=a=>a.map((x,i)=>i===0?x:(/^\/\/ ----/.test(x)||/^\/\/ ----/.test(a[i-1])?"\n\n":"\n")+x).join("");
// lower
{const out=[];let s=null;const gone=new Set([...Lo.UP,...Lo.GONE_LOWER]);
 for(const it of items){if(gone.has(it.name))continue;
  if(it.name==="OptionProposal"){if(s!==null){out.push(sec("for the package above, and for the root"));s="up"}out.push(render("OptionProposal",Lo.E));for(const a of Lo.ABOVE)out.push(make(a));for(const a of Lo.ROOT)out.push(make(a));continue}
  if(it.sec!==s&&!(s==="up"&&it.sec==="options proposed")){s=it.sec;out.push(sec(s))}
  if(s==="slots of others"&&0)continue;
  out.push(render(it.name,Lo.E));for(const n of Lo.NEW)if(n[0]===it.name)out.push(make(n.slice(1)))}
 const body=join(out);globalThis.lowerDecl=[...body.matchAll(/^export (?:declare const|type) (\w+)/gm)].map(m=>m[1]);
 fs.writeFileSync("out/slice-plans.raw.ts",head(Lo.HEAD)+"\n\n"+imports(body,{})+"\n\n"+body+"\n")}
// upper
{const out=[sec("binding")];for(const p of Up.PRE)out.push(typeof p==="string"?render(p,Up.E):make(p));
 let s=null;for(const it of items){if(!Lo.UP.includes(it.name)||["InstructionsReader"].includes(it.name))continue;
  if(it.name==="PlanMarkedCode"){out.push(sec("removing what may not be held"),make(Up.EXP),sec("what members are told"),render(it.name,Up.E),make(Up.ITEMS));continue}
  if(it.sec!==s){s=it.sec;out.push(sec(s))}out.push(render(it.name,Up.E));}
 for(const t of Up.TAIL)out.push(make(t));
 const body=join(out);fs.writeFileSync("out/slice-plan-replies.raw.ts",head(Up.HEAD)+"\n\n"+imports(body,{plans:globalThis.lowerDecl})+"\n\n"+body+"\n")}
fs.writeFileSync("out/report.json",JSON.stringify({kept,cites,changed,fresh,gone:Lo.GONE_LOWER},null,1));
const all=[...kept,...cites,...changed];const miss=items.filter(i=>!all.includes(i.name)&&!Lo.GONE_LOWER.includes(i.name)).map(i=>i.name);
console.log("source",items.length,"kept",kept.length,"cites",cites.length,"changed",changed.length,"new",fresh.length,"missing",miss.join());
