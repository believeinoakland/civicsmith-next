import {S,N,H,from,build,setPiece,cite} from "./lib.mjs";
export const KEEP="@civicsmith/slice-action-keeping";
// what slice/action passes on of the package beneath
export const PASS_T=["ActionActId","ActionBrief","ActionChanged","ActionDeed","ActionField","ActionHeld","ActionId","ActionKind","ActionMoved","ActionOutline","ActionPage","ActionPosition","ActionSeen","ActionState","ActionUnknown","ActionsBy","Addressee","AddresseeFixed","AnsweredAlready","BasisShown","Bearing","DecidedAsked","DisclosureHeld","EntryHeld","EntryId","EntryIs","EntryShown","EntryUnknown","ExpungedInAction","FeeQuote","HeldAs","KindShown","LawKey","LawShown","MoveIllegal","NoReplyOwed","NothingChanged","NothingThere","OverrideGround","OverrideShown","PositionMalformed","PressTerms","PressureShown","PromiseKind","PromiseShown","PromiseUnknown","ReceivedStage","RegistrationRefused","ReplyOutcome","Resolution","ResponseRecorded","ResponseShown","SaidBy","Seeks","SentStage","TierShown","WhoseMove","Wording","Written"];
export const PASS_V=["ACTION_ID","ACTION_PAGE_MAX","ENTRY_ID","actionOf","actionsChangedAfter","actionsExpungedUnderHold","actionsHeld","actionsNaming","claimStands","correspondence","deedsOf","entriesOf","entryOf","linkedTo","mayGoOut","placeOf","projectActions","responsesAfter","responsesOf","sightOf","toldOfAction"];
export function A(){setPiece("A");
for(const n of [...PASS_T,"HeldActions","HeldActionsWriter","ActionWordsAsked","OwnActionKind","ActionSays"])from(KEEP,n);
from("@civicsmith/kernel-store","HoldAnswer","OwnerRebuild","GroundIncomplete");from("@civicsmith/substrate-calendar","Calendar");from("@civicsmith/slice-project-stances","ProjectStances");from("@civicsmith/kernel-ops","OffendingItems");
const HELD={code:["ActionShown","ActionHeld"]};
const head=`
The contract of \`slice/action\`: what the team does toward an office, the press, an organization or an audience, as its members do it. A member starts an action, says whom it speaks to, what it asks, what it rests on, under which laws and with how much legal risk; changes and moves it; and records what was sent, what came back and what never came.

Nothing here sends anything. A member sends by the venue's own means and records that they did; recording what happened is never refused for what it was. Nothing rates an ending, a reply or an office. The text of what is sent is \`slice/filings\`', pressing an office through stages \`slice/escalation\`'s, and choosing among options \`slice/plans\`'.

The actions are kept by \`slice/action-keeping\`, beneath, which writes them, says who sees each and how each stands, and is given to no other package: what others take of it is passed on here. The dates an action runs under, its page and the lists are \`slice/action-dates\`'; litigation holds, and pressure that came outside any action, are \`slice/litigation-holds\`'. Both stand above, and this package knows neither but by a slot. It lives in the meaning scope.

Rule: who may act. Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member who holds contribute, sees the action as \`sees\` (\`sightOf\`: never one let in by a published case) and, for an action made in a project, has joined it (\`gate\` of \`slice/project-stances\`, asked again in the transaction that writes). None admits a caller with no credential.

Rule: how an act is written. It reads and judges, waits for what must be waited for, and then in one transaction reads again without waiting and writes by the one way there is (\`slice/action-keeping\`). So of two members' acts on one action each that only records lands, and of two that change what it says the second is refused, \`action_moved\`; what a determination allowed as the member looked is judged again as it is written; and an entry that somebody took back meanwhile is \`entry_unknown\`.

Rule: what an act within another package's transaction does. An item that takes a \`Transaction\` joins the one its caller has open in the meaning scope, on the context of a member's own act there. It judges everything the op of the same act would, waits for nothing, and either writes all of it or refuses having written nothing. The caller's act is then refused with that code, its transaction undone, so that nothing lands in any of the packages; and what its own op would have refused before, such as who may act, is judged here too.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an action, an entry, a date and a document by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) which part of what was given is wrong (\`field\`), a text's length and its bound (\`size\`, \`bound\`), how many were given and how many may be, and what may be done instead (\`ground\`). What a package beneath told of its own refusal is passed on whole.`;
const b=[];const p=(...x)=>b.push(...x);
p(H("binding"),
S("ACTION_PACKAGE",{doc:"What action declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. Its one table says how far it has come with tying replies to steps. It is worked out from the actions, and leaves with no copy."},"the tables of actions are the keeper's"),
S("ACTION_READINGS"),
S("Actions",{doc:"Action's handle, given by the composition root to the packages that depend on it. It is a reading hold of `slice/action-keeping` too, so that every item passed on from there takes it."},{code:["Branded<object, \"Actions\">",'HeldActions & { readonly acts: Branded<object, "Actions"> }']},"one handle for both, so that no user takes a second"),
S("ActionStart",{doc:"What action is given at startup: the two holds of `slice/action-keeping`, which writes for no other; its store handle; its holds on ops, the record, the scheduler and items, bound with `ACTION_ITEMS`; its hold on questions it opens; the handles it judges by; authority's readers; the active profiles read as one; the team's jurisdiction, in whose zone the day of an act is read; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness."},
{code:["  readonly store","  readonly held: HeldActions;\n  readonly writing: HeldActionsWriter;\n  readonly store"]},{code:["  readonly work: WorkHold;\n",""]},{code:["  readonly docket: Docket;\n",""]},{code:["  readonly time: Time;\n","  readonly calendar: Calendar;\n"]},{code:["  readonly obligations: Obligations;\n  readonly cases: CaseReader;\n  readonly caseDrafts: CaseDrafts;\n",""]},{code:["  readonly owners: ProjectReader;\n  readonly custody: CustodyReader;\n",""]},{code:["  readonly counselMatter: CounselMatterReader;\n",""]},{code:["  readonly demandKinds: DemandKindReader;\n","  readonly whole: () => CallContext;\n"]},{code:["  readonly position: PositionReader;\n  readonly joined: JoinedReader;\n","  readonly stances: ProjectStances;\n"]},"what each piece asks; C16 (a); calendar for a flow's stages; the gate judges a caller's place"),
S("ActionConsumer",{code:[`  /** Notes once that a pending entry's date passed, waking at the earliest that will. It decides nothing: whether an
   *  entry is overdue is worked out at each read. */
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  | "action-dates"
  /** Ties what came back to a records request to the step it was started for, again until \`slice/steps\` answers. */`,`  /** Ties what came back to a records request to the step it was started for, again until \`slice/steps\` answers, or
   *  gives up where that step is gone; and withdraws the tie (\`productWithdrawn\`) once the reply is taken back. */`]},{code:[`  | "action-step-products"
  /** Reads what was expunged under a hold, from each source registered, and what the docket marked as pressure, and
   *  keeps what is owed of telling it. */
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  | "action-holds";`,'  "action-step-products";']},"the other two are the packages' above; C11"),
S("startActions",{doc:"Takes what action is given; registers its consumer and the producer of `ACTION_ITEMS`; provides every op declared below; and returns the handle, or refuses. Called once by the composition root, at startup, after `startActionKeeping`."},{uncite:"gvzb94"},{code:[" | StandingCheckMismatch",""]},"what the keeper registers it registers itself"),
N("actionRebuild",["j69h1r"],"Takes the handle, and returns what action does over its own rows once a team's copy is put back: the tying of replies to steps starts anew, which ties nothing twice.","export declare const actionRebuild: (actions: Actions) => OwnerRebuild;"),
S("BasisMovedCode"),
S("ACTION_ITEMS",{doc:"The kind of item action puts before members, for the composition root to bind to the catalog: a Status for an action under way whose basis moved, to whoever is told of it (`toldOfAction`), of those who may see what moved. It leaves by `changeAction`, `changeWithReason` or `moveAction`, or by itself once the determination reads as it did. Nothing is sent outside the queue."},...["4vgeqc","m9b3rh","xenz0n","dt26kx","sfza3r","7vkb7r","5qbxm3","fvhdxe"].map(k=>({uncite:k})),{code:["  ItemKind<DatePassedCode>,\n  ItemKind<ActionReminderCode>,\n",""]},{code:["  ItemKind<HoldUnsaidCode>,\n  ItemKind<HoldToldCode>,\n  ItemKind<MemberLeftCode>,\n",""]},"divided among the packages that raise each"));
p(H("shared by the acts"),
S("ACTION_TEXT_MAX"),S("ACTION_MAX"),
S("TooMany",["the detail names which.","facts name which (`field`), and of a bound how many were given and how many may be (`size`, `bound`)."],"facts"),
S("TextMalformed",["It is never cut.","It is never cut; facts name the text (`field`) and, for one too long, its length and its bound (`size`, `bound`)."],"facts"),
S("DayMalformed"),
S("ActRefused",{code:["type ActRefused","export type ActRefused"]},"the packages above refuse by it"),
S("HeldAsAsked"),S("DocumentUnknown"));
p(H("whom it speaks to"),S("AddresseeAsked"),S("AddresseeRefused"),
N("judgeAddressee",["01a54q","dw24zk"],"Takes the handle, the call's context and an addressee as a member states it, and returns that an action may be addressed so, or refuses as `createAction` would. It answers at once.",`export declare const judgeAddressee: (
  actions: Actions,
  ctx: CallContext,
  to: AddresseeAsked,
) => Outcome<true, AddresseeRefused | EntityUnknown | TextMalformed>;`),
S("OfficeSuggested"),S("suggestOffices",["none says that the record names none.","none says that the record names none. For an office since corrected, the one the record reads in its place is given."],"substrate/organisations' correction of an office"));
p(H("its kind and its laws"),S("KindUnknown"),S("actionKinds"),S("LawAsked"),S("LevelUnknown"));
p(H("what it rests on"),S("BasisAsked"),S("BasisRefused"),S("OverrideGroundAsked"),S("OverrideAsked"),
S("BreachUngrounded",["no ground is given; the detail names the two grounds.","no ground is given; facts name the two grounds (`ground`)."],"facts"),S("BreachNeedsOffice"));
p(H("starting one"),S("SeeksAsked"),S("ActionAsked"),S("StatedRefused"),
N("judgeStated",["c1m51v","jehzrp"],"Takes the handle, the call's context and what an action states, and returns what starting it would come to, before anything is written: every code it would be refused with, not the first alone; its kind, or `null`; how each thing it rests on stands; what everything prepared from it would disclose; and the actions under way with the same office that the call may see. It answers at once, and is the one judge of what an action states: `createAction` and `createFor` go by it, and `beforeStarting` of `slice/action-dates` shows it.",`export declare const judgeStated: (
  actions: Actions,
  ctx: CallContext,
  states: ActionAsked,
) => Outcome<
  {
    readonly refusedFor: readonly StatedRefused[];
    readonly kind: KindShown | null;
    readonly rests: readonly BasisShown[];
    readonly discloses: readonly DisclosureHeld[];
    readonly openWithOffice: readonly ActionId[];
  },
  ActionUnknown | PositionCode | TextMalformed
>;`),
S("createAction",HELD,"C8"));
p(H("changing what it says"),
S("ActionChange",{code:[`readonly terms: {
        readonly record: "on_record" | "background" | "off_record";
        readonly embargoUntil: string | null;
        readonly releaseAt: string | null;
      } | null;`,"readonly terms: PressTerms | null;"]},"the terms are the keeper's type"),
S("NotForThisKind"),S("ContactUnknown"),S("changeAction",HELD,"C8"),S("ReasonedChange",["their silence is never recorded as a refusal to answer.","their silence is never recorded as a refusal to answer; and once said of an action whose last sending nobody answered, it awaits the reply."],"C10 (a)"),
S("LawCited",["the detail names the date.","the items name the date. While that can't be told, a law on the list reads as cited, and the items name none."],"the slot below"),
S("changeWithReason",HELD,"C8"));
p(H("moving it"),S("MoveAsked"),S("moveAction",HELD,["Ending it leaves its dates as they stand,","Ending it leaves its dates (`slice/action-dates`) as they stand,"],"C8"));
p(H("what was sent, what came back"),S("StageRefused"),
S("ReceiptAsked"),
S("SentAsked",{doc:"What a sending states, unchecked: the action; the day or moment it was sent; by what means; what was sent; its stage, or `null`; the member who spoke or signed for the team, or `null`; the entry it answers, or `null`; and when it was received, where the member knows, else `null`. The date the next stage is due by is stated beside it, to `recordSent` of `slice/action-dates`, by which a member records a sending."},{cite:"30y5b7"},{code:["  readonly next: ClockAsked | null;\n",""]},"the date is another package's; the fields were told at `recordSent`"),
N("LetterRefused",[],"Why a sending is refused.",`export type LetterRefused = DocumentUnknown | EntryHeld | EntryUnknown | StageRefused | ContactUnknown | DayMalformed;`),
N("entryIn",["1j8n2m","edrpre"],"Takes the handle, an open transaction, the context of a member's own act and what a sending states, and records that a member sent it, with its receipt where they know it (rule: what an act within another package's transaction does). It moves an action that has not ended to `awaiting` where a member said that a reply is owed; else the first moves it to `active`. Nothing refuses it for what was sent or to whom: it happened. It is the one way a sending is recorded: `recordSent` and `recordSentFor` of `slice/action-dates` write by it, with the date of the next stage in the same commit.",`export declare const entryIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: SentAsked,
) => Outcome<EntryShown, ActRefused | LetterRefused, OffendingItems>;`),
S("StatusUnknown"),S("AmountMalformed"),S("SaidByAsked"),S("PressureAsked"),
S("ReceivedAsked",["a fee quoted, or `null`; whether it is pressure; and the date of the next stage, or `null`.","a fee quoted, or `null`; and whether it is pressure. The date of the next stage is stated beside it, to `recordReceived` of `slice/action-dates`, by which a member records a reply."],{uncite:"wg6f63"},{code:["  readonly next: ClockAsked | null;\n",""]},"the date is another package's"),
S("DocumentMissing"),
N("ReplyRefused",[],"Why a reply is refused.",`export type ReplyRefused =
  | DocumentUnknown
  | DocumentMissing
  | EntityUnknown
  | EntryHeld
  | EntryUnknown
  | StageRefused
  | StatusUnknown
  | AmountMalformed
  | DayMalformed;`),
N("receivedIn",["j7jxx2","zs5006","5x14zt","mqv3vn"],"Takes the handle, an open transaction, the context of a member's own act and what came back, and records it as evidence, whoever said it and wherever it was found (rule: what an act within another package's transaction does). One by whoever the action is addressed to, answering the last sending, moves it from `awaiting` to `active`; an action that has ended stays so until a member moves it. It changes no option, and moves no finding: it is told to whoever re-examines (`responsesAfter`), and a member cites it, opens a question of it, or puts it on a case's docket by `fileToDocket` of `slice/docket`, an act of its own, since of a letter that came more than one way the member is asked which arrival it was, and recording a reply is never refused for that. It is the one way a reply is recorded: `recordReceived` of `slice/action-dates` writes by it.",`export declare const receivedIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: ReceivedAsked,
) => Outcome<EntryShown, ActRefused | ReplyRefused, OffendingItems>;`),
S("recordNoResponse",{code:["EntryUnknown | NoReplyOwed","EntryUnknown | NoReplyOwed | AnsweredAlready"]},["that anything was broken.","that anything was broken, and moves nothing: the action awaits until a member moves it, or a reply comes after all, and both then stand."],"C10 (b), T1"),
S("recordReceipt"),
S("takeBackEntry",["nothing published says it, and the dated entry it carries, or the day it states for the other side, reads `taken_back`.","nothing published says it; a date it carries, or one it states for the other side, reads `taken_back` (`slice/action-dates`); a text recorded as sent by it is unsent again (`slice/filings`); a mark of pressure on it asks for no litigation hold any more; and a reply is the product of the step it was tied to no longer, once `action-step-products` has run. What a member opened from it, a question, a project or a docket filing, stays."],{cite:"tbh9sh"},"C11, T2"),
S("ClaimAsked"),S("NotAReplyToComment"),S("ClaimUnknown"),S("layOutReply"),S("sayNotQuotable"),S("ArisenAsked"),S("linkArisen"),
S("askFromAction",["Takes an action with one entry of it or `null`, or pressure recorded outside any action, the words","Takes an action with one entry of it or `null`, the words"],["linked to the entry or the pressure, in one commit.","linked to the entry, in one commit."],["It is how silence past a date, a reply that may break a norm itself, or pressure becomes something to look into.","It is how silence past a date, a reply that may break a norm itself, or a reply that is pressure becomes something to look into. Of pressure recorded outside any action the same is asked by `askFromPressure` of `slice/litigation-holds`."],{code:["{ readonly action: string; readonly entry: string | null } | { readonly pressure: string }","{ readonly action: string; readonly entry: string | null }"]},{code:[" | PressureUnknown",""]},"the arm of pressure is the holds'"),
S("markPressure",{rename:"markReplyPressure"},["Takes a reply, or pressure recorded outside any action, and the kind","Takes a reply and the kind"],["What came stays evidence as it was; one recorded outside any action is listed as pressure no more while it is said to be none, and may be marked again.","What came stays evidence as it was. Pressure recorded outside any action is marked by `markRecordedPressure` of `slice/litigation-holds`, and a docket's filing by `markPressure` of `slice/docket`."],{code:["readonly on: { readonly entry: string } | { readonly pressure: string };","readonly entry: string;"]},{code:[" | PressureUnknown",""]},"each marks its own; the docket has an op of the name"));
p(H("what the team promised"),S("recordPromise"),S("endPromise"));
p(H("removing what may not be held"),S("DemandKindUnlisted"),
N("WordsCopied",["9vk4q9","7jqj2r"],"Empties, for good, every file of one package that carries words those acts wrote, as an approved text does that prints an override's reason or a stake: on the ground given, as the act of the member whose context it is given, each file's own litigation hold asked by that package. What is gone already it passes over. A refusal names what is held.",`export type WordsCopied = (
  ctx: CallContext,
  acts: readonly ActionActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;`),
N("registerWordsCopied",["9vk4q9"],"Takes the handle, a package's name and what empties its copies, and registers it: `slice/filings`', whose approved files print words of an action. A package that copies such words elsewhere judges, in the transaction that makes the copy, that they are still held (`actionOf`).",`export declare const registerWordsCopied: (
  actions: Actions,
  name: string,
  empty: WordsCopied,
) => Outcome<true, SlotFilled>;`),
N("copiesEmptied",["9vk4q9","p5p0rd"],"Takes the handle, the context of a member's own act of expunging, and words of one action, and has every package registered empty its copies of them, one after another; or refuses with the first that refuses. It is asked before anything is removed here, and once more after, for a copy made between the two: so words are never gone from the action while an approved file still prints them, but where a stop falls between, and the act repeated then goes on where it was. It is for `slice/action-dates`, whose `expungeFromAction` is the act.",`export declare const copiesEmptied: (
  actions: Actions,
  ctx: CallContext,
  asked: ActionWordsAsked,
) => Promise<Outcome<true, NothingThere | HoldInPlace | HoldUnknown, OffendingItems>>;`),
N("expungeActionWords",["2tmbhk","d5kpaf","5qbxm3"],"Takes the handle, an open transaction, the context of a member's own act, words of one action, and what the litigation hold's check answered of that action, and removes them for good, as `expungeFromAction` of `slice/action-dates` says, in the commit in which that removes its own; or refuses, having written nothing. What is gone already is passed over. Rung: terminal.",`export declare const expungeActionWords: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  asked: ActionWordsAsked,
  hold: HoldAnswer,
) => Outcome<true, NothingThere | GroundIncomplete | HoldInPlace | HoldUnknown, OffendingItems>;`));
p(H("for the packages above"),
S("createFor",["and starts it as `createAction` does, so that the option and its action land together.","and starts it as `createAction` does, so that the option and its action land together (rule: what an act within another package's transaction does)."],"the rule of the head"),
N("ChangeIn",["b386fv"],"What `changeIn` makes of an action: any one change a member makes with or without a reason, or how a reply bears on each claim.",`export type ChangeIn =
  | ActionChange
  | ReasonedChange
  | { readonly set: "layout"; readonly entry: string; readonly claims: readonly ClaimAsked[] };`),
N("changeIn",["343836","b386fv"],"Takes the handle, an open transaction, the context of a member's own act, an action, how it read, one change and the member's reason, or `null` for a change that needs none, and makes it as `changeAction`, `changeWithReason` or `layOutReply` would (rule: what an act within another package's transaction does), so that a proposal is marked taken up in the commit that carries it out. It is for `slice/action-dates`.",`export declare const changeIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly action: string;
    readonly seen: string;
    readonly change: ChangeIn;
    readonly reason: Wording | null;
  },
) => Outcome<
  ActionHeld,
  | ActRefused
  | ActionMoved
  | NothingChanged
  | NotForThisKind
  | ContactUnknown
  | EntityUnknown
  | AddresseeRefused
  | AddresseeFixed
  | BasisRefused
  | BreachUngrounded
  | BreachNeedsOffice
  | ProgressionUnknown
  | StageUnknown
  | LevelUnknown
  | NormUnknown
  | LawCited
  | DayMalformed
  | EntryUnknown
  | NotAReplyToComment
  | ClaimUnknown
  | TooMany,
  OffendingItems
>;`),
S("linkMatter"));
p(H("a slot a higher package fills"),S("SlotFilled"),
N("LawCites",["70tr0q"],"Answers which dates of an action cite a law of its list, by their ids, a date taken back among them as long as it is kept; none where none does; or `null` where that can't be told. It is asked in the transaction that takes the law off, waits for nothing, and is shown to whoever sees the action.",`export type LawCites = (action: ActionId, law: LawKey) => readonly Id<string>[] | null;`),
N("registerLawCites",["70tr0q"],"Takes the handle and the reader of the package that keeps the dates, and registers it; there is one, `slice/action-dates`'. Until it is, and while it can't tell, a law on the list reads as cited, and is not taken off.","export declare const registerLawCites: (actions: Actions, cites: LawCites) => Outcome<true, SlotFilled>;"));
p(H("a reader the root hands on"),S("actionKindReader"));
return build("slice-action.ts",head,b,{[KEEP]:{types:PASS_T,values:PASS_V}})}
