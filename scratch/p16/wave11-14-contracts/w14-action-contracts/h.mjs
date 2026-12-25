import {S,N,H,from,build,setPiece} from "./lib.mjs";import {PASS_T} from "./a.mjs";
export function Hh(){setPiece("H");
const ACT="@civicsmith/slice-action";for(const n of [...PASS_T,"ActRefused","HeldAsAsked","DocumentUnknown","TextMalformed","DayMalformed","PressureAsked","DemandKindUnlisted","Actions","SlotFilled"])from(ACT,n);
from("@civicsmith/slice-case-preparation","Preparing");from("@civicsmith/kernel-store","OwnerRebuild","GroundIncomplete");from("@civicsmith/intake-withholding","RestingReader");from("@civicsmith/slice-project-stances","DemandKindReader","ProjectStances");from("@civicsmith/kernel-ops","OffendingItems");
const LH={code:["actions: Actions","holds: LitigationHolds"]},LHR={code:["(actions: Actions)","(holds: LitigationHolds)"]};
const head=`
The contract of \`slice/litigation-holds\`: the holds that keep what a dispute may reach from being removed, and the pressure that prompts them. Any member who can see an action, an entry of it, a case or a project may place a hold on it, with a reason, and release it the same way. Here too stands pressure that came outside any action, and here all pressure is listed, wherever it came; and whoever placed a hold is told when something it covered was removed all the same.

It judges what is held and writes nothing in an action, on a docket or in a draft. A reply's mark of pressure is \`slice/action\`'s and a filing's is \`slice/docket\`'s: each is read there. No machine places a hold or releases one. It lives in the meaning scope.

A hold is seen by whoever may see what it is on, and to any other call it answers exactly as one that does not exist, in every list, count and refusal; the one exception is \`unseen\` of \`litigationHolds\`, for administrators. What can't be told is said to be so, and never read as "none".

Rule: what a hold reaches. One judge answers whether a hold reaches a thing, whose it is and how, by the holds that stood at an instant and with no caller. The act it is asked for is refused, or a removal's teller finds the placers, by the same table.

| Asked of | Reached by a hold on | How |
|---|---|---|
| a project | it | named |
| | a case of it | kept |
| an action, by its id or an entry's; or another package's bundle that is for one (\`registerBundleAction\`) | the action, an entry of it, its project | named |
| | a case of its project; or anything, where a reply of the action prompted that hold | kept |
| a document | an action or an entry whose action names it (\`actionsNaming\`), or a project of such an action | named |
| | a case of such a project | kept |
| | anything, where it is the document of what prompted that hold, or of a notice recorded as sent about it | named |
| a docket's filing | the case it was filed for, or that one's project | named |
| | another case of that project; or anything, where the filing prompted that hold | kept |
| pressure recorded outside any action | the project it was recorded for | named |
| | a case of that project; or anything, where it prompted that hold | kept |
| a hold's own words, its notices among them | itself, while it stands | named |
| a case, by its id alone | itself | named |
| | any other hold, since the id doesn't tell its project | untold |
| any other bundle, a draft, a prepared text, a determination or a policy among them, and an action, a document or a filing besides | each project \`kernel/record\` says it belongs to (\`focusOf\`) | named |
| | a case of such a project | kept |
| a bundle that belongs to no project and is none of the above; pressure recorded for the whole team | every hold | kept |
| the whole store, and rows of no bundle | every hold | kept |
| anything of which the record or a source can't tell where it belongs | every hold | untold |

A project's hold covers each of its actions as if it were held itself, all that is limited to it, and a policy captured from its confidential material. A case's covers what its project's covers, since nothing can tell apart what the case may come to rest on. A counsel matter's things are covered like any other. A filing's document is the one it rested on when it prompted the hold, and the one in force. That what prompted a hold was marked as no pressure since, or taken back, frees nothing.

| Who asks | What the answer comes to |
|---|---|
| \`kernel/store\`, for a purge or an expunging (\`holdCheck\`); an expunging here | anything at all covers it. No hold standing anywhere is asked first, and covers nothing |
| a draft or a prepared text, for keeping what is written over or cleared (\`publicationHeld\`) | \`named\`, by a hold on the project or on that very case |
| publishing at a set time (\`publishingHeld\`) | \`named\`, or a hold on that very case. A hold on another case of the project stops nothing; and what is \`untold\` is told as not known |
| telling of a removal | each hold that reaches it, at the instant of the act |
| what a release would free (\`beforeReleasing\`) | what no other hold that the call may see reaches |

Rule: how a legal threat stands. For the To-do, the list and \`sayNoHoldNeeded\` alike:

| It reads | Moved by | To |
|---|---|---|
| \`nobody_said\` | a hold that names it | \`stands\` |
| \`nobody_said\`, \`released\` | \`sayNoHoldNeeded\` | \`not_needed\` |
| \`stands\`, one such hold being enough | the release of the last of them | \`released\`: nobody is asked again |
| \`not_needed\`, \`released\` | a hold that names it | \`stands\`, in whichever order the two were recorded |
| any | its mark made of another kind or taken off, or its entry or filing taken back | no threat, and the To-do ends; marked as legal again it reads what it did before |

Rule: how a removal under a hold is told. Each is read from its package's feed, once; is owed to whoever placed a hold that reached it at that instant, though the hold was released since, and to whoever administers when it is told; and is told once. What is owed and how far the feed was read are written in one commit, so that a stop between two loses and doubles nothing. Only a removal on the ground that the material is unlawful to hold is told. Nobody who may not see what was held learns which thing it was or whose.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: a hold, pressure, an action, an entry, a filing and a document by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) which part of what was given is wrong (\`field\`) and a text's length and its bound (\`size\`, \`bound\`). No refusal says that a hold the caller can't see stands, but where it is the reason: \`hold_in_place\`, with nothing of whose. What a package beneath told of its own refusal is passed on whole.`;
const b=[];const p=(...x)=>b.push(...x);
p(H("binding"),
N("LITIGATION_HOLDS_PACKAGE",["j69h1r","p61btm"],"What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its dependencies. Holds, the notices recorded as sent, that none is needed, and pressure leave with a copy of either kind, each marked with its project where it has one; what is owed of telling a removal, and how far each feed was read, never do. None asks who gave the team something, so none is a source's.","export declare const LITIGATION_HOLDS_PACKAGE: PackageDeclaration<MeaningScope>;"),
N("LITIGATION_HOLDS_READINGS",["j69h1r"],"What its rows name, for an export.","export declare const LITIGATION_HOLDS_READINGS: OwnerReadings;"),
S("PRESSURE_ID"),S("PressureId"),S("HOLD_ID"),S("LitigationHoldId"),
N("LitigationHolds",[],"This package's handle, given by the composition root to the packages that depend on it.",'export type LitigationHolds = Branded<object, "LitigationHolds">;'),
S("CaseReader"),
N("LitigationHoldsStart",["kr2j97"],"What this package is given at startup: its store handle; its holds on ops, the record, the scheduler and items, bound with `LITIGATION_HOLDS_ITEMS`; its hold on questions it opens; the handles of actions, the docket, the drafts of cases and the cases prepared; the reader of cases; authority's readers; the kinds of lawful demand; the team's jurisdiction, in whose zone the day of an act is read; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness.",`export type LitigationHoldsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly actions: Actions;
  readonly docket: Docket;
  readonly caseDrafts: CaseDrafts;
  readonly preparing: Preparing;
  readonly cases: CaseReader;
  readonly contribute: ContributeReader;
  readonly stances: ProjectStances;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`),
N("LitigationHoldsConsumer",["5qbxm3","p5p0rd","rmtktn","6vd4ys","n8zqgv","aqe6nw"],"What this package registers with the scheduler: `action-holds`. It reads what was expunged under a hold, from each source registered, and keeps what is owed of telling it; and finishes what a stop left of a release. It takes a bounded batch a firing, writes what it found before it moves its position, doubles nothing on a second run, and wants no wake with nothing to do. It makes no request to an outside host and asks no AI.",'export type LitigationHoldsConsumer = "action-holds";'),
N("startLitigationHolds",["zvg7vw","6yerxn"],"Takes what this package is given; registers with the record its two kinds of row; gives `slice/case-drafts` and `slice/case-preparation` their reader of holds (`registerDraftHolds`, `registerPreparationHolds`), which is `publicationHeld`; registers its consumer and its producers of items; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup.\n\nEvery op that looks admits a member's session and the assistant. Recording and marking pressure, opening a question of it and expunging admit the session of a member who holds contribute and, in a project, has joined it. Placing and releasing a hold, saying that none is needed and recording a notice admit the session of any member who may see what is held as `sees` has it (rule: who sees an action, `slice/action-keeping`), or who takes part in the project held or sees it in full (`gate` of `slice/project-stances`), or who sees the case: never one let in only by a published case to a project's thinking.",`export declare const startLitigationHolds: (
  start: LitigationHoldsStart,
) => Outcome<
  LitigationHolds,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`),
N("litigationHoldsRebuild",["j69h1r"],"Takes the handle, and returns what this package does over its own rows once a team's copy is put back: each source's feed is read from where it ends then, so that nothing old is told again. Every hold stands as it stood. What was owed of telling at the moment of the copy is lost, and the act itself still says that a hold stood.","export declare const litigationHoldsRebuild: (holds: LitigationHolds) => OwnerRebuild;"));
p(H("pressure"),
S("recordPressure"),
S("PressureUnknown",{doc:"No such pressure is recorded that the call may see; or, of an entry or a filing, no mark of pressure stands on it."},"a mark taken off, or on what was taken back, is no pressure"),
S("markPressure",{rename:"markRecordedPressure"},{doc:"Takes pressure recorded outside any action, and the kind of pressure it is with a note, or `null` that it is none after all, and marks it, in place of any mark before, which stays in the history. What came stays evidence as it was; it is listed as pressure no more while it is said to be none, and may be marked again. A hold it prompted stands. Rung: reversible."},{code:["readonly on: { readonly entry: string } | { readonly pressure: string };\n    readonly pressure: PressureAsked | null;","readonly recorded: string;\n    readonly pressure: PressureAsked | null;"]},{code:["ActRefused | EntryUnknown | PressureUnknown","ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | PressureUnknown"]},"its own words alone"),
N("askFromPressure",["756rbf","q7x94s"],"Takes pressure recorded outside any action, the words of a question, and the persons in no public role the member means to name, and opens it as a question of the same project, or of none, linked to the pressure, in one commit. Rung: reversible.",`export declare const askFromPressure: Op<
  { readonly pressure: string; readonly asks: Wording; readonly acknowledged: readonly string[] },
  { readonly question: QuestionId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | PressureUnknown
  | PersonUnacknowledged,
  "authored"
>;`),
S("PressureAt"),S("PressureListed",["what a member did about a litigation hold: one stands, it was released, a member said that none is needed, or nobody has said.","how it stands (rule: how a legal threat stands): a hold it prompted stands, it was released, a member said that none is needed, or nobody has said; `null` for pressure of another kind."],"T7"),
S("pressures",["newest first.","newest first. What stands on an entry or a filing taken back is pressure no more."],"H5"),
N("pressureSeen",["756rbf","yw3b6b"],"Takes the handle, the call's context and where pressure came, and returns it as `pressures` lists it, or refuses. It answers at once, so that it may be asked within a transaction.",`export declare const pressureSeen: (
  holds: LitigationHolds,
  ctx: CallContext,
  from: HoldFromAsked,
) => Outcome<PressureListed, PressureUnknown>;`));
p(H("placing and releasing a hold"),
S("HoldOnAsked"),S("HoldOn"),S("HoldFromAsked"),S("LitigationHold"),
S("placeHold",{doc:"Takes what to hold, why, and what prompted it or `null`, and places the hold, at once and alone. What it covers is the first table of the head (rule: what a hold reaches): what it is on, with what belongs to that; what prompted it, with its document, wherever it came; and the notices recorded as sent about it. While it stands, nothing it covers is purged, no discarded item in the inbox is cleared, and nothing it covers is expunged as confidential; the other grounds go on, and the hold is written on the act. A hold on a project stops every edition of its cases set to publish at a time; a hold on a case stops that case's alone. While one stands on a case or its project, `slice/case-drafts` keeps each version of its draft that is written over, and `slice/case-preparation` the texts it prepared.\n\nA purge or an expunging under way is asked again if anything was written meanwhile: so the hold lands first and it is refused, or the hold lands second and covers what is left.\n\nAny member who may see it may place one, in a project they have not joined too, but not one let in only to look (`sightOf`). Several may stand on one thing, each released by itself. Rung: reasoned."},"the table says what is covered; 598 (a); C6"),
S("LitigationHoldUnknown"),S("HoldReleased"),
S("KeptByHold",{doc:"A kind of thing a hold keeps: actions with their correspondence; documents; determinations with what follows from them; what the project's own scope holds, its cases among it; policies; anything else limited to the project; what prompted it, with its document; the notices recorded as sent about it; or what belongs to no project, which every hold in the team keeps."},{code:['"actions" | "documents" | "determinations" | "project_work" | "policies" | "other"','"actions" | "documents" | "determinations" | "project_work" | "policies" | "other" | "prompting" | "notices" | "no_project"']},{cite:"zvg7vw"},{cite:"5qbxm3"},"598 (a), C15"),
S("beforeReleasing",["whether discarded items in the inbox could be cleared, no other hold the call may see standing.","whether discarded items in the inbox could be cleared, no other hold the call may see standing. Then what belongs to no project is freed too (`no_project`). What prompted it, and the notices about it, are freed unless another hold reaches them."],{cite:"zvg7vw"},"598 (a), C15"),
S("releaseHold",{rename:"releaseLitigationHold"},["Any member who may see what it is on may.","Any member who may see what it is on may, but not one let in only to look (`sightOf`)."],["(`slice/case-drafts`' `draftHoldReleased`).","(`draftHoldReleased` of `slice/case-drafts`), and so do the texts of cases void or ended (`preparationHoldReleased` of `slice/case-preparation`), each asked anew whether another hold covers it; `action-holds` finishes what a stop left. What was removed while it stood is still told to whoever placed it. It asks for the member's password."],"C6, T6; `intake/file-safety` has an op of the name; item 462: versions go for good"),
S("NoHoldToDecline"),S("sayNoHoldNeeded",["A hold may still be placed later.","A hold may still be placed later. Where both are done at once the hold stands."],"§4"),
S("litigationHolds",["Takes something a hold may be on or `null` for everything,","Takes something a hold may be on, for the holds on it, on what it belongs to and on an entry of it, or `null` for everything,"],["so that they know whom to ask when a purge is refused, and nothing of what or why;","each once, whatever `on` names, so that they know whom to ask when a purge is refused, and nothing of what, why or how many holds;"],"C15, H2"),
S("recordHoldNotice",["The member sends it,","The hold covers it from then on, with its document. The member sends it,"],{cite:"zvg7vw"},"598 (a)"));
p(H("for the packages above"),
N("litigationHoldOf",["yw3b6b"],"Takes the handle, the call's context and a hold's id from outside, and returns the hold, or refuses. It answers at once.","export declare const litigationHoldOf: (\n  holds: LitigationHolds,\n  ctx: CallContext,\n  id: unknown,\n) => Outcome<LitigationHold, LitigationHoldUnknown>;"),
N("holdsOver",["7vkb7r","yw3b6b"],"Takes the handle, the call's context, a project or `null`, and actions, and returns the holds that stand and reach that project or any of those actions, each once, that the call may see, the newest first; or `null` where that can't be read. That there may be one it can't see is for its reader to say, with every answer alike. It is for the pages of `slice/plans` and `slice/action-dates`. It answers at once.",`export declare const holdsOver: (
  holds: LitigationHolds,
  ctx: CallContext,
  of: { readonly project: Id<string> | null; readonly actions: readonly ActionId[] },
) => readonly { readonly hold: LitigationHold; readonly actions: readonly ActionId[] }[] | null;`));
p(H("what asks whether something is held"),
S("holdCheck",LHR,{doc:"Takes the handle, and returns the check the composition root registers with `kernel/store` (`registerHoldCheck`), by the first table of the head (rule: what a hold reaches). Of the whole store: whether any hold stands. Of one bundle, a project's own id among them: `false` while no hold stands anywhere; `true` where one reaches it, a document, a filing or a letter that prompted one and a notice about one among it, or where, while any stands, it belongs to no project and is neither a document nor an action nor for one, or where it belongs can't be told. It answers `null` only where the holds themselves can't be read, and every purge and every expunging of confidential material then waits. It waits for nothing, writes nothing and asks no caller."},{cite:"zvg7vw"},"C1, 598 (a)"),
S("SourceTaken"),S("BundleActionSource"),S("registerBundleAction",LH),
S("publicationHeld",LH,["which the package that publishes at a set time, and the one that keeps the versions of a draft, take as standing.","which the packages that keep the versions of a draft and the text of a prepared case take as standing."],{uncite:"rab5ae"},{cite:"6v3f9w"},"C2: the set time has a reader of its own"),
N("publishingHeld",["rab5ae","rtryvj","zvg7vw"],"Takes the handle, and returns what the package that publishes an edition at a set time asks, at once: whether a hold covers a project, a case of it, or anything that case carries, each document and observation it publishes and each action it states, and never which. `true` where a hold is on the project, on that very case or on an action it states, or reaches something it carries otherwise than as a hold on another case of the project; `null` where that can't be told of one of them and no other is held. Internal: it applies no sight.",`export declare const publishingHeld: (
  holds: LitigationHolds,
) => (of: {
  readonly project: Id<string>;
  readonly case: Id<"CASE">;
  readonly carries: readonly Id<string>[];
}) => boolean | null;`),
N("holdsResting",["72kdx3"],"Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the pressure recorded outside any action, and the holds by a notice recorded as sent, seen by somebody outside those projects, that name one of the documents.","export declare const holdsResting: (holds: LitigationHolds) => RestingReader;"));
p(H("what was removed under a hold"),
S("RemovedUnderHold",["or could not be asked.","or could not be asked: what the hold was asked of (`over`), as the act gave it to `kernel/store`, by which its placers are found as `holdCheck` finds them, and `null` for the whole store, or where its package doesn't say, when every hold that stood is one of them; the project it was done in, `null` for none or where that isn't said, by which nobody's hold is found; the ground; by whom, `null` where its package doesn't say, as of a member who removed words of their own; and when. An act whose member isn't said is told of without one."],{code:["  readonly by: Actor;","  readonly by: Actor | null;"]},{code:["  readonly project: Id<string> | null;","  readonly over: Id<string> | null;\n  readonly project: Id<string> | null;"]},"C3"),
S("RemovedUnderHoldSource",["in order.","in order; and `next`, the position to read after: the one given where nothing followed, and `null` only where the start was given and nothing is there, so that the end is never read as the start."],"C4"),
S("registerRemovedUnderHold",LH));
p(H("removing what may not be held"),
N("expungeFromHolds",["9vk4q9","etn4a5","2tmbhk","d5kpaf","5qbxm3","21ce86"],"Takes pressure recorded, which goes whole, or a hold, of which its reason, why it was released, and how its notices were held go, or that no hold was needed, whose reason goes; the ground and why; and removes those words for good wherever they show, leaving a tombstone. That pressure was recorded, a hold placed, released or declined and a notice sent, by whom and when, stays, and the hold holds as before. A document goes by its own package's act. While a hold reaches what is to go (rule: what a hold reaches), or that can't be told, the confidential ground waits, and the other three go on. The words of a hold are never removed as confidential while it stands. What is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung: terminal, and never undone.",`export declare const expungeFromHolds: Op<
  {
    readonly what: readonly (
      | { readonly pressure: string }
      | { readonly hold: string }
      | { readonly notNeeded: HoldFromAsked }
    )[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
>;`),
N("holdsExpungedUnderHold",["5qbxm3"],"Takes the handle, and returns the source of this package's own expungings that went on under a hold, which it reads as it reads another package's. `over` is the pressure or the hold whose words went.","export declare const holdsExpungedUnderHold: (holds: LitigationHolds) => RemovedUnderHoldSource;"));
p(H("what members are told"),S("HoldUnsaidCode"),S("HoldToldCode"),
S("ACTION_ITEMS",{rename:"LITIGATION_HOLDS_ITEMS"},{doc:"The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen only by who may see what it is about, and nothing is sent outside the queue.\n\nA To-do for each legal threat that reads `nobody_said`, wherever it came, to whoever marked it and the project's owners. It leaves by `placeHold` or `sayNoHoldNeeded`, or by itself once it is no threat.\n\nA Status, once, for each hold released, to whoever placed it and the administrators; and one for each removal under a hold on the ground that the material is unlawful to hold, to whoever placed a hold that reached it and the administrators (rule: how a removal under a hold is told). One who may not see what was held is told only that it happened, by whom and when."},...["4vgeqc","m9b3rh","xenz0n","dt26kx","sfza3r","e2accy","fvhdxe"].map(k=>({uncite:k})),{code:["  ItemKind<DatePassedCode>,\n  ItemKind<ActionReminderCode>,\n  ItemKind<BasisMovedCode>,\n",""]},{code:["  ItemKind<MemberLeftCode>,\n",""]},"divided among the packages that raise each"));
return build("slice-litigation-holds.ts",head,b)}
