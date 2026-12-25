import {S,N,H,from,build,setPiece} from "./lib.mjs";import {PASS_T} from "./a.mjs";
export function D(){setPiece("D");
const ACT="@civicsmith/slice-action";for(const n of [...PASS_T,"ActRefused","TextMalformed","DayMalformed","TooMany","DemandKindUnlisted","Actions","ActionAsked","StatedRefused","SentAsked","ReceivedAsked","LetterRefused","ReplyRefused","LawCited","NotForThisKind","LevelUnknown","NotAReplyToComment","ClaimUnknown","LawAsked","SeeksAsked","SlotFilled"])from(ACT,n);
from("@civicsmith/slice-litigation-holds","LitigationHolds","SourceTaken");from("@civicsmith/kernel-store","OwnerRebuild","GroundIncomplete");from("@civicsmith/intake-withholding","RestingReader");from("@civicsmith/slice-project-stances","DemandKindReader","ProjectStances");from("@civicsmith/kernel-ops","OffendingItems");from("@civicsmith/substrate-calendar","Calendar");from("@civicsmith/slice-watches","MarkableReader");
const DH={code:["actions: Actions","dates: ActionDates"]},DHR={code:["(actions: Actions)","(dates: ActionDates)"]};
const head=`
The contract of \`slice/action-dates\`: the dates an action runs under, and the page on which all of it is read. Each date is kept with the reason it is due, whoever's it is; the reminders members ask for; what is proposed for an action; and here the action, its correspondence, its dates and its litigation holds are shown together, listed, and given to a case's record of actions.

A date is its basis: the day is worked out at each read by \`substrate/calendar\`, and is stored nowhere. Every date is a member's statement; one from a profile's rule, or from the assistant, is only proposed. That a date passed is a question and no finding. Nothing here sends anything, and no machine states, settles or takes up a date.

What an action says, and every letter, is \`slice/action\`'s, which writes it, here within one commit where an act does both (\`entryIn\`, \`receivedIn\`, \`changeIn\`); this package writes neither. Whether a hold stands is \`slice/litigation-holds\`'. It lives in the meaning scope.

A date is seen as its action is, and answers any other call exactly as one that does not exist; it is left out of every list, count and refusal. A reminder, and that one is set, is seen by the member who asked for it alone. What can't be told, a hold among it, is said to be so, and never read as "none".

Rule: how a date stands. It is kept as open, met on a day, or waived. It reads as the first of these that fits, in the office's or the venue's own local day:

| It reads | When |
|---|---|
| \`taken_back\` | the entry that carries it, or that states it for the other side, was taken back |
| \`waived\` | a member waived it |
| \`met\`, \`met_late\` | a member recorded the day; late only if that is after the latest day it may fall on |
| \`nothing_owed\` | what it depended on was canceled |
| \`undetermined\` | it can't be told, with why in \`due\`: its rule, its event or its calendar can't be read, or doesn't settle a day |
| \`overdue\` | the latest day it may fall on has passed |
| \`possibly_overdue\` | the earliest has passed, and the latest hasn't |
| \`pending\` | otherwise |

\`settleClock\` takes an open one to met or waived, and either back to open. It is told as passed once, when it first reads \`overdue\`; again only where what it is counted from moved it later and that day passed too. While its action has ended none is told; reopened, one that passed meanwhile is told, once.

Rule: who tells of a date. One day gives a member one item. An adopted duty of which the date is an occurrence (\`startedBy\` of \`substrate/obligations\`) tells it to whoever may see that duty; else this package does, for a step's own day too where the action was started for the step. Whoever can't see the duty is told here, since they would be told by nobody. Who is told of an action's passed date is \`toldOfAction\` of \`slice/action\`.

Rule: how a reminder stands. None; set for a day; come; answered, by a later day or by none, which is kept. It comes as asked, though its action has ended. It ends by itself once its date is settled or taken back, or its member no longer sees the action, and any that came is then gone from their queue. \`null\` is always accepted.

Rule: how a proposal stands. Held, taken up or set aside, the last two for good. One that names a thing since gone, or that the call may not see, is answered as unknown.

Rule: how an act that writes in two packages is one. It judges, waits for what must be waited for, and opens one transaction in the meaning scope; \`slice/action\` writes the letter or the change in it, and this package the date, the proposal or the reminder. If either refuses, neither writes, and the member is told that code.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an action, an entry, a date, a proposal and a law by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) which part of what was given is wrong (\`field\`), and a text's length and its bound (\`size\`, \`bound\`). What a package beneath told of its own refusal is passed on whole.`;
const b=[];const p=(...x)=>b.push(...x);
p(H("binding"),
N("ACTION_DATES_PACKAGE",["j69h1r","p61btm"],"What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its dependencies. Dates and what was done to them leave with a copy of either kind, each marked with its project where it has one; reminders, proposals not taken up and the feed's positions never do. None asks who gave the team something, so none is a source's.","export declare const ACTION_DATES_PACKAGE: PackageDeclaration<MeaningScope>;"),
N("ACTION_DATES_READINGS",["j69h1r"],"What its rows name, for an export.","export declare const ACTION_DATES_READINGS: OwnerReadings;"),
S("CLOCK_ID"),S("ClockId"),
N("ActionDates",[],"This package's handle, given by the composition root to the packages that depend on it.",'export type ActionDates = Branded<object, "ActionDates">;'),
N("ActionDatesStart",["kr2j97"],"What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound with `ACTION_WORK`, and items, bound with `ACTION_DATES_ITEMS`; the handles it reads by; authority's readers; the active profiles read as one; the team's jurisdiction, in whose zone a day is read where no office gives one; the kinds of lawful demand; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness.",`export type ActionDatesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly steps: Steps;
  readonly norms: Norms;
  readonly calendar: Calendar;
  readonly entities: Entities;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly stances: ProjectStances;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly profiles: JurisdictionReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`),
N("ActionDatesConsumer",["89dx9s","m9b3rh","p5p0rd","rmtktn","6vd4ys","n8zqgv","aqe6nw"],"What this package registers with the scheduler: `action-dates`. It notes once that a pending date passed, waking at the earliest that will, and decides nothing: whether a date is overdue is worked out at each read. It takes a bounded batch a firing, writes what it found before it moves its position, doubles nothing on a second run, and wants no wake with nothing to do. It makes no request to an outside host and asks no AI.",'export type ActionDatesConsumer = "action-dates";'),
N("startActionDates",["trykz1","6yerxn"],"Takes what this package is given; fills `registerLawCites` of `slice/action`; registers its consumer and its producers of items; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, after `startLitigationHolds`.\n\nEvery op that looks admits a member's session and the assistant, but for a member's own reminders and calendar file, which admit a session alone. Every authored op admits whom those of `slice/action` admit (its rule: who may act); `remindMe` asks only that the member sees the action.",`export declare const startActionDates: (
  start: ActionDatesStart,
) => Outcome<
  ActionDates,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`),
N("actionDatesRebuild",["j69h1r"],"Takes the handle, and returns what this package does over its own rows once a team's copy is put back: its feed goes on past the last position given, and a date whose passing its history holds is not told again. Reminders and proposals not taken up are lost.","export declare const actionDatesRebuild: (dates: ActionDates) => OwnerRebuild;"));
p(H("the dates an action runs under"),
S("ClockBasis",{doc:"Why a date is due. As `substrate/calendar` counts one: from a rule, by its key in a profile; as the very day that a law or an order states itself; by a body's own commitment; on the day that a report recommends or a contract states, which no law sets; by what it must come before; or in a window the team set itself. Or, for an action alone, the day the other side stated, with the entry that states it, which is never shown as one the law sets."},{cite:"008vds"},"na19nd85d"),
S("OwedBy"),
S("ClockAsked",["the law of the action it cites, which a rule's date on a records request must name;","the law of the action it cites, which a rule's date on a records request must name, and any day that a law or an order states itself;"],["The date is never given for a rule: it is worked out.","The date is never given for a rule named by its key: it is worked out. A day that a law or an order states itself is given, as the basis' `anchor`."],"na19nd85d"),
S("BasisMalformed"),
S("LawMissing",{doc:"The date rests on a rule, by its key or as a day a law states itself, and names no law, on a records request; or it is a day a law states itself, on any action, and names none; or the law it names is not on the action's list, where it is added first."},"na19nd85d"),
N("DayNotOfLaw",["008vds"],"The day is said to be one that a law or an order states itself, and the law named isn't one the record holds as a law or an order: it has no norm, or its norm is a policy, a contract or anything else. The member names the norm on the action's list first, or states the day as what it is: a commitment, a report's or a contract's.",'export type DayNotOfLaw = "day_not_of_law";'),
S("ClockRefused",{code:["  | LawMissing\n","  | LawMissing\n  | DayNotOfLaw\n"]},"na19nd85d"),
N("judgeClockBasis",["3x3dej","008vds"],"Takes the handle, the call's context and a basis from outside, and returns it judged as `stateClock` judges one, but for the law it cites, or refuses. It answers at once, and is the one judge of a basis for the packages above too.",`export declare const judgeClockBasis: (
  dates: ActionDates,
  ctx: CallContext,
  basis: unknown,
) => Outcome<
  ClockBasis,
  BasisMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | EntryUnknown
>;`),
S("stateClock",["as the member's statement.","as the member's statement. A day is taken as law's only where a rule of the profiles gives it, or where the member names a law of the action's list whose norm the record holds as a law or an order, and cites the passage of it that states the day: so a contract's date is never law's by itself. That the passage states that day is the member's to say, as of every citation. The law is read again as it is written, so that of a date that cites it and an act that takes it off the list the second is refused."],{cite:"008vds"},"na19nd85d; the pair of §4"),
S("ClockUnknown"),S("ClockSettled"),
S("settleClock",["Rung: reversible.","Any reminder of it ends. Rung: reversible."],"C7"),
S("ClockStands",{doc:"How a dated entry stands, worked out at each read (rule: how a date stands)."},"the table of the head"),
S("ClockShown",["whether the law sets it;","whether the law sets it, as the due date itself says;"],["the step whose day it stands for, or `null`; the occurrence of an adopted obligation that is told in its place when the date passes, or `null`;","the step whose day it stands for, or `null`; the occurrence of an adopted obligation that is told in its place to this caller when the date passes, or `null` (rule: who tells of a date);"],"na19nd85d; C8"),
S("clocks"),S("ClockProposed"),
S("clocksProposed"),
S("remindMe",["with a later day, or with none.","with a later day, or with none, which is never refused of a date the call may see (rule: how a reminder stands)."],"C7"),
S("deadlinesFile",["the law, with its citation; the body's own commitment;","the law, with its citation; the body's own commitment; what a report recommends or a contract states, never as the law's;"],"na19nd85d"));
p(H("sending and receiving, with the date of the next stage"),
N("SentWithNext",["wg6f63"],"What a member records of a sending: what `slice/action` keeps of it, and the date the next stage is due by, or `null`.","export type SentWithNext = SentAsked & { readonly next: ClockAsked | null };"),
S("SentRefused",{code:["DocumentUnknown | EntryHeld | StageRefused | ContactUnknown | DayMalformed | ClockRefused","LetterRefused | ClockRefused"]},"the letter's are `slice/action`'s"),
S("recordSent",{code:["Op<SentAsked,","Op<SentWithNext,"]},["Takes an action, the day or moment something was sent, by what means, what was sent, its stage or `null`, the member who spoke or signed for the team or `null`, the entry it answers or `null`, when it was received where the member knows, else `null`, and the date the next stage is due by, or `null`; and records that a member sent it.","Takes what a member sent, with the date of the next stage or `null`, and records both in one commit (rule: how an act that writes in two packages is one)."],"its fields are told at `SentAsked`"),
N("ReceivedWithNext",["wg6f63"],"What a member records of a reply: what `slice/action` keeps of it, and the date of the next stage, or `null`.","export type ReceivedWithNext = ReceivedAsked & { readonly next: ClockAsked | null };"),
S("recordReceived",{code:["  ReceivedAsked,","  ReceivedWithNext,"]},{code:["  | DocumentUnknown\n  | DocumentMissing\n  | EntryHeld\n  | StageRefused\n  | StatusUnknown\n  | AmountMalformed\n  | DayMalformed\n","  | ReplyRefused\n"]},{doc:"Takes what came back, with the date of the next stage or `null`, and records both in one commit, as evidence, whoever said it and wherever it was found (`receivedIn` of `slice/action`). A reply to a request that a step started is tied to the step. It changes no option, moves no finding and files nothing on a docket. Once it stands, and before this answers, `registerReplyFollower`'s follower is given it: by that the member's own act may start runs for options. Rung: reversible."},"what it does to the action is told at `receivedIn`"));
p(H("reading an action"),
S("Disclosure",{doc:"What everything prepared from an action says of what it rests on, whole: as `slice/action` answers it at once (`DisclosureHeld`); and that a finding is another team's, with whose and their stake."},{code:[`  | ({ readonly discloses: "override" } & OverrideShown)
  | { readonly discloses: "checked_not_published"; readonly checkedAt: Instant }`,`  | Exclude<DisclosureHeld, { readonly discloses: "another_team" }>`]},"C8: whose finding it is must be waited for"),
S("ActionListed",{doc:"An action as it is listed: what `slice/action` keeps of it; the dated entry that comes next or passed longest ago, or `null`; and whether a litigation hold that the call may see reaches it, `null` where that can't be told, which is shown so and never as none."},{code:[SRC_LISTED(),"ActionBrief & {\n  readonly next: ClockShown | null;\n  readonly held: boolean | null;\n};"]},"what the keeper has is its own type"),
S("ActionShown",{doc:"An action as its page reads it: all that `slice/action` keeps of it, what everything prepared from it discloses with whose finding it rests on, and what a list shows. Its correspondence, its dates and its holds have reads of their own."},{code:[SRC_SHOWN(),'Omit<ActionHeld, "discloses"> &\n  Pick<ActionListed, "next" | "held"> & { readonly discloses: readonly Disclosure[] };']},"what the keeper has is its own type"),
S("readAction"),
S("actions",{code:[`  {
    readonly project: string | null;
    readonly kind: string | null;
    readonly state: ActionState | null;
    readonly move: WhoseMove | null;
    readonly to: string | null;
    readonly restsOn: string | null;
    readonly basisMoved: boolean;
    readonly after: string | null;
    readonly limit: number;
  },`,"  ActionsBy & { readonly after: string | null; readonly limit: number },"]},"the keeper's type"),
S("actionsAtAGlance"),
S("ActionAct",{doc:"One act in an action's history: its id, what was done, by whom, `null` for the system, when, and the member's words or `null`; with the entry or date it concerns, or `null`. What `slice/action` keeps of its own acts, and what was done to the dates, in one row of time. Its litigation holds tell their own (`litigationHolds`)."},{code:[SRC_ACT(),`{
  readonly act: string;
  readonly did: ActionDeed["did"] | "date_stated" | "date_settled" | "date_passed";
  readonly what: ActionDeed["what"];`]},{code:["EntryId | ClockId | LitigationHoldId | null","EntryId | ClockId | null"]},"C16 (c); the letters' deeds are `slice/action`'s"),
S("actionHistory"),
N("actionWhole",["yw3b6b"],"Takes the handle, the call's context and an id from outside, and answers the action as `readAction` does, for the packages above, or refuses. What must be asked within a transaction is `actionOf` of `slice/action`.",`export declare const actionWhole: (
  dates: ActionDates,
  ctx: CallContext,
  id: unknown,
) => Promise<Outcome<ActionShown, ActionUnknown>>;`),
N("ClockHeld",["7gta01"],"A dated entry as it can be answered at once: all of it but which duty tells of it in its place, which must be waited for.",'export type ClockHeld = Omit<ClockShown, "toldBy">;'),
N("clockOf",["yw3b6b"],"Takes the handle, the call's context and a date's id from outside, and returns the date, or refuses. It answers at once.","export declare const clockOf: (dates: ActionDates, ctx: CallContext, id: unknown) => Outcome<ClockHeld, ClockUnknown>;"),
N("courseOf",["yw3b6b"],"Takes the handle, the call's context and an action from outside, and returns its whole correspondence and every date it runs under, each in the order things happened or fall due, those taken back with them, or refuses. It answers at once, so that within a transaction one can ask that no reply came. It is for `slice/escalation`; the letters alone are `entriesOf` of `slice/action`.",`export declare const courseOf: (
  dates: ActionDates,
  ctx: CallContext,
  action: unknown,
) => Outcome<{ readonly entries: readonly EntryShown[]; readonly dates: readonly ClockHeld[] }, ActionUnknown>;`));
p(H("before starting one"),
S("beforeStarting",["and answers what starting it would do, before anything is written: every code it would be refused with, not the first alone; its kind;","and answers what starting it would do, before anything is written, as `judgeStated` of `slice/action` judges it: every code it would be refused with, not the first alone; its kind;"],"one judge"));
p(H("what is proposed"),
S("ActionProposal"),S("ACTION_WORK"),S("askAboutAction"),S("proposeForAction"),S("openActionProposals"),S("ProposalUnknown"),
S("acceptForAction",["and does what the act for that thing does, as the member's, keeping that it was proposed and how it was taken up.","and does what the act for that thing does, as the member's, keeping that it was proposed and how it was taken up, all in one commit (rule: how an act that writes in two packages is one)."],"the rule of the head"),
S("setActionProposalAside"));
p(H("removing what may not be held"),
S("expungeFromAction",{code:["      | { readonly entry: string }\n      | { readonly pressure: string }\n","      | { readonly entry: string }\n"]},{doc:"Takes the acts that wrote what is to go, on an action, its entries or its dates, a proposal held apart, or an entry, whose quoted words and names go with it; the ground and why; and removes those words for good wherever they show, leaving a tombstone, in an approved text's file that prints them too (`registerWordsCopied` of `slice/action`), which goes first. That something was sent or came, and when, stays. A document goes by its own package's act, and pressure recorded outside any action, or a hold's words, by `expungeFromHolds` of `slice/litigation-holds`.\n\nWhile a litigation hold reaches the action, or that can't be told, the confidential ground waits, and the other three go on. What is named of several actions goes action by action, each in one commit, and every hold is asked before anything goes; one placed after that stops what is left. What is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung: terminal, and never undone."},{cite:"21ce86"},"the pressure outside is the holds'; C13; item 462"),
N("datesExpungedUnderHold",["5qbxm3"],"Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged words here while a litigation hold stood over the action, or could not be asked, in order, each once however many words it took, in the shape `registerRemovedUnderHold` of `slice/litigation-holds` takes; and `next`, the position to read after: the one given where nothing followed. An act that took words of `slice/action` too is told by `actionsExpungedUnderHold` alone. Internal: it applies no sight.",`export declare const datesExpungedUnderHold: (
  dates: ActionDates,
  after: string | null,
  limit: number,
) => { readonly removed: readonly ExpungedInAction[]; readonly next: string | null };`));
p(H("what members are told"),S("DatePassedCode"),S("ActionReminderCode"),S("MemberLeftCode"),
S("ACTION_ITEMS",{rename:"ACTION_DATES_ITEMS"},{doc:"The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen only by who may see what it is about, and nothing is sent outside the queue.\n\nA Noticed item for each dated entry whose date passed, once, as a question with how the date was worked out, to whoever is told of the action (`toldOfAction` of `slice/action`). None is raised where an adopted obligation's own item tells it to that member (rule: who tells of a date), for a date of an action that has ended, or where the date can't be told. It offers `recordReceived` and `settleClock`, and `recordNoResponse` and `askFromAction` of `slice/action`. It stands for a step's own day too, which is then told once.\n\nA To-do for each reminder whose day has come, to the member who asked for it alone, though its action has ended. It leaves by `remindMe`, or by itself (rule: how a reminder stands).\n\nA Status, once, to a project's owners when a member has left it, or the team, who was the contact or the starter of actions under way with pending dates; for actions of no project, to the administrators, when the member has left the team: it names those dates."},...["e2accy","7vkb7r","5qbxm3"].map(k=>({uncite:k})),{code:["  ItemKind<BasisMovedCode>,\n  ItemKind<HoldUnsaidCode>,\n  ItemKind<HoldToldCode>,\n",""]},"divided among the packages that raise each"));
p(H("for the packages above"),
S("recordSentFor",DH,{code:["states: SentAsked","states: SentWithNext"]},["and records it as `recordSent` does, so that a filing is marked sent in the commit that records it.","and records it as `recordSent` does, with the date of the next stage, so that a filing is marked sent in the commit that records it. It waits for nothing; a refusal, of the letter or of the date, has written nothing, and undoes the filing's with it."],{cite:"wg6f63"},"three packages, one commit"),
S("takeReminder",DH),
N("DatesPosition",[],"A position in the feed of what happened to dates. Positions only increase.",'export type DatesPosition = Branded<number, "DatesPosition">;'),
N("DateChanged",[],"Something that happened to a date: what; which; its action, and that one's project or `null`; whether by a member's own act, as all but its passing is; and when.",`export type DateChanged = {
  readonly position: DatesPosition;
  readonly did: "date_stated" | "date_settled" | "date_passed" | "expunged";
  readonly clock: ClockId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly byMember: boolean;
  readonly at: Instant;
};`),
N("datesChangedAfter",["6vd4ys","mdtadz"],"Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in order, and `next`, the position to read after: the one given where nothing followed, so that the end is never read as the start. It stands beside `actionsChangedAfter` of `slice/action`, for whoever reads that. Internal: it applies no sight.",`export declare const datesChangedAfter: (
  dates: ActionDates,
  after: DatesPosition | null,
  limit: number,
) => { readonly changes: readonly DateChanged[]; readonly next: DatesPosition | null };`));
p(H("slots a higher package fills"),
S("ReplyFollower"),S("registerReplyFollower",DH),
S("OutwardActSource",{doc:"A team's outward acts of another package, for the record of actions of a project's case. `read` answers them as `outwardActs` gives this family's, or `null` where they can't be read. `movedAfter` tells, after a position of its own (`null` for the start), whether anything `read` would give of the project has changed, though it was changed back, and the position to ask from next; or `null` where that can't be told, which is taken as moved."},{code:["(ctx: CallContext, project: Id<string>) => readonly OutwardAct[] | null;",`{
  readonly read: (ctx: CallContext, project: Id<string>) => readonly OutwardAct[] | null;
  readonly movedAfter: (
    project: Id<string>,
    after: string | null,
  ) => { readonly moved: boolean; readonly next: string } | null;
};`]},{cite:"4v8k5m"},"escalation C7"),
S("registerOutwardActSource",DH));
p(H("readers the root hands on"),
S("outwardActs",DH,{code:[`(
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
) => { readonly acts: readonly OutwardAct[]; readonly risk: RiskTier } | null;`,`{
  readonly read: (
    ctx: CallContext,
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
  ) => { readonly acts: readonly OutwardAct[]; readonly risk: RiskTier } | null;
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
    after: string | null,
  ) => { readonly moved: boolean; readonly next: string } | null;
};`]},["returns what `slice/case-preparation` asks for a case (`registerOutwardActs`): the project's outward acts,","returns what `slice/case-checks` asks for a case (`registerOutwardActs`). `read` answers the project's outward acts,"],["No act is confidential, a counsel matter's, never sent, or taken back,","No act is of an action that may not go out (`mayGoOut` of `slice/action`), or taken back,"],["It is `null` where any part can't be read, and for a counsel matter.","It is `null` where any part can't be read, and for a counsel matter. `movedAfter` tells, as `OutwardActSource` does, whether anything `read` would give has changed, the risk and every source registered among it, by which the check of a held case is void."],{cite:"4v8k5m"},"preparation C5 (b)"),
S("OpenRequest"),S("openRequestsFor",DH),S("actionReader",DHR),
S("actionDeadlines",DHR,["the source of deadlines time asks","the source of deadlines `substrate/calendar` asks"],"calendar has the slot"),
N("markableActions",["yjtmcf"],"Takes the handle, and returns the reader `slice/watches` asks of an action that members mark (`registerMarkable`, under `action`): its name, and what changed in it, its letters and its dates that the call may see; none of a reminder.","export declare const markableActions: (dates: ActionDates) => MarkableReader;"),
N("datesResting",["72kdx3"],"Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the dates, of actions seen by somebody outside those projects, whose basis cites a passage of one of the documents.","export declare const datesResting: (dates: ActionDates) => RestingReader;"));
return build("slice-action-dates.ts",head,b)}
import {SRC} from "./lib.mjs";
function SRC_LISTED(){const t=SRC.ActionListed.text;return t.slice(t.indexOf("export type ActionListed = ")+"export type ActionListed = ".length)}
function SRC_SHOWN(){const t=SRC.ActionShown.text;return t.slice(t.indexOf("export type ActionShown = ")+"export type ActionShown = ".length)}
function SRC_ACT(){const t=SRC.ActionAct.text;const a=t.indexOf("= {")+2;const e=t.indexOf("  readonly by: Actor | null;");return t.slice(a,e).trimEnd()}
