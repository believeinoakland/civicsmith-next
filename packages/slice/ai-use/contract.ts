// The contract of `slice/ai-use`: which account serves a piece of work, and what it took. The choice of an account and
// the room held on it; what one call presents and carries; the calls counted, and a provider's trouble; the name a
// member goes by with a provider; exploring put before an account's owners, and their answer; the payer of an AI's own
// looks through documents limited to some projects; what was used and what it cost; and what waits for an account's owners. It calls no AI: `slice/assistant`, through whose one seam every AI call
// passes, asks here before each step and reports after each call. No key and no provider's token ever comes here.
//
// The accounts, how each is connected and set, their limits and their order are `slice/ai-accounts`'s, and which AIs
// there are and may be used is `slice/ai-catalog`'s. The three keep their tables in one store, so one transaction may
// span them.

import type { OwnDoor } from "@civicsmith/fleet-agent";
import type { GatewayProvider, KeyDoorId } from "@civicsmith/fleet-keyholder";
import type { Ability, AiPart, Figure, PartResult } from "@civicsmith/found-ai-gate";
import type {
  KeepAwayUnreadable,
  NotAnAdministrator,
  NotASession,
  PositionCode,
  ProjectId,
  ProjectReader,
  TeamKeptAway,
} from "@civicsmith/kernel-authority";
import type { ForTeam, SealKeyMissing, SecretUnreadable } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  HeadScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  AccountAbsent,
  AccountCode,
  AccountLimit,
  AccountLine,
  AccountOrder,
  AccountOwner,
  AccountStop,
  AccountStopped,
  AiAccount,
  AiAccountId,
  AiAccountsRoot,
  AiUse,
  Amount,
  CallCredential,
  FreeAmount,
  HiddenReader,
  JoinedReader,
  LimitStanding,
  LimitUsed,
  Loan,
  MoneyNotMeasurable,
  NotConnected,
  Opening,
  OpeningFor,
  OpeningGiven,
  RemovedAccount,
  WarningUnaccepted,
} from "@civicsmith/slice-ai-accounts";
import type {
  AdapterSettings,
  AiCatalogRoot,
  AiId,
  AiPlanId,
  AiTestId,
  ArgumentsMalformed,
  CheckStanding,
  Day,
  Estimate,
  KeptAway,
  ListedStanding,
  Metered,
  Money,
  NotOffered,
  PlanTerm,
  Recipient,
  SendToService,
  TermsRead,
  UseTotals,
} from "@civicsmith/slice-ai-catalog";
import { AI_USE_PACKAGE as AI_USE_PACKAGEImpl, OPS } from "./src/declare.ts";
import { AI_USE_ITEMS as AI_USE_ITEMSImpl } from "./src/items.ts";
import { AI_USE_READINGS as AI_USE_READINGSImpl } from "./src/readings.ts";
import { accountsForWork as accountsForWorkImpl, startAiUse as startAiUseImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head scope, its tables and its dependencies. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_USE_PACKAGE: PackageDeclaration<HeadScope> = AI_USE_PACKAGEImpl;

/** What the package's rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AI_USE_READINGS: OwnerReadings = AI_USE_READINGSImpl;

/** This package's hold for the composition root. Held by it alone. */
export type AiUseRoot = Branded<object, "AiUseRoot">;

/** Answers a question's words, or `null` where the call may not see it. The composition root makes it, since the
 *  packages that keep questions stand above this one. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export type QuestionWordsReader = (ctx: CallContext, question: Id<string>) => Promise<string | null>;

/** What starting this package takes: the holds of `slice/ai-catalog` and of `slice/ai-accounts`, whose slot for the use
 *  it fills; its store handle, its holds on ops, the scheduler and items, bound with `AI_USE_ITEMS`; the clock and
 *  randomness; what sends Civicsmith the counts a team chose to share, `null` where this copy has none; the readers of
 *  who has joined a project, of which are hidden and of a project's owners; the reader of a question's words; and
 *  `looksTested`, which says of an AI whether it was tested for looking by itself through documents limited to some
 *  projects. Left out, it says so of none, and `chooseToLook` then chooses nothing. */
export type AiUseStart = {
  readonly catalog: AiCatalogRoot;
  readonly accounts: AiAccountsRoot;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly send: SendToService | null;
  readonly joined: JoinedReader;
  readonly hidden: HiddenReader;
  readonly projects: ProjectReader;
  readonly questionWords: QuestionWordsReader;
  readonly looksTested?: (ai: AiId) => boolean;
};

/** Takes what the package is given; provides every op below; registers what is used of accounts
 *  (`registerUseOfAccounts` of `slice/ai-accounts`), a consumer with `kernel/scheduler` and the producer of its items
 *  (`AI_USE_ITEMS`); and returns the hold, or refuses.
 *
 *  `ai-use-upkeep` sends, once a day, the counts a team chose to share, each UTC day's until the service received it
 *  and not after; and it does away with what names a project that was purged, but for the calls its members made, which
 *  stay as their own use. The room of a hold that lapsed is given back by its instant alone, with nothing to run, and
 *  the hold is kept, so a late call still finds its account. Each is found from the rows as they stand, and repeated or
 *  cut short leaves the same state. Called once, at startup. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const startAiUse: (start: AiUseStart) => Outcome<AiUseRoot, OpNotOwned | OpNameTaken | DryRunMismatch> =
  startAiUseImpl;

// ---- exploring, put before an account's owners ----

/** That question was not put before the caller on that day, or no longer waits: it was answered, or its day ended. */
export type NothingAsked = "nothing_asked";

/** Takes an account, the question and day that were put before its owners, and yes or no, and answers that item and no
 *  other. The first answer stands; with none by the day's end nothing is explored. A yes pays for that one exploring. A
 *  session's act. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const answerExploring: Op<
  {
    readonly account: AiAccountId;
    readonly question: Id<string>;
    readonly day: Day;
    readonly explore: boolean;
  },
  { readonly account: AiAccountId; readonly question: Id<string>; readonly explore: boolean },
  AccountCode | NothingAsked,
  "authored"
> = OPS.answerExploring.op;

// ---- a member's budget ----

/** A member's own budget on an account that others own: the account, the budget, what they used of it in the period
 *  now, what is left, and when the period ends and it begins again. */
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export type MyBudget = LimitUsed & {
  readonly account: AiAccountId;
  readonly limit: AccountLimit;
  readonly left: Amount;
  readonly ends: Instant;
};

// ---- looking ----

/** What would serve the caller for one part they ask for themselves: the account, its owner and the AI; or the code of
 *  why nothing would, as `AccountsForWork.choose` would refuse. Of work done while they are away it says nothing. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export type ServedBy =
  | { readonly served: true; readonly account: AccountLine; readonly ai: AiId }
  | { readonly served: false; readonly code: ChooseCode };

/** Takes a project, or `null` for work in none, and answers the caller's own page: what serves them now, by part; the
 *  AI they prefer; every account that may pay for their work there, in the order they are used; the ranking they set,
 *  `null` where they set none; their budgets on those that are others'; their own accounts, in order; their accounts
 *  removed; the opened accounts they may add; the checks in force for them; whether suggestions are on; the recipients
 *  they were told of; and whether the team's material is kept away. A session's look. */
// canon:62q7rj — Your AI
// canon:mpg6yx — A member can rank the AI accounts available to them
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export const myAi: Op<
  { readonly project: ProjectId | null },
  {
    readonly serving: { readonly [P in Exclude<AiPart, "explore">]: ServedBy };
    readonly prefers: AiId | null;
    readonly paying: readonly AccountLine[];
    readonly ranking: readonly AiAccountId[] | null;
    readonly budgets: readonly MyBudget[];
    readonly order: AccountOrder;
    readonly accounts: readonly AiAccount[];
    readonly removed: readonly RemovedAccount[];
    readonly canAdd: readonly AccountLine[];
    readonly checks: readonly CheckStanding[];
    readonly suggestions: boolean;
    readonly told: readonly Recipient[];
    readonly keptAway: KeptAway;
  },
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
> = OPS.myAi.op;

// ---- what was used, and what it cost ----

/** One line of use: a day (as `AccountLimit` of `slice/ai-accounts` places it), the account, the member whose act it
 *  was (`null` for exploring, and for the team's own runs), the type of use, the AI, and the totals. A line of
 *  `limited_look` is answered only to the member it was made for, as theirs. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type UseLine = {
  readonly day: Day;
  readonly account: AiAccountId;
  readonly member: Actor | null;
  readonly use: AiUse;
  readonly ai: AiId;
  readonly totals: UseTotals;
};

/** The first day is after the last, or they are more than 400 days apart. */
export type SpanMalformed = "span_malformed";

/** Takes the caller's own use, or one account, and a first and last day, and answers its use by day, member, type and
 *  AI. An account's is for its owners alone, by member and by name, one removed included; a member's own account's is
 *  theirs alone; and a member's own use is theirs on whichever account, with what an AI looked through by itself of the
 *  documents they hold. An account's leaves those looks out, the member's own account's too, and says nothing of there
 *  being any: they are `aiLooksCost`'s. No line says what the work was or which project
 *  it was in, so an administrator learns of no project they cannot see. A session's look. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const aiUse: Op<
  {
    readonly of: { readonly kind: "mine" } | { readonly kind: "account"; readonly account: AiAccountId };
    readonly from: Day;
    readonly to: Day;
  },
  readonly UseLine[],
  AccountCode | SpanMalformed,
  "look"
> = OPS.aiUse.op;

/** A calendar month, `YYYY-MM`. */
export type Month = Branded<string, "Month">;

/** What an account's looks through limited documents came to in a month: money, each currency apart, as far as the calls
 *  told it; and, where some told none, the tokens they and the others took, else `null`. `whole` is `false` where
 *  neither tells all of it. Nothing used is no money, `null` and `true`. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export type LooksCost = {
  readonly month: Month;
  readonly money: readonly Money[];
  readonly tokens: number | null;
  readonly whole: boolean;
};

/** Takes an account and how many months back, 0 for the one that runs and 600 at the most, and answers what an AI's
 *  looking by itself through documents limited to some projects came to on it in that month, which is placed by the
 *  team's days and named in the answer. It answers those who see the account's use by `aiUse`, one removed included.
 *  The month that runs is answered as it stands now. It is one sum, and says neither for whom, how many calls, on which days nor by
 *  which AI, since each would tell something of who holds such documents. A session's look. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const aiLooksCost: Op<{ readonly account: AiAccountId; readonly back: number }, LooksCost, AccountCode, "look"> =
  OPS.aiLooksCost.op;

/** One thing a caller is told once, by an id that stays the same at every look. */
export type AttentionItem = Branded<string, "AttentionItem">;

/** Something that waits for the caller, or that they are told once. What waits has no `item` and is answered at every
 *  look until it is dealt with or passes: exploring to answer today, with what it would cost; a limit reached, by
 *  `member` where it is each member's; a loan's limit reached; a limit in money that can no longer be measured; an
 *  account to connect again, `since` it was found to be so, for a federated one the start at which the deployment named
 *  it no more; one with no credit left at its provider; an account stopped; a warning that changed, or that a plan
 *  gained after the account was turned on, `since` the list that says so was taken; the list grown old, or no usable
 *  list at all; a team's own AI whose name at the gateway an administrator is to give; or re-testing switched off. What
 *  is told once has an `item` and is answered until the caller marks it seen: an alert reached; that an account's AI
 *  objected when told how the account is used, while use goes on, though the account was connected again or removed
 *  since; that an account which is on pays for looking through limited documents (`AccountUses.limited_look`), once an AI
 *  it serves was tested for that; an AI or a plan that lapsed or ends on a day, among those an account of theirs serves; another model that
 *  answered than the one listed; a term that takes effect soon; an opened account that left a list of theirs, but to
 *  whoever had it leave; that a project they work in and don't own has no account any more, where one of another's
 *  that it lost had paid for their work there (`project_without`); an
 *  account removed with the team's own AI it served; what Civicsmith made at the gateway for an AI since removed, and
 *  could not take away; or a team test finished. Of an account that left a list neither which it was nor why or when is
 *  said, so a project that was hidden is not given away. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export type AiAttention =
  | {
      readonly about: "exploring";
      readonly account: AiAccountId;
      readonly question: Id<string>;
      readonly day: Day;
      readonly estimate: Estimate;
    }
  | {
      readonly about: "limit";
      readonly account: AiAccountId;
      readonly limit: LimitStanding;
      readonly member: Actor | null;
    }
  | { readonly about: "loan_limit"; readonly account: AiAccountId; readonly loan: Loan }
  | { readonly about: "free_amount_used"; readonly account: AiAccountId; readonly free: FreeAmount }
  | { readonly about: "limit_unmeasurable"; readonly account: AiAccountId; readonly limit: LimitStanding }
  | {
      readonly about: "alert";
      readonly item: AttentionItem;
      readonly account: AiAccountId;
      readonly limit: LimitStanding;
      readonly member: Actor | null;
    }
  | {
      readonly about: "objection";
      readonly item: AttentionItem;
      readonly account: AiAccountId;
      readonly opening: OpeningGiven;
    }
  | { readonly about: "looks_on"; readonly item: AttentionItem; readonly account: AiAccountId }
  | {
      readonly about: "reconnect" | "warning_changed" | "no_credit";
      readonly account: AiAccountId;
      readonly since: Instant;
    }
  | {
      readonly about: "stopped";
      readonly account: AiAccountId;
      readonly whose: "team" | "another_owner";
      readonly stop: AccountStop;
    }
  | {
      readonly about: "ai_ending";
      readonly item: AttentionItem;
      readonly ai: AiId;
      readonly standing: ListedStanding;
      readonly on: Day | null;
    }
  | {
      readonly about: "plan_ending";
      readonly item: AttentionItem;
      readonly plan: AiPlanId;
      readonly standing: ListedStanding;
    }
  | {
      readonly about: "another_model";
      readonly item: AttentionItem;
      readonly ai: AiId;
      readonly answeredBy: string;
      readonly since: Instant;
    }
  | { readonly about: "term"; readonly item: AttentionItem; readonly plan: AiPlanId; readonly term: PlanTerm }
  | { readonly about: "left_list"; readonly item: AttentionItem; readonly list: AccountOwner }
  | { readonly about: "project_without"; readonly item: AttentionItem; readonly project: ProjectId }
  | {
      readonly about: "account_removed";
      readonly item: AttentionItem;
      readonly removed: RemovedAccount;
      readonly aiName: string;
    }
  | { readonly about: "gateway_name"; readonly ai: AiId }
  | {
      readonly about: "left_at_gateway";
      readonly item: AttentionItem;
      readonly gateway: GatewayProvider;
      readonly aiName: string;
    }
  | { readonly about: "list_old"; readonly fetched: Instant | null }
  | { readonly about: "no_list" }
  | { readonly about: "test_done"; readonly item: AttentionItem; readonly test: AiTestId }
  | { readonly about: "retests_off"; readonly since: Instant };

/** Takes nothing, and answers everything of that kind for the caller now, derived from the record as it stands: what
 *  concerns the team's accounts to administrators, a project's to its owners, a member's to that member. A stopped
 *  account that is not the team's is told to administrators as another owner's, with what was charged, since the charge
 *  fell on the team; whether it is a member's or a project's is not said, so no hidden project is given away. Exploring
 *  is put only before those owners who may see the question's project. Another model's answer is told to
 *  administrators. A session's look. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export const aiAttention: Op<Record<never, never>, readonly AiAttention[], NotASession, "look"> = OPS.aiAttention.op;

/** Takes items the caller was told once, and records that they saw them, so `aiAttention` answers them to that caller
 *  no more; to another owner it still does. One that is not the caller's, or was seen, changes nothing and is not said.
 *  A session's act. */
export const markAttentionSeen: Op<
  { readonly items: readonly AttentionItem[] },
  { readonly items: readonly AttentionItem[] },
  ArgumentsMalformed | NotASession,
  "authored"
> = OPS.markAttentionSeen.op;

// ---- what of it is in the queue ----

/** What an item of a question to explore says: that it waits for today's answer; and what it would take: money that can
 *  be told whole, in one currency; else the calls; or that there is no estimate yet; and, of one asked before that was
 *  kept, that it isn't known when. */
export type ExploringItemCode =
  "explore_today" | "estimate_money" | "estimate_calls" | "estimate_none" | "since_unknown";
/** What an item of an account that stopped says: which it is, where it is the team's or the reader's own to know; or
 *  only that it is another owner's. */
export type StoppedItemCode = "account_stopped" | "another_owners_stopped";
/** What an item of an AI with no name at the gateway says: that it needs one; and that since when isn't known. */
export type GatewayNameItemCode = "name_needed" | "since_unknown";

/** What of `aiAttention` is put in the queue: of all that waits, what the caller can settle by an act, and nothing else.
 *  A limit reached, credit used up, an ending, a term or an old list is shown where the AI's settings are, and never
 *  here. Each is a To-do under its caller's own sight, told to a member's session alone, and leaves
 *  once an owner has settled it, or `aiAttention` says no more that it waits. The first three are of an account that is
 *  on: one that its owner switched off asks nothing of them here. An item is addressed to the administrators for the
 *  team's account, to a project's owners for the project's, and to the member for their own; and, but for a question to
 *  explore, is filed under the team's Civicsmith, that project, or no case.
 *
 *  *A question to explore today,* one for each account asked, due by the day's end, after which it is gone. It is about
 *  the question, by its words, and filed under it; whoever may not see the question is told nothing. It leaves by
 *  `answerExploring`.
 *
 *  *An account to connect again.* It leaves once what the account presents is taken again, by `reconnectAccount`, or once
 *  the account is removed.
 *
 *  *A warning to accept,* changed or new, of an account that was in use. It leaves by `acceptWarning`, or once the
 *  account is removed.
 *
 *  *An account that was stopped,* to administrators alone, who alone let it go on (`clearStop`). Of another owner's it
 *  says neither its name nor whether it is a member's or a project's; its own owner, who can do nothing about it, is told
 *  by `aiAttention`.
 *
 *  *An AI of the team's own that has no name at the gateway,* to administrators. It leaves by `saveOwnAi`, or once the AI
 *  is removed. */
// canon:h6zan6 — Anything can reach a member through the one queue; a member does not learn three inboxes
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const AI_USE_ITEMS: readonly [
  exploring: ItemKind<ExploringItemCode>,
  reconnect: ItemKind<"connect_again">,
  warning: ItemKind<"warning_to_accept">,
  stopped: ItemKind<StoppedItemCode>,
  gatewayName: ItemKind<GatewayNameItemCode>,
] = AI_USE_ITEMSImpl;

// ---- counts sent to Civicsmith ----

/** Takes nothing, and has the team send Civicsmith the counts of `SendToService` of `slice/ai-catalog` from then on,
 *  never content; none are sent until an administrator does this. Its weight says that something leaves. An
 *  administrator's act. Its undo is `stopSharingCounts`. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const shareCounts: Op<
  Record<never, never>,
  { readonly on: true },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = OPS.shareCounts.op;

/** Takes nothing, and sends no more counts, those of days that ended and weren't sent yet included. Nothing leaves by it,
 *  and its weight says so; what was sent before can't be taken back. An administrator's act. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const stopSharingCounts: Op<
  Record<never, never>,
  { readonly on: false },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = OPS.stopSharingCounts.op;

// ---- what the assistant's seam asks ----

/** One step's room on an account, held until it is ended, or lapses half an hour after the choice or the last call that
 *  `credential` allowed under it. */
export type UseHoldId = Branded<string, "UseHoldId">;

/** How much a step may take: tokens, all that are sent and answered; calls; and, in what `choose` answers, the money,
 *  `null` where no limit in money stands on the account. A step makes no call past any of them, so it can pass one only
 *  by what its last call took, and `fits` says before each how much that one may take. That may be much: a provider's
 *  own program, some sign-ins and some doors for a key take no limit on how long one answer is, and at others the
 *  limit leaves out what the AI reasons (`KeyDoor.forms`). */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export type Room = { readonly tokens: number; readonly calls: number; readonly money: Money | null };

/** What a step needs an account for. `for` is the member whose act it serves, or the team, for a run opened for the
 *  team; in a member's own session it is that member. `act` is one id for every step of one act, chosen by the caller,
 *  under which the act's cost is added up and by which `choose` knows who paid for it so far. `project` is the project
 *  the work is done directly in, or `null`. `use` is the part itself, or `standing` or `suggestion` where nobody asked
 *  at that moment, or `reply` for each step of a run that began as a member recorded a reply, and then both that use
 *  and the part must be one the account pays for: whether such runs are switched on where a reply is recorded is what
 *  `estimate` answers of their steps, `use_switched_off` being that they are not. `present` is whether the member is
 *  there now, waiting for the work, or, for the team, whoever asked: the caller says so at each step, since nothing
 *  here can tell, and a run that goes on after its member left says `false`. A step is unattended where `present` is
 *  `false`, its `use` is `standing` or it is chosen in a call of the scheduler's, whatever is said. `agreed` names the
 *  owners the member has agreed may pay in place of the first, or of who paid for the act so far. `instead` is an
 *  account the member picked while the first was down. `room` is the most tokens and calls the step may take. `reads` is
 *  how many tokens it must at least be able to send, zero where the caller can't tell yet: an account whose limits leave
 *  too little for that serves the step no more than one of which nothing is left. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type UseAsked = {
  readonly for: Actor | ForTeam;
  readonly act: string;
  readonly part: Exclude<AiPart, "explore">;
  readonly use: Exclude<AiPart, "explore"> | "standing" | "suggestion" | "reply";
  readonly project: ProjectId | null;
  readonly present: boolean;
  readonly agreed: readonly AccountOwner[];
  readonly instead: AiAccountId | null;
  readonly room: Omit<Room, "money">;
  readonly reads: number;
  /** Only this AI on this account, and nothing else: whatever keeps these from serving refuses. It moves to no other. */
  readonly only?: { readonly account: AiAccountId; readonly ai: AiId };
};

