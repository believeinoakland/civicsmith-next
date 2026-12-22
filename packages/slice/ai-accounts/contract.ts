// The contract of `slice/ai-accounts`: which AI account pays for a piece of AI work, which AIs it may use, what is kept
// away from AI, what a member is told first, and what the work cost; and the list of AIs those answers rest on. It calls
// no AI: `slice/assistant`, through whose one seam every AI call passes, asks here before each step and reports after
// each call. What reaches outside (the gateway that holds keys, a provider's sign-in, the list's address, the tester)
// is given at the start by the composition root. No provider is named here or in the code behind it: whatever is true of
// one provider, its plans, prices, terms and way of signing in, is data in the signed list, each fact with the page it
// was read on and the day.

import type {
  KeepAwayReader,
  KeepAwayUnreadable,
  NotAnAdministrator,
  NotAnOwner,
  NotASession,
  PositionCode,
  ProjectId,
  TeamKeptAway,
} from "@civicsmith/kernel-authority";
import type {
  ForTeam,
  OpenedSecret,
  PasswordConfirmer,
  PasswordWrong,
  SealKeyMissing,
  SecretMalformed,
  SecretPurpose,
  SecretsHold,
} from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Actor, Clock, HeadScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";

// ---- ids and names ----

/** An account's id kind: prefix `AIACCT`, opaque, so an id tells its reader nothing of how many accounts there are. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const AI_ACCOUNT_ID: IdKind<"AIACCT">;
/** An account's id. */
export type AiAccountId = Id<"AIACCT">;

/** The id kind of a team's test of an AI that is not listed: prefix `AITEST`, opaque. */
export declare const AI_TEST_ID: IdKind<"AITEST">;
/** A test's id. */
export type AiTestId = Id<"AITEST">;

/** One AI as the list names it: an exact version of a model at the host that serves it. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type AiId = Branded<string, "AiId">;
/** A provider: who a team has its account with. */
export type AiProviderId = Branded<string, "AiProviderId">;
/** A plan of a provider: what a team or member signs up for, such as pay-per-use keys or a subscription. */
export type AiPlanId = Branded<string, "AiPlanId">;

/** A calendar day, `YYYY-MM-DD`. */
export type Day = Branded<string, "Day">;

/** An amount of money: a plain decimal as text (`found/calc`'s `decimalText`), never a floating number, and its
 *  three-letter currency. Amounts of two currencies are never added. */
export type Money = { readonly amount: string; readonly currency: string };

// ---- what AI is used for ----

/** The parts of the assistant, a closed list: answering a question; drafting; reading an unclear page's picture; checks
 *  and plans; the intake interview; a case's account; what a charge or a rule means; investigating; extracting; and
 *  exploring. The first test gate judges an AI for each part apart. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type AiPart =
  | "ask"
  | "draft"
  | "transcribe"
  | "check"
  | "interview"
  | "case_account"
  | "explain_rule"
  | "investigate"
  | "extract"
  | "explore";

/** A type of use, by which use is switched, limited and counted: a part a member asked for; a member's standing question
 *  run without their act; a suggestion nobody asked for; or a connection's test. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type AiUse = AiPart | "standing" | "suggestion" | "connection_test";

// ---- who owns an account ----

/** Whose account it is: the team's, one project's, or one member's own. */
// canon:1gp92p — Account
export type AccountOwner =
  | { readonly kind: "team" }
  | { readonly kind: "project"; readonly project: ProjectId }
  | { readonly kind: "member"; readonly member: Actor };

/** Whose accounts or settings an act is about, as its caller says it: the team's, for an administrator; a project's, for
 *  any one of its owners; or the caller's own, which no act names another member for. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export type OwnerGiven =
  { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId } | { readonly kind: "own" };

// ---- the list of AIs: facts with their page and date ----

/** A fact about a provider, a plan or an AI: what is stated, by whom (the provider on a page, Civicsmith's own
 *  measurement, or an administrator for the team's own AI), where, the day it was read, and the words quoted, where they
 *  are; or that it is not known. A fact not known restricts nothing, save that a privacy check it leaves unanswered is
 *  not met; it is shown as not known, never as nothing, zero or no. */
export type Fact<T extends JsonValue> =
  | {
      readonly known: true;
      readonly value: T;
      readonly by: "provider" | "civicsmith" | "team";
      readonly page: string | null;
      readonly read: Day;
      readonly quote: string | null;
    }
  | { readonly known: false };

/** Words the list carries as data (a provider's name for a plan, a step of its guide, a warning), by language tag. They
 *  are content, as a quoted page is, and never Civicsmith's own words. */
export type ListedWords = { readonly [language: string]: string };

/** A way of connecting a plan: paste a key into Civicsmith's own screen; say that a key was entered in the gateway's own
 *  dashboard; sign in on the provider's own page; name where a secret is kept, without giving it; or, for the built-in
 *  AI, nothing at all. A subscription may be connected by a key as well as by a sign-in: the way and the kind of plan are
 *  apart, and no way is offered ahead of another. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
export type ConnectWay = "key" | "key_at_gateway" | "sign_in" | "reference" | "built_in";

/** How a provider's sign-in ends: its page shows a code the member pastes; its page returns the member to Civicsmith with
 *  a code; or the member types a code Civicsmith shows into the provider's page. */
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
export type SignInEnd = "code_pasted" | "returned" | "code_shown";

/** One of a provider's terms that bind who connects: the document, the words quoted, the page, the day read, and the day
 *  it takes effect where that is still to come. It is reading a member may open or not. No answer, refusal or offer in
 *  this package depends on one. */
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict nothing
export type PlanTerm = {
  readonly document: string;
  readonly quote: string;
  readonly page: string;
  readonly read: Day;
  readonly takesEffect: Day | null;
};

/** What a provider meters. */
export type Metered = "input" | "output" | "cache_read" | "cache_write" | "cache_write_long" | "search";

/** One price: what is metered, for how many units, the amount, and the input tokens above which it is the price, where a
 *  plan charges more for a long one. */
export type PriceLine = {
  readonly metered: Metered;
  readonly units: number;
  readonly price: Money;
  readonly aboveInput: number | null;
};

/** A plan as the list holds it: its provider and names; whether it is paid by use, by subscription, or is the built-in
 *  AI; the ways it can be connected; how its sign-in ends, where it has one; the guide of steps, each with the page to
 *  open; how the money is known (the provider reports each call's cost, the list's prices give it, or neither, as with a
 *  flat subscription); the warning to accept first, where the provider may read and train on what is sent, with its
 *  version; and the terms. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export type ListedPlan = {
  readonly plan: AiPlanId;
  readonly provider: AiProviderId;
  readonly name: ListedWords;
  readonly kind: "pay_per_use" | "subscription" | "built_in";
  readonly ways: readonly ConnectWay[];
  readonly signInEnds: SignInEnd | null;
  readonly guide: readonly { readonly words: ListedWords; readonly page: string | null }[];
  readonly money: "reported" | "priced" | "none";
  readonly trainsOnContent: { readonly version: string; readonly warning: ListedWords } | null;
  readonly terms: readonly PlanTerm[];
  readonly standing: ListedStanding;
};

/** The seven privacy and origin checks: the provider trains on nothing sent; no person there reads it by default; how
 *  long it is kept is stated; where it runs and under whose law is stated; it is passed on to nobody unnamed; the team's
 *  keep-away and first-use notice hold with it; and its developer is not a Chinese one. */
// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export type PrivacyCheck =
  | "no_training"
  | "no_human_reading"
  | "retention_stated"
  | "place_and_law_stated"
  | "no_onward_passing"
  | "limits_and_notice_hold"
  | "developer_origin";

