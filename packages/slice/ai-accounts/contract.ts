// The contract of `slice/ai-accounts`: whose AI accounts there are, how each is connected, set, limited and lent, in
// what order accounts are used, and what a member is told first. It calls no AI. No key and no provider's token ever
// comes here: a key goes from the browser, by the keyholder's own address, to the gateway's store, or stays with the
// keyholder, for a provider's own program that it starts; a subscription's sign-in stays with its provider's own
// program or the keyholder, and an organization's federated account has none. What reaches outside is given at the
// start by the composition root. No provider is named here or in the code behind it: whatever is true of one provider
// is data in the signed list.
//
// Which AIs there are, which may be used and what is kept away from them is `slice/ai-catalog`'s; which account serves
// a piece of work, and what it took, `slice/ai-use`'s. The three keep their tables in one store, so one transaction may
// span them.
//
// Rule: asked within. What this package answers to `slice/ai-use` by `accountsHeld` carries no caller, but where a
// context is taken, and nobody's sight is judged by it. Whoever asks has judged who is asking and what they may be told.
// A `tx` is the asker's own open transaction, which this package joins and in which it writes its own tables alone.
//
// Rule: the password. Connecting an account asks at the door for the password of the member whose session makes it
// (`asksPassword` of `kernel/ops`), and so do beginning and ending the team's way to its key store; so no act takes it
// among its arguments, and the door's refusals are its own.

import type {
  ConnectionName,
  GatewayProvider,
  GiveForm,
  Keyholder,
  KeyholderLimit,
  LastingKeyBegun,
  LastingKeyEnd,
  ProgramReturned,
  ProviderId,
  Receipt,
} from "@civicsmith/fleet-keyholder";
import type { ProgramId, ProviderPrograms, SignInRef } from "@civicsmith/fleet-provider-programs";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type {
  CustodyReader,
  NotAnAdministrator,
  NotAnOwner,
  NotASession,
  PositionCode,
  ProjectId,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { SealKeyMissing, SecretPurpose, SecretsHold, SecretUnreadable } from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  AiCatalogRoot,
  AiId,
  AiPlanId,
  AiProviderId,
  AiUnknown,
  ArgumentsMalformed,
  CatalogChange,
  CheckStanding,
  ConnectWay,
  KeptAway,
  LimitsNotTold,
  ListedPlan,
  Money,
  NameMalformed,
  NotAllowedAbove,
  OwnerCode,
  OwnerGiven,
  PlanUnknown,
  Recipient,
  SecretForm,
  SignInEnd,
  TermsRead,
  Unattended,
} from "@civicsmith/slice-ai-catalog";
import {
  AI_ACCOUNT_ID as AI_ACCOUNT_IDImpl,
  AI_ACCOUNTS_PACKAGE as AI_ACCOUNTS_PACKAGEImpl,
  AI_PROGRAM_LOAN_PURPOSE as AI_PROGRAM_LOAN_PURPOSEImpl,
  AI_PROGRAM_SIGN_IN_PURPOSE as AI_PROGRAM_SIGN_IN_PURPOSEImpl,
  OPS,
} from "./src/declare.ts";
import { gatewayKeys as gatewayKeysImpl } from "./src/gateway-keys.ts";
import { openingStatement as openingStatementImpl } from "./src/openings.ts";
import { AI_ACCOUNTS_READINGS as AI_ACCOUNTS_READINGSImpl } from "./src/readings.ts";
import {
  accountsHeld as accountsHeldImpl,
  exploringAccounts as exploringAccountsImpl,
  registerUseOfAccounts as registerUseOfAccountsImpl,
  startAiAccounts as startAiAccountsImpl,
  suggestionsReader as suggestionsReaderImpl,
} from "./src/start.ts";

// ---- ids and names ----

/** An account's id kind: prefix `AIACCT`, opaque, so an id tells its reader nothing of how many accounts there are. */
// canon:dcw5xt — An id carries no count and is never issued again
export const AI_ACCOUNT_ID: IdKind<"AIACCT"> = AI_ACCOUNT_IDImpl;
/** An account's id. */
export type AiAccountId = Id<"AIACCT">;

// ---- what AI is used for ----

/** A type of use, by which use is switched, limited and counted: a part a member asked for; a member's standing
 *  question run without their act; a suggestion nobody asked for; a run that a member's recording a reply to an action
 *  starts; an AI's looking by itself through documents limited to some projects for what bears on another project's
 *  question; or a connection's test. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type AiUse = AiPart | "standing" | "suggestion" | "reply" | "limited_look" | "connection_test";

// ---- who owns an account ----

/** Whose account it is: the team's, one project's, or one member's own. */
// canon:1gp92p — Account
export type AccountOwner =
  | { readonly kind: "team" }
  | { readonly kind: "project"; readonly project: ProjectId }
  | { readonly kind: "member"; readonly member: Actor };

// ---- what the composition root gives ----

/** A place in the gateway's own key store for one key: a new one each time an account is connected or connected again,
 *  never used twice and shared by no two accounts, so a key found in it is the one entered for that connecting. */
export type KeyPlace = Branded<string, "KeyPlace">;

/** The gateway's key store did not answer, this copy has no keyholder, or it has no form for a key. */
export type KeyStoreUnavailable = "key_store_unavailable";
/** The team has not yet made its key store reachable, or what it made has ended: an administrator does so by
 *  `beginKeyStore`, where this copy has a gateway. Until then no key can be entered, looked for or taken away. */
export type KeyStoreNotSetUp = "key_store_not_set_up";

/** The gateway's key store, in the team's own hosting account, which this package never hands a key: `form` answers the
 *  form that puts a key of the plan's provider at a place, `null` where this copy has none, a key then being entered in
 *  the gateway's dashboard; `held` says whether the place holds one, `null` when that cannot be told now, which is never
 *  said to be no; `remove` empties the place. Each tells apart a store that the team has not set up. Nothing reads a key
 *  back. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type KeyStore = {
  readonly form:
    | ((place: KeyPlace, plan: ListedPlan) => Promise<Outcome<SecretForm, KeyStoreUnavailable | KeyStoreNotSetUp>>)
    | null;
  readonly held: (place: KeyPlace) => Promise<boolean | null | KeyStoreNotSetUp>;
  readonly remove: (place: KeyPlace) => Promise<Outcome<true, KeyStoreUnavailable | KeyStoreNotSetUp>>;
};

/** Takes the keyholder's client, and what names a plan's provider as the gateway does, `null` for one the gateway is
 *  not set up for, which left out is by the plan's door; and returns the key store by it: the form sends a key from the
 *  browser to the keyholder's own address, which puts it in Cloudflare's store and keeps nothing of it. A keyholder
 *  that is not there or does not answer is a store that is unavailable, and one with no gateway or no lasting key that
 *  still works a store that is not set up. The browser is sent on from the form with `KeyReturned`, which proves nothing: `confirmKeyEntered` asks the store. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const gatewayKeys: (
  keyholder: Pick<Keyholder, "beginKey" | "keyHeld" | "dropKey">,
  named?: (plan: ListedPlan) => GatewayProvider | null,
) => KeyStore = gatewayKeysImpl;

/** The provider, or the program that reaches it, did not answer. Asked again, it may. */
export type ProviderUnavailable = "provider_unavailable";
/** This copy has not what signing in this way needs: the provider's program, the keyholder, or its registration with
 *  the provider. It is the installation's to mend. */
export type RouteNotInstalled = "route_not_installed";
/** The provider refused the sign-in: the code is wrong or used, or the member did not approve. It is over, and the
 *  member begins again. */
export type SignInRefusedByProvider = "sign_in_refused_by_provider";
/** The member has not finished on the provider's page yet. */
export type SignInWaiting = "sign_in_waiting";

/** An organization's own API account that this copy's deployment can call by the hosting platform's federated
 *  credentials: the name of the binding, which is no secret; its provider; and whom it was set up for, the team or one
 *  project. An administrator of that organization sets it up, and the deployment names it: no key is made or stored. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type FederatedAccount = {
  readonly name: string;
  readonly provider: AiProviderId;
  readonly owner: Exclude<AccountOwner, { readonly kind: "member" }>;
};

/** Where a secret is kept that Civicsmith is told of and not given: the store, by the name the copy knows it under, and
 *  the secret's name in it. Neither is itself secret. */
// canon:7gsw18 — Connect an AI
export type SecretReference = { readonly store: string; readonly name: string };

/** No store of that name can be reached from this copy, or it holds nothing under the name. */
export type ReferenceUnreachable = "reference_unreachable";