/** A name for one member with one provider, drawn at random and the same for each call, so that a provider can tell one
 *  person's use from another's and never whose it is. It is no handle and leads to none. */
export type EndUserId = Branded<string, "EndUserId">;

/** How often what an AI raised was not there, as the test its part passed by measured it: the share of false alarms
 *  among all it raised, on the gate's invented items and, apart, on real public matters, each `null` where nothing it
 *  raised was counted there; and which test that was. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
export type FalseAlarms = {
  readonly invented: Figure | null;
  readonly matters: Figure | null;
  readonly tested: NonNullable<PartResult["tested"]>;
};

/** The account and AI a step may use, until `lapses`, or later where a call is allowed (`UseHoldId`): who pays; whose AI
 *  it is at this step (`of`), as `AccountToPay` of `slice/ai-accounts` says, by the list it serves from and not by who
 *  pays; the AI,
 *  by the name to send, the adapter that asks it where the account is connected as it is, with the settings to hand it,
 *  by which whoever asks knows whether the AI searches by itself, and the address, `null` for a listed AI, which `door`
 *  or its adapter knows; the door at which its provider takes the account's key, a team's own AI's being an `OwnDoor`,
 *  `null` where the gateway holds none for it, whatever else its plan takes, or the list names no door; who receives
 *  it; the name the member goes by with that provider, `null` for work of no one member's; what the part passed
 *  without, and how often the AI raised a false alarm at that part asked in that form, `null` where no test counted
 *  any, both to be kept with what the step makes, since a later test measures anew; the room the step may take, at most
 *  what was asked and what the limits leave; and, where this is not the account the work, or the act's step before, was
 *  first given, which one it moved from and why, to be shown and stoppable: that one was at a limit, had used its free
 *  amount, had no credit, served no AI offered, may not serve while its person is away, or was down, or its owners, the
 *  member or an administrator changed what pays. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
export type Chosen = {
  readonly hold: UseHoldId;
  readonly account: AiAccountId;
  readonly payer: AccountOwner;
  readonly of: AccountOwner["kind"];
  readonly ai: AiId;
  readonly aiName: string;
  readonly model: string;
  readonly adapter: { readonly name: string; readonly settings: AdapterSettings };
  readonly address: string | null;
  readonly door: KeyDoorId | OwnDoor | null;
  readonly recipient: Recipient;
  readonly endUser: EndUserId | null;
  readonly partLimits: readonly Ability[];
  readonly falseAlarms: FalseAlarms | null;
  readonly room: Room;
  readonly lapses: Instant;
  readonly movedFrom: {
    readonly account: AiAccountId;
    readonly why:
      | "limit"
      | "free_amount_used"
      | "no_credit"
      | "no_ai_offered"
      | "unattended_ruled_out"
      | "down"
      | "changed";
  } | null;
};

/** The project the work is in keeps its own material away from AI, what is limited to it beside others included. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type ProjectKeptAway = "project_kept_away";
/** The member the work is for is deactivated, or, in a session, is not the caller. */
export type MemberNotServed = "member_not_served";
/** Neither the project, the member nor the team has an account. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export type NoAccount = "no_account";
/** The account that pays is switched off; the work goes to no other. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
export type AccountOff = "account_off";
/** The account that would pay does not pay for this use, as its owner set it; the refusal names both. The work goes
 *  to no other, whether or not the member would agree. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export type UseSwitchedOff = "use_switched_off";
/** The plan's provider rules out unattended work on the account, the work is unattended, and no other account available
 *  serves it. The refusal carries the provider's own words. The same account serves the member's own
 *  asking as any does. To `credential`: it is so of the hold's account now, whoever was there when it was chosen; the
 *  step chooses again. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export type UnattendedRuledOut = "unattended_ruled_out";
/** Suggestions are off for the member. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export type SuggestionsOff = "suggestions_off";
/** The account is at its limit, its owner's or its provider's, or the member's budget on it is used up, or either leaves
 *  too little for what the step must send (`UseAsked.reads`) and an answer; and no other available to them serves the
 *  work. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export type LimitReached = "limit_reached";
/** The built-in AI has done all it does for nothing today, or what is left of that is too little for what the step must
 *  send; no administrator has agreed to pay for more, and no other account available to the member serves the work. It
 *  serves again from `until`. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export type FreeAmountUsed = "free_amount_used";
/** The account has no credit left at its provider, and no other available to the member serves the work. Its owner adds
 *  some there and tests the connection. */