/** What the first test gate found of one AI for one part: whether it may be used for it; the limits it passed with, as
 *  the gate's codes; and the test's version and day, or `null` where it has not been tested. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:1rzmzs — The first test gate decides which AIs Civicsmith offers, and does not gate a member's work
export type PartResult = {
  readonly verdict: "passes" | "passes_with_limits" | "not_suitable" | "not_tested";
  readonly limits: readonly string[];
  readonly tested: { readonly version: string; readonly day: Day } | null;
};

/** Where a listed AI or plan stands. `lapsed` and `retired` take no new work, and nothing already made with one changes;
 *  `watch` still serves, and says so. `because` is the trigger that moved it, `null` while it is simply listed. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export type ListedStanding = {
  readonly standing: "listed" | "watch" | "lapsed" | "retired";
  readonly from: Instant;
  readonly because:
    | "provider_retires_it"
    | "answers_changed"
    | "another_model_answered"
    | "team_results_differ"
    | "errors_reported"
    | "terms_changed"
    | "failed_retest"
    | "other"
    | null;
};

/** One AI as the list holds it: its name as people read it; its provider and the host that serves it, which together
 *  receive what is sent; its developer and where the developer is; the exact version asked for, and the names under which
 *  that version answers; the plans that reach it with each plan's prices; the announced day it ends; the adapter that
 *  speaks to it, with the least version needed and the settings it is handed; the seven checks; each part's result; and
 *  the measured cost of a typical piece of work for each part. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type ListedAi = {
  readonly ai: AiId;
  readonly name: string;
  readonly provider: AiProviderId;
  readonly host: AiProviderId;
  readonly developer: { readonly name: string; readonly place: Fact<string> };
  readonly model: string;
  readonly answersAs: readonly string[];
  readonly plans: readonly {
    readonly plan: AiPlanId;
    readonly prices: Fact<readonly PriceLine[]>;
  }[];
  readonly endsOn: Fact<Day>;
  readonly adapter: { readonly name: string; readonly atLeast: number; readonly settings: JsonValue };
  readonly checks: { readonly [C in PrivacyCheck]: Fact<boolean> };
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly typical: { readonly [P in AiPart]: TypicalUse | null };
  readonly standing: ListedStanding;
};

/** What one piece of work of a part has typically taken: calls and tokens, each from low to high, and money where it can
 *  be told, and how many pieces that was measured over. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type TypicalUse = {
  readonly calls: Span;
  readonly tokens: Span;
  readonly money: { readonly low: Money; readonly high: Money } | null;
  readonly over: number;
};

/** A range of whole numbers, both ends included. */
export type Span = { readonly low: number; readonly high: number };

/** What teams' tests found of one AI, listed or not: each part's result; the speed and cost of standard jobs; and each
 *  test counted, by the day it was made and the grade it carries, with the team named where the service publishes it. A
 *  test counts for six months. No test's conversation is ever here. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:npzxaq — Results other teams sent
export type SharedResult = {
  readonly ai: AiId | null;
  readonly name: string;
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly jobs: readonly { readonly job: string; readonly seconds: Span; readonly typical: TypicalUse }[];
  readonly tests: readonly { readonly by: string | null; readonly day: Day; readonly grade: string }[];
};

/** The whole list: its number, which only grows; when it was issued; the providers; the plans; the AIs; and teams'
 *  results. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export type AiList = {
  readonly format: "civicsmith-ai-list/1";
  readonly number: number;
  readonly issued: Instant;
  readonly providers: readonly { readonly provider: AiProviderId; readonly name: ListedWords; readonly page: string }[];
  readonly plans: readonly ListedPlan[];
  readonly ais: readonly ListedAi[];
  readonly results: readonly SharedResult[];
};

/** The text is not a list: a field is missing or unknown, a fact has no page or day, a listed version is a moving name,
 *  or an AI names a plan or provider the list lacks. The detail names the first place found. */
export type ListMalformed = "list_malformed";
/** The list is written in a format this copy does not read; it needs a newer release. */
export type ListFormatUnknown = "list_format_unknown";

/** Takes a list's text, from outside, and returns the list, whole or not at all. Pure, and the one reader: the service
 *  that publishes the list reads its own list by it before signing. It judges no signature. Never throws. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export declare const readAiList: (
  text: string,
) => Outcome<AiList, ListMalformed | ListFormatUnknown, { readonly at?: string }>;

// ---- what the composition root gives ----

/** A place in the gateway's own key store for one account's key, made from the account's id; two accounts never share
 *  one. */
export type KeyPlace = Branded<string, "KeyPlace">;

/** The gateway's key store did not answer, or this copy has not been given leave to use it. */
export type KeyStoreUnavailable = "key_store_unavailable";
/** The key store would not take the key. */
export type KeyRefused = "key_refused";

/** The gateway's key store, in the team's own hosting account: `put` hands a key straight to it, replacing any at the
 *  place; `held` says whether the place holds one, `null` when that cannot be told; `remove` empties the place. Nothing
 *  reads a key back. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export type KeyStore = {
  readonly put: (place: KeyPlace, key: string) => Promise<Outcome<true, KeyStoreUnavailable | KeyRefused>>;
  readonly held: (place: KeyPlace) => Promise<boolean | null>;
  readonly remove: (place: KeyPlace) => Promise<Outcome<true, KeyStoreUnavailable>>;
};

/** A sign-in opened with a provider: the page the member opens; the code they type there, where the provider asks for
 *  one; when it lapses; and what the adapter must be handed back to finish it, which is secret. */
export type SignInOpened = {
  readonly page: string;
  readonly codeToType: string | null;
  readonly lapses: Instant;
  readonly keep: string;
};

/** What a finished or renewed sign-in gives: a token to keep sealed, with when it ends if stated, or a key, which goes to
 *  the gateway's store as a pasted one does. */
export type SignInGiven =
  | { readonly gives: "token"; readonly token: string; readonly ends: Instant | null }
  | { readonly gives: "key"; readonly key: string };

/** The provider did not answer. */
export type ProviderUnavailable = "provider_unavailable";
/** The provider refused the sign-in: the code is wrong or used, or the member did not approve. */
export type SignInRefusedByProvider = "sign_in_refused_by_provider";
/** The member has not finished on the provider's page yet. */
export type SignInWaiting = "sign_in_waiting";

/** The providers' own sign-ins, behind `fleet/agent`'s adapters: `open` starts one for a plan, `finish` ends it with the
 *  code the member brought (`null` where the provider's page took one), and `renew` trades a token for the next. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
export type SignIns = {
  readonly open: (plan: ListedPlan) => Promise<Outcome<SignInOpened, ProviderUnavailable>>;
  readonly finish: (
    plan: ListedPlan,
    keep: string,
    code: string | null,
  ) => Promise<Outcome<SignInGiven, ProviderUnavailable | SignInRefusedByProvider | SignInWaiting>>;
  readonly renew: (
    plan: ListedPlan,
    token: string,
  ) => Promise<Outcome<SignInGiven, ProviderUnavailable | SignInRefusedByProvider>>;
};

/** Where a secret is kept that Civicsmith is told of and not given: the store, by the name the copy knows it under, and
 *  the secret's name in it. Neither is itself secret. */
// canon:7gsw18 — Connect an AI
export type SecretReference = { readonly store: string; readonly name: string };

/** No store of that name can be reached from this copy, or it holds nothing under the name. */
export type ReferenceUnreachable = "reference_unreachable";

/** Opens a secret kept elsewhere for one call; what it answers is kept by nobody. */
export type ReferenceReader = (reference: SecretReference) => Promise<Outcome<OpenedSecret, ReferenceUnreachable>>;

/** The list as fetched or shipped: its text and the signature over it. */
export type SignedList = { readonly text: string; readonly signature: string };

/** Fetches the newest signed list from its one address, or answers `null` when it cannot. The request says nothing of the
 *  team: no name, no setting, no version. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export type ListSource = () => Promise<SignedList | null>;

/** An adapter this copy can speak through, and its version. */
export type AdapterServed = { readonly name: string; readonly version: number };

/** What the tester found: each part's result, what was spent, and the sealed results as it sealed them, with exactly what
 *  they hold, readable. */
// canon:jg6v82 — Test an AI that isn't listed
export type TestFound = {
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly spent: UseTotals;
  readonly sealed: string;
  readonly holds: JsonValue;
};

/** The locked tester could not be started or reached. */
export type TesterUnavailable = "tester_unavailable";

