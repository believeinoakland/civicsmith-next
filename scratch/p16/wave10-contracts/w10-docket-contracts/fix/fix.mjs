import {readFileSync,writeFileSync} from "node:fs";import {execFileSync} from "node:child_process";
import {unwrap,wrap,headWrap,R,PAPERS} from "../lib.mjs";
const titles=JSON.parse(readFileSync(new URL("../titles.json",import.meta.url)));
const cite=k=>{if(!titles[k])throw Error("title "+k);return `// canon:${k} — ${titles[k]}`};
const get=f=>execFileSync("git",["show","ec6d8db80:docs/engineering/slices/splits/contracts/"+f],{cwd:R,encoding:"utf8"});
class Paper{constructor(f){this.f=f;this.t=get(f);const i=this.t.indexOf("\nimport type");this.head=this.t.slice(0,i).trimEnd();this.body=this.t.slice(i);
  this.head=(()=>{const o=[];for(const l0 of this.head.split("\n")){const l=l0.replace(/^\/\/ ?/,"");if(l===""||/^\|/.test(l)||/^- /.test(l)||!o.length||o.at(-1)===""||/^\|/.test(o.at(-1)))o.push(l);else o[o.length-1]+=" "+l.trim()}return o.join("\n")})();}
 h(a,b){this.once(this.head,a);this.head=this.head.replace(a,()=>b)}
 once(s,a){const n=s.split(a).length-1;if(n!==1)throw Error(`${this.f}: ${n}x "${a.slice(0,70)}"`)}
 raw(a,b){this.once(this.body,a);this.body=this.body.replace(a,()=>b)}
 span(n){const B=this.body;const m=new RegExp(`^(export )?(declare )?(const|type) ${n}\\b`,"m").exec(B);if(!m)throw Error("no "+n);let s=B.lastIndexOf("\n\n",m.index)+2;let r=B.slice(m.index);let e=r.search(/;\n(?=\n|$|\/\*\*|\/\/ canon|export |type )/);return [s,m.index+e+1]}
 // several one-line types may stand without blank lines
 item(n){let [s,e]=this.span(n);const seg=this.body.slice(s,e);const k=seg.lastIndexOf(";\n/**");if(k>=0)s+=k+2;return [s,e]}
 e(n,...eds){const [s,e]=this.item(n);let {pre,rest}=unwrap(this.body.slice(s,e));if(pre===null)throw Error("unwrap "+n);
  for(const [a,b] of eds){const c=pre.split(a).length-1,d=rest.split(a).length-1;if(c+d!==1)throw Error(`${this.f} ${n}: ${c}+${d} "${a.slice(0,70)}"`);if(c)pre=pre.replace(a,()=>b);else rest=rest.replace(a,()=>b)}
  this.body=this.body.slice(0,s)+wrap(pre,rest)+this.body.slice(e)}
 cut(n){const [s,e]=this.item(n);const x=this.body.slice(s,e);this.body=this.body.slice(0,s)+this.body.slice(e).replace(/^\n+/,"");return x}
 mk(pre,cites,rest){return wrap(pre.replace(/\s*\n\s*(?!- )/g," ").replace(/\n\s*- /g,"\n- "),[...cites.map(cite),rest].join("\n"))}
 before(n,x){const [s]=this.item(n);this.body=this.body.slice(0,s)+x+"\n\n"+this.body.slice(s)}
 after(n,x){const [,e]=this.item(n);this.body=this.body.slice(0,e)+"\n\n"+x+this.body.slice(e)}
 imp(p,add=[],drop=[]){const re=new RegExp(`import type \\{([^}]*)\\} from "@civicsmith/${p}";`);const m=re.exec(this.body);if(!m)throw Error("imp "+p);let L=m[1].split(",").map(x=>x.trim()).filter(Boolean);for(const d of drop)if(!L.includes(d))throw Error("drop "+d);L=[...new Set([...L.filter(x=>!drop.includes(x)),...add])].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1);this.body=this.body.replace(m[0],L.length?`import type { ${L.join(", ")} } from "@civicsmith/${p}";`:"")}
 write(){const t=headWrap(this.head)+"\n"+this.body.replace(/\n{3,}/g,"\n\n").trimEnd()+"\n";
  const fm=x=>execFileSync("pnpm",["exec","biome","format","--stdin-file-path=packages/x/contract.ts"],{cwd:R,input:x,encoding:"utf8",maxBuffer:1e8});
  const f=fm(t);writeFileSync(PAPERS+this.f,f);
  const consts=[...f.matchAll(/^export declare const (\w+)/gm)].map(m=>m[1]);const files=9,grp=[...Array(files)].map(()=>[]);consts.forEach((n,i)=>grp[Math.floor(i*files/consts.length)].push(n));
  const imps=grp.filter(g=>g.length).map((g,i)=>`import { ${g.map(n=>`${n} as ${n}Impl`).join(", ")} } from "./src/filenam${i}.ts";`).join("\n");
  const heads=f.lastIndexOf("import type"),cut=f.indexOf("\n\n",f.indexOf(" from ",heads));
  const stm=f.slice(cut).split(/(?=^export declare const )/m).map(x=>{const m=x.match(/^export declare const (\w+)/);if(!m)return x;const e=x.search(/;\n(?=\n|$)|;$/);return "export const "+x.slice("export declare const ".length,e)+` = ${m[1]}Impl`+x.slice(e)}).join("");
  const long=f.split("\n").filter(l=>l.length>120&&!/^(\/\/ |\s*\/\/ canon| \* {1,2}\|)/.test(l)).length;
  console.log(this.f,Buffer.byteLength(f),"bound",Buffer.byteLength(fm(f.slice(0,cut)+"\n"+imps+stm)),"long",long)}
}
const D=new Paper("slice-docket.ts"),I=new Paper("slice-docket-inbox.ts"),S=new Paper("slice-docket-signing.ts");

