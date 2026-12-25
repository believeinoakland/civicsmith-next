// What the accounts and their use ask of each other, and nothing else crosses: `AccountsHeld` is all that `use/` asks of
// accounts, and `UseOfAccounts` all that accounts ask of `use/`. Neither carries a caller, but where a context is taken,
// and nobody's sight is judged by it: whoever asks has judged who is asking and what they may be told. A `tx` is the
// asker's own open transaction, in which the one asked writes its own tables alone.
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { SealKeyMissing, SecretUnreadable } from "@civicsmith/kernel-credentials";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";

/** A piece of work as an account is judged for it: the member whose act it is, `null` for no one member's; the project
 *  it is done directly in, or `null`; the part and the type of use, both of which an account must pay for; and whether
 *  nobody who asked for it is there. */
export type WorkToPay = {
  readonly member: Actor | null;
  readonly project: ProjectId | null;
  readonly part: AiPart;
  readonly use: C.AiUse;
  readonly unattended: boolean;
};

/** One thing that keeps an account from serving a piece of work, whatever AI is asked: its owner switched it off; a
 *  call charged to the gateway's credits stopped it; it has nothing to present, or its provider refused it; its plan's
 *  warning as it stands was not accepted; its owner has it not pay for the part or the use; or, for unattended work,
 *  its plan's provider rules that out, in the words given. */
export type KeptFromServing =
  | { readonly by: "off" | "stopped" | "not_connected" | "warning_unaccepted" | "use_switched_off" }
  | { readonly by: "unattended_ruled_out"; readonly words: readonly Catalog.TermsRead[] };

/** An account as a piece of work may be paid by it: its line, with the AIs it serves in order; how it is connected, and
 *  the number of that connecting; everything that keeps it from serving the work, in the order `KeptFromServing` names
 *  them; whether it explores; how its provider stands; and what binds its use: its limits, the loan by which it would
 *  pay, `null` for work it pays for as its owner's, and its plan's free amount, `null` where there is none. Of each,
 *  whether it can be measured now; how much of it is used only `use/` knows. */
export type AccountToPay = {
  readonly line: C.AccountLine;
  readonly way: Catalog.ConnectWay;
  readonly connecting: number;
  readonly keptBy: readonly KeptFromServing[];
  readonly exploring: C.Exploring;
  readonly health: C.AccountHealth;
  readonly limits: readonly (C.AccountLimit & { readonly measurable: boolean })[];
  readonly loan: (Pick<C.Loan, "limit" | "measurable"> & { readonly lender: Actor }) | null;
  readonly free: (Pick<C.FreeAmount, "most" | "goesPast"> & { readonly measurable: boolean }) | null;
};

/** What of an owner's accounts waits for them, or is told them once, by what the accounts say: an account to connect
 *  again, one with no credit, or one whose warning changed, since when; one stopped; an AI's objection, by the
 *  connecting it was made to; an account of others' that left their list, by a name that says nothing of it; and one
 *  removed with a team's own AI. */
export type AccountWaits =
  | {
      readonly about: "reconnect" | "warning_changed" | "no_credit";
      readonly account: C.AiAccountId;
      readonly since: Instant;
    }
  | {
      readonly about: "stopped";
      readonly account: C.AiAccountId;
      readonly whose: "team" | "another_owner";
      readonly stop: C.AccountStop;
    }
  | {
      readonly about: "objection";
      readonly account: C.AiAccountId;
      readonly connecting: number;
      readonly opening: C.OpeningGiven;
    }
  | { readonly about: "left_list"; readonly left: string; readonly list: C.AccountOwner }
  | { readonly about: "account_removed"; readonly removed: C.RemovedAccount; readonly aiName: string };

/** What a member's own page shows of accounts: the AI they prefer; the ranking they set, `null` for none; their own
 *  accounts, in order, and those removed; the opened ones they may add; whether suggestions are on; and the recipients
 *  they were told of. */
export type MemberAccounts = {
  readonly prefers: Catalog.AiId | null;
  readonly ranking: readonly C.AiAccountId[] | null;
  readonly order: C.AccountOrder;
  readonly accounts: readonly C.AiAccount[];
  readonly removed: readonly C.RemovedAccount[];
  readonly canAdd: readonly C.AccountLine[];
  readonly suggestions: boolean;
  readonly told: readonly Catalog.Recipient[];
};

/** What the accounts answer to their use, and write for it. What answers no promise answers at once, so that whoever
 *  judges by it and then holds room awaits nothing between; whoever awaited one of the others judges anew by these. */