/** Says whether a store holds a secret under a name, `null` when that cannot be told. It opens none: the store's own
 *  mechanism adds the secret to each call. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type ReferenceCheck = (reference: SecretReference) => Promise<boolean | null>;

/** Whether a member has joined a project, or owns it, whoever is calling: `kernel/authority`'s answer, for work that
 *  goes on with no session of the member's. `null` when it cannot be read, which is taken as not joined. */
export type JoinedReader = (project: ProjectId, member: Actor) => boolean | null;

/** Since when a member has been joined to a project without a break, whoever is calling: `kernel/authority`'s answer, by
 *  which a loan ends of a lender who left and is back. `null` when they haven't joined or it cannot be read, by which
 *  their loan serves nobody. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export type JoinedSinceReader = (project: ProjectId, member: Actor) => Instant | null;

/** Whether a project is hidden now, and when it was last set hidden, `null` where it never was: `kernel/authority`'s
 *  answer, for this package's own judging and told to no caller. `null` in place of both when it cannot be read, which
 *  is taken as hidden. The instant is what makes hiding hold though the project was made discoverable again before
 *  anyone looked. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type HiddenReader = (
  project: ProjectId,
) => { readonly hidden: boolean; readonly lastHidden: Instant | null } | null;

/** What reaches outside this package, each given by the composition root: `programs` and `keyholder` are the clients of
 *  `fleet/provider-programs` and `fleet/keyholder`, both over this copy's one binding to its keyholder, which runs
 *  providers' programs too, and `federated` every account its deployment names. One left `null` is not there in this
 *  copy: what needs it refuses with its own code, and everything else works. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type AiAccountsReach = {
  readonly keys: KeyStore | null;
  readonly programs: ProviderPrograms | null;
  readonly keyholder: Keyholder | null;
  readonly federated: readonly FederatedAccount[];
  readonly references: ReferenceCheck | null;
};

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head scope, its tables, its id kinds and its
 *  dependencies. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_ACCOUNTS_PACKAGE: PackageDeclaration<HeadScope> = AI_ACCOUNTS_PACKAGEImpl;

/** What the package's rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AI_ACCOUNTS_READINGS: OwnerReadings = AI_ACCOUNTS_READINGSImpl;

/** The purpose under which what opens a member's sign-in in a provider's own program is sealed (`SignInRef`), for the
 *  composition root to bind with this package's name. It is no provider's token, and no provider knows it: that stays
 *  with the program. It opens in a session's calls, the assistant's and the scheduler's. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export const AI_PROGRAM_SIGN_IN_PURPOSE: SecretPurpose = AI_PROGRAM_SIGN_IN_PURPOSEImpl;

/** The purpose under which the same is sealed a second time, to the team, while an account whose key is in a provider's
 *  program is lent, for the composition root to bind beside the first: the steps of those it is lent to open it, and
 *  `AccountsHeld.presents` judges each. It is destroyed once the account is lent to nobody. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const AI_PROGRAM_LOAN_PURPOSE: SecretPurpose = AI_PROGRAM_LOAN_PURPOSEImpl;

/** This package's hold, for the composition root, which gives it to `slice/ai-use` as it starts and to nothing else. */
export type AiAccountsRoot = Branded<object, "AiAccountsRoot">;

/** What starting this package takes: the hold of `slice/ai-catalog`, whose slot for the accounts it fills; its store
 *  handle, ops hold and scheduler hold; its hold on the sealed secrets, bound with both purposes above; the clock and
 *  randomness; what reaches outside; and the readers of who has joined a project, of which are hidden, of a project's
 *  owners and of who administers. */
export type AiAccountsStart = {
  readonly catalog: AiCatalogRoot;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly secrets: SecretsHold;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly reach: AiAccountsReach;
  readonly joined: JoinedReader;
  readonly joinedSince: JoinedSinceReader;
  readonly hidden: HiddenReader;
  readonly projects: ProjectReader;
  readonly custody: CustodyReader;
};

/** Takes what the package is given; provides every op below; registers what accounts do in the catalog's acts
 *  (`registerAccountsOnPlans` of `slice/ai-catalog`) and a consumer with `kernel/scheduler`; and returns the hold, or
 *  refuses.
 *
 *  Once the founder has chosen that the team's account serves members (`chooseAssistant`: `team` or `team_and_members`)
 *  and a list taken has a built-in plan, whichever comes last, the team is given an account on it, on, connected by
 *  nobody, so a team with no outside account has an AI; one removed is not made again, and one an administrator had
 *  connected on that plan and turned on stands in its place. Where the founder chose members' own accounts alone or no
 *  assistant, and while nobody has chosen, none is given.
 *
 *  `ai-accounts-upkeep` finishes what an act began and could not end: it empties the key places, ends the sign-ins in
 *  providers' programs and disconnects the keyholder's connections of accounts removed, of those whose member was
 *  deactivated or whose project was purged, of a connecting that was cut short, and of what an account presented before
 *  it was connected again; it drops sign-ins that lapsed; and it ends the loans of a member who left the project, back
 *  in it since or not. Each is found from the rows as they stand, and repeated or cut short leaves the same state. A
 *  place whose form may still bring a key is emptied again once it lapsed. Once a day it asks the keyholder how the
 *  connections it holds stand, and an account whose sign-in ended is `refused` from then, though no call was made. A
 *  deactivated member's sign-in in a provider's program is destroyed there without what opened it, which went as they
 *  were deactivated; the provider may hold it as good until they end it with the provider. Called once, at startup. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:er5np5 — The founder chooses how members reach the assistant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const startAiAccounts: (
  start: AiAccountsStart,
) => Outcome<AiAccountsRoot, OpNotOwned | OpNameTaken | DryRunMismatch> = startAiAccountsImpl;

/** Answers whether a member has switched the assistant's suggestions on for themselves; `false` until they do, and
 *  when it cannot be read. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export type SuggestionsReader = (member: Actor) => boolean;

/** Takes the hold, and returns that reader, which the composition root gives each package that offers suggestions, so
 *  there is one switch for all of them. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const suggestionsReader: (root: AiAccountsRoot) => SuggestionsReader = suggestionsReaderImpl;

/** An account that is on and whose owner has it explore: whose it is, how, and the member who last set that, on whose
 *  act a run that explores by it rests (`ExploringFor` of `kernel/credentials`). */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type AccountExploring = {
  readonly account: AiAccountId;
  readonly owner: AccountOwner;
  readonly exploring: Exclude<Exploring, "no">;
  readonly setBy: Actor;
};

/** Takes the hold, and returns what answers every such account at the instant it is asked, by account id, which the
 *  composition root gives the package that explores. It says what owners set and no more: whether an account may serve
 *  the work now is `AccountsForWork.choose`'s of `slice/ai-use` to say, and whether an owner said yes today where it is
 *  `ask_every_day`, that package's too. It judges nobody's sight, so what it answers is told to no caller. One whose
 *  record of who set it went with a purge is left out. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const exploringAccounts: (root: AiAccountsRoot) => () => readonly AccountExploring[] = exploringAccountsImpl;

// ---- codes shared by the ops ----

/** No account of that id is one the caller may see: it names nothing, or is another member's own, or a project's the
 *  caller cannot see. The three answer alike. An account removed is absent too, save to `aiUse` of `slice/ai-use`. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type AccountAbsent = "account_absent";
/** What refuses a caller who may not change an account. Another member's own answers as absent, to an administrator as
 *  to anyone. */
// canon:g9d4dd — A member's own subscription serves only that member
export type AccountCode = ArgumentsMalformed | NotASession | AccountAbsent | NotAnAdministrator | NotAnOwner;

// ---- an account ----