// ================= docket
D.h("| one waits in the inbox until a member records it | not yet","| one waits in the inbox until a member records it, given by the sender's secret, or of what they sent to the docket by its receipt (`registerTakingsBack`) | not yet");
D.h("the public docket's having the entry | an owner's signature","the public docket's having the entry, kept here in the commit after (`entryMoved`) | an owner's signature");
D.e("startDocket",["fill its two slots as they start (`registerFilingExpunged`, `registerPlacings`)","fill its three slots as they start (`registerFilingExpunged`, `registerTakingsBack`, `registerPlacings`)"]);
D.e("fileFor",["|  *","|  *"].length?["| the same was filed | `filed_already` |","| the same was filed | `filed_already` |\n| the item it was sent as was filed, whatever that filing states and from whom | nothing more is filed, and that filing is answered; or `document_unknown`, where the call may not see it |"]:[]);
D.e("HomeDetails",["`docketDoor` of `slice/docket-inbox`","`docketDoor` of `slice/docket-inbox`"]);
{const [s,e]=D.item("FilingOutline");D.body=D.body.slice(0,s)+D.mk("What may be judged of a filing before it can be foreseen: all that a member states of it, while there is no document yet; or, of an outside response nobody has stated, the case, the edition, what it is and from whom. With the document, `null` where there is none yet.",[],`export type FilingOutline = { readonly document: string | null } & (
  | { readonly states: AsData<FilingStated> }
  | {
      readonly case: string;
      readonly edition: number;
      readonly kind: Extract<FilingKind, "response" | "statement" | "reaction">;
      readonly from: AsData<EntryFrom>;
    }
);`)+D.body.slice(e)}
D.e("judgeOutline",["so that no suggestion is held that no member could file, and nothing sent becomes a document for a filing that is refused.","so that no suggestion is held that no member could file, and nothing sent becomes a document for a filing refused for what it states, its days, reason, place, origin and what it stands in place of included. Of one with no document only what that alone can tell is left to `foreseeFiling`: that it is filed already, or is a copy that doesn't fit."],
 ["CaseUnknown | EditionUnknown | DocumentUnknown | NotNamedInCase | NoStanding | FiledAlready | TextMalformed","StatedRefused | FiledAlready"]);
D.e("filingOfItem",["with how that stands, or `null` for none;","with how that stands and the day its sender withdrew it, as `FilingShown` has it, or `null` for none;"],
 ["finds an act already done, and files nothing twice.","finds an act already done; `fileFor` looks again as it files."],["Filed | null","(Filed & { readonly withdrawn: EntryDay | null }) | null"]);