/** The locked container that tests a team's own AI (`fleet/ai-tester`): `start` runs a test, holding the key for that
 *  run alone and stopping before its spending passes the ceiling; `read` answers how far it is, or what it found; `stop`
 *  ends it. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export type AiTester = {
  readonly start: (test: {
    readonly test: AiTestId;
    readonly ai: OwnAi;
    readonly key: string | null;
    readonly parts: readonly AiPart[];
    readonly ceiling: Money;
  }) => Promise<Outcome<true, TesterUnavailable>>;
  readonly read: (
    test: AiTestId,
  ) => Promise<
    | { readonly state: "running"; readonly partsDone: readonly AiPart[]; readonly spent: UseTotals }
    | { readonly state: "found"; readonly found: TestFound }
    | { readonly state: "failed" }
    | null
  >;
  readonly stop: (test: AiTestId) => Promise<void>;
};

/** Sends what a team chose to send to Civicsmith's service: a test's sealed results, or counts of errors and refusals by
 *  AI, with no content. Answers whether it was received. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type SendToService = (
  sent:
    | { readonly what: "test_results"; readonly sealed: string }
    | {
        readonly what: "counts";
        readonly counts: readonly {
          readonly ai: AiId;
          readonly day: Day;
          readonly calls: number;
          readonly errors: number;
          readonly refusals: number;
        }[];
      },
) => Promise<boolean>;

/** Whether a member has joined a project, or owns it, whoever is calling: `kernel/authority`'s answer, for work that goes
 *  on with no session of the member's. `null` when it cannot be read, which is taken as not joined. */
export type JoinedReader = (project: ProjectId, member: Actor) => boolean | null;

/** What reaches outside this package, each given by the composition root. One left `null` is not there in this copy: what
 *  needs it refuses with its own code, and everything else works. */
export type AiAccountsReach = {
  readonly keys: KeyStore | null;
  readonly signIns: SignIns | null;
  readonly references: ReferenceReader | null;
  readonly fetchList: ListSource | null;
  readonly tester: AiTester | null;
  readonly send: SendToService | null;
};

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head scope, its tables, its id kinds and its
 *  dependencies. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export declare const AI_ACCOUNTS_PACKAGE: PackageDeclaration<HeadScope>;

/** The purpose a provider's sign-in token is sealed under, for the composition root to bind with this package's name. It
 *  opens in a session's calls, the assistant's and the scheduler's. */
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
export declare const AI_SIGN_IN_PURPOSE: SecretPurpose;

/** The purpose a sign-in still open with a provider keeps its secret half under. It opens in a session's calls alone. */
export declare const AI_SIGN_IN_OPEN_PURPOSE: SecretPurpose;

/** This package's hold for the composition root. Held by it alone. */
export type AiAccountsRoot = Branded<object, "AiAccountsRoot">;

/** What starting this package takes: its store handle, ops hold and scheduler hold; its hold on the sealed secrets, bound
 *  with the two purposes above; the password confirmer; the clock and randomness; what reaches outside; the reader of who
 *  has joined a project; the adapters this copy speaks through; and the list the release ships with. */
export type AiAccountsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly secrets: SecretsHold;
  readonly confirmPassword: PasswordConfirmer;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly reach: AiAccountsReach;
  readonly joined: JoinedReader;
  readonly adapters: readonly AdapterServed[];
  readonly shippedList: SignedList;
};

/** The list the release ships with does not verify or does not read; the copy offers no AI but one it already holds. */
export type ShippedListUnusable = "shipped_list_unusable";

/** Takes what the package is given; provides every op below; registers two consumers with `kernel/scheduler`; and returns
 *  the hold, or refuses.
 *
 *  `ai-list` fetches the list once a day, and sends the counts a team chose to share. A list is taken only when its
 *  signature verifies, it reads, its number is greater than the one held, and it still names every AI and plan the held
 *  one names, so nothing leaves it unsaid; it is taken whole or not at all. Otherwise the last list goes on serving.
 *
 *  `ai-accounts-upkeep` finishes what an act began and could not end: it empties the key places of accounts removed, and
 *  of those whose member was deactivated or whose project was purged; it drops sign-ins that lapsed and room held for
 *  work that never reported; and it reads tests that are running. Each is found from the rows as they stand, and repeated
 *  or cut short leaves the same state. Called once, at startup. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export declare const startAiAccounts: (
  start: AiAccountsStart,
) => Outcome<AiAccountsRoot, OpNotOwned | OpNameTaken | DryRunMismatch | ShippedListUnusable>;

/** Takes the hold, and returns the reader of what is kept from AI, which the composition root registers with
 *  `kernel/authority` (`registerKeepAway`): whether the team's material is, and the projects whose own is. It answers
 *  `null` when it cannot read, which refuses every assistant. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export declare const keepAwayReader: (root: AiAccountsRoot) => KeepAwayReader;

/** Answers whether a member has switched the assistant's suggestions on for themselves; `false` until they do, and when it
 *  cannot be read. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export type SuggestionsReader = (member: Actor) => boolean;

/** Takes the hold, and returns that reader, which the composition root gives each package that offers suggestions, so
 *  there is one switch for all of them. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export declare const suggestionsReader: (root: AiAccountsRoot) => SuggestionsReader;

// ---- codes shared by the ops ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** No account of that id is one the caller may see: it names nothing, or is another member's own, or a project's the
 *  caller cannot see. The three answer alike. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type AccountAbsent = "account_absent";
/** The reason given is blank or missing, or longer than 2,000 characters. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export type ReasonMissing = "reason_missing";
/** The list of AIs names no plan of that id. */
export type PlanUnknown = "plan_unknown";
/** The list names no AI of that id, and neither does the team. */
export type AiUnknown = "ai_unknown";

/** What refuses a caller who may not set an owner's accounts and settings: the team's are an administrator's, a project's
 *  any one of its owners', and a member's own theirs alone. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type OwnerCode = ArgumentsMalformed | NotASession | NotAnAdministrator | PositionCode;

/** What refuses a caller who may not change an account. Another member's own answers as absent, to an administrator as to
 *  anyone. */
// canon:g9d4dd — A member's own subscription serves only that member
export type AccountCode = ArgumentsMalformed | NotASession | AccountAbsent | NotAnAdministrator | NotAnOwner;

// ---- an account ----

/** Whether an account can present itself to its provider: it can; it waits for a key to be entered at the gateway; the
 *  provider refused what it holds, or its sign-in ended, so its owner connects it again; or it is the built-in AI, which
 *  needs nothing. */
export type Connection = "held" | "awaited" | "refused" | "not_needed";

/** Which uses an account pays for: every part but exploring; standing questions; and suggestions, to members who have
 *  switched them on (`switchSuggestions`). A use switched off always refuses, and its work never moves to another
 *  account. A new account pays for every part and for suggestions, and for no standing question. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export type AccountUses = { readonly [U in Exclude<AiPart, "explore"> | "standing" | "suggestion"]: boolean };

/** Whether an account pays for exploring: no; at most one item a day put before its owners, silence meaning no; or yes,
 *  within its limits. A new account's is no, and no account takes another's. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type Exploring = "no" | "ask_every_day" | "yes";

/** Whether other owners may put an account on their lists: a project's joined members on that project's, and members on
 *  their own. Both are off until its owner turns them on. Only the team's account and a discoverable project's can be
 *  opened; a member's own serves that member alone, by subscription or by key. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:g9d4dd — A member's own subscription serves only that member
export type OpenedTo = { readonly projects: boolean; readonly members: boolean };

/** What stopped an account: a call was charged to the gateway's own credits and not to the account. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export type AccountStop = { readonly since: Instant; readonly charged: Money | null };

/** How a provider stands for one account now: answering; at the provider's own limit, until an instant where stated; or
 *  down or very slow. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export type AccountHealth =
  | { readonly state: "answering" }
  | { readonly state: "at_provider_limit"; readonly since: Instant; readonly until: Instant | null }
  | { readonly state: "down"; readonly since: Instant };

/** An account as someone who may only use it sees it: whose it is, its plan, the AIs it serves in order, and whether it is
 *  on. */
export type AccountLine = {
  readonly account: AiAccountId;
  readonly owner: AccountOwner;
  readonly name: string;
  readonly plan: AiPlanId;
  readonly ais: readonly AiId[];
  readonly on: boolean;
};

/** An account as its owners see it. It never holds a key, a token, any part of one, its length or a digest of it. */
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
export type AiAccount = AccountLine & {
  readonly way: ConnectWay;
  readonly reference: SecretReference | null;
  readonly place: KeyPlace | null;
  readonly connection: Connection;
  readonly connectedBy: Actor;
  readonly connected: Instant;
  readonly uses: AccountUses;
  readonly exploring: Exploring;
  readonly openedTo: OpenedTo;
  readonly limits: readonly LimitStanding[];
  readonly warningAccepted: { readonly version: string; readonly by: Actor; readonly at: Instant } | null;
  readonly stopped: AccountStop | null;
  readonly health: AccountHealth;
  readonly tested: { readonly at: Instant; readonly worked: boolean } | null;
};