/** Whether an account can present itself to its provider: it can; it waits for its key to be entered; its provider no
 *  longer honors what it presents, its sign-in ended, or an administrator corrected the gateway's name for the team's
 *  own AI it is on, so it is invalid and serves nothing until its owner connects it again; or it is the built-in AI,
 *  which needs nothing. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type Connection = "held" | "awaited" | "refused" | "not_needed";

/** Which uses an account pays for: every part but exploring; standing questions; suggestions, to members who have
 *  switched them on (`switchSuggestions`); `reply`, the runs for options on a plan that begin as a member records a
 *  reply to an action, which they start without having accepted an estimate; and `limited_look`, an AI's looking by
 *  itself through documents limited to some projects for what bears on another project's question. A use switched off is refused, and never
 *  moves on to another account. One switched on is served only as far as the plan's provider does not rule it out: an
 *  account whose `AiAccount.unattended` is `ruled_out` serves no standing question and no such look. A new account pays
 *  for every part and for suggestions, and for no standing question and no run a reply starts, until its owner switches
 *  each on. `limited_look` alone governs those looks, whatever is said of `check`: until its owner says, an account pays
 *  for them, one connected before there was such a use too; but a member's own on a plan of the kind `subscription`, or
 *  on one that the list held says nothing of, doesn't until they switch it on. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export type AccountUses = {
  readonly [U in Exclude<AiPart, "explore"> | "standing" | "suggestion" | "reply" | "limited_look"]: boolean;
};

/** Whether an account pays for exploring: no; at most one item a day put before its owners, silence meaning no; or yes,
 *  within its limits. A new account's is no, and no account takes another's. One whose `AiAccount.unattended` is
 *  `ruled_out` explores nothing, whatever is set. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type Exploring = "no" | "ask_every_day" | "yes";

/** Whether other owners may put an account on their lists: a project's joined members on that project's, and members on
 *  their own. Both are off until its owner turns them on. Only the team's account and a discoverable project's can be
 *  opened so; a member lends an API account of their own to each project by itself (`lendAccount`). */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:g9d4dd — A member's own subscription serves only that member
export type OpenedTo = { readonly projects: boolean; readonly members: boolean };

/** What a member's own account may spend on teammates' work in one project it is lent to: a day or a month, and how
 *  much. It stops their work on the account. The lender's own work there is not in it. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export type LoanLimit = Pick<AccountLimit, "per" | "amount">;

/** An account lent to a project as its owner sees it: the project, since when, the limit, what is used of it in the
 *  period now, whether it can still be measured (as `LimitStanding` says) and when the period ends. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export type Loan = LimitUsed & {
  readonly project: ProjectId;
  readonly since: Instant;
  readonly limit: LoanLimit;
  readonly measurable: boolean;
  readonly ends: Instant;
};

/** What stopped an account: a call was charged to the gateway's own credits and not to the account. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export type AccountStop = { readonly since: Instant; readonly charged: Money | null };

/** How a provider stands for one account now: answering; at the provider's own limit, until an instant where stated;
 *  with no credit left there, until a call is answered again, such as a connection's test once its owner has added
 *  some; or down or very slow. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export type AccountHealth =
  | { readonly state: "answering" }
  | { readonly state: "at_provider_limit"; readonly since: Instant; readonly until: Instant | null }
  | { readonly state: "no_credit" | "down"; readonly since: Instant };

/** An account as someone who may only use it sees it: whose it is, its plan, the AIs it serves in order, and whether
 *  it is on. */
export type AccountLine = {
  readonly account: AiAccountId;
  readonly owner: AccountOwner;
  readonly name: string;
  readonly plan: AiPlanId;
  readonly ais: readonly AiId[];
  readonly on: boolean;
};

/** An account of a project as those who joined it and do not own it see it: its line and the limits set on it, not how
 *  much of them is used. `limits` is `null` for another owner's account on the project's list. */
// canon:s8y8kv — AI for this project
export type AccountWithLimits = AccountLine & { readonly limits: readonly AccountLimit[] | null };

/** An account that was removed: what it was, and when it went. `aiUse` and `aiLooksCost` of `slice/ai-use` still answer
 *  for it to those who own what it belonged to. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type RemovedAccount = {
  readonly account: AiAccountId;
  readonly name: string;
  readonly plan: AiPlanId;
  readonly removed: Instant;
};

/** What the AI of an account was told first and what came of it: when; whom the account was said to serve; the
 *  statement; the AI's reply, cut at 10,000 characters, `null` where it gave none; and whether it objected. A reply is
 *  the AI's words and never its provider's approval, and an objection stops nothing. Where several calls carried a
 *  statement, it is of one that brought an objection; else of one that carried the statement for a group; else of one
 *  whose statement told of `limited_look`; and of several such, of the first that brought a reply. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type OpeningGiven = Opening & {
  readonly sent: Instant;
  readonly reply: string | null;
  readonly objected: boolean;
};

/** What an account's provider charges nothing for each day (`ListedPlan.freeEachDay` of `slice/ai-catalog`) and how
 *  much of it is used, by every account of the copy on the same plan together, since one hosting account is charged for
 *  them all; when the day ends; who agreed to pay past it, `null` while nobody has; and whether the account may go past
 *  it now, which it may while that agreement stands and a limit in money that stops everyone's use of all of it does
 *  too. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export type FreeAmount = LimitUsed & {
  readonly most: Money;
  readonly ends: Instant;
  readonly agreed: { readonly by: Actor; readonly at: Instant } | null;
  readonly goesPast: boolean;
};

/** An account as its owners see it. `free` is `null` where its plan has no free amount. `place` is where the gateway
 *  holds its key; `keyDue` is the place a key is still to be entered, by the form or in the gateway's own dashboard,
 *  which while an account is connected again is not the place it serves from. `federated` is the name of the account
 *  the deployment calls it by. `opening` is what its AI was told since it was last connected, `null` until a call
 *  was made. `connectedBy` is `null` for the built-in AI's account
 *  that a team is given. `endsAt` is when a sign-in or a token that the keyholder holds ends by itself, `null` where
 *  it is renewed or nobody said; from then the account is `refused`. `tested` is of what it presents now, `null`
 *  until that was tested. `lentTo` is every project a member's own is lent to, and empty for another owner's.
 *  `unattended` is what its plan says of work nobody is there for, as the account is connected now, which a screen says
 *  beside the switches of standing questions, of exploring and of `limited_look`: where it is `ruled_out`, none runs on
 *  the account, switched on or not; where it is `not_clear`, each does once switched on, and why and any words are shown there. It
 *  never holds a key, a token, any part of one, its length or a digest of it. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export type AiAccount = AccountLine & {
  readonly way: ConnectWay;
  readonly reference: SecretReference | null;
  readonly federated: string | null;
  readonly endsAt: Instant | null;
  readonly place: KeyPlace | null;
  readonly keyDue: KeyPlace | null;
  readonly connection: Connection;
  readonly connectedBy: Actor | null;
  readonly connected: Instant;
  readonly uses: AccountUses;
  readonly exploring: Exploring;
  readonly unattended: Unattended;
  readonly openedTo: OpenedTo;
  readonly lentTo: readonly Loan[];
  readonly limits: readonly LimitStanding[];
  readonly free: FreeAmount | null;
  readonly warningAccepted: { readonly version: string; readonly by: Actor; readonly at: Instant } | null;
  readonly stopped: AccountStop | null;
  readonly health: AccountHealth;
  readonly tested: { readonly at: Instant; readonly worked: boolean } | null;
  readonly opening: OpeningGiven | null;
};

// ---- the founder's choice at setup ----

/** How members reach the assistant: by the `team`'s account, which serves those with none of their own; by `members`'
 *  own accounts alone, so that one who connects none works without the assistant; by both; or by `none`. */
// canon:er5np5 — The founder chooses how members reach the assistant
// canon:wk5zpd — The member chooses how to connect: their own subscription, their own API key, or skipping
export type AssistantReach = "team" | "members" | "team_and_members" | "none";

/** What the founder chose at setup, and who chose and when. */
// canon:er5np5 — The founder chooses how members reach the assistant
export type AssistantChosen = { readonly reach: AssistantReach; readonly by: Actor; readonly at: Instant };

/** The choice was made already. What it led to is changed where the team's accounts are. */
export type AssistantAlreadyChosen = "assistant_already_chosen";

/** Takes how members are to reach the assistant, and records it, once. Accounts are then connected as usual. With
 *  `team` or `team_and_members` the team is given the built-in AI's account, as `startAiAccounts` says, at once where a
 *  list with one is held. With `members` or `none` it is given none, since that account is the team's own and would
 *  serve every member who has none. The choice does nothing else: it keeps no material from AI (`keepFromAi` of
 *  `slice/ai-catalog`) and refuses no account connected later, a member's own or, by an administrator, the team's, the
 *  built-in AI's among them. Admitted to an administrator's session, which at setup is the founder's. */
// canon:er5np5 — The founder chooses how members reach the assistant
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
export const chooseAssistant: Op<
  { readonly reach: AssistantReach },
  AssistantChosen,
  ArgumentsMalformed | NotASession | NotAnAdministrator | AssistantAlreadyChosen,
  "authored"
> = OPS.chooseAssistant.op;

// ---- connecting ----