export type NoCredit = "no_credit";
/** What a limit leaves would do, and steps under way hold it, so the limit is not reached and the work goes to no other
 *  account; it is asked again when one ends. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export type RoomTaken = "room_taken";
/** The account that would pay is another owner's than the first, or than who paid for the act so far, and the member
 *  has not agreed that they pay. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
export type PayerNotAgreed = "payer_not_agreed";
/** The provider is down or very slow. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export type ProviderDown = "provider_down";
/** The member has not been told of the recipient. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type RecipientNotTold = "recipient_not_told";
/** None of the AIs the account serves is offered for this work. To `credential`: the AI the step was given can't be asked
 *  by it any more, or not as the step would ask it; the step chooses again. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export type NoAiOffered = "no_ai_offered";
/** The account picked instead is not one the member may use here, or the first is not down. */
export type PickNotOpen = "pick_not_open";

/** Why no account serves a step. */
export type ChooseCode =
  | ArgumentsMalformed
  | TeamKeptAway
  | KeepAwayUnreadable
  | ProjectKeptAway
  | PositionCode
  | MemberNotServed
  | NoAccount
  | AccountOff
  | UseSwitchedOff
  | UnattendedRuledOut
  | SuggestionsOff
  | NotConnected
  | WarningUnaccepted
  | AccountStopped
  | NoAiOffered
  | LimitReached
  | FreeAmountUsed
  | NoCredit
  | RoomTaken
  | MoneyNotMeasurable
  | PayerNotAgreed
  | ProviderDown
  | RecipientNotTold
  | PickNotOpen;