// ---- connecting ----

/** The plan cannot be connected that way. */
export type WayNotOffered = "way_not_offered";
/** The plan lapsed or was retired from the list, so no new account is made on it. */
export type PlanNotOffered = "plan_not_offered";
/** The key given is blank, or longer than a key can be. */
export type KeyMalformed = "key_malformed";
/** The name given to the account is blank or longer than 80 characters. */
export type NameMalformed = "name_malformed";

/** How the account's secret is given: a key, handed straight to the gateway's store and kept nowhere here; that it will be
 *  entered in the gateway's own dashboard; where it is kept; or nothing, for the built-in AI. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:7gsw18 — Connect an AI
export type ConnectionGiven =
  | { readonly way: "key"; readonly key: string }
  | { readonly way: "key_at_gateway" }
  | { readonly way: "reference"; readonly reference: SecretReference }
  | { readonly way: "built_in" };

/** What connecting refuses with, whichever way. */
export type ConnectCode =
  | OwnerCode
  | PasswordWrong
  | NameMalformed
  | PlanUnknown
  | PlanNotOffered
  | WayNotOffered
  | KeyMalformed
  | KeyStoreUnavailable
  | KeyRefused
  | ReferenceUnreachable;

/** Takes whose account it is to be, its plan, a name for it, the caller's password and how its secret is given; connects
 *  it; and answers it, off, last in its owner's list, serving every AI its plan reaches. Where the provider's secret does
 *  not say whether it is one member's, a project's or the team's, the owner given here is the caller's statement of it,
 *  and is recorded as that. The provider's terms are not asked about and refuse nothing. An own account's connecting
 *  counts as its member's having read who receives what is sent. One entered at the gateway is `awaited`, and its place is
 *  answered, until `confirmKeyEntered`. A session's act. */
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
// canon:kx71ey — Where a provider's credential does not encode its scope, the principal conveys it when adding the credential to the record
// canon:7gsw18 — Connect an AI
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict nothing
export declare const connectAccount: Op<
  {
    readonly owner: OwnerGiven;
    readonly plan: AiPlanId;
    readonly name: string;
    readonly password: string;
    readonly given: ConnectionGiven;
  },
  AiAccount,
  ConnectCode,
  "authored"
>;

/** Takes an account, the caller's password and how its secret is given now, and replaces what it presents, its settings,
 *  limits and place in every list unchanged. The new secret is in place before the old one goes. A session's act. */
// canon:7gsw18 — Connect an AI
export declare const reconnectAccount: Op<
  { readonly account: AiAccountId; readonly password: string; readonly given: ConnectionGiven },
  AiAccount,
  AccountCode | ConnectCode,
  "authored"
>;

/** The gateway's store holds no key at the account's place, or cannot say. */
export type KeyNotFound = "key_not_found";

/** Takes an account whose key was to be entered in the gateway's own dashboard, and, where its place holds one, connects
 *  it. The key never passes through here. A session's act. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export declare const confirmKeyEntered: Op<
  { readonly account: AiAccountId },
  AiAccount,
  AccountCode | WayNotOffered | KeyStoreUnavailable | KeyNotFound,
  "authored"
>;

/** A sign-in with a provider that a member has begun. */
export type SignInId = Branded<string, "SignInId">;

/** What the member is shown to sign in: the provider's page to open, the code to type there where it asks for one, how it
 *  ends, and when it lapses. */
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
export type SignInShown = {
  readonly signIn: SignInId;
  readonly page: string;
  readonly codeToType: string | null;
  readonly ends: SignInEnd;
  readonly lapses: Instant;
};

/** What a sign-in is for: a new account, or an account to connect again. */
export type SignInFor =
  { readonly owner: OwnerGiven; readonly plan: AiPlanId; readonly name: string } | { readonly account: AiAccountId };

/** Takes what a sign-in is for and the caller's password, and opens it with the provider. Nothing is connected yet. The
 *  member signs in on the provider's own page, so no password of theirs there is ever seen here. A session's act. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
export declare const beginSignIn: Op<
  { readonly for: SignInFor; readonly password: string },
  SignInShown,
  | AccountCode
  | OwnerCode
  | PasswordWrong
  | NameMalformed
  | PlanUnknown
  | PlanNotOffered
  | WayNotOffered
  | ProviderUnavailable
  | SealKeyMissing,
  "authored"
>;

/** No sign-in of that id is the caller's, or it was finished. */
export type SignInAbsent = "sign_in_absent";
/** The sign-in lapsed before it was finished; the member begins again. */
export type SignInLapsed = "sign_in_lapsed";

/** Takes the caller's own sign-in and the code the provider gave (`null` where the provider's page took one), and connects
 *  the account as `connectAccount` or `reconnectAccount` does. A token is kept sealed: a member's own opens only for
 *  their own work. A key the provider gives goes to the gateway's store. The code is used once and kept nowhere. A
 *  session's act. */
// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
export declare const finishSignIn: Op<
  { readonly signIn: SignInId; readonly code: string | null },
  AiAccount,
  | AccountCode
  | OwnerCode
  | SignInAbsent
  | SignInLapsed
  | SignInWaiting
  | SignInRefusedByProvider
  | ProviderUnavailable
  | KeyStoreUnavailable
  | KeyRefused
  | SealKeyMissing
  | SecretMalformed,
  "authored"
>;

/** Takes an account and removes it: it pays for nothing from that instant, leaves every list, and its token is destroyed.
 *  `keyGone` is `false` where the gateway's store did not answer, and its key is then removed as soon as it does. What the
 *  account paid for stays recorded. A session's act. */
// canon:9wkf8f — The member can disconnect at any time
// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
export declare const removeAccount: Op<
  { readonly account: AiAccountId },
  { readonly account: AiAccountId; readonly keyGone: boolean },
  AccountCode,
  "authored"
>;

// ---- an account's settings ----

/** The account has nothing to present yet, or its provider refused it, so it cannot be turned on. */
export type NotConnected = "not_connected";
/** Its provider may read and train on what is sent, and the warning as it now stands was not accepted. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export type WarningUnaccepted = "warning_unaccepted";

/** Takes an account and on or off. Turning it off ends nothing under way; the next step finds it off. A session's act. */
// canon:7gsw18 — Connect an AI
export declare const switchAccount: Op<
  { readonly account: AiAccountId; readonly on: boolean },
  AiAccount,
  AccountCode | NotConnected | WarningUnaccepted,
  "authored"
>;

/** The version named is not the warning's version now, or the plan has no warning. */
export type WarningChanged = "warning_changed";

/** Takes an account and the version of the warning its owner was shown, and records that they accept that the provider may
 *  read and train on what is sent. A changed warning asks again, and the account pays for nothing until then. A session's
 *  act. */
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export declare const acceptWarning: Op<
  { readonly account: AiAccountId; readonly version: string },
  AiAccount,
  AccountCode | WarningChanged,
  "authored"
>;

/** Takes an account and which uses it pays for, each given or left as it is (`null`). A session's act. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
export declare const setAccountUses: Op<
  { readonly account: AiAccountId; readonly uses: { readonly [U in keyof AccountUses]: boolean | null } },
  AiAccount,
  AccountCode,
  "authored"
>;

/** Takes on or off, and switches the assistant's suggestions for the caller themselves, whoever's account pays. Off until
 *  they switch it on. A session's act. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
// canon:1kt4pe — Choose what your account pays for, and whether the assistant may suggest things without being asked
export declare const switchSuggestions: Op<
  { readonly on: boolean },
  { readonly on: boolean },
  ArgumentsMalformed | NotASession,
  "authored"
>;

/** Takes an account and whether it pays for exploring. A session's act. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export declare const setExploring: Op<
  { readonly account: AiAccountId; readonly exploring: Exploring },
  AiAccount,
  AccountCode,
  "authored"
>;

/** No exploring was put before the caller that still waits for an answer today. */
export type NothingAsked = "nothing_asked";