// standing goes to the inbox
const moved={};for(const n of ["ResponseTold","subjectsOf","StandingGiven","standingOf"])moved[n]=D.cut(n);
D.raw("// ---- who has standing, and what they are told ----\n\n","");
D.before("ToPublish",D.mk("Takes the handle and an edition, and returns whom it names that a response can be from as its subject: each office a finding is against, and each person it names, in its own words, once each, but no name that a court order withholds, and none of an edition deleted. It is no list of parties: `NotNamedInCase` goes by the whole text. It asks for no caller, since a published case is public, so that `slice/docket-inbox` tells a stranger and a member the same by it. It waits for nothing.",["ta9082","t5w5rx"],
`export declare const subjectsNamed: (
  docket: Docket,
  edition: EditionRef,
) => Outcome<readonly string[], CaseUnknown | EditionUnknown>;`));
// the subjects' read belongs to filing: put its section title right
{const [s]=D.item("subjectsNamed");const x=D.cut("subjectsNamed");D.after("NoStanding",x)}
// taking back slot
D.after("mayPublish",[D.mk("Answers whether something waits in the inbox by which the sender of what is named, an arrival or an inbox item, takes it back, and which no member has settled yet. It waits for nothing. One that fails, or can't tell, is taken to say that something does.",["jp8djv"],
`export type TakingsBack = (of: { readonly arrival: Id<string> } | { readonly item: Id<string> }) => boolean;`),
D.mk("What tells of takings back is already registered.",[],`export type TakingsBackRegistered = "takings_back_registered";`),
D.mk("Takes the handle and what tells whether a sender takes back what they sent to the docket, and registers it; there is one, `slice/docket-inbox`'s. `mayPublish` asks it, at each asking, of the arrival a response came by, and of the item that any other filing was sent as: while it says so, neither the filing nor its receipt may go out (`source_protected`). Until it is registered, nothing sent through the inbox may.",["jp8djv"],
`export declare const registerTakingsBack: (docket: Docket, waits: TakingsBack) => Outcome<true, TakingsBackRegistered>;`)].join("\n\n"));
D.e("EntryDid",["by the owner who signed it, with the session that delivered it, `null` where it was finished without them.","by the owner who signed it, with the session that delivered it, whoever finished it."]);
{const [s,e]=D.item("EntryDid");D.body=D.body.slice(0,s)+D.body.slice(s,e).replaceAll("SessionId | null","SessionId")+D.body.slice(e)}
D.e("StopsPlacing",["it takes every word of the filing from what it holds, and says by `entryMoved` that the entry stopped.","it takes every word of the filing from what it holds, and every plain digest over any of them, by which they could be found by trying, and says by `entryMoved` that the entry stopped."],
 ["though another was placed since.","though another was placed since. A throw undoes the whole act, and nothing is expunged."]);
D.e("expungeFromDocket",["declined as `expunged`, and one the docket owes is owed until then,","declined as `expunged`, but for a response whose sender's withdrawal stands (`declineFiling`), whose entry that says so may still be placed; and one the docket owes is owed until then,"]);
D.imp("slice-public-docket",["EditionRef"]);