export type AccountsHeld = {
  /** Ends the loans whose lender left, and is awaited before a piece of work is judged: a loan once refused for its
   *  lender's being away then doesn't stand again when they are back before the upkeep looks. */
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  readonly ready: () => Promise<void>;
  /** Every account that may pay for the work, in the order they are used: the project's, the member's own, the team's,
   *  or as the member ranked them; for work of no one member's the team's alone. */
  readonly mayPay: (work: WorkToPay) => readonly AccountToPay[];
  /** One account, judged for the work alike, whatever its place in an order: `null` where there is none of that id, it
   *  was removed, or it is a member's own and the work another's with no loan of it to the project. */
  readonly forWork: (account: C.AiAccountId, work: WorkToPay) => AccountToPay | null;
  /** The number of an account's latest connecting, of one removed too; `null` where none of that id is held. */
  readonly latestConnecting: (account: C.AiAccountId) => number | null;
  /** Whether a recipient may be sent the work: the member named was told of it, or, for `null`, one of the payer's
   *  owners. */
  readonly told: (member: Actor | null, payer: C.AccountOwner, recipient: Catalog.Recipient) => boolean;
  /** The AI a member prefers, `null` for none. */
  readonly prefers: (member: Actor) => Catalog.AiId | null;
  /** Whether the caller may set an account, as each act that sets one judges it, and whose it is; one removed is found
   *  only where `orRemoved`. */
  readonly maySet: (
    ctx: CallContext,
    account: C.AiAccountId,
    orRemoved: boolean,
  ) => Promise<Outcome<C.AccountOwner, C.AccountCode>>;
  /** What the account presents for one call of the work, by which connecting, and what its AI is still to be told
   *  first. It opens a sign-in only for the call it was sealed for, and refuses another as an account that is absent.
   *  While it was awaited the account may have been stopped, removed, or connected again. */
  readonly presents: (
    ctx: CallContext,
    account: C.AiAccountId,
    work: Pick<WorkToPay, "member" | "project">,
  ) => Promise<
    Outcome<
      { readonly presents: C.CallCredential; readonly connecting: number; readonly opening: C.Opening | null },
      C.AccountAbsent | C.NotConnected | SealKeyMissing | SecretUnreadable
    >
  >;
  /** Writes what a call's first report says of the connecting it presented: unless it `failed`, that the provider
   *  answers, which ends whatever `AccountHealth` it had before the call; and, for a connection's test, that it was
   *  tested and whether it worked. Nothing is taken of an earlier connecting, and a trouble noted since the call
   *  stands. */
  readonly noteCall: (
    tx: Transaction,
    call: {
      readonly account: C.AiAccountId;
      readonly connecting: number;
      readonly at: Instant;
      readonly ended: "answered" | "cut_short" | "refused" | "failed";
      readonly test: boolean;
    },
  ) => void;
  /** Writes what went wrong with the account's provider, unless the account was connected again since: a refused
   *  credential makes it `refused` until it is connected again; the rest is its `AccountHealth`, a limit with no end
   *  stated for an hour, a fall for a minute. */
  readonly noteTrouble: (
    tx: Transaction,
    trouble: {
      readonly account: C.AiAccountId;
      readonly connecting: number;
      readonly what: "credential_refused" | "no_credit" | "down" | "limit";
      readonly until: Instant | null;
      readonly by: Actor;
    },
  ) => void;
  /** Stops the account from its next call on, with what was charged to the gateway's credits. One stopped or removed
   *  already stays as it is. */
  readonly stopAccount: (
    tx: Transaction,
    stop: { readonly account: C.AiAccountId; readonly charged: Catalog.Money | null; readonly by: Actor },
  ) => void;
  /** Writes that a call carried the statement on the connecting it presented, though the account was connected again or
   *  removed since; a later report of the same call adds a reply it left out, or an objection. */
  readonly noteOpening: (
    tx: Transaction,
    sent: Pick<C.OpeningGiven, "for" | "reply" | "objected"> & {
      readonly account: C.AiAccountId;
      readonly connecting: number;
      readonly hold: string;
      readonly call: string;
      readonly at: Instant;
    },
  ) => void;
  /** Writes among the changes to the team's AI that an administrator set whether counts are shared. */
  readonly noteCountsShared: (tx: Transaction, shared: { readonly on: boolean; readonly by: Actor }) => void;
  /** What the caller's own page shows of accounts. */
  readonly ofMember: (ctx: CallContext) => Promise<MemberAccounts>;
  /** Every live account whose owner the caller is or, by administering, stands for, by owner; and what waits for them.
   *  A stop of an account that is not the team's is told to administrators as another owner's. */
  readonly ofCaller: (ctx: CallContext) => Promise<{
    readonly owned: readonly { readonly owner: C.AccountOwner; readonly accounts: readonly C.AiAccount[] }[];
    readonly waits: readonly AccountWaits[];
  }>;
};

/** What is used of what binds an account, in its period now: of a limit, by everyone or by each member as
 *  `LimitStanding` says; of a loan; or of a plan's free amount, by every account of the copy on the plan. */
export type LimitUse = Omit<C.LimitStanding, keyof C.AccountLimit | "measurable">;

/** What the use of accounts tells of them, which an account shown to its owner says with it. `used` takes the call's
 *  context, for the team's days, and answers what holds at the instant it is asked: each limit's use, in the order
 *  given; a loan's, of teammates' work alone; and that of the free amount of a plan. `sharesCounts` is whether the team
 *  sends Civicsmith the counts it may. */
export type UseOfAccounts = {
  readonly used: (ctx: CallContext) => Promise<Used>;
  readonly sharesCounts: () => boolean;
};

export type Used = {
  readonly limits: (account: C.AiAccountId, limits: readonly C.AccountLimit[]) => readonly LimitUse[];
  readonly loan: (account: C.AiAccountId, loan: LoanUsed) => C.LimitUsed & Pick<C.Loan, "ends">;
  readonly free: (plan: Catalog.AiPlanId, most: Catalog.Money) => C.LimitUsed & Pick<C.FreeAmount, "ends">;
};

/** A loan as what is used of it is asked: only what others than its lender did in the project counts. */
export type LoanUsed = Pick<C.Loan, "project" | "limit"> & { readonly lender: Actor };