/** Takes an account and yes or no, and answers what was put before its owners today. The first answer stands; with none by
 *  the day's end nothing is explored. A session's act. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export declare const answerExploring: Op<
  { readonly account: AiAccountId; readonly explore: boolean },
  { readonly account: AiAccountId; readonly explore: boolean },
  AccountCode | NothingAsked,
  "authored"
>;

/** The plan does not reach the AI, or an AI is named twice, or none is named. */
export type AisMismatched = "ais_mismatched";

/** Takes an account and the AIs it serves, in the order they are preferred. A session's act. */
// canon:s8y8kv — AI for this project
export declare const setAccountAis: Op<
  { readonly account: AiAccountId; readonly ais: readonly AiId[] },
  AiAccount,
  AccountCode | AisMismatched,
  "authored"
>;

/** The account may not be opened to others: it is a member's own, or a hidden project's, whose name its place on another
 *  list would tell. */
// canon:g9d4dd — A member's own subscription serves only that member
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type NotOpenable = "not_openable";

/** Takes an account and whom it is opened to. Closing it, or its project's being hidden, takes it off every other owner's
 *  list at once, and opening it again puts it back on none. A session's act. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
export declare const openAccount: Op<
  { readonly account: AiAccountId; readonly to: OpenedTo },
  AiAccount,
  AccountCode | NotOpenable,
  "authored"
>;

/** The account is not stopped. */
export type NotStopped = "not_stopped";

/** Takes an account that a call charged to the gateway's own credits stopped, whoever's it is, and lets it serve again.
 *  Only an administrator does, who sees of another's account no more than its line in `aiAttention`. A session's act. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export declare const clearStop: Op<
  { readonly account: AiAccountId },
  { readonly account: AiAccountId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | AccountAbsent | NotStopped,
  "authored"
>;

// ---- lists of accounts ----

/** The account is another owner's that has not opened it, or the list leaves out or repeats an account. */
export type ListMismatched = "list_mismatched";

/** An owner's accounts in the order they are used: its own, and those others opened that it added. Only an owner's first
 *  is used, until it is at its limit; whether the work then goes on along the list is the owner's to say with
 *  `carriesOn`, and it is off until they do. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export type AccountOrder = {
  readonly owner: AccountOwner;
  readonly accounts: readonly AiAccountId[];
  readonly carriesOn: boolean;
};

/** Takes an owner, all its accounts and any opened ones it adds, in order, and whether work at a limit carries on along
 *  them. A session's act. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export declare const orderAccounts: Op<
  { readonly owner: OwnerGiven; readonly accounts: readonly AiAccountId[]; readonly carriesOn: boolean },
  AccountOrder,
  OwnerCode | ListMismatched,
  "authored"
>;

/** Takes a project the caller has joined, whether or not they own it, and a team account opened to projects, and adds the
 *  account last on the project's list. Where the project had no account, the team's then pays for work in it before
 *  anyone's own. Any of the project's owners may take it off. A session's act. */
// canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
export declare const addTeamAccount: Op<
  { readonly project: ProjectId; readonly account: AiAccountId },
  AccountOrder,
  ArgumentsMalformed | NotASession | PositionCode | AccountAbsent | ListMismatched,
  "authored"
>;

// ---- which AIs may be used ----

/** An AI named is not one the team allows. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type NotAllowedAbove = "not_allowed_above";

/** Takes the team or a project and the AIs that may be used for its work, or `null` to narrow nothing. The team's binds
 *  all work in Civicsmith, whoever pays, a member's own subscription included; a project's binds the work done directly in
 *  it, and names only AIs the team allows. An AI the team takes away later is gone from every project's at once. Until an
 *  administrator chooses, every listed AI is allowed; once chosen, an AI listed later is not, until it is added. A
 *  session's act. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
// canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
export declare const allowAis: Op<
  {
    readonly for: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId };
    readonly ais: readonly AiId[] | null;
  },
  { readonly ais: readonly AiId[] | null },
  OwnerCode | AiUnknown | NotAllowedAbove,
  "authored"
>;

/** Takes an AI, or `null` for none, and records it as the one the caller would have serve their work: it is used wherever
 *  the account that pays serves it and it is allowed there, and otherwise the account's own order holds. It never changes
 *  which account pays. A session's act. */
// canon:62q7rj — Your AI
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export declare const preferAi: Op<
  { readonly ai: AiId | null },
  { readonly ai: AiId | null },
  ArgumentsMalformed | NotASession | AiUnknown | NotAllowedAbove,
  "authored"
>;

/** A level above requires the check, so it cannot be left off here; the detail of a check's standing names which. */
// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export type CheckLocked = "check_locked";

/** Takes an owner, a check and whether it is required. The team's binds everyone. Where the team does not require it, a
 *  project's binds all work done directly in the project, whoever's account pays, and a member's binds their own work.
 *  All seven are required until an administrator says otherwise. A session's act. */
// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export declare const requireCheck: Op<
  { readonly for: OwnerGiven; readonly check: PrivacyCheck; readonly required: boolean },
  readonly CheckStanding[],
  OwnerCode | CheckLocked,
  "authored"
>;

/** One check as it stands for some work: whether it is required, and by which levels. */
// canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
export type CheckStanding = {
  readonly check: PrivacyCheck;
  readonly required: boolean;
  readonly by: readonly ("team" | "project" | "member")[];
};

// ---- limits ----

/** How much, and of what: money, tokens (all that were sent and answered) or calls. */
export type Amount =
  { readonly in: "money"; readonly most: Money } | { readonly in: "tokens" | "calls"; readonly most: number };

/** A limit on one account, and on no other: what it covers (all of its use, or one type of use, exploring among them);
 *  whether everyone's use counts together or each member's apart; a day or a month, in the team's time zone; how much; and
 *  whether reaching it stops the use or only tells the owners. An account may have one for each different combination of
 *  the first three with a unit and an effect. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
// canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type AccountLimit = {
  readonly covers: "all" | AiUse;
  readonly counts: "everyone" | "each_member";
  readonly per: "day" | "month";
  readonly amount: Amount;
  readonly does: "stop" | "alert";
};

/** A limit and how much of it is used in the period now, the most any one member has where each is counted apart. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type LimitStanding = AccountLimit & { readonly used: Amount; readonly begins: Instant; readonly ends: Instant };

/** The amount is not above zero, or is not a whole number of tokens or calls. */
export type LimitMalformed = "limit_malformed";
/** The limit is in money, and the account's plan reports none and has no prices, or has them in another currency. A limit
 *  in tokens or calls can be set. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type MoneyNotMeasurable = "money_not_measurable";

/** Takes an account and all the limits it is to have, replacing those it had. What was used already counts. A session's
 *  act. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export declare const setLimits: Op<
  { readonly account: AiAccountId; readonly limits: readonly AccountLimit[] },
  readonly LimitStanding[],
  AccountCode | LimitMalformed | MoneyNotMeasurable,
  "authored"
>;

// ---- keeping material away from AI ----

/** Whether material is kept away from AI, who last changed that, when, and why in their words; the last three `null` where
 *  nobody has. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export type KeptAway = {
  readonly on: boolean;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly reason: string | null;
};

/** Takes the team or a project, on or off, and a reason, which turning it on needs. The team's keeps everything from every
 *  assistant, whoever's account; a project's keeps what is the project's own, and what the project shares follows the
 *  team's. It holds from the next call on, a run under way included. A session's act. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export declare const keepFromAi: Op<
  {
    readonly what: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId };
    readonly on: boolean;
    readonly reason: string | null;
  },
  KeptAway,
  OwnerCode | ReasonMissing,
  "authored"
>;

/** Takes nothing, or a project, and answers whether the team's material, or that project's own, is kept away: the team's to
 *  every member, a project's to those who have joined it. A session's look. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export declare const keptFromAi: Op<
  { readonly project: ProjectId | null },
  KeptAway,
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
>;

// ---- what a member is told first ----

/** Who receives what is sent: the provider, and the host that serves the AI, which may be one and the same. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type Recipient = { readonly provider: AiProviderId; readonly host: AiProviderId };

/** Takes a recipient, and records that the caller was told their questions and the material read go to it. Asked once for
 *  each member and recipient. A session's act. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export declare const agreeToRecipient: Op<Recipient, Recipient, ArgumentsMalformed | NotASession, "authored">;

// ---- looking ----

/** The list as this copy holds it: its number, when it was issued, when it was last fetched (`null` for the shipped one),
 *  whether that is two weeks ago or more, and whether a newer one is out that this release cannot read. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
export type ListState = {
  readonly number: number;
  readonly issued: Instant;
  readonly fetched: Instant | null;
  readonly old: boolean;
  readonly newerUnread: boolean;
};

/** Why an AI is not offered for a piece of work, every reason that holds: not allowed by the team or the project; a
 *  required check it does not meet, or that nobody has answered for it; it has not passed the test for the part, or was
 *  not tested for it; it lapsed or was retired, or its plan was; or it needs a newer release. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type NotOffered =
  | { readonly why: "not_allowed"; readonly by: "team" | "project" }
  | { readonly why: "check_not_met" | "check_unanswered"; readonly check: PrivacyCheck }
  | { readonly why: "part_not_passed" | "part_not_tested"; readonly part: AiPart }
  | { readonly why: "lapsed" | "retired" | "plan_ended" | "needs_newer_release" };

/** One AI in the list as a caller may use it: the AI as listed, or as the team's own; and, by part, why it is not offered
 *  to them there, empty where it is. */