// ================= inbox
I.h("Here people outside the team send their responses to a case, and here is kept","Here people outside the team send their responses to a case, and take them back, and here is kept");
I.h("what the assistant takes to be one, each until","what the assistant takes to be a response, each until");
I.h("as items of the two kinds this package owns; who claimed what, and why an owner set a claim aside, are kept here, and so are suggestions.","as items of the three kinds this package owns, and with each item who its sender says they are and by what name: this package holds no second copy of either. Why an owner set a claim aside is kept here, and so are suggestions.");
I.h("| filed | `fileSubmission` |","| found filed already, and recorded with no filing of its own | `fileSubmission`, refused as `filed_already`, of one that claims no standing | whoever may file it | nobody; from somebody else, or as something else, it is still filed from its document (`fileToDocket`) |\n| filed | `fileSubmission` |");
{const a=I.head.indexOf("Its sender is told of none of these"),b=I.head.indexOf("Rule: what a refusal tells");
I.head=I.head.slice(0,a)+`Its sender is told of none of these: they look at the docket.

Rule: what a sender takes back. Whoever sent something here takes it back by its receipt, and a member says it for one who told the team in any other way (\`takeBackSubmission\`). That waits as an item of its own. From its commit until a member settles it, nothing filed of what was sent may be listed, nor as a receipt (\`registerTakingsBack\` of \`slice/docket\`); what is listed already stays.

| What was sent | What a member does |
|---|---|
| one that claims standing, and waits | files it all the same, so that the docket says that one was withdrawn; then as the next row |
| one that was filed | says who gave it, and records that they withdrew it as of when they said so (\`recordGiver\` and \`recordWithdrawal\` of \`intake/sources\`). The first is for whoever made its document, and once they have left the team for any member; meanwhile it is held |
| one that claims none, and waits | files it or discards it: the docket says nothing of it |

Then \`settleTakingBack\` ends it. A taking back that came as a knock is known to nothing here until a member says it so.

`+I.head.slice(b)}
I.e("DocketInboxStart",["of the published editions, and of the docket;","of the published editions, of the public docket, for the standing given on it, and of the docket;"],["readonly docket: Docket;","readonly publicDocket: PublicDocket;\n  readonly docket: Docket;"]);
I.e("startDocketInbox",["binds its two kinds of inbox item;","binds its three kinds of inbox item;"],
 ["which gives up the suggestion that filing was taken up from;","which gives up the suggestion that filing was taken up from, and what tells that a sender takes back what they sent (`registerTakingsBack`);"],
 ["and `docket_submission` what anyone else sends. Both are seen by every member, and the `seen` of both says so","`docket_submission` what anyone else sends, and `docket_taking_back` that a sender takes one of these back. All are seen by every member, and the `seen` of each says so"],
 ["or by `setClaimAside`, an owner's act.","or by `setClaimAside`, an owner's act. Nor the third, which ends by `settleTakingBack`."],
 ["`docketDoor` and `sendToDocket` admit","`docketDoor`, `sendToDocket` and `takeBackSubmission` admit"]);
I.e("SUBMISSION_BOUNDS",["for each of the two kinds apart","for each of the three kinds apart"]);
// standing moved in before SenderTold
I.raw("// ---- what somebody outside sends ----","// ---- who has standing, and what they are told ----\n\n@@\n\n// ---- what somebody outside sends ----");
I.raw("@@",["ResponseTold","subjectsOf","StandingGiven","standingOf"].map(n=>moved[n]).join("\n\n"));
I.e("ResponseTold",["without their name or anything of its text;","without their name or anything of its text; but where the case names one subject and nobody was granted standing, whoever reads that can tell whose it was;"]);
I.e("subjectsOf",["and answers whom it names that a response can be from as its subject: each office a finding is against, and each person it names, in its own words, once each. It is a help to who files, and no list of parties: `NotNamedInCase` goes by the whole text. A name a court order withholds is not here. With it comes","and answers whom it names that a response can be from as its subject (`subjectsNamed` of `slice/docket`), as a help to who files. With it comes"],
 ["`docketDoor` of `slice/docket-inbox` tells","`docketDoor` tells"]);
I.e("SenderTold",["The first of them, `ResponseTold`, `slice/docket` holds and tells members too:","The first of them, `ResponseTold`, members are told too:"],
 ["The others:","The others:\n- `receipt_takes_back`: they take it back by the receipt they are given, so they keep it;"],['| "listed_whole"','| "receipt_takes_back"\n  | "listed_whole"']);
