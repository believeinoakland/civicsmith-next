import {S,N,H,from,build,setPiece,cite} from "./lib.mjs";
export function K(){setPiece("K");
from("@civicsmith/intake-withholding","RestingReader");from("@civicsmith/kernel-store","HoldAnswer","OwnerRebuild","GroundIncomplete");
from("@civicsmith/slice-project-stances","OpenedReader");from("@civicsmith/kernel-ops","OffendingItems");from("@civicsmith/slice-aspirations","PursuitSource");
const HA={code:["actions: Actions","held: HeldActions"]};const HAR={code:["(actions: Actions)","(held: HeldActions)"]};
const head=`
The contract of \`slice/action-keeping\`: a team's actions as they are held, and the one way to write them. What an action says, to whom and on what basis; how it stands; every letter that went out and came back; what the team promised; and its history. This package keeps them, says who sees each and what follows from what is held, and answers the packages beneath that ask what the team sent.

It decides nothing and asks no member for anything: its ops only read. What an action may say, and what a member records, is judged by \`slice/action\`, which alone is given the hold that writes, and which passes on to everybody else what they take of this package. An action's dates and its page are \`slice/action-dates\`'; litigation holds are \`slice/litigation-holds\`'. This package knows neither. It lives in the meaning scope.

An action made in a project is seen by those who may see that project's thinking; one made in none, by every member. To any other call it answers exactly as one that does not exist, with its entries, and it is left out of every list, count and refusal. A member invited to the project who has not joined sees its actions in the short form of \`projectActions\` alone. Whoever sees an action and may not see something it names is told that something is withheld, and not what or how many.

Rule: who sees an action. \`sightOf\` is the one judge, and every other item that takes a context answers by it.

| The call | It answers | What that opens |
|---|---|---|
| may see the project's thinking, or the action is of no project | \`sees\` | every look; and an act, if the member may make it |
| is a member's session let in by a published case (\`registerOpened\`) | \`opened\` | looks alone, what would tell of a source being withheld; no act of this or any package above |
| anything else, or that can't be told | \`null\` | nothing: \`action_unknown\` |

Rule: how an action stands. Its state is worked out from what was recorded, in the order it was recorded, and written in the commit that changes it. No other package works it out.

| What is recorded | From | To |
|---|---|---|
| something sent, a reply being owed | \`planned\`, \`active\`, \`awaiting\` | \`awaiting\` |
| something sent, no reply owed or nobody having said | \`planned\` | \`active\` |
| that a reply is owed, the last sending being unanswered | \`active\` | \`awaiting\` |
| that none is owed | \`awaiting\` | \`active\` |
| the addressee's own reply to the last sending | \`awaiting\` | \`active\` |
| a member's move | \`planned\`, \`active\`, \`awaiting\` | \`active\`, \`awaiting\`, \`resolved\` or \`abandoned\`, never where it stands |
| a member's move | \`resolved\`, \`abandoned\` | \`active\` alone; what is recorded from then on counts from there |
| an entry taken back, the action not having ended | any | what the entries left and the moves since come to; \`planned\` where nothing sent is left and no member moved it |
| anything else, a silence among it; or anything but a move once it has ended | any | no change |

Rule: which entries count. One taken back counts for nothing, wherever an item here speaks of what was sent or came; one whose words were expunged still counts. A reply is the addressee's own where \`saidBy\` says so and by nothing else. A reply or a silence answers the sending it names, else the last that was sent before it and counts; and of one sending it is so at any moment that it waits, that it was answered, or that it was recorded as unanswered, a later reply counting before a silence.

Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an action, an entry, a promise and a document by their ids; and as facts (\`RefusalFact\` of \`kernel/ops\`) how the action stands (\`state\`) and what stands in the way (\`why\`).`;
const b=[];const p=(...x)=>b.push(...x);
p(H("binding"),
S("ACTION_PACKAGE",{rename:"ACTION_KEEPING_PACKAGE"},["What action declares","What this package declares"],["Actions, their entries, dates, promises, pressure and holds are exported, each marked with its project; reminders and proposals not yet taken up never are.","Actions, their entries, promises and marks of pressure, and the history leave with a copy of either kind, each marked with its project; the feed's positions and what is worked out from the rest never do. None asks who gave the team something, so none is a source's."],"its own tables, and by item 556 which travel"),
S("ACTION_READINGS",{rename:"ACTION_KEEPING_READINGS"},"its own name"),
S("ACTION_ID"),S("ActionId"),S("ENTRY_ID"),S("EntryId"),S("ActionState"),S("ACTION_TYPES"),
S("ACTION_TEAM_TEXTS",["An entry, a promise, a stake, a reporter's name and the words of a hold are read on their pages alone.","An entry, a promise, a stake and a reporter's name are read on their pages alone."],"holds have a package of their own"),
N("HeldActions",[],"The hold by which held actions are read, and through which what fills this package's slot is registered. `slice/action`'s handle is one, so that whoever is given that reads by it.",'export type HeldActions = Branded<object, "HeldActions">;'),
N("HeldActionsWriter",[],"The hold by which held actions are written. `slice/action` alone is given it.",'export type HeldActionsWriter = Branded<object, "HeldActionsWriter">;'),
N("ActionKeepingStart",["kr2j97"],"What this package is given at startup: its store handle; its holds on ops and on the record, bound with `ACTION_TYPES`; the handles by which it says how what an action names stands; authority's readers; the active profiles read as one; the context of the scheduler's own calls, which sees every project, for what is so and is shown to nobody; the clock and the randomness.",`export type ActionKeepingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly determinations: Determinations;
  readonly steps: Steps;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly counselMatter: CounselMatterReader;
  readonly profiles: JurisdictionReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`),
S("RegistrationRefused"),
N("startActionKeeping",["gvzb94","zvg7vw","trykz1"],"Takes what this package is given; registers with the record its type, the edge kinds `action_basis`, `responds_to` and `references`, an entry as a kind of row, the checks that no action claiming a breach is held without a ground or to anyone but an office, and the project each action names as the reader of its focus; provides the ops below, which admit a member's session and the assistant; and returns the two holds, or refuses. Called once by the composition root, at startup, before `slice/action` starts.\n\nWhat an action rests on is an edge of its own bundle, and so is which request a reply or a silence answers. What arose from a reply is a row here, read from both ends, since only the owner of the project, the question or the matter could write an edge on it.",`export declare const startActionKeeping: (
  start: ActionKeepingStart,
) => Outcome<
  { readonly held: HeldActions; readonly writing: HeldActionsWriter },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`),
N("actionKeepingRebuild",["j69h1r"],"Takes the hold, and returns what this package does over its own rows once a team's copy is put back: the feeds go on past the last position given, and what is worked out from the entries is made again. Every action, entry, promise and act is as it was. It is put back before `slice/action`.","export declare const actionKeepingRebuild: (held: HeldActions) => OwnerRebuild;"),
S("ACTION_PAGE_MAX"),S("ActionPage"),S("PositionMalformed"));
p(H("words, acts and what is not there"),
S("Wording"),S("ActionActId"),S("Written"),S("ActionUnknown"),S("ActionSeen",["an act that puts something in the place of what stood.","an act that puts something in the place of what stood. An entry, a date or a promise recorded since changes it only where the state or a layout changed with it."],"design §4: which change moves the stamp"),
S("ActionMoved"),S("EntryUnknown"),S("PromiseUnknown"),S("HeldAs"),
N("AsWritten",[],"Something shown, as a member has just written it: each text of it with its words and the mark of the draft it began as, in place of the act that wrote it.",`export type AsWritten<T> = T extends Written
  ? Wording
  : T extends string | number | boolean | null
    ? T
    : T extends readonly (infer Each)[]
      ? readonly AsWritten<Each>[]
      : { readonly [Part in keyof T]: AsWritten<T[Part]> };`));
p(H("what an action says"),
S("Addressee"),S("ActionKind"),
S("KindShown"),
N("kindNow",["3c0nw4","bdt86h"],"Takes the hold and a kind's key, and returns what the product or the active profiles say of it now: what a member is shown; the stages a law gives it, and its words for how a request stands, by key, each `null` where the profile is silent; or `null` for a kind that neither has. An action whose kind is listed no more is read all the same, with its tier and its stages undetermined. Nothing else compares a kind's word, `records_request` included.",`export declare const kindNow: (
  held: HeldActions,
  kind: string,
) => (KindShown & {
  readonly own: OwnActionKind | null;
  readonly stages: readonly string[] | null;
  readonly statuses: readonly string[] | null;
}) | null;`),
S("OwnActionKind"),
S("TierShown"),S("LawKey"),S("LawShown"),
N("BasisKept",["gvzb94"],"One thing an action rests on or advances, as it is kept.",`export type BasisKept = {
  readonly on:
    | { readonly determination: DeterminationId }
    | { readonly success: SuccessId }
    | { readonly question: QuestionId }
    | { readonly document: InformationId };
  readonly as: "rests_on" | "advances";
};`),
S("BasisShown"),S("OverrideGround"),S("OverrideShown"),
N("DisclosureHeld",["mdja54","pqeqn9","hy2tqr"],"What everything prepared from an action says of what it rests on, as far as it can be answered at once: the ground and reason of an override, for as long as the action claims the breach, a determination made since or not; that a finding was checked for publication on a day and is not yet published; or that a determination rests on another team's finding, by the determination alone. Whose that is, and their stake, is told by `Disclosure` of `slice/action-dates`. Published findings of the team's own add none.",`export type DisclosureHeld =
  | ({ readonly discloses: "override" } & OverrideShown)
  | { readonly discloses: "checked_not_published"; readonly checkedAt: Instant }
  | { readonly discloses: "another_team"; readonly determination: DeterminationId };`),
S("Seeks"),
N("PressTerms",["0zcpjb"],"The terms of a press action: whether it is on the record; until when it is held back; and when it may be released; each day `null` for none.",`export type PressTerms = {
  readonly record: "on_record" | "background" | "off_record";
  readonly embargoUntil: string | null;
  readonly releaseAt: string | null;
};`),
S("Resolution"),S("PromiseKind"),S("PromiseShown"),S("WhoseMove",["Whose move it is: the team's; the other side's; or nobody's, once it has ended.","Whose move it is, by the state alone: the team's, while it is planned or active; the other side's, while a reply is awaited; or nobody's, once it has ended."],"T1: whose move goes by the state"),
N("ActionBrief",["mydh7q","e2accy","9egx2d"],"An action as a list has it, but for its dates and holds: its id; its project, or `null`; its kind and name; whom it speaks to; how it stands and whose move it is; how it was resolved, or `null`; its risk; whether it is confidential; whether something it rests on, that the call may see, is undetermined, superseded or no longer finds a breach the action claims, of anything else `withheld` alone being said; whether any part is withheld; and who started it, and when.",`export type ActionBrief = {
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly kind: ActionKind;
  readonly name: Written;
  readonly to: Addressee;
  readonly state: ActionState;
  readonly move: WhoseMove;
  readonly resolution: Resolution | null;
  readonly tier: TierShown;
  readonly confidential: boolean;
  readonly basisMoved: boolean;
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};`),
N("ActionHeld",["xh9rrm","mdja54","kcwkwe"],"An action whole, but for its dates and holds, which \`slice/action-dates\` and \`slice/litigation-holds\` keep: what a list shows; what it asks; whom it copies, its partners, its contact and its press terms; its laws; what it rests on; whether it claims a breach, with the override or `null`; what everything prepared from it discloses; for a kind that thanks, whether it rests on a compliant determination, a success record or only what was promised; what a records request seeks; whether a reply is owed, `null` until a member says; its stake; the action it follows and those that follow it; the step it was started for; the plan and option it came from; its promises; what came of it, in words; and how it read. All of it is answered at once, as the call may see it.",`export type ActionHeld = ActionBrief & {
  readonly asks: Written | null;
  readonly copied: readonly EntityId[];
  readonly partners: readonly { readonly role: Written; readonly of: EntityId }[];
  readonly contact: Actor | null;
  readonly press: PressTerms | null;
  readonly laws: readonly LawShown[];
  readonly rests: readonly BasisShown[];
  readonly claimsBreach: boolean;
  readonly override: OverrideShown | null;
  readonly discloses: readonly DisclosureHeld[];
  readonly thanksFor: "compliant" | "success" | "promise_only" | null;
  readonly seeks: readonly Seeks[];
  readonly replyOwed: boolean | null;
  readonly stake: Written | null;
  readonly follows: { readonly action: ActionId; readonly entry: EntryId | null } | null;
  readonly followedBy: readonly ActionId[];
  readonly step: StepId | null;
  readonly from: { readonly plan: Id<string>; readonly option: string } | null;
  readonly promises: readonly PromiseShown[];
  readonly outcome: Written | null;
  readonly seen: ActionSeen;
};`));
p(H("what was sent, what came back"),
S("SentStage"),S("ReceivedStage"),S("ReplyOutcome"),S("DecidedAsked"),S("FeeQuote"),S("SaidBy"),S("Bearing"),S("PressureShown"),S("EntryIs"),
S("EntryShown",["`next` is the dated entry it carries. ",""],["`stands` is `false` for one taken back.","Its dates are `slice/action-dates`', which name it. `stands` is `false` for one taken back, and it is then pressure no more."],{code:["  readonly next: ClockId | null;\n",""]},"`next` goes: a date names its letter"),
S("correspondence"),S("ResponseShown"),S("responsesOf"));
p(H("reading an action"),
N("sightOf",["hcfewr","yw3b6b"],"Takes the hold, the call's context and an action's or an entry's id from outside, and returns how the call sees it (rule: who sees an action): `sees`, `opened`, or `null` for one it may not see and one that isn't held, alike. Whoever lets a member act on an action, or on what concerns it, asks for `sees`.",`export declare const sightOf: (held: HeldActions, ctx: CallContext, id: unknown) => "sees" | "opened" | null;`),
S("actionOf",{code:["actions: Actions","held: HeldActions"]},{code:["Outcome<ActionShown,","Outcome<ActionHeld,"]},["returns the action, or refuses.","returns the action without its dates and holds, or refuses."],["so that it may be asked within a transaction.","so that it may be asked within a transaction, and sees what that has written."],"C8: at once"),
N("entryOf",["yw3b6b"],"Takes the hold, the call's context and an entry's id from outside, and returns the entry as `correspondence` shows it, one taken back too, or refuses. It answers at once.","export declare const entryOf: (held: HeldActions, ctx: CallContext, id: unknown) => Outcome<EntryShown, EntryUnknown>;"),
N("entriesOf",["yw3b6b"],"Takes the hold, the call's context and an action, and returns its whole correspondence in the order things happened, those taken back with it, or refuses. It answers at once, so that one can ask within a transaction that no reply came; and what was sent and stands is read off it.",`export declare const entriesOf: (
  held: HeldActions,
  ctx: CallContext,
  action: unknown,
) => Outcome<readonly EntryShown[], ActionUnknown>;`),
N("ActionsBy",["yw3b6b"],"What actions are listed by, each `null` for any: a project, a kind, a state, whose move it is, an office or organization they speak to, something they rest on; and whether only those whose basis moved.",`export type ActionsBy = {
  readonly project: string | null;
  readonly kind: string | null;
  readonly state: ActionState | null;
  readonly move: WhoseMove | null;
  readonly to: string | null;
  readonly restsOn: string | null;
  readonly basisMoved: boolean;
};`),
N("actionsHeld",["yw3b6b","m3nb22"],"Takes the hold, the call's context, what to list by, a position (or `null`) and a limit, and returns the actions the call may see, the newest first, or refuses. To list by something the call may not see answers none, as by an id that names nothing. It answers at once.",`export declare const actionsHeld: (
  held: HeldActions,
  ctx: CallContext,
  by: ActionsBy,
  after: string | null,
  limit: number,
) => Outcome<ActionPage<ActionBrief>, PositionMalformed>;`),
S("ActionOutline"),S("projectActions",["each from the first thing sent under it: none that is confidential","each from the first thing sent under it, while something sent stands: none that is confidential"],"A7: by what stands"),
N("actionsNaming",["zvg7vw","6v3f9w"],"Takes the hold and a document, and returns every action that names it, each with its project or `null`: as what it rests on; or by its correspondence, a receipt and an entry taken back among it, since they stay readable. Internal: it asks no caller, and what it answers is shown to nobody. By it a litigation hold on an action reaches the action's documents.",`export declare const actionsNaming: (
  held: HeldActions,
  document: Id<string>,
) => readonly { readonly action: ActionId; readonly project: Id<string> | null }[];`),
N("placeOf",["zvg7vw"],"Takes the hold and an action's or an entry's id, and returns its action and that one's project, or `null` for an id that names neither. Internal: it asks no caller, and what it answers is shown to nobody.",`export declare const placeOf: (
  held: HeldActions,
  id: Id<string>,
) => { readonly action: ActionId; readonly project: Id<string> | null } | null;`),
N("linkedTo",["dswz3g","j4zh0b"],"Takes the hold and a project, and returns the projects linked to it by a reply either arose from, itself not among them. Internal: it applies no sight, and names hidden projects.","export declare const linkedTo: (held: HeldActions, project: Id<string>) => readonly Id<string>[];"),
N("claimStands",["7tkt9r","5b700g","xqks2a"],"Takes the hold and an action, and returns what carries its claim that a norm was broken, the first that fits: a determination it rests on that stands and finds a breach; the ground of an override; or nothing, `ungrounded`, as after a determination fell, which stops no recording; and `null` for an action that claims none, or isn't held. What it only advances carries nothing. It is the one judge of this, for the start and every change, for what is published, and for `slice/filings`, which approves nothing ungrounded. Internal: it applies no sight.",`export declare const claimStands: (
  held: HeldActions,
  action: Id<string>,
) => "determination" | "override" | "ungrounded" | null;`),
N("mayGoOut",["htx6k7","k8qf1p","mdzrps","7cvd5p"],"Takes the hold and an action, and returns whether anything of it may be in what is published, or told to a member only invited to its project: something sent under it stands, it isn't confidential, and its project is no counsel matter's, which of an action of no project isn't asked. What can't be read is `false`. It is the one judge of this, for the packages above too. Internal: it applies no sight.","export declare const mayGoOut: (held: HeldActions, action: Id<string>) => boolean;"),
N("toldOfAction",["0rc6yv"],"Takes the hold and an action, and returns who is told of what happens to it by itself: its contact, else whoever started it, while they are active and may still see it; else its project's active owners; or `all_who_see`, for one of no project whose contact and starter have left. Internal: it applies no sight.",'export declare const toldOfAction: (held: HeldActions, action: ActionId) => readonly Actor[] | "all_who_see";'));
p(H("writing an action"),
N("ActionSays",["343836"],"What an action says, as it is kept: what a member stated, judged already by whoever writes it. A law that keeps its key is the one that stands under it, and one without is given a key.",`export type ActionSays = AsWritten<
  Pick<ActionHeld, "name" | "asks" | "copied" | "partners" | "contact" | "press" | "confidential" | "stake">
> & {
  readonly to: AsWritten<Exclude<Addressee, { readonly is: "office" }>> | { readonly is: "office"; readonly office: EntityId };
  readonly laws: readonly (AsWritten<Omit<LawShown, "law">> & { readonly law: LawKey | null })[];
  readonly rests: readonly BasisKept[];
  readonly claimsBreach: boolean;
  readonly override: AsWritten<Pick<OverrideShown, "ground" | "reason">> | null;
  readonly tier: RiskTier;
  readonly seeks: readonly Seeks[];
  readonly replyOwed: boolean | null;
};`),
N("ActionOpening",["mydh7q","99rc80"],"An action to be made: its project, or `null`; its kind; what it says; the action, and the reply, it follows, or `null`; the step it is for, or `null`; and the plan and option it is started from, or `null`.",`export type ActionOpening = Pick<ActionHeld, "project" | "kind" | "follows" | "step" | "from"> & {
  readonly says: ActionSays;
};`),
N("openAction",["59z3wa"],"Takes the writing hold, the open transaction of the act, which it joins, the act's context and the action to be made, and makes it, `planned`, with its edges, its line in the history and in the feed. It is the one way to make one, and is undone with the caller's transaction. It waits for nothing.","export declare const openAction: (writing: HeldActionsWriter, tx: Transaction, ctx: CallContext, opening: ActionOpening) => ActionHeld;"),
N("EntryKept",["1j8n2m","jz96b0"],"An entry to be recorded, judged already by whoever writes it: every part `null` that is not of its kind. `answers` as `null` is the last sending that counts.",`export type EntryKept = AsWritten<
  Pick<
    EntryShown,
    | "is"
    | "at"
    | "by"
    | "held"
    | "note"
    | "stage"
    | "answers"
    | "spokenBy"
    | "receipt"
    | "saidBy"
    | "came"
    | "decided"
    | "fee"
  >
> & { readonly pressure: AsWritten<Pick<PressureShown, "kind" | "note">> | null };`),
N("ActionWrite",["343836","5sa174"],`One thing to be written of an action that is held. What each comes to beside its own rows, its line in the history and in the feed:

| It writes | What else follows in the same commit | Refused |
|---|---|---|
| \`says\`: other words for the parts given, by the one act named by \`set\`, with why where the act needs it | the state, where \`replyOwed\` changed (rule: how an action stands) | \`action_moved\`; \`addressee_fixed\`; \`nothing_changed\`, of an act with a reason |
| \`move\`: where a member moves it, with why; for an end, the resolution and what came of it | nothing: the items of its passed dates and of its basis are judged by the state as they are read | \`action_moved\`; \`move_illegal\` |
| \`entry\`: a letter, a reply or a silence | the state; the first thing sent fixes whom it is addressed to | \`entry_held\`; \`entry_unknown\`, where the entry it answers was taken back; of a silence \`no_reply_owed\`, \`answered_already\` |
| \`receipt\`: when a sending was received or served, in place of any before | nothing | \`entry_unknown\` |
| \`take_back\`: that an entry was recorded by mistake | the state; its layout, its mark of pressure and what it said of quoting count no more; where nothing sent is left the action may be addressed anew. What arose from it stays | \`entry_unknown\` |
| \`layout\`: how a reply bears on each claim, in place of any before | nothing | \`action_moved\`; \`entry_unknown\` |
| \`not_quotable\`, \`pressure\`, \`arisen\`: what a reply says of quoting; what pressure it is, or that it is none; what arose from it | nothing | \`entry_unknown\` |
| \`promise\`, \`promise_ended\` | nothing | \`promise_unknown\` |

An entry taken back, or of another action, is \`entry_unknown\` to each of these.`,`export type ActionWrite =
  | {
      readonly write: "says";
      readonly set: ActionField;
      readonly says: Partial<ActionSays>;
      readonly seen: ActionSeen;
      readonly why: Wording | null;
    }
  | {
      readonly write: "move";
      readonly to: Exclude<ActionState, "planned">;
      readonly as: Resolution | null;
      readonly outcome: Wording | null;
      readonly seen: ActionSeen;
      readonly why: Wording;
    }
  | { readonly write: "entry"; readonly entry: EntryKept }
  | {
      readonly write: "receipt";
      readonly entry: EntryId;
      readonly receipt: Exclude<EntryKept["receipt"], null>;
    }
  | { readonly write: "take_back"; readonly entry: EntryId; readonly why: Wording }
  | {
      readonly write: "layout";
      readonly entry: EntryId;
      readonly claims: AsWritten<Exclude<EntryShown["claims"], null>>;
      readonly seen: ActionSeen;
    }
  | { readonly write: "not_quotable"; readonly entry: EntryId; readonly says: string | null }
  | { readonly write: "pressure"; readonly entry: EntryId; readonly pressure: EntryKept["pressure"] }
  | { readonly write: "arisen"; readonly entry: EntryId; readonly arisen: EntryShown["arisen"][number] }
  | { readonly write: "promise"; readonly kind: PromiseKind; readonly says: Wording }
  | { readonly write: "promise_ended"; readonly promise: ActionActId; readonly why: Wording };`),
N("ActionField",[],"The part of an action one act changes.",`export type ActionField =
  | "name"
  | "asks"
  | "to"
  | "copied"
  | "partners"
  | "contact"
  | "press"
  | "seeks"
  | "stake"
  | "rests"
  | "tier"
  | "laws"
  | "claims_breach"
  | "confidential"
  | "reply_owed";`),
S("AddresseeFixed"),S("NothingChanged"),S("MoveIllegal"),
S("EntryHeld",["another entry of the action; the detail names it.","another entry of the action that stands; the items name that entry."],"C10 (c)"),
S("NoReplyOwed"),
N("AnsweredAlready",["5j4vm2"],"The sending was answered, or was recorded as unanswered already, so no silence is recorded of it; the items name the entry that says so.",'export type AnsweredAlready = "answered_already";'),
N("writeAction",["343836","c9dcdt","5sa174"],"Takes the writing hold, the open transaction of the act, which it joins, the act's context, an action the act's member sees, and what to write; and writes it, with all the table at `ActionWrite` gives it, in that one commit; and returns the action as it then stands, the act, and the entry it made, or `null`; or refuses, having written nothing. It is the one way to write an action that is held, and is undone with the caller's transaction. It reads the action again itself, so that two recordings side by side both land and the state is that of both, whichever came first; it judges only what the table names, and waits for nothing. Whether the member may act, and whether what they state may be said, is judged before by `slice/action`.",`export declare const writeAction: (
  writing: HeldActionsWriter,
  tx: Transaction,
  ctx: CallContext,
  action: ActionId,
  write: ActionWrite,
) => Outcome<
  { readonly action: ActionHeld; readonly act: ActionActId; readonly entry: EntryId | null },
  | ActionMoved
  | AddresseeFixed
  | NothingChanged
  | MoveIllegal
  | EntryHeld
  | EntryUnknown
  | NoReplyOwed
  | AnsweredAlready
  | PromiseUnknown,
  OffendingItems
>;`),
S("NothingThere"),
N("ActionWordsAsked",["9vk4q9"],"Which words of one action are to go for good: those that some acts wrote, and those of some entries, whose quoted words and names go with them; on what ground, and why.",`export type ActionWordsAsked = {
  readonly action: ActionId;
  readonly acts: readonly string[];
  readonly entries: readonly string[];
  readonly ground: ExpungeGround;
  readonly reason: string;
};`),
N("expungeHeldWords",["2tmbhk","d5kpaf","5qbxm3","21ce86"],"Takes the writing hold, the open transaction of the act, which it joins, the act's context, the words to go and what the litigation hold's check answered of the action (`askHold`), and removes them wherever this package holds them, the action's earlier versions, its history and what a search finds among it, leaving a tombstone, that something was sent or came, and when; or refuses, having written nothing. What was removed already is passed over, so the act is repeated after an interruption. It is undone with the caller's transaction. Rung: terminal.",`export declare const expungeHeldWords: (
  writing: HeldActionsWriter,
  tx: Transaction,
  ctx: CallContext,
  asked: ActionWordsAsked,
  hold: HoldAnswer,
) => Outcome<true, NothingThere | GroundIncomplete | HoldInPlace | HoldUnknown, OffendingItems>;`));
p(H("what happened"),
N("ActionDeed",["5sa174"],"One act on an action, as its history keeps it here: its id; what was done; by whom; when; the member's words, or `null`; the part it changed, or where it moved the action, or `null`; the entry it concerns, or `null`; and the kind of pressure it marked, `null` for one that said it was none and for any other act. What was done to its dates and holds is their packages' to tell.",`export type ActionDeed = {
  readonly act: ActionActId;
  readonly did:
    | "started"
    | "changed"
    | "moved"
    | "recorded"
    | "receipt_recorded"
    | "taken_back"
    | "reply_laid_out"
    | "linked"
    | "promised"
    | "promise_ended"
    | "pressure_marked"
    | "expunged";
  readonly what: ActionField | ActionState | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly wrote: Written | null;
  readonly entry: EntryId | null;
  readonly pressure: PressureKind | null;
};`),
N("deedsOf",["5sa174"],"Takes the hold, the call's context, an action, the act to read before, or `null` for the latest, and a limit, and returns what was done to it, the newest first, or refuses. It answers at once.",`export declare const deedsOf: (
  held: HeldActions,
  ctx: CallContext,
  action: unknown,
  before: { readonly at: Instant; readonly act: string } | null,
  limit: number,
) => Outcome<readonly ActionDeed[], ActionUnknown>;`),
S("ActionPosition"),
S("ActionChanged",{code:['  readonly did: Exclude<ActionAct["did"], "promised" | "promise_ended">;\n  readonly entry: EntryId | null;\n','  readonly did: ActionDeed["did"];\n  readonly entry: EntryId | null;\n  readonly pressure: PressureKind | null;\n']},["the entry it concerns or `null`, and when.","the entry it concerns or `null`, the kind of pressure marked or `null`, and when. Each is a member's own act."],"its own deeds; the mark's kind for the holds; promises too, by which weeks of work are counted"),
S("actionsChangedAfter",HA,["in order, for `slice/filings`, `slice/escalation` and `slice/plans`.","in order, and `next`, the position to read after: the one given where nothing followed, so that the end is never read as the start. It is for `slice/litigation-holds`, `slice/filings`, `slice/escalation` and `slice/plans`, and for `slice/network`, which counts by it the weeks in which a project's members worked."],{cite:"mdtadz"},"C4; its new users"),
S("ResponseRecorded"),
S("responsesAfter",HA,["one taken back since left out, for `slice/plans`.","one taken back since left out, for `slice/plans`; and `next`, the position to read after: the one given where nothing followed."],"C4"),
N("ExpungedInAction",["5qbxm3"],"Words of an action expunged while a litigation hold covered them, or could not be asked: what the hold was asked of (`over`), which is the action; the project, or `null`; the ground; by whom and when; and never which words.",`export type ExpungedInAction = {
  readonly over: Id<string>;
  readonly project: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};`),
S("actionsExpungedUnderHold",HA,{code:["ReturnType<RemovedUnderHoldSource>","{ readonly removed: readonly ExpungedInAction[]; readonly next: string | null }"]},["returns this package's own expungings that went on under a hold, as `RemovedUnderHoldSource` gives another's.","returns the acts that expunged words here while a hold stood over the action, or could not be asked, in order, each once however many words it took, in the shape `registerRemovedUnderHold` of `slice/litigation-holds` takes; and `next`, the position to read after: the one given where nothing followed."],"C3, C4; written out, since the holds stand above"));
p(H("the slot a higher package fills"),S("SlotFilled"),
S("registerOpened",{code:["actions: Actions","held: HeldActions"]},["every op here that looks admits any member's session to its actions, but for a counsel matter's and a member's own reminders;","every op that looks, here and in the packages above, admits any member's session to its actions (`sightOf` answers `opened`), but for a counsel matter's and a member's own reminders;"],["No act is opened by it.","No act is opened by it, a litigation hold's placing and release among them. Where the reader answers `null` the project is read as closed."],"C6"));
p(H("readers the root hands on"),
S("noneExistsReader",HAR),S("requestsPursued",HAR,["the requests made by projects that pursue an aspiration.","the requests made by projects that pursue an aspiration, those of one instant never parted."],["`slice/understanding`","`slice/aspirations`"],"w11: as PursuitSource now promises"),
S("ownActsReader",HAR),S("actionTimeline",HAR),
S("requestsSent",HAR),S("ownSendingCheck",HAR),
N("actionsResting",["72kdx3"],"Takes the hold, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some projects (`registerRestingReader`): the actions seen by somebody outside those projects that name one of the documents, as `actionsNaming` has it.","export declare const actionsResting: (held: HeldActions) => RestingReader;"));
return build("slice-action-keeping.ts",head,b)}