export type CatalogEntry = {
  readonly ai: ListedAi | OwnAi;
  readonly notOffered: { readonly [P in AiPart]: readonly NotOffered[] };
};

/** Takes a project, or `null` for work in none, and answers the list's state, its providers and plans, and every AI with
 *  why it is or is not offered for the caller's work there. A session's look, for every member. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
// canon:a77h97 — AI providers
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export declare const aiCatalog: Op<
  { readonly project: ProjectId | null },
  {
    readonly list: ListState;
    readonly providers: AiList["providers"];
    readonly plans: readonly ListedPlan[];
    readonly entries: readonly CatalogEntry[];
  },
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
>;

/** Takes nothing, and answers what teams' tests found of each AI, listed or not. A session's look, for every member. */
// canon:npzxaq — Results other teams sent
export declare const aiResults: Op<Record<never, never>, readonly SharedResult[], NotASession, "look">;

/** What would serve the caller for one part: the account, its owner and the AI; or the code of why nothing would, as
 *  `chooseAccount` would refuse. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export type ServedBy =
  | { readonly served: true; readonly account: AccountLine; readonly ai: AiId }
  | { readonly served: false; readonly code: ChooseCode };

/** Takes a project, or `null` for work in none, and answers the caller's own page: what serves them now, by part; the AI
 *  they prefer; their own accounts, in order; the opened accounts they may add; the checks in force for them; whether
 *  suggestions are on; the recipients they were told of; and whether the team's material is kept away. A session's look. */
// canon:62q7rj — Your AI
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export declare const myAi: Op<
  { readonly project: ProjectId | null },
  {
    readonly serving: { readonly [P in AiPart]: ServedBy };
    readonly prefers: AiId | null;
    readonly order: AccountOrder;
    readonly accounts: readonly AiAccount[];
    readonly canAdd: readonly AccountLine[];
    readonly checks: readonly CheckStanding[];
    readonly suggestions: boolean;
    readonly told: readonly Recipient[];
    readonly keptAway: KeptAway;
  },
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
>;

/** An owner's AI: the accounts in order; the AIs allowed, `null` where nothing is narrowed; the checks it requires; and,
 *  for a project, its owners, who decide. `accounts` is whole to who may set them and their lines alone to who may not. */
// canon:a77h97 — AI providers
// canon:s8y8kv — AI for this project
export type OwnersAi = {
  readonly order: AccountOrder;
  readonly accounts: readonly (AiAccount | AccountLine)[];
  readonly allowed: readonly AiId[] | null;
  readonly checks: readonly CheckStanding[];
  readonly keptAway: KeptAway;
  readonly sharesCounts: boolean | null;
  readonly retests: boolean | null;
};

/** Takes the team or a project, and answers its AI: the team's to every member, a project's to those who have joined it. A
 *  project the caller cannot see answers as absent. A session's look. */
// canon:a77h97 — AI providers
// canon:s8y8kv — AI for this project
export declare const ownersAi: Op<
  { readonly of: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId } },
  OwnersAi,
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
>;

/** One change to an owner's AI: who, when, what was done, the account it was done to where it was one, and what was set,
 *  never a secret. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export type AiChange = {
  readonly by: Actor;
  readonly at: Instant;
  readonly what:
    | "connected"
    | "reconnected"
    | "removed"
    | "switched"
    | "warning_accepted"
    | "uses_set"
    | "exploring_set"
    | "ais_set"
    | "opened"
    | "stopped"
    | "stop_cleared"
    | "connection_refused"
    | "ordered"
    | "allowed"
    | "check_required"
    | "limits_set"
    | "kept_away"
    | "own_ai_saved"
    | "own_ai_removed"
    | "counts_shared"
    | "retests_switched";
  readonly account: AiAccountId | null;
  readonly set: JsonValue;
};

/** Where a page of changes begins, as an earlier page answered it. */
export type ChangesAfter = Branded<string, "ChangesAfter">;

/** Takes an owner, where to begin and how many (at most 200), and answers the changes to its accounts and settings, the
 *  newest first, to those who may set them. A session's look. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:a77h97 — AI providers
export declare const aiChanges: Op<
  { readonly of: OwnerGiven; readonly after: ChangesAfter | null; readonly limit: number },
  { readonly changes: readonly AiChange[]; readonly next: ChangesAfter | null },
  OwnerCode,
  "look"
>;

// ---- what was used, and what it cost ----

/** Use added up: calls; tokens; the money known, by currency; and how many calls stated no money. A sum with any of those
 *  is not the whole cost, and one with nothing else is not measurable in money, never zero. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type UseTotals = {
  readonly calls: number;
  readonly tokens: number;
  readonly money: readonly Money[];
  readonly callsWithoutMoney: number;
};

/** One line of use: a day, the account, the member whose act it was (`null` for exploring, and for the team's own runs),
 *  the type of use, the AI, and the totals. */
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

/** Takes the caller's own use, or one account, and a first and last day, and answers its use by day, member, type and AI.
 *  An account's is for its owners alone, by member and by name; a member's own account's is theirs alone; and a member's
 *  own use is theirs on whichever account. No line says what the work was or which project it was in, so an administrator
 *  learns of no project they cannot see. A session's look. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:m8v6tg — A refusal never names a project the caller cannot see
export declare const aiUse: Op<
  {
    readonly of: { readonly kind: "mine" } | { readonly kind: "account"; readonly account: AiAccountId };
    readonly from: Day;
    readonly to: Day;
  },
  readonly UseLine[],
  AccountCode | SpanMalformed,
  "look"
>;

/** Something that waits for the caller, or that they are told once: exploring to answer today; a limit or an alert
 *  reached; an account to connect again; an account stopped; a warning that changed; an AI or a plan that lapsed or ends
 *  on a day, among those an account of theirs serves; a term that takes effect soon; an opened account that left their
 *  list; the list grown old; a team test finished; or re-testing switched off. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
export type AiAttention =
  | { readonly about: "exploring"; readonly account: AiAccountId; readonly question: Id<string>; readonly day: Day }
  | { readonly about: "limit" | "alert"; readonly account: AiAccountId; readonly limit: LimitStanding }
  | { readonly about: "reconnect" | "warning_changed"; readonly account: AiAccountId; readonly since: Instant }
  | {
      readonly about: "stopped";
      readonly account: AiAccountId;
      readonly whose: "team" | "another_owner";
      readonly stop: AccountStop;
    }
  | { readonly about: "ai_ending"; readonly ai: AiId; readonly standing: ListedStanding; readonly on: Day | null }
  | { readonly about: "term"; readonly plan: AiPlanId; readonly term: PlanTerm }
  | { readonly about: "left_list"; readonly name: string; readonly at: Instant }
  | { readonly about: "list_old"; readonly fetched: Instant | null }
  | { readonly about: "test_done"; readonly test: AiTestId }
  | { readonly about: "retests_off"; readonly since: Instant };

/** Takes nothing, and answers everything of that kind for the caller now, derived from the record as it stands: what
 *  concerns the team's accounts to administrators, a project's to its owners, a member's to that member. A stopped
 *  account that is not the team's is told to administrators as another owner's, with what was charged, since the charge
 *  fell on the team; whether it is a member's or a project's is not said, so no hidden project is given away. A session's look. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export declare const aiAttention: Op<Record<never, never>, readonly AiAttention[], NotASession, "look">;

// ---- a team's own AI that is not listed ----

/** An AI a team brings itself: its name; its address; the model asked for; the adapter that speaks to it; who hosts it and
 *  who made it; what the administrator states of each check and of its prices; and its test, `null` until one finished.
 *  It is used only for the parts it passed, under every check and choice a listed one is, and says that the team tested
 *  it. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export type OwnAi = {
  readonly ai: AiId;
  readonly plan: AiPlanId;
  readonly name: string;
  readonly address: string;
  readonly model: string;
  readonly adapter: string;
  readonly host: string;
  readonly developer: string;
  readonly checks: { readonly [C in PrivacyCheck]: Fact<boolean> };
  readonly prices: Fact<readonly PriceLine[]>;
  readonly result: {
    readonly test: AiTestId;
    readonly day: Day;
    readonly parts: { readonly [P in AiPart]: PartResult };
  } | null;
};

/** The address is not a public `https` one. */
export type AddressRefused = "address_refused";
/** This copy speaks through no adapter of that name. */
export type AdapterUnknown = "adapter_unknown";