/** What a refusal to choose carries where it applies: the account and its owner, which for `payer_not_agreed` are who
 *  paid for the act so far, or the first, with no owner where that is a project hidden from the member since; the
 *  limit reached, or when the provider's own or the free amount's day ends; of a limit reached, when it begins again
 *  and what is left of it, `null` unless it is the member's own budget or stands on their own account; who would pay
 *  next, and what the move would add; the recipient to be told of; by AI, why each is not offered; and each account that was not used because
 *  its provider rules out unattended work on it, with that provider's words, whatever the refusal is for: the
 *  one that ends the search may be another's. It says neither how much a limit is nor how much of it is used. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:m8v6tg — A refusal never names a project the caller cannot see
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export type ChooseDetail = {
  readonly account?: AiAccountId;
  readonly payer?: AccountOwner;
  readonly limit?: Pick<AccountLimit, "covers" | "counts" | "per">;
  readonly until?: Instant | null;
  readonly leaves?: { readonly most: Amount | null; readonly ends: Instant };
  readonly next?: { readonly account: AiAccountId; readonly payer: AccountOwner; readonly adds: Estimate };
  readonly recipient?: Recipient;
  readonly notOffered?: readonly { readonly ai: AiId; readonly why: readonly NotOffered[] }[];
  readonly ruledOut?: readonly { readonly account: AiAccountId; readonly words: readonly TermsRead[] }[];
};

/** What one act would take: the estimate of the steps that have one; and, by their place in what was asked, the steps
 *  with no estimate yet and those no account would serve, with why, and the providers' words as a refusal has them. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type ActEstimate = {
  readonly estimate: Estimate;
  readonly notEstimated: readonly number[];
  readonly notServed: readonly ({ readonly step: number; readonly code: ChooseCode } & Pick<
    ChooseDetail,
    "ruledOut"
  >)[];
};

/** One call a step has made or has under way: its id; the tokens it read and wrote and the searches its AI made, each as
 *  it was stated or, until then, the most it had leave for. */