/** The plan cannot be connected that way. */
export type WayNotOffered = "way_not_offered";
/** The plan lapsed or was retired from the list, so no new account is made on it. */
export type PlanNotOffered = "plan_not_offered";
/** This copy's deployment names no federated account so called, of the plan's provider and set up for that owner. */
export type FederationAbsent = "federation_absent";
/** Another account is connected by that federated account already. */
export type FederationTaken = "federation_taken";
/** How the account is to be connected: by a key entered in the form that is answered; by one entered in the gateway's
 *  own dashboard; by a federated account the deployment names; by where its secret is kept; or by nothing, for the
 *  built-in AI. No key is given here. A sign-in is begun by `beginSignIn`. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:7gsw18 — Connect an AI
export type ConnectionGiven =
  | { readonly way: "key" }
  | { readonly way: "key_at_gateway" }
  | { readonly way: "federated"; readonly name: string }
  | { readonly way: "reference"; readonly reference: SecretReference }
  | { readonly way: "built_in" };

/** An account connected, or waiting for its key; and for `key` the form to enter it in, answered this once. The page
 *  that the browser is sent on to from the form calls `confirmKeyEntered`. A form that lapsed is had anew by
 *  `reconnectAccount`. */
export type Connecting = { readonly account: AiAccount; readonly give: SecretForm | null };

/** What connecting refuses with, whichever way. */
export type ConnectCode =
  | OwnerCode
  | NameMalformed
  | PlanUnknown
  | PlanNotOffered
  | WayNotOffered
  | LimitsNotTold
  | KeyStoreUnavailable
  | KeyStoreNotSetUp
  | FederationAbsent
  | FederationTaken
  | ReferenceUnreachable;

/** Takes whose account it is to be, its plan, a name for it and how it is to be connected; connects it; and answers it,
 *  off, last in its owner's list but for the built-in account the team was given, which an outside account goes before
 *  until an administrator orders the list, and serving every AI its plan reaches. Where the provider's secret does not
 *  say whether it is one member's, a project's or the team's, the owner given here is the caller's statement of it, and
 *  is recorded as that. The provider's terms are not asked about and refuse nothing. `told` is who, by what the caller
 *  was just shown, receives what is sent, recorded as `agreeToRecipient` does; one it leaves out, or that a later list
 *  adds, is still to be told of. `limitsTold` is what they were told of the way, all that `wayLimits` of
 *  `slice/ai-catalog` names for it. One connected by a key is `awaited`, and `keyDue` answers its place, until
 *  `confirmKeyEntered`. A place is recorded before a key can be put in it, so a connecting cut short leaves no key that
 *  nothing knows of. A session's act, which asks for the password (rule: the password). */
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
// canon:7gsw18 — Connect an AI
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const connectAccount: Op<
  {
    readonly owner: OwnerGiven;
    readonly plan: AiPlanId;
    readonly name: string;
    readonly given: ConnectionGiven;
    readonly told: readonly Recipient[];
    readonly limitsTold: readonly KeyholderLimit[];
  },
  Connecting,
  ConnectCode,
  "authored"
> = OPS.connectAccount.op;

/** Takes an account, what the caller was told of the way and how it is to be connected now, and replaces what it
 *  presents, its settings, limits and place in every list unchanged. Signed in to in a provider's program it can be
 *  lent no more, so its loans end; with its key given to that program they go on. A key is waited for in `keyDue`, a
 *  place of its own, and what the account presented before serves, if it still does, until `confirmKeyEntered`. Its AI
 *  is told anew how it is used. A session's act, which asks for the password (rule: the password). */
// canon:7gsw18 — Connect an AI
export const reconnectAccount: Op<
  {
    readonly account: AiAccountId;
    readonly given: ConnectionGiven;
    readonly limitsTold: readonly KeyholderLimit[];
  },
  Connecting,
  AccountCode | ConnectCode,
  "authored"
> = OPS.reconnectAccount.op;

/** The gateway's store holds no key at the place one is due, or none is due. A store that cannot say is refused as
 *  unavailable, and never as this. */
export type KeyNotFound = "key_not_found";

/** Takes an account whose key was to be entered, by the form or in the gateway's own dashboard, and, where the place it
 *  is due in holds one, connects it by that key and does away with what it presented before. The key never passes
 *  through here. A session's act. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export const confirmKeyEntered: Op<
  { readonly account: AiAccountId },
  AiAccount,
  AccountCode | WayNotOffered | KeyStoreUnavailable | KeyStoreNotSetUp | KeyNotFound,
  "authored"
> = OPS.confirmKeyEntered.op;

// ---- the team's way to its key store ----

/** How the team's way to its key store stands, by the keyholder's own word: this copy has no keyholder, or not a whole one
 *  (`not_installed`); it was installed without a gateway, which an update can add; the team has given no lasting key; it
 *  is `held`, as `LastingKeyState` of `fleet/keyholder` says; it `ended`, and keys entered before go on serving; or the
 *  keyholder does not say now (`not_told`). Never the key, or anything it could be worked out from. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type KeyStoreStanding =
  | { readonly state: "not_installed" | "no_gateway" | "none" | "not_told" }
  | {
      readonly state: "held";
      readonly name: string;
      readonly since: Instant;
      readonly endsAt: Instant | null;
      readonly gateways: "every" | "one";
    }
  | { readonly state: "ended"; readonly name: string; readonly why: LastingKeyEnd };

/** The same, and who can set it up: the team's administrators. */
export type TeamsKeyStore = { readonly standing: KeyStoreStanding; readonly decide: readonly Actor[] };

/** Takes nothing, and answers how the team's way to its key store stands and who decides on it, to every member, since
 *  whether anyone can enter a key rests on it. A session's look. */
// canon:a77h97 — AI providers
export const teamsKeyStore: Op<Record<string, never>, TeamsKeyStore, ArgumentsMalformed | NotASession, "look"> = OPS
  .teamsKeyStore.op;

/** What an administrator needs to make the lasting key and hand it over: Cloudflare's pages, the gateway's name there and
 *  the one the key is to have (`LastingKeyBegun` of `fleet/keyholder`), and the form that sends the key from the browser to
 *  the keyholder. */
export type KeyStoreBegun = Pick<LastingKeyBegun, "pages" | "gateway" | "name"> & { readonly give: SecretForm };

/** This copy has no keyholder, or no gateway to keep a key for: an installation's or an update's to mend. */
export type KeyStoreNotInstalled = "key_store_not_installed";

/** Begins the giving of the team's lasting key. What was given before serves until a new one is kept, and a form begun
 *  earlier serves no more. The browser is sent on from the form with `KeyReturned`, which proves nothing:
 *  `teamsKeyStore` says how it stands. An administrator's act, which asks for the password (rule: the password). */
// canon:7gsw18 — Connect an AI
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const beginKeyStore: Op<
  Record<string, never>,
  KeyStoreBegun,
  ArgumentsMalformed | NotASession | NotAnAdministrator | KeyStoreNotInstalled | KeyStoreUnavailable,
  "authored"
> = OPS.beginKeyStore.op;

/** Has the keyholder forget the team's lasting key, and answers how it stands then. Accounts connected already go on. No
 *  key can be entered until another is given, and one of an account removed meanwhile stays at the gateway until then. The
 *  lasting key itself stays one at Cloudflare until a person deletes it there. An administrator's act, which asks for the
 *  password (rule: the password). */
// canon:9wkf8f — The member can disconnect at any time
export const removeKeyStore: Op<
  Record<string, never>,
  KeyStoreStanding,
  ArgumentsMalformed | NotASession | NotAnAdministrator | KeyStoreUnavailable,
  "authored"
> = OPS.removeKeyStore.op;

/** A sign-in with a provider that a member has begun. */
export type SignInId = Branded<string, "SignInId">;

/** What the member is shown to sign in: how it ends; the provider's page to open, `null` where a token is entered; the
 *  code to type there, where it asks for one; the form for what they are to give, where it is given by one; and when it
 *  lapses. What a form or a returning browser brought ends at the page that calls `finishSignIn` with what the
 *  keyholder says came (`Returned`, or `ProgramReturned` for a provider's program), or carries the keyholder's own code
 *  of why nothing came of it. */
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
export type SignInShown = {
  readonly signIn: SignInId;
  readonly ends: SignInEnd;
  readonly page: string | null;
  readonly codeToType: string | null;
  readonly give: GiveForm | null;
  readonly lapses: Instant;
};

/** What a sign-in is for: a new account, or an account to connect again. */
export type SignInFor =
  { readonly owner: OwnerGiven; readonly plan: AiPlanId; readonly name: string } | { readonly account: AiAccountId };

/** The ways that are begun and finished as a sign-in is, the giving of a token or of a program's key among them. */
export type SignInWay = Extract<ConnectWay, "program" | "program_key" | "keyholder" | "keyholder_token">;