/** Takes an AI the team brings, a new one or one it brought before, and saves it with a plan of its own, by which an
 *  account is connected as any other's is. What its result rested on having changed, its result is gone. An
 *  administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
export declare const saveOwnAi: Op<
  { readonly ai: AiId | null; readonly own: Omit<OwnAi, "ai" | "plan" | "result"> },
  OwnAi,
  ArgumentsMalformed | NotASession | NotAnAdministrator | AiUnknown | NameMalformed | AddressRefused | AdapterUnknown,
  "authored"
>;

/** Takes an AI the team brought and removes it with the accounts on its plan. An administrator's act. */
export declare const removeOwnAi: Op<
  { readonly ai: AiId },
  { readonly ai: AiId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | AiUnknown,
  "authored"
>;

/** What a test of the parts named would cost, before it is run: an estimate as for any AI work, `null` for the money where
 *  no prices are stated. An administrator's look. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export declare const estimateTest: Op<
  { readonly ai: AiId; readonly parts: readonly AiPart[] },
  Estimate,
  ArgumentsMalformed | NotASession | NotAnAdministrator | AiUnknown,
  "look"
>;

/** A test of the AI is already running. */
export type TestRunning = "test_running";

/** Takes an AI the team brought, the parts to test, the key, a spending ceiling the test stops before, and the caller's
 *  password; and starts the test in the locked container. The key is typed for this one test, handed to the container and
 *  kept nowhere: the key an account holds cannot be read back from the gateway. While the team's material is kept away a
 *  test still runs, since it sends none of it. An administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export declare const startTest: Op<
  {
    readonly ai: AiId;
    readonly parts: readonly AiPart[];
    readonly key: string | null;
    readonly ceiling: Money;
    readonly password: string;
  },
  AiTest,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | PasswordWrong
  | AiUnknown
  | KeyMalformed
  | TestRunning
  | TesterUnavailable,
  "authored"
>;

/** A test: the AI, who started it and when, its ceiling, how far it is, what it spent, and what it found; `sent` whether
 *  its sealed results went to Civicsmith's service, `null` until an administrator says. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export type AiTest = {
  readonly test: AiTestId;
  readonly ai: AiId;
  readonly by: Actor;
  readonly at: Instant;
  readonly ceiling: Money;
  readonly state: "running" | "found" | "stopped" | "failed";
  readonly partsDone: readonly AiPart[];
  readonly spent: UseTotals;
  readonly parts: { readonly [P in AiPart]: PartResult } | null;
  readonly holds: JsonValue;
  readonly sent: boolean | null;
};

/** Takes nothing, and answers the team's tests, the newest first, with exactly what each one's sealed results hold. An
 *  administrator's look. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export declare const aiTests: Op<Record<never, never>, readonly AiTest[], NotASession | NotAnAdministrator, "look">;

/** No test of that id is held, or it is not in a state the act applies to. */
export type TestAbsent = "test_absent";
/** Civicsmith's service did not take the results; they are still held and can be sent again. */
export type ServiceUnavailable = "service_unavailable";

/** Takes a running test and stops it. An administrator's act. */
export declare const stopTest: Op<
  { readonly test: AiTestId },
  AiTest,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent,
  "authored"
>;

/** Takes a finished test and whether its sealed results are sent. The team uses its own result either way. An
 *  administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export declare const sendTestResults: Op<
  { readonly test: AiTestId; readonly send: boolean },
  AiTest,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent | ServiceUnavailable,
  "authored"
>;

/** Takes on or off, and records whether the team sends Civicsmith counts of errors and refusals by AI, never content; off
 *  until an administrator turns it on. An administrator's act. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export declare const shareCounts: Op<
  { readonly on: boolean },
  { readonly on: boolean },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
>;

/** Takes on or off, and switches regular re-testing in this copy. While it is off, administrators are reminded. An
 *  administrator's act. */
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
export declare const switchRetests: Op<
  { readonly on: boolean },
  { readonly on: boolean },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
>;

// ---- what the assistant's seam asks ----

/** One step's room on an account, held from the choice until its use is reported or it lapses. */
export type UseHoldId = Branded<string, "UseHoldId">;

/** What a step needs an account for. `for` is the member whose act it serves, or the team, for a run opened for the team;
 *  in a member's own session it is that member. `act` is one id for every step of one act, chosen by the caller, under
 *  which the act's cost is added up. `project` is the project the work is done directly in, or `null`. `use` is the part
 *  itself, or `standing` or `suggestion` where nobody asked at that moment, and then both that use and the part must be
 *  one the account pays for. `present` says whether the member is there to answer. `agreed` names the owners the member
 *  has agreed may pay in place of the first. `instead` is an account the member picked while the first was down. `room`
 *  is the most tokens the step may take. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export type UseAsked = {
  readonly for: Actor | ForTeam;
  readonly act: string;
  readonly part: Exclude<AiPart, "explore">;
  readonly use: Exclude<AiPart, "explore"> | "standing" | "suggestion";
  readonly project: ProjectId | null;
  readonly present: boolean;
  readonly agreed: readonly AccountOwner[];
  readonly instead: AiAccountId | null;
  readonly room: number;
};

/** The account and AI a step may use, until `lapses`: who pays; the AI, by the name to send and the adapter to send it
 *  through; who receives it; the tokens the step may take, at most those asked and what the limits leave; and, where this
 *  is not the account the work was first given, which one it moved from and why, to be shown and stoppable. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
export type Chosen = {
  readonly hold: UseHoldId;
  readonly account: AiAccountId;
  readonly payer: AccountOwner;
  readonly ai: AiId;
  readonly aiName: string;
  readonly model: string;
  readonly adapter: { readonly name: string; readonly settings: JsonValue };
  readonly recipient: Recipient;
  readonly partLimits: readonly string[];
  readonly room: number;
  readonly lapses: Instant;
  readonly movedFrom: { readonly account: AiAccountId; readonly why: "limit" | "down" } | null;
};

/** The project the work is in keeps its own material away from AI. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type ProjectKeptAway = "project_kept_away";
/** The member the work is for is deactivated, or, in a session, is not the caller. */
export type MemberNotServed = "member_not_served";
/** No account of the project, the member or the team is on. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
export type NoAccount = "no_account";
/** The account that pays does not pay for this use; the work goes to no other. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export type UseSwitchedOff = "use_switched_off";
/** Suggestions are off for the member. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export type SuggestionsOff = "suggestions_off";
/** The account is at its limit, its owner's or its provider's, and so is every other the work may go on to. */
// canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
export type LimitReached = "limit_reached";
/** The next account on the list is another owner's, and the member has not agreed that they pay. */
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
export type PayerNotAgreed = "payer_not_agreed";
/** The provider is down or very slow. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export type ProviderDown = "provider_down";
/** The member has not been told of the recipient. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type RecipientNotTold = "recipient_not_told";
/** The account was stopped by a call charged to the gateway's own credits. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export type AccountStopped = "account_stopped";
/** None of the AIs the account serves is offered for this work. */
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
  | UseSwitchedOff
  | SuggestionsOff
  | NotConnected
  | WarningUnaccepted
  | AccountStopped
  | NoAiOffered
  | LimitReached
  | PayerNotAgreed
  | ProviderDown
  | RecipientNotTold
  | PickNotOpen;

/** What a refusal to choose carries where it applies: the account and its owner; the limit reached, or when the provider's
 *  own ends; who would pay next, and what the move would add; the recipient to be told of; and, by AI, why each is not
 *  offered. An owner's amounts are not told to a member who does not own the account. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type ChooseDetail = {
  readonly account?: AiAccountId;
  readonly payer?: AccountOwner;
  readonly limit?: Pick<AccountLimit, "covers" | "counts" | "per">;
  readonly until?: Instant | null;
  readonly next?: { readonly account: AiAccountId; readonly payer: AccountOwner; readonly adds: Estimate };
  readonly recipient?: Recipient;
  readonly notOffered?: readonly { readonly ai: AiId; readonly why: readonly NotOffered[] }[];
};

/** What AI work would take: from this copy's own acts where there are enough, else from the list's measurements; its
 *  calls, tokens and money, the money `null` where it is not measurable; or that there is no estimate yet. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type Estimate =
  | {
      readonly known: true;
      readonly from: "own_acts" | "list";
      readonly calls: Span;
      readonly tokens: Span;
      readonly money: { readonly low: Money; readonly high: Money } | null;
    }
  | { readonly known: false };

/** What an account presents for one call: that the gateway holds its key, and where; a secret opened for this call; or
 *  nothing. Whoever holds it keeps nothing of it past the call and logs none of it. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
export type CallCredential =
  | { readonly by: "gateway"; readonly place: KeyPlace }
  | { readonly by: "secret"; readonly secret: OpenedSecret }
  | { readonly by: "built_in" };

/** One call as its worker reports it: the hold it was made under; the call's own id, so one reported twice counts once;
 *  when; what was metered, each `null` where the provider did not say; the cost the provider or gateway stated, or
 *  `null`; the name that answered; whether it was answered, refused by the AI or failed; and who was charged, as the
 *  gateway tells it. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type CallMade = {
  readonly hold: UseHoldId;
  readonly call: string;
  readonly at: Instant;
  readonly metered: { readonly [M in Metered]: number | null };
  readonly cost: Money | null;
  readonly answeredBy: string | null;
  readonly ended: "answered" | "refused" | "failed";
  readonly charged: "account" | "gateway_credits" | "not_said";
};

/** What went wrong with an account's provider: it refused what the account presents; its own limit is reached, until an
 *  instant where stated; it is down or very slow; or it no longer serves the model asked for. */
export type ProviderTrouble =
  | { readonly what: "credential_refused" | "down" | "model_gone" }
  | { readonly what: "limit"; readonly until: Instant | null };

/** No hold of that id is open: it lapsed, was ended or never was. */
export type HoldAbsent = "hold_absent";

/** What `slice/assistant`'s one seam asks before, during and after AI work. It judges the work it is told of and the
 *  record as it stands, not who asks: that the run is live, and its member's, is its holder's to judge first. In the
 *  assistant's and the scheduler's calls, which name no member, the holder answers for whose work it is. No op answers
 *  any of this. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export type AccountsForWork = {
  /** Takes the call's context and what a step needs, and chooses. In order: what is kept from AI; the member's place in
   *  the project; then the account: the project's if the project has one on, else the member's own, else the team's, and
   *  of that owner's the first on its list that is on and serves an AI offered for the work; for the team's own runs the
   *  team's alone. A member's own account serves only their own work. Of the AIs offered, the member's preferred comes
   *  first, then the account's order. That account then refuses if it is stopped, not connected, or its use is switched
   *  off, and moves nowhere for any of these. At a limit it goes on along its owner's list where the owner declared that,
   *  past what cannot serve, and refuses `payer_not_agreed` before another owner's account pays. An account whose
   *  provider is down is left only for one the member picked. What is chosen is judged again whole at every step: a check,
   *  a limit or a recipient that held for the last account says nothing of the next. The room is held against the limits
   *  at once, so steps running together do not each take the last of it; an account passes a limit by at most what one
   *  call overruns its room. */
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  // canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:g9d4dd — A member's own subscription serves only that member
  // canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
  // canon:50n2r8 — Keep-away binds every account
  // canon:x28xse — The team's administrators set which privacy checks are required, and the checks in force bind every account
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  readonly choose: (ctx: CallContext, asked: UseAsked) => Promise<Outcome<Chosen, ChooseCode, ChooseDetail>>;

  /** Takes the same, and answers every other account the member may pick while the first is down, each with who pays, what
   *  moving would add, and whether its recipient is still to be told of; the ones its owner's list goes on to first. It
   *  holds nothing. */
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
      readonly recipientToTell: Recipient | null;
    }[]
  >;

  /** Takes the call's context, an account, a question worth exploring and the project it is in, and chooses the account to
   *  explore it, as `choose` does but by the account and with no list: where its owner said yes, within its limits; where
   *  they are asked every day, only once today's item was answered yes. With none put today it puts this one, and answers
   *  `not_answered`. */
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  // canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
  readonly chooseToExplore: (
    ctx: CallContext,
    asked: {
      readonly account: AiAccountId;
      readonly act: string;
      readonly question: Id<string>;
      readonly project: ProjectId | null;
      readonly room: number;
    },
  ) => Promise<Outcome<Chosen, ChooseCode | AccountAbsent | NotAnswered, ChooseDetail>>;

  /** Takes the call's context and an account its caller may set, on or off, and chooses it for one harmless call that
   *  tests its connection. What is kept from AI does not stop it, since it sends none of the team's material. The call,
   *  once counted, is what the account says it was last tested by. */
  // canon:7gsw18 — Connect an AI
  readonly chooseToTest: (
    ctx: CallContext,
    account: AiAccountId,
  ) => Promise<Outcome<Chosen, AccountCode | NotConnected | AccountStopped | NoAiOffered, ChooseDetail>>;

  /** Takes the call's context and the steps one act would take, each with how many of it, and answers one estimate for
   *  them all on the accounts that would serve them. It holds nothing. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  // canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
  readonly estimate: (
    ctx: CallContext,
    steps: readonly { readonly asked: UseAsked; readonly times: number }[],
  ) => Promise<Estimate>;

  /** Takes the call's context and an open hold, and opens what its account presents, for one call. A token about to end is
   *  traded for the next first, by one caller at a time. It opens for no session to see: its holder passes it to the
   *  assistant's worker and to nothing else. */
  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  readonly credential: (
    ctx: CallContext,
    hold: UseHoldId,
  ) => Promise<Outcome<CallCredential, HoldAbsent | NotConnected | ProviderUnavailable | ReferenceUnreachable>>;

  /** Takes a call made, and counts it to its account, member, type of use and act, in the period its instant falls in. A
   *  late one counts though its hold lapsed. One charged to the gateway's credits stops the account from its next call
   *  on, and its answer is kept. */
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  readonly count: (made: CallMade) => Outcome<{ readonly stopped: boolean }, ArgumentsMalformed | HoldAbsent>;

  /** Takes an open hold and what went wrong, and marks the account, so the next choice goes by it. A refused credential
   *  is told to the owners, and serves nothing until connected again; a limit ends at its instant, or after an hour where
   *  none was stated; a provider down is tried again after a minute; a model gone is not offered until the list says
   *  more. A call answered since clears a limit or a fall. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:avjdqm — An account at its limit refuses, unless its owner declared an ordered list of accounts
  readonly trouble: (hold: UseHoldId, trouble: ProviderTrouble) => Outcome<true, HoldAbsent>;

  /** Takes a hold and ends it, giving back the room it did not use. One ended or lapsed already changes nothing. */
  readonly end: (hold: UseHoldId) => void;

  /** Takes an act's id, and answers what it took so far, by account and AI, for the record of the act and for the member
   *  whose act it was. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  // canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
  readonly costOf: (act: string) => readonly {
    readonly account: AiAccountId;
    readonly payer: AccountOwner;
    readonly ai: AiId;
    readonly totals: UseTotals;
  }[];
};

/** The account's owners are asked every day, and have not said yes to this today. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type NotAnswered = "not_answered";

/** Takes the hold, and returns what the assistant's seam asks. The composition root gives it to `slice/assistant` and to
 *  no other package. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export declare const accountsForWork: (root: AiAccountsRoot) => AccountsForWork;