export type CallHeld = {
  readonly call: string;
  readonly reads: number;
  readonly writes: number;
  readonly searches: number;
};

/** What a step's next call would take: the tokens it sends; the most its AI is to write, and to search by itself; and
 *  whether it goes out with a statement (`CallAllowed.opening`), which is a call of its own with as long an answer. */
export type CallWanted = {
  readonly reads: number;
  readonly writes: number;
  readonly searches: number;
  readonly opens: boolean;
};

/** What one call goes out with: what the account presents; `connecting`, the number of the connecting that is, which is
 *  handed back with whatever comes of the call, since the account may be connected again while it is out; and, until a
 *  call has been reported to carry it, what its AI is told first. Calls that go out together may each carry it. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type CallAllowed = {
  readonly presents: CallCredential;
  readonly connecting: number;
  readonly opening: Opening | null;
};

/** That a call carried the statement, which of the two it was, what the AI said to it, `null` where it said nothing,
 *  and whether that was an objection. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type OpeningSent = {
  readonly for: OpeningFor;
  readonly reply: string | null;
  readonly objected: boolean;
};

/** One call as its worker reports it: the hold it was made under; the call's own id, by which a later report is
 *  known for the same call; the `connecting` that `credential` answered for it; when; what was metered, each `null`
 *  where the provider did not say; the cost the provider or gateway stated, or `null`; the name that answered;
 *  whether it was answered, answered and cut short, refused by the AI or failed; who was charged, as the gateway
 *  tells it, which for a call that does not pass it is the account; and that it carried the statement `credential`
 *  answered, `null` where it did not. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type CallMade = {
  readonly hold: UseHoldId;
  readonly call: string;
  readonly connecting: number;
  readonly at: Instant;
  readonly metered: { readonly [M in Metered]: number | null };
  readonly cost: Money | null;
  readonly answeredBy: string | null;
  readonly ended: "answered" | "cut_short" | "refused" | "failed";
  readonly charged: "account" | "gateway_credits" | "not_said";
  readonly opening: OpeningSent | null;
};

/** What went wrong with an account's provider: it no longer honors what the account presents, by its own answer or as
 *  its program or the keyholder tells of a sign-in that ended; its own limit is reached, until an instant where stated;
 *  the account has no credit left there; it is down or very slow; or it no longer serves the model asked for. */