I.e("docketDoor",["as `subjectsOf` of `slice/docket` says;","by `subjectsNamed` of `slice/docket`;"]);
I.e("sendToDocket",["The name is kept with the item as the sender's own words, and the claim as a claim.","The name is kept with the item as the sender's own words, and the claim as a claim in what the item is about: neither is record state."]);
I.after("SubmissionUnknown",[I.mk("Takes the receipt of something sent to a docket, what its sender says of taking it back, and a contact or `null`; and keeps in the inbox that they take it back, answering when. From that commit nothing filed of it is listed until a member settles it (rule: what a sender takes back), so it is held to no more than the receipt, an id that only its sender and the members were ever given. It is material and no act: the withdrawal is a member's to record. It is taken whatever became of what was sent, and tells nothing of that. Said again while the first waits, it answers the first. Admitted to a caller with no credential, and to a session of a member who holds contribute, for a sender who told the team otherwise: their words then say how.",["jp8djv","39yen6","9e8382","y34vs4"],
`export declare const takeBackSubmission: Op<
  { readonly receipt: string; readonly words: string; readonly contact: string | null },
  { readonly item: InboxId; readonly received: Instant },
  | ArgumentsMalformed
  | CapabilityMissing
  | SubmissionUnknown
  | KnockEmpty
  | KnockTooLarge
  | WordsMalformed
  | BoundReached
  | FilesUnavailable,
  "authored"
>;`),
I.mk("What is taken back claims standing and is not filed yet, or was filed as a response and no withdrawal of it is recorded.",["39yen6"],`export type StillToRecord = "still_to_record";`),
I.mk("Takes an item by which a sender takes something back, and a reason, and marks it handled, once what it asks is done; of what no longer waits and was filed as no response, that it is done is the member's word. From then on whether the response was withdrawn goes by what is recorded alone. Admitted to a session of a member who holds contribute. Rung: reasoned.",["jp8djv","zefg95"],
`export declare const settleTakingBack: Op<
  { readonly item: string; readonly reason: string },
  { readonly item: InboxId; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SubmissionUnknown
  | SubmissionStanding
  | StillToRecord
  | TextMalformed,
  "authored"
>;`)].join("\n\n"));
I.e("SubmissionStanding",["The item was filed, set aside, discarded or expunged already,","The item was filed, found to be filed already, set aside, settled, discarded or expunged,"],["when the team's copy was put back.","when the team's copy was put back (one that claims standing is then set aside as `file_stayed`)."]);
I.e("fileSubmission",["What can be judged without a document is judged first (`judgeOutline` of `slice/docket`).","All that the member states is judged first, while it has no document (`judgeOutline` of `slice/docket`), since once it has one nobody can discard it."],
 ["An item already filed is answered as it was;","The commit that files it looks again whether it was set aside or filed meanwhile: of two members who file one item at once, however each states it, one files it and the other is answered that filing. An item already filed is answered as it was;"]);
I.e("ClaimSetAsideFor",["or the same was sent and filed before.","its file stayed behind when the team's copy was put back, so that it can be neither read nor filed, which is taken of such an item alone (`FileThere`), its sender being asked to send it again by the team's own means; or the same person sent the same before, and that is filed, neither taken back nor withdrawn by them. The same from somebody else, or sent again after a withdrawal, is a response of its own."],["(rule: what becomes of what somebody sent)","(rule: what a sender takes back)"],
 ['| "sent_before"','| "file_stayed" | "sent_before"']);
I.after("ClaimSetAsideFor",I.mk("The item's file didn't stay behind: it is read, and filed or set aside for what it is.",[],`export type FileThere = "file_there";`));
I.e("setClaimAside",["marks it handled without filing it;","marks it handled without filing it, unless it was filed meanwhile;"],["ArgumentsMalformed | NotASession | SubmissionUnknown | NotAnOwner | NoClaimMade | SubmissionStanding | TextMalformed","ArgumentsMalformed | NotASession | SubmissionUnknown | NotAnOwner | NoClaimMade | SubmissionStanding | FileThere | TextMalformed"]);
I.after("setClaimAside",I.mk("Takes a case, a position (or `null`) and a limit, and answers the claims on it that owners set aside, newest first: the item, for what, why, `null` once that was expunged, by whom and when. It answers them in a team's copy put back too, where the item is locked or isn't held. Admitted to a member's session.",["8p0q9n","xx89t3"],
`export declare const claimsSetAside: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<{
    readonly item: InboxId;
    readonly because: ClaimSetAsideFor;
    readonly reason: string | null;
    readonly by: Actor;
    readonly at: Instant;
  }>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
>;`));
I.e("takeUpResponse",["by `subjectsOf` there.","by `subjectsOf`."]);
I.e("SubmissionWaitsCode",["or that another's does.","that another's does; or that a sender takes one back."],['| "submission_waits"','| "submission_waits" | "taking_back_waits"']);
I.e("DOCKET_ITEMS",["any member who holds contribute may file it all the same.","any member who holds contribute may file it all the same. One of a taking back goes also to the member who made the document of what was sent, who alone can say who gave it while they are on the team."],["`setClaimAside` or the inbox's `discardItems`.","`setClaimAside`, `settleTakingBack` or the inbox's `discardItems`."]);
I.e("expungeFromDocketInbox",["and by itself here.","and by itself here. Why a claim was set aside goes though its item is locked, expunged or not held here (`claimsSetAside`), and `nothing_there` is said of one only where no such reason is held."]);
I.imp("slice-docket",["DocketPageOf","PositionMalformed"],["ResponseTold"]);
I.imp("slice-public-docket",["EntryDay","PublicDocket"]);