/** Takes what a sign-in is for, which way, and what the caller was told, as `connectAccount` does, and opens it: in the
 *  provider's own program, run for them, or with the keyholder. Nothing is connected yet, and an account connected
 *  again serves as it did. The member signs in on the provider's own page, so no password of theirs there is ever seen
 *  here, and neither is the token it ends in. A session's act, which asks for the password (rule: the password). */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const beginSignIn: Op<
  {
    readonly for: SignInFor;
    readonly way: SignInWay;
    readonly told: readonly Recipient[];
    readonly limitsTold: readonly KeyholderLimit[];
  },
  SignInShown,
  | AccountCode
  | OwnerCode
  | NameMalformed
  | PlanUnknown
  | PlanNotOffered
  | WayNotOffered
  | LimitsNotTold
  | ProviderUnavailable
  | RouteNotInstalled
  | SealKeyMissing,
  "authored"
> = OPS.beginSignIn.op;

/** No sign-in of that id or connection is the caller's; or it was finished; or the receipt is not one that waits. */
export type SignInAbsent = "sign_in_absent";
/** The sign-in lapsed before it was finished; the member begins again. */
export type SignInLapsed = "sign_in_lapsed";

/** What ends a sign-in: in a provider's program, the sign-in alone, or, where a code was given by the form, the
 *  program's own name for it that the browser brought back (`ProgramReturned`); with the keyholder, the connection and
 *  the receipt the browser brought (`Returned`), which stand for the token and open nothing. No code comes here. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type SignInBrought =
  | { readonly signIn: SignInId }
  | { readonly inProgram: ProgramReturned["signIn"] }
  | { readonly connection: ConnectionName; readonly receipt: Receipt };

/** What became, with the provider, of what an account presented and does no more: there was nothing; the provider
 *  confirmed it withdrawn; it lapses there by itself; or it may still be good there until its owner ends it with the
 *  provider, as a key always is. */
// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
export type AtProvider = "nothing" | "withdrawn" | "lapses" | "may_stay";

/** Takes what the caller's own sign-in ended in, and connects the account as `connectAccount` or `reconnectAccount`
 *  does, so a plan that lapsed or was retired since the sign-in began takes no new account; `before` is what became of
 *  what an account connected again presented. The token stays with the provider's program or the keyholder: a member's
 *  own serves only their own work. A receipt is taken only here, in the session of whoever began, so one led into
 *  finishing another's sign-in connects nothing. While a code the page gives has not come by the form, the sign-in waits.
 *  Asked again after a stop, it goes on. A session's act. */
// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const finishSignIn: Op<
  SignInBrought,
  { readonly account: AiAccount; readonly before: AtProvider },
  | AccountCode
  | OwnerCode
  | PlanNotOffered
  | SignInAbsent
  | SignInLapsed
  | SignInWaiting
  | SignInRefusedByProvider
  | ProviderUnavailable
  | RouteNotInstalled
  | SealKeyMissing
  | SecretUnreadable,
  "authored"
> = OPS.finishSignIn.op;

/** Takes an account and removes it: it pays for nothing from that instant, by an open hold either, and leaves every
 *  list; its key is taken out of the gateway's store, its sign-in ended in the provider's program, or its connection
 *  undone by the keyholder. `gone` is `false` where whoever keeps it did not answer, and it is then done as soon as
 *  they do. What the account paid for stays recorded, and is still answered by `aiUse` of `slice/ai-use`. A session's
 *  act. */
// canon:9wkf8f — The member can disconnect at any time
// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
export const removeAccount: Op<
  { readonly account: AiAccountId },
  { readonly account: AiAccountId; readonly gone: boolean; readonly atProvider: AtProvider },
  AccountCode,
  "authored"
> = OPS.removeAccount.op;

// ---- an account's settings ----

/** The account has nothing to present yet, or has to be connected again (`Connection`), so it cannot be turned on. */
export type NotConnected = "not_connected";
/** Its provider may read and train on what is sent, and the warning as it now stands was not accepted. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export type WarningUnaccepted = "warning_unaccepted";

/** Takes an account and on or off. Turning it off ends nothing under way; the next step finds it off. A session's
 *  act. */
// canon:7gsw18 — Connect an AI
export const switchAccount: Op<
  { readonly account: AiAccountId; readonly on: boolean },
  AiAccount,
  AccountCode | NotConnected | WarningUnaccepted,
  "authored"
> = OPS.switchAccount.op;

/** The version named is not the warning's version now, or the plan has no warning. */
export type WarningChanged = "warning_changed";

/** Takes an account and the version of the warning its owner was shown, and records that they accept that the provider
 *  may read and train on what is sent. A changed warning asks again, and the account pays for nothing until then. A
 *  session's act. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export const acceptWarning: Op<
  { readonly account: AiAccountId; readonly version: string },
  AiAccount,
  AccountCode | WarningChanged,
  "authored"
> = OPS.acceptWarning.op;

/** Takes an account and which uses it pays for, each given or left as it is (`null`). A session's act. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
export const setAccountUses: Op<
  { readonly account: AiAccountId; readonly uses: { readonly [U in keyof AccountUses]: boolean | null } },
  AiAccount,
  AccountCode,
  "authored"
> = OPS.setAccountUses.op;

/** Takes on or off, and switches the assistant's suggestions for the caller themselves, whoever's account pays. Off
 *  until they switch it on. A session's act. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export const switchSuggestions: Op<
  { readonly on: boolean },
  { readonly on: boolean },
  ArgumentsMalformed | NotASession,
  "authored"
> = OPS.switchSuggestions.op;

/** Takes an account and whether it pays for exploring. A session's act. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const setExploring: Op<
  { readonly account: AiAccountId; readonly exploring: Exploring },
  AiAccount,
  AccountCode,
  "authored"
> = OPS.setExploring.op;

/** The plan does not reach the AI, or an AI is named twice, or none is named. */
export type AisMismatched = "ais_mismatched";

/** Takes an account and the AIs it serves, in the order they are preferred. A session's act. */
// canon:s8y8kv — AI for this project
export const setAccountAis: Op<
  { readonly account: AiAccountId; readonly ais: readonly AiId[] },
  AiAccount,
  AccountCode | AisMismatched,
  "authored"
> = OPS.setAccountAis.op;

/** The account may not be opened to others: it is a member's own, which is lent to a project by `lendAccount` alone, or
 *  a hidden project's, whose name its place on another list would tell. */
// canon:g9d4dd — A member's own subscription serves only that member
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type NotOpenable = "not_openable";

/** Takes an account and whom it is opened to. Closing it, or its project's being hidden, takes it off every other
 *  owner's list from the next look or choice on. An opening, and a place on a list, from before its project was last
 *  hidden count for nothing afterward, so a project made discoverable again has its account opened, and added, anew. A
 *  session's act. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
export const openAccount: Op<
  { readonly account: AiAccountId; readonly to: OpenedTo },
  AiAccount,
  AccountCode | NotOpenable,
  "authored"
> = OPS.openAccount.op;

/** The account may not be lent: it is not a member's own, or it is no API account, being on a subscription, on the
 *  built-in AI, whose use the team would be charged for, or signed in to in a provider's program, which is a
 *  person's own sign-in and no API's. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:g9d4dd — A member's own subscription serves only that member
export type NotLendable = "not_lendable";
/** The caller was not told that they pay for their teammates' work. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export type PaymentNotTold = "payment_not_told";
/** The account is not lent to that project. */
export type NotLent = "not_lent";

/** Takes an API account of the caller's own, a project they have joined, their limit on what teammates' work spends of
 *  it there, and that they were told they pay for their teammates' work; and lends it: it stands last on the project's
 *  list and pays for that project's work, by the limit and by every limit the account has, for as long as the caller
 *  is in the project and the account is on. Any of the project's owners may move it or take it off. Lent again, it
 *  takes the limit given; its place is kept, or, where it was taken off, it is last again. A loan ends by itself once
 *  the account may be lent no more: it is signed in to in a provider's program, or a list changes its plan's kind. For
 *  the lender's own work it stays their own. Its AI is told anew where it was told that it serves one member. A
 *  session's act. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const lendAccount: Op<
  {
    readonly account: AiAccountId;
    readonly project: ProjectId;
    readonly limit: LoanLimit;
    readonly toldTheyPay: boolean;
  },
  AiAccount,
  | AccountCode
  | PositionCode
  | NotLendable
  | PaymentNotTold
  | LimitMalformed
  | MoneyNotMeasurable
  | SealKeyMissing
  | SecretUnreadable,
  "authored"
> = OPS.lendAccount.op;

/** Takes an account and a project it is lent to, and ends that: it leaves the project's list, and a teammate's step
 *  under way presents nothing more by it from the next call on. A session's act. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const endLoan: Op<
  { readonly account: AiAccountId; readonly project: ProjectId },
  AiAccount,
  AccountCode | NotLent,
  "authored"
> = OPS.endLoan.op;

/** The team's account is not stopped. */
export type NotStopped = "not_stopped";