export type ProviderTrouble =
  | { readonly what: "credential_refused" | "no_credit" | "down" | "model_gone" }
  | { readonly what: "limit"; readonly until: Instant | null };

/** No hold of that id is open: it lapsed, was ended or never was. To `count`, which takes one lapsed or ended too, none
 *  ever was. */
export type HoldAbsent = "hold_absent";

/** What `slice/assistant`'s one seam asks before, during and after AI work. It judges the work it is told of and the
 *  record as it stands, not who asks: that the run is live, and its member's, is its holder's to judge first, and in
 *  the scheduler's calls, which act for no member, whose work it is. `credential` alone judges that too: a session
 *  and a run are given nothing for the step of a member they do not act for. The team's days are asked of
 *  `kernel/instance` under the context given, so in the assistant's class that is the one an op's handler was given,
 *  whose gate has passed, or a run's own, whose
 *  gate admits what is asked here of it (`assistantGate` of `slice/assistant`); one its gate would refuse is a defect and throws, as is that of a member who is away, which
 *  reaches no op. No op answers any of this. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export type AccountsForWork = {
  /** Takes the call's context and what a step needs, and chooses. In order: what the team keeps from AI; the member's
   *  place in the project; what the project keeps; then whose account pays: the project's if its list has one, else the
   *  member's own, else the team's, unless the member ranked them otherwise (`rankAccounts` of `slice/ai-accounts`);
   *  for the team's own runs the team's alone. An account counts from when it was first turned on until it is removed
   *  or taken off the list, so one switched off since still has its owner pay, and refuses. A member's own account
   *  serves their own work, and teammates' in a project it is lent to, where it counts as that project's by its place
   *  on the project's list; there a lender's switching it off is taken as lending it no more while it is off.
   *
   *  The first of them is used. It refuses, and the work moves nowhere, if it is off, stopped, not connected or waits
   *  for a warning to be accepted. At a limit, with the member's budget on it or the built-in AI's free amount used up,
   *  with less left of any of these than the step must send and an answer take, with no credit left, serving no AI offered for the work, or, for unattended work, on a plan whose provider rules
   *  that out, it is passed, and the work goes on with the next account available to the member, whoever's: each is
   *  judged whole as the first was, and one that cannot serve for any other cause is not available and is passed too.
   *  Where none serves, the first's refusal is answered. Three things end the search instead, wherever they are met: an
   *  account whose owner has it not pay for the use, which refuses the work; a provider that is down, whose account is
   *  left only for one the member picks; and limits whose room steps under way hold, which is waited for. Of the AIs an
   *  account serves that are offered, the member's preferred comes first, then the account's order.
   *
   *  Whatever the cause, no owner pays in place of the first, or of who paid for the act's earlier steps, before the
   *  member agreed: it refuses `payer_not_agreed`. What is chosen is judged again whole at every step: a check, a limit
   *  or a recipient that held for the last account says nothing of the next.
   *
   *  The room is held against the limits at once, so steps running together do not each take the last of it, and an
   *  account passes a limit by at most what the last call of each step under way overran its room. Against a limit in
   *  money, room is held by the plan's prices; where it has none, by what such work has typically cost; and with
   *  neither, all that is left is held, so such steps go one at a time. */
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:mpg6yx — A member can rank the AI accounts available to them
  // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:g9d4dd — A member's own subscription serves only that member
  // canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
  // canon:50n2r8 — Keep-away binds every account
  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  readonly choose: (ctx: CallContext, asked: UseAsked) => Promise<Outcome<Chosen, ChooseCode, ChooseDetail>>;

  /** Takes the same, and answers every other account the member may pick while the first is down, each with who pays,
   *  whether they may with nothing more asked of the member (`payerAgreed`: they paid for the act so far, or come first
   *  where nothing of it was paid yet, or are among those agreed; else `choose` refuses `payer_not_agreed`), what
   *  moving would add, and whether its recipient is still to be told of, in the order they are used. It holds
   *  nothing. */
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  readonly others: (
    ctx: CallContext,
    asked: UseAsked,
  ) => Promise<
    readonly {
      readonly account: AccountLine;
      readonly ai: AiId;
      readonly adds: Estimate;
      readonly payerAgreed: boolean;
      readonly recipientToTell: Recipient | null;
    }[]
  >;

  /** Takes the call's context, an account, a question worth exploring, the member whose own question it is (`null` for
   *  no one's) and the project it is in, and chooses the account to explore it, as `choose` does but by the account and
   *  with no list. A member's own account explores only that member's own questions, where they may see them; a
   *  project's only that project's; the team's any. Where its owner said no it refuses `use_switched_off`; where they
   *  said yes it goes ahead within its limits. An account whose plan's provider rules unattended work out explores nothing:
   *  `unattended_ruled_out`. Where they are asked every day it goes ahead only for the question put
   *  today and answered yes, and for one act; with none put today it puts this one; and it answers `not_answered` for
   *  this one until then, and for any other all day. */
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
  readonly chooseToExplore: (
    ctx: CallContext,
    asked: {
      readonly account: AiAccountId;
      readonly act: string;
      readonly question: Id<string>;
      readonly asker: Actor | null;
      readonly project: ProjectId | null;
      readonly room: Omit<Room, "money">;
      readonly reads: number;
    },
  ) => Promise<
    Outcome<Chosen, ChooseCode | AccountAbsent | NotAnswered | NotThisAccounts | QuestionHidden, ChooseDetail>
  >;

  /** Takes the scheduler's call, and of a document limited to some projects its holder, every project it is limited to
   *  and an act's id, and chooses the account for one asking of an AI that looks through it by itself for what bears on
   *  other projects' questions, as `choose` does for the holder's own work on that document, but that:
   *
   *  - the work is taken as done in one project: of those the holder has joined, the first by id that has an account of
   *    its own turned on, else the first; in none where they have joined none;
   *  - no account of a project that the document isn't limited to pays, on whoever's list it stands, since that project
   *    may be the one that asks; and none that a teammate lent;
   *  - nobody is there to agree to another payer, so the work goes on only with another account of the first's owner, and
   *    else waits, refused as `payer_not_agreed` where one of another owner's would have served;
   *  - what the team or any of the projects keeps from AI refuses it, and the AI must meet the checks of each of them;
   *  - it is unattended, the AI is judged as for the part `check`, and one that `looksTested` doesn't name isn't offered:
   *    `no_ai_offered`, where `notOffered` may then give no reason for it;
   *  - the account pays by its `limited_look` alone.
   *
   *  The call is counted as nobody's: to the account and each limit on everyone's use of it, but to no member's budget,
   *  to no name but in the holder's own `aiUse`, and with no name given to the provider. The hold keeps the first project
   *  alone, so whoever asks judges again right before sending that none of the others keeps from AI, and that the
   *  document is still limited and still that member's to hold. The act's id must name no document. A session's and a
   *  run's call is refused `member_not_served`. */
  // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  readonly chooseToLook: (
    ctx: CallContext,
    asked: {
      readonly holder: Actor;
      readonly projects: readonly ProjectId[];
      readonly act: string;
      readonly room: Omit<Room, "money">;
      readonly reads: number;
    },
  ) => Promise<Outcome<Chosen, ChooseCode, ChooseDetail>>;

  /** Takes the call's context and an account its caller may set, on or off, and chooses it for one harmless call that
   *  tests its connection. What is kept from AI does not stop it, since it sends none of the team's material, and
   *  neither does a provider's limit or an empty credit, which an answer clears. Its owner's own limits that stop and
   *  the built-in AI's free amount hold it as they hold any call. The call, once counted, is what the account says it
   *  was last tested by. */
  // canon:7gsw18 — Connect an AI
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  readonly chooseToTest: (
    ctx: CallContext,
    account: AiAccountId,
  ) => Promise<
    Outcome<
      Chosen,
      | AccountCode
      | NotConnected
      | AccountStopped
      | NoAiOffered
      | LimitReached
      | FreeAmountUsed
      | RoomTaken
      | MoneyNotMeasurable,
      ChooseDetail
    >
  >;

  /** Takes the call's context and the steps one act would take, each with how many of it, and answers one estimate for
   *  them all on the accounts that would serve them. It holds nothing. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  // canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
  readonly estimate: (
    ctx: CallContext,
    steps: readonly { readonly asked: UseAsked; readonly times: number }[],
  ) => Promise<ActEstimate>;

  /** Takes the call's context, an open hold and whether the member is there now, as `UseAsked.present` has it, and
   *  answers what its account presents for one call, and what its AI is to be told first. It judges again what may have
   *  changed since the hold was given: a stop, the team's or the project's keeping away, the account's removal, the end
   *  of its loan to the project, a plan or an AI that a newer list says something of that this release cannot read, an
   *  AI that now needs a later version of its adapter than this release has, or one that is asked now through another
   *  adapter or at another door than the hold was given for, as once its account is connected in another way
   *  (`no_ai_offered`), and, for an account whose provider rules unattended work
   *  out, the member's being gone each refuse the very next call, save that a connection's test, which sends no
   *  material, is not refused for keeping away. A hold given for an unattended step stays one, and any presented in the
   *  scheduler's call is. A member's step answers `hold_absent` to a session or a run that does not act for that
   *  member; one of `chooseToLook` to any but the scheduler, and to it once the holder is deactivated. What it allows has the hold lapse half an hour from then at the soonest, so the room of a call under way is
   *  not given to others. Its holder passes it to the assistant's worker and to nothing else. */
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  // canon:g9d4dd — A member's own subscription serves only that member
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  // canon:50n2r8 — Keep-away binds every account
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  readonly credential: (
    ctx: CallContext,
    hold: UseHoldId,
    present: boolean,
  ) => Promise<
    Outcome<
      CallAllowed,
      | HoldAbsent
      | AccountAbsent
      | AccountStopped
      | TeamKeptAway
      | KeepAwayUnreadable
      | ProjectKeptAway
      | NotConnected
      | NoAiOffered
      | UnattendedRuledOut
      | SealKeyMissing
      | SecretUnreadable,
      Pick<ChooseDetail, "ruledOut">
    >
  >;

  /** Takes a call made, and counts it to its account, member, type of use and act, by its instant; one of
   *  `chooseToLook` to no member. A late one counts
   *  though its hold lapsed or was ended, or its account removed. Reported again, a call counts once, and the later
   *  report fills in what the earlier left unsaid: its cost, what was metered, who was charged. Until it is said what one
   *  took, it counts for all that is left of its step's room; one of which each thing metered was stated as zero, as
   *  where the provider refused it before any work, is a call and takes nothing else. One found charged to
   *  the gateway's credits, by whichever report, stops the account from its next call on, once for that call, and its
   *  answer is kept. One answered by a name that is none of its AI's counts, is kept and is answered `otherModel`;
   *  administrators are told, and the counts a team shares hold it. That a call carried the statement is recorded of
   *  the connecting it presented, with the reply, though the account was connected again or removed since, and an
   *  objection is told to its owners. A `connecting` the account has not had is malformed. */
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  readonly count: (
    made: CallMade,
  ) => Outcome<{ readonly stopped: boolean; readonly otherModel: boolean }, ArgumentsMalformed | HoldAbsent>;

  /** Takes an open hold, the `connecting` that `credential` answered for the call, and what went wrong, and marks the
   *  account, so the next choice goes by it; what is said of an earlier connecting than the present is not taken of it,
   *  a model gone aside. A refused credential is told to the owners, and serves nothing until connected again; a limit
   *  ends at its instant, or after an hour where none was stated; an empty credit is told to the owners and lasts until
   *  a call is answered, as a connection's test is once they added some; a provider down is tried again after a minute;
   *  a model gone is not offered by any account on the same plan, whoever's, until a newer list is taken or, for a
   *  team's own AI, an administrator saves it again. A call answered since clears a limit or a fall. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  readonly trouble: (hold: UseHoldId, connecting: number, trouble: ProviderTrouble) => Outcome<true, HoldAbsent>;

  /** Takes an open hold, the room `choose` answered with it, every call its step has made or has under way, and what the
   *  next would take; and answers the most that one may write, one token or more, and search. That one and the calls
   *  before it together stay within each of the room's three. It refuses `room_taken` where no call is left, or where
   *  what is left does not bear the reading and a token written; whether the account's limits bear them is then asked of
   *  `choose`, once the hold is ended. It holds nothing: the room is the step's already.
   *
   *  In money, where the room has any, a call counts as what it was stated or priced at (`count`), and until then as
   *  the most it could cost: what it reads at the dearest price of a token read, and what it writes and searches at
   *  theirs, a long request's where it is one. Searches get at most half of what the reading leaves, and none where
   *  nothing states their price. Where nothing prices what the AI reads or writes, a call goes only once the cost of
   *  every one before it was told and leaves some of the money, and what it then takes is not bounded in money. */
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
  readonly fits: (
    hold: UseHoldId,
    room: Room,
    made: readonly CallHeld[],
    wanted: CallWanted,
  ) => Outcome<Pick<CallWanted, "writes" | "searches">, HoldAbsent | RoomTaken>;

  /** Takes a hold and ends it, giving back the room it did not use. One ended or lapsed already changes nothing, and
   *  calls still count to it. */
  readonly end: (hold: UseHoldId) => void;

  /** Takes an act's id, and answers what it took so far, by account and AI, for the record of the act and for the
   *  member whose act it was; `payer` is `null` where that is a project hidden from that member since. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  // canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  readonly costOf: (act: string) => readonly {
    readonly account: AiAccountId;
    readonly payer: AccountOwner | null;
    readonly ai: AiId;
    readonly totals: UseTotals;
  }[];
};

/** The account's owners are asked every day, and have not said yes to this today. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type NotAnswered = "not_answered";
/** The account is a member's own and the question is not theirs, or a project's and the question is not in it. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export type NotThisAccounts = "not_this_accounts";
/** The team's account is asked every day, and the question is in a hidden project, so it is not put before
 *  administrators. Told to the assistant's seam alone. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type QuestionHidden = "question_hidden";

/** Takes the hold, and returns what the assistant's seam asks. The composition root gives it to `slice/assistant` and
 *  to no other package. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const accountsForWork: (root: AiUseRoot) => AccountsForWork = accountsForWorkImpl;

// ---- what an account presents, which `slice/ai-accounts` answers ----

export type { CallCredential, OpenedSignIn } from "@civicsmith/slice-ai-accounts";