// ================= signing
S.h("being placed on that docket stops, to be signed again. A court order whose copy","being placed on that docket stops, to be signed again, but not what a call that was stopped left of such an act, or left public already: that is finished first. One left so `docket-placing` finishes too. A court order whose copy");
S.h("| (signed and refused) | the call that signed it was refused | nothing is kept, no filing is touched, and its file goes | nothing: it is no placing |","| (signed and refused) | the call that signed it was refused | before it was kept nothing is, and after it only which file is still to be dropped; its filing stands as before | nothing: it is no placing, and none is shown |");
S.h("| `going_on` | a listing whose file can't be carried within the call that signed it | nothing of it is public; its filing says `placing`; no other listing is placed on that docket | `docket-placing`, which carries on and places it, or stops it |","| `going_on` | every signed entry once it is judged, in a commit of its own, before the first part of its file is put and before the public docket is given it | who signed it, the session, its text and its signature are kept; its filing says `placing`; no other listing is placed on that docket | the call that signed it; or `docket-placing`, for a listing whose file can't be carried within the call, and for whatever a call left as it was stopped |");
S.h("in one commit: the entry, that its filing says so, and what it answers, which is owed no more. A deletion's files are destroyed after |","two commits, since no transaction spans two scopes: the entry, public from then on; then here, that it is placed, that its filing says so, and what it answers, which is owed no more. Stopped between the two, all here reads as `going_on` though the entry is public; whoever goes on finds it there and makes the second, and nothing stops it. A deletion's files are destroyed after |");
S.h("A placing that may go on is written before the first part of its file is put, so none","Every placing is kept before the first part of its file is put, an order's too, so none");
S.h("again until that is accepted.","again until that is accepted, for which the digest is kept.");
S.e("startDocketSigning",["finishes each placing that the call that signed it did not: it carries","finishes each placing, of any act, that the call that signed it did not: it carries"],["places the entry, and then does what follows from it.","places the entry unless the public docket has it, and then does what follows from it."]);
S.e("ListingAsked",["and it holds nothing by which the sender or the text could be known;","and it holds neither the sender's name nor any of the text. Where the case names one subject and nobody was granted standing, it tells by itself whose response that was, as its sender was told (`ResponseTold` of `slice/docket-inbox`);"]);
S.e("CopyWouldWait",["and an order waits for nothing: it is entered","and an order waits for nothing: it is entered"]);
S.e("PlacingGoesOn",["is still carrying its file.","still goes on."]);
S.e("Placed",["Only a listing ever goes on so","Only a listing is ever answered so"]);
S.e("placeEntry",["The same signed entry sent again is answered as it stands.","The same signed entry sent again is answered as its placing stands, while that goes on or once it is placed; where that one stopped, it is a signing of its own, judged whole anew, with a placing of its own."]);
S.e("PlacingShown",["carrying a file; placed;","going on; placed;"],["PlaceRefused | NotAnOwner","PlaceRefused | DeletionMoved | NotAnOwner"]);
S.e("DeletionTold",["and each removal is recorded with it (`publishedRemovedUnderHold` of `slice/publication`);","and each removal is recorded with it (`publishedRemovedUnderHold` of `slice/publication`), which asks of any hold in the team, so that whoever placed one, on whatever, is told;"]);
S.e("expungeReasons",["and removes it for good,","and removes it for good, with every plain digest over it, by which it could be found by trying,"]);
S.imp("slice-docket",[]);
// trims, in what this family's papers wrote anew
for(const f of (await import("./trim.mjs")).default)f({D,I,S});
D.write();I.write();S.write();