/** Takes an account that a call charged to the gateway's own credits stopped, whoever's it is, and lets it serve again.
 *  Only an administrator does, who sees of another's account no more than its line in `aiAttention` of `slice/ai-use`:
 *  another owner's that is not stopped answers `account_absent`, as an id that names nothing does. A session's act. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const clearStop: Op<
  { readonly account: AiAccountId },
  { readonly account: AiAccountId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | AccountAbsent | NotStopped,
  "authored"
> = OPS.clearStop.op;

// ---- lists of accounts ----

/** The account is another owner's that has not opened it, or the list leaves out or repeats an account. */
export type ListMismatched = "list_mismatched";

/** An owner's accounts in the order they are used: its own, and those others opened that it added. Work goes on along
 *  them as `AccountsForWork.choose` of `slice/ai-use` says. An account connected and never yet turned on keeps its
 *  place and counts as none. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export type AccountOrder = {
  readonly owner: AccountOwner;
  readonly accounts: readonly AiAccountId[];
};

/** Takes an owner, all its accounts and any opened ones it adds, in order. A member's own that `rankAccounts` names are
 *  used as it has them. A session's act. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export const orderAccounts: Op<
  { readonly owner: OwnerGiven; readonly accounts: readonly AiAccountId[] },
  AccountOrder,
  OwnerCode | ListMismatched,
  "authored"
> = OPS.orderAccounts.op;

/** The ranking puts one of the team's accounts before a project's, which would move a project's cost to the team. The
 *  team's that the caller added to their own list is the team's still. */
// canon:mpg6yx — A member can rank the AI accounts available to them
export type TeamBeforeProject = "team_before_project";

/** Takes accounts available to the caller, in the order they would have them used, or `null` for the usual one: their
 *  own, the team's, and those of any project they have joined, which count in that project's work alone. It stands for
 *  every act until it is changed, and nobody is asked of it again. A member's own go anywhere, in the order given; the
 *  accounts of one project, or of the team, keep the order their owner declared, whatever is given; and one of others'
 *  that the caller added to their own list is not their own, so in a project's work it comes after that project's. One
 *  left out, or connected later, stands where the usual order has it: a project's right after the last of that
 *  project's given, or first of all where none was, so a member who orders their own alone still has the project pay
 *  first; and their own before the team's. A session's act. */
// canon:mpg6yx — A member can rank the AI accounts available to them
// canon:g9d4dd — A member's own subscription serves only that member
export const rankAccounts: Op<
  { readonly accounts: readonly AiAccountId[] | null },
  { readonly accounts: readonly AiAccountId[] | null },
  ArgumentsMalformed | NotASession | AccountAbsent | TeamBeforeProject,
  "authored"
> = OPS.rankAccounts.op;

/** Takes a project the caller has joined, whether or not they own it, and a team account opened to projects, and adds
 *  the account last on the project's list. Where the project had no account, the team's then pays for work in it before
 *  the own account of a member who has not ranked them otherwise. Any of the project's owners may take it off. A
 *  session's act. */
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
export const addTeamAccount: Op<
  { readonly project: ProjectId; readonly account: AiAccountId },
  AccountOrder,
  ArgumentsMalformed | NotASession | PositionCode | AccountAbsent | ListMismatched,
  "authored"
> = OPS.addTeamAccount.op;

// ---- which AIs may be used ----

/** Takes an AI, or `null` for none, and records it as the one the caller would have serve their work: it is used
 *  wherever the account that pays serves it and it is allowed there, and otherwise the account's own order holds. It
 *  never changes which account pays. A session's act. */
// canon:62q7rj — Your AI
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export const preferAi: Op<
  { readonly ai: AiId | null },
  { readonly ai: AiId | null },
  ArgumentsMalformed | NotASession | AiUnknown | NotAllowedAbove,
  "authored"
> = OPS.preferAi.op;

// ---- limits ----

/** How much, and of what: money, tokens (all that were sent and answered) or calls. */
export type Amount =
  { readonly in: "money"; readonly most: Money } | { readonly in: "tokens" | "calls"; readonly most: number };

/** A limit on one account, and on no other: what it covers (all of its use, or one type of use, exploring among them);
 *  whether everyone's use counts together or each member's apart, which is each member's budget; a day or a month; how
 *  much; and whether reaching it stops the use or only tells the owners, as before a budget runs out. An account may
 *  have one for each different combination of the first three with a unit and an effect. A day is the calendar day in
 *  the team's governing zone (`found/jurisdictions`), and in UTC while neither the team nor its profiles give one. A
 *  call keeps its instant, and which day and month it falls in is worked out when it is asked, so a zone corrected
 *  later corrects both. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
// canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type AccountLimit = {
  readonly covers: "all" | AiUse;
  readonly counts: "everyone" | "each_member";
  readonly per: "day" | "month";
  readonly amount: Amount;
  readonly does: "stop" | "alert";
};

/** How much of a limit is used, by everyone or by one member. `used` is what is known. `unstated` is there for a limit
 *  in money where calls in the period stated no cost in its currency and no price gives it, and for one in tokens where
 *  they stated none: how many, and the room held for them, which counts against the limit in place of what they took
 *  until that is reported. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type LimitUsed = {
  readonly used: Amount;
  readonly unstated: { readonly calls: number; readonly counted: Amount } | null;
};

/** A limit and how much of it is used in the period now, the most any one member has where each is counted apart, and
 *  then `byMember` has every member who used the account in it, by name; it is `null` where everyone's counts together.
 *  A limit in money that a later list leaves with no way to measure says so with `measurable`, and one that stops then
 *  refuses until the limits are set again. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export type LimitStanding = AccountLimit &
  LimitUsed & {
    readonly byMember: readonly (LimitUsed & { readonly member: Actor })[] | null;
    readonly measurable: boolean;
    readonly begins: Instant;
    readonly ends: Instant;
  };

/** The amount is not above zero, or is not a whole number of tokens or calls; or the limit is of each member's own use
 *  of `limited_look`, which is counted as nobody's, so that it would bind nothing. */
export type LimitMalformed = "limit_malformed";
/** Two of the limits given cover, count, run and do the same in the same unit. */
export type LimitsAlike = "limits_alike";
/** The limit is in money, and the account's plan reports none and has no prices, or has them, for any AI the account
 *  serves, in another currency, or another of its limits, a loan's among them, or what its plan gives for nothing, is
 *  in another currency; or, to `AccountsForWork.choose` of `slice/ai-use`, a list taken since left a limit that stops
 *  in that state. A limit in tokens or calls can be set. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type MoneyNotMeasurable = "money_not_measurable";

/** Takes an account and all the limits it is to have, replacing those it had. What was used already counts, and a step
 *  begun before counts for the room that `AccountsForWork.choose` of `slice/ai-use` would have held for it. A session's
 *  act. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export const setLimits: Op<
  { readonly account: AiAccountId; readonly limits: readonly AccountLimit[] },
  readonly LimitStanding[],
  AccountCode | LimitMalformed | LimitsAlike | MoneyNotMeasurable,
  "authored"
> = OPS.setLimits.op;

/** The account's plan has no free amount, so there is nothing to agree to: its owner pays from the first call. */
export type NothingFree = "nothing_free";
/** The account has no limit in money that stops everyone's use of all of it. */
export type LimitMissing = "limit_missing";

/** Takes the team's account on the built-in AI and whether the team agrees to pay the hosting provider for what is used
 *  past the free amount each day, and records it. A limit is set first (`setLimits`), and one taken away later brings
 *  the free amount back as the end of the day's use, as does agreeing no more. An account on that plan that is not the
 *  team's never goes past it, since the team's hosting account would be charged. An administrator's act. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export const payPastFree: Op<
  { readonly account: AiAccountId; readonly agree: boolean },
  AiAccount,
  ArgumentsMalformed | NotASession | NotAnAdministrator | AccountAbsent | NothingFree | LimitMissing,
  "authored"
> = OPS.payPastFree.op;

// ---- what a member is told first ----

/** Takes a recipient, and records that the caller was told their questions and the material read go to it. Asked once
 *  for each member and recipient, whichever account it is reached by. For work of no one member's, a run opened for the
 *  team or exploring for a project or the team, one of the paying account's owners must have been told. A session's
 *  act. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export const agreeToRecipient: Op<Recipient, Recipient, ArgumentsMalformed | NotASession, "authored"> =
  OPS.agreeToRecipient.op;

// ---- looking ----

/** An owner's AI: who decides, the team's administrators or the project's owners; the accounts in order; the accounts
 *  removed, `null` to who may not set them; the AIs allowed, `null` where nothing is narrowed; and the checks it
 *  requires. `accounts` is whole to who may set them, with its limits to others who joined the project, and the line
 *  alone to others for the team's. `federated` is every federated account the deployment names for this owner, to who
 *  may set its accounts, and `null` to others. `canAdd` is every account not on the list that the caller may add to it,
 *  by account id: to a project's owners each that `orderAccounts` takes, being opened to projects or lent to this one;
 *  to others who joined it the team's opened ones, which `addTeamAccount` takes; and none for the team.
 *  `assistantChosen` is what the founder chose at setup, `null` for a project and while nobody has chosen. */
// canon:er5np5 — The founder chooses how members reach the assistant
// canon:a77h97 — AI providers
// canon:s8y8kv — AI for this project
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
export type OwnersAi = {
  readonly decide: readonly Actor[];
  readonly order: AccountOrder;
  readonly accounts: readonly (AiAccount | AccountWithLimits | AccountLine)[];
  readonly canAdd: readonly AccountLine[];
  readonly removed: readonly RemovedAccount[] | null;
  readonly federated: readonly Omit<FederatedAccount, "owner">[] | null;
  readonly allowed: readonly AiId[] | null;
  readonly checks: readonly CheckStanding[];
  readonly keptAway: KeptAway;
  readonly sharesCounts: boolean | null;
  readonly retests: boolean | null;
  readonly assistantChosen: AssistantChosen | null;
};

/** Takes the team or a project, and answers its AI: the team's to every member, a project's to those who have joined
 *  it. A project the caller cannot see answers as absent. A session's look. */
// canon:a77h97 — AI providers
// canon:s8y8kv — AI for this project
export const ownersAi: Op<
  { readonly of: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId } },
  OwnersAi,
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
> = OPS.ownersAi.op;

/** One change to an owner's AI: who, when, what was done, the account it was done to where it was one, and what was
 *  set, never a secret. A loan names no project here. What an owner allows, requires or keeps away, and the team's own
 *  AIs, are `CatalogChange` of `slice/ai-catalog`'s, told here in the same order. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export type AiChange = {
  readonly by: Actor;
  readonly at: Instant;
  readonly what:
    | "assistant_chosen"
    | "connected"
    | "reconnected"
    | "key_entered"
    | "key_store_begun"
    | "key_store_removed"
    | "removed"
    | "switched"
    | "warning_accepted"
    | "uses_set"
    | "exploring_set"
    | "ais_set"
    | "opened"
    | "lent"
    | "loan_ended"
    | "stopped"
    | "stop_cleared"
    | "connection_refused"
    | "opening_sent"
    | "ordered"
    | "limits_set"
    | "past_free_agreed"
    | "counts_shared"
    | CatalogChange["what"];
  readonly account: AiAccountId | null;
  readonly set: JsonValue;
};

/** Where a page of changes begins, as an earlier page answered it. It names the last change of that page: its instant,
 *  which of the two packages holds it, and its own name there. */
export type ChangesAfter = Branded<string, "ChangesAfter">;

/** Takes an owner, where to begin and how many (at most 200), and answers the changes to its accounts and settings, the
 *  newest first, to those who may set them. Those that this package holds and those that `slice/ai-catalog` holds stand
 *  in one order: by their instant; of one instant, this package's before the other's; and of one instant and package,
 *  the later written first. No two stand alike in it, so each page goes on right after the last change of the page
 *  before, in both: none that stood then is missed, and none is told twice. A session's look. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:a77h97 — AI providers
export const aiChanges: Op<
  { readonly of: OwnerGiven; readonly after: ChangesAfter | null; readonly limit: number },
  { readonly changes: readonly AiChange[]; readonly next: ChangesAfter | null },
  OwnerCode,
  "look"
> = OPS.aiChanges.op;

// ---- what an account's AI is told first ----

/** The account was stopped by a call charged to the gateway's own credits. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export type AccountStopped = "account_stopped";
/** Whose use an account is for, as the statement to its AI has it: one member's own, or a group's, being the team's, a
 *  project's or one that a member lends. */
export type OpeningFor = "one_member" | "group_of_members";

/** What is said first to an account's AI: whom it was connected for, and the statement, to be sent whole ahead of
 *  anything else in the call. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type Opening = { readonly for: OpeningFor; readonly statement: string };

/** Takes whom an account was connected for, and returns the statement: that, and how Civicsmith may use it, its looking
 *  by itself through documents limited to some projects included. Civicsmith
 *  writes it, nobody who uses it can change it, and it names no member. Pure. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const openingStatement: (whom: OpeningFor) => string = openingStatementImpl;

// ---- what the use of accounts asks ----

/** What opens a member's sign-in in a provider's program, for the one call it was opened in: `reveal` answers it. It
 *  shows nothing when it is logged or turned into JSON, and its holder keeps neither it nor what it reveals past the
 *  call. */
export interface OpenedSignIn {
  reveal(): SignInRef;
}

/** What an account presents for one call, never a key or a provider's token: that the gateway holds its key, and where;
 *  the provider's program to ask, with what opens the sign-in there; the keyholder's connection, which adds the token;
 *  the federated account the deployment calls by, straight to its provider; the store that adds the secret; or
 *  nothing. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export type CallCredential =
  | { readonly by: "gateway"; readonly place: KeyPlace }
  | { readonly by: "program"; readonly program: ProgramId; readonly signIn: OpenedSignIn }
  | { readonly by: "keyholder"; readonly provider: ProviderId; readonly connection: ConnectionName }
  | { readonly by: "federated"; readonly name: string }
  | { readonly by: "reference"; readonly reference: SecretReference }
  | { readonly by: "built_in" };

/** A piece of work as an account is judged for it: the member whose act it is, `null` for no one member's; the project
 *  it is done directly in, or `null`; the part and the type of use, both of which an account must pay for; and whether
 *  nobody who asked for it is there. */
export type WorkToPay = {
  readonly member: Actor | null;
  readonly project: ProjectId | null;
  readonly part: AiPart;
  readonly use: AiUse;
  readonly unattended: boolean;
};

/** One thing that keeps an account from serving a piece of work, whatever AI is asked: its owner switched it off; a
 *  call charged to the gateway's credits stopped it; it has nothing to present, or its provider refused it; its plan's
 *  warning as it stands was not accepted; its owner has it not pay for the part or the use; or, for unattended work,
 *  its plan's provider rules that out, in the words given. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export type KeptFromServing =
  | { readonly by: "off" | "stopped" | "not_connected" | "warning_unaccepted" | "use_switched_off" }
  | { readonly by: "unattended_ruled_out"; readonly words: readonly TermsRead[] };

/** An account as a piece of work may be paid by it: its line, with the AIs it serves in order; whose AI that makes it
 *  (`of`), by the list it serves the work from: the project's on the project's list, the team's and a teammate's lent one
 *  too; the member's where their own stands on their own; and the team's in every other case, another project's account
 *  or the team's on a member's own list among them; how it is connected, and
 *  the number of that connecting; everything that keeps it from serving the work, in the order `KeptFromServing` names
 *  them; whether it explores; how its provider stands; and what binds its use: its limits, the loan by which it would
 *  pay, `null` for work it pays for as its owner's, and its plan's free amount, `null` where there is none. Of each,
 *  whether it can be measured now; what is used of it only `slice/ai-use` knows. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export type AccountToPay = {
  readonly line: AccountLine;
  readonly of: AccountOwner["kind"];
  readonly way: ConnectWay;
  readonly connecting: number;
  readonly keptBy: readonly KeptFromServing[];
  readonly exploring: Exploring;
  readonly health: AccountHealth;
  readonly limits: readonly (AccountLimit & { readonly measurable: boolean })[];
  readonly loan: (Pick<Loan, "limit" | "measurable"> & { readonly lender: Actor }) | null;
  readonly free: (Pick<FreeAmount, "most" | "goesPast"> & { readonly measurable: boolean }) | null;
};

/** What of an owner's accounts waits for them, or is told them once, by what this package holds: an account to connect
 *  again, one with no credit, or one whose warning changed, since when; one stopped; an AI's objection, by the
 *  connecting it was made to; an account of others' that left their list, by a name that says nothing of it, but to
 *  whoever had it leave; and one removed with a team's own AI. And of a project that the caller has joined and doesn't
 *  own: that it has no account any more, with each of another member's or project's that left its list (`served`), by
 *  which `slice/ai-use` tells those alone who worked by one, and names none. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type AccountWaits =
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
      readonly about: "objection";
      readonly account: AiAccountId;
      readonly connecting: number;
      readonly opening: OpeningGiven;
      /** Whether the statement objected to told of `limited_look`, so that an objection to it stands beside an earlier
       *  one to what was told before. */
      readonly toldOfLooks: boolean;
    }
  | { readonly about: "left_list"; readonly left: string; readonly list: AccountOwner }
  | {
      readonly about: "project_without";
      readonly project: ProjectId;
      readonly served: readonly { readonly account: AiAccountId; readonly left: string }[];
    }
  | { readonly about: "account_removed"; readonly removed: RemovedAccount; readonly aiName: string };

/** What a member's own page shows of accounts: the AI they prefer; the ranking they set, `null` for none; their own
 *  accounts, in order, and those removed; the opened ones they may add; whether suggestions are on; and the recipients
 *  they were told of. */
// canon:62q7rj — Your AI
export type MemberAccounts = {
  readonly prefers: AiId | null;
  readonly ranking: readonly AiAccountId[] | null;
  readonly order: AccountOrder;
  readonly accounts: readonly AiAccount[];
  readonly removed: readonly RemovedAccount[];
  readonly canAdd: readonly AccountLine[];
  readonly suggestions: boolean;
  readonly told: readonly Recipient[];
};

/** What this package answers to `slice/ai-use`, and writes for it (rule: asked within). What answers no promise answers
 *  at once, so that whoever judges by it and then holds room awaits nothing between; whoever awaited one of the others
 *  judges anew by these. */
export type AccountsHeld = {
  /** Ends the loans whose lender left the project or the team, and is awaited before `mayPay` and `forWork` in every call:
   *  a loan once refused for its lender's being away doesn't stand again when they are back. */
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  readonly ready: () => Promise<void>;
  /** Every account that may pay for the work, in the order they are used: the project's, the member's own, the team's,
   *  or as the member ranked them; for work of no one member's the team's alone. An account counts from when it was
   *  first turned on; one lent counts on the project's list while it is on, and never there for its lender. The order
   *  is judged here and nowhere else. */
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  // canon:mpg6yx — A member can rank the AI accounts available to them
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  readonly mayPay: (work: WorkToPay) => readonly AccountToPay[];
  /** One account, judged for the work alike, whatever its place in an order: `null` where there is none of that id, it
   *  was removed, or it is a member's own and the work another's with no loan of it to the project. */
  readonly forWork: (account: AiAccountId, work: WorkToPay) => AccountToPay | null;
  /** The number of an account's latest connecting, of one removed too; `null` where none of that id is held. */
  readonly latestConnecting: (account: AiAccountId) => number | null;
  /** Whether a recipient may be sent the work: the member named was told of it, or, for `null`, one of the payer's
   *  owners. */
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  readonly told: (member: Actor | null, payer: AccountOwner, recipient: Recipient) => boolean;
  /** The AI a member prefers, `null` for none. Whether their suggestions are on is `suggestionsReader`'s to say. */
  readonly prefers: (member: Actor) => AiId | null;
  /** Whether the caller may set an account, as each act that sets one judges it, and whose it is; one removed is found
   *  only where `orRemoved`. */
  readonly maySet: (
    ctx: CallContext,
    account: AiAccountId,
    orRemoved: boolean,
  ) => Promise<Outcome<AccountOwner, AccountCode>>;
  /** What the account presents for one call of the work, by which connecting, and what its AI is still to be told
   *  first. An AI that was told before of how the account is used, by a statement that said nothing of `limited_look`,
   *  is told again ahead of the first call of that use, and of no other. It opens a sign-in only for the call it was
   *  sealed for, and refuses another as an account that is absent.
   *  While it was awaited the account may have been stopped, removed, or connected again. */
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  readonly presents: (
    ctx: CallContext,
    account: AiAccountId,
    work: Pick<WorkToPay, "member" | "project" | "use">,
  ) => Promise<
    Outcome<
      { readonly presents: CallCredential; readonly connecting: number; readonly opening: Opening | null },
      AccountAbsent | NotConnected | SealKeyMissing | SecretUnreadable
    >
  >;
  /** Writes what a call's first report says of the connecting it presented: unless it `failed`, that the provider
   *  answers, which ends whatever `AccountHealth` it had before the call, an empty credit too, though the AI refused
   *  the work; and, for a connection's test, that it was tested and whether it worked. Nothing is taken of an earlier
   *  connecting, and a trouble noted since the call stands. */
  readonly noteCall: (
    tx: Transaction,
    call: {
      readonly account: AiAccountId;
      readonly connecting: number;
      readonly at: Instant;
      readonly ended: "answered" | "cut_short" | "refused" | "failed";
      readonly test: boolean;
    },
  ) => void;
  /** Writes what went wrong with the account's provider, unless the account was connected again since: a refused
   *  credential makes it `refused` until it is connected again; the rest is its `AccountHealth`, a limit with no end
   *  stated for an hour, a fall for a minute. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  readonly noteTrouble: (
    tx: Transaction,
    trouble: {
      readonly account: AiAccountId;
      readonly connecting: number;
      readonly what: "credential_refused" | "no_credit" | "down" | "limit";
      readonly until: Instant | null;
      readonly by: Actor;
    },
  ) => void;
  /** Stops the account from its next call on, with what was charged to the gateway's credits. One stopped or removed
   *  already stays as it is. */
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  readonly stopAccount: (
    tx: Transaction,
    stop: { readonly account: AiAccountId; readonly charged: Money | null; readonly by: Actor },
  ) => void;
  /** Writes that a call carried the statement on the connecting it presented, though the account was connected again or
   *  removed since; a later report of the same call adds a reply it left out, or an objection. `toldOfLooks` is `false`
   *  for a statement handed out before it told of `limited_look`, which is then written as it read, so that the AI is
   *  told again ahead of the first such call. */
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  readonly noteOpening: (
    tx: Transaction,
    sent: Pick<OpeningGiven, "for" | "reply" | "objected"> & {
      readonly account: AiAccountId;
      readonly connecting: number;
      readonly toldOfLooks: boolean;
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
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  readonly ofCaller: (ctx: CallContext) => Promise<{
    readonly owned: readonly { readonly owner: AccountOwner; readonly accounts: readonly AiAccount[] }[];
    readonly waits: readonly AccountWaits[];
  }>;
  /** The same accounts, by their lines and what their owner set of exploring, and the same that waits. It asks nothing of
   *  their use, whose calls would be added up at every page that reads the queue. */
  readonly waitingOf: (ctx: CallContext) => Promise<{
    readonly accounts: readonly (AccountLine & Pick<AiAccount, "exploring">)[];
    readonly waits: readonly AccountWaits[];
  }>;
};

/** Takes the hold, and returns what `slice/ai-use` asks of this package. */
export const accountsHeld: (root: AiAccountsRoot) => AccountsHeld = accountsHeldImpl;

/** What is used of what binds an account, in its period now: of a limit, by everyone or by each member as
 *  `LimitStanding` says; of a loan; or of a plan's free amount, by every account of the copy on the plan. */
export type LimitUse = Omit<LimitStanding, keyof AccountLimit | "measurable">;

/** What `slice/ai-use` tells of accounts, which an account shown to its owner says with it. `used` takes the call's
 *  context, for the team's days, and answers what holds at the instant it is asked: each limit's use, in the order
 *  given; a loan's, of teammates' work alone; and that of the free amount of a plan. `sharesCounts` is whether the team
 *  sends Civicsmith the counts it may. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export type UseOfAccounts = {
  readonly used: (ctx: CallContext) => Promise<{
    readonly limits: (account: AiAccountId, limits: readonly AccountLimit[]) => readonly LimitUse[];
    readonly loan: (
      account: AiAccountId,
      loan: Pick<Loan, "project" | "limit"> & { readonly lender: Actor },
    ) => LimitUsed & Pick<Loan, "ends">;
    readonly free: (plan: AiPlanId, most: Money) => LimitUsed & Pick<FreeAmount, "ends">;
  }>;
  readonly sharesCounts: () => boolean;
};

/** The use of accounts is registered already. */
export type UseRegistered = "use_registered";

/** Takes the hold and what the use of accounts tells, and registers it; there is one. `slice/ai-use` registers it as it
 *  starts. Until then no limit can be told: whatever would show an account to its owner throws, and no account serves.
 */
export const registerUseOfAccounts: (root: AiAccountsRoot, use: UseOfAccounts) => Outcome<true, UseRegistered> =
  registerUseOfAccountsImpl;
