// The contract of `slice/ai-catalog`: which AIs there are, and which may be used. The signed list of AIs that this copy
// holds, and its reader; the AIs an owner allows and the checks required of them, those a team writes itself among
// them; a team's own AI, what the team's gateway is told of it, and its tests; and what is kept away from all AI. It
// calls no AI, and no key ever comes here. No provider is named here or in the code behind it: whatever is true of one
// provider, its plans, prices, terms and way of signing in, is data in the signed list, each fact with the page it was
// read on and the day.
//
// Whose accounts there are, and how each is connected and set, is `slice/ai-accounts`'s; which account serves a piece
// of work, and what it took, `slice/ai-use`'s. The three keep their tables in one store, so one transaction may span
// them.
//
// Asked within: what this package answers to those two by `catalogHeld` carries no caller, and nobody's sight is judged
// by it. Whoever asks has judged who is asking and what they may be told. A `tx` is the asker's own open transaction,
// which this package joins and in which it writes its own tables alone.

import type { OwnDoor } from "@civicsmith/fleet-agent";
import type {
  AiTester,
  Disclosure,
  EndedEarly,
  KeyRouteUnavailable,
  PricesUnstated,
  StartUnknown,
  TesterUnavailable,
  TestFailed,
  TestMalformed,
  Unsealed,
} from "@civicsmith/fleet-ai-tester";
import type {
  GatewayProvider,
  GiveForm,
  KeyDoorId,
  Keyholder,
  KeyholderLimit,
  ProviderId,
} from "@civicsmith/fleet-keyholder";
import type { ProgramId, ProviderWords } from "@civicsmith/fleet-provider-programs";
import type { AiPart, NotRated, PartResult, PassMarks } from "@civicsmith/found-ai-gate";
import type {
  KeepAwayReader,
  NotAnAdministrator,
  NotASession,
  PositionCode,
  ProjectId,
} from "@civicsmith/kernel-authority";
import type { PasswordConfirmer, PasswordWrong, SignInPaused } from "@civicsmith/kernel-credentials";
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
import { AI_CATALOG_PACKAGE as AI_CATALOG_PACKAGEImpl, AI_TEST_ID as AI_TEST_IDImpl, OPS } from "./src/declare.ts";
import { catalogHeld as catalogHeldImpl, registerAccountsOnPlans as registerAccountsOnPlansImpl } from "./src/held.ts";
import { readAiList as readAiListImpl } from "./src/list.ts";
import { AI_CATALOG_READINGS as AI_CATALOG_READINGSImpl } from "./src/readings.ts";
import { keepAwayReader as keepAwayReaderImpl, startAiCatalog as startAiCatalogImpl } from "./src/start.ts";
import { doubtfulWords as doubtfulWordsImpl, wayLimits as wayLimitsImpl } from "./src/words.ts";

// ---- ids and names ----

/** The id kind of a team's test of an AI that is not listed: prefix `AITEST`, opaque. */
export const AI_TEST_ID: IdKind<"AITEST"> = AI_TEST_IDImpl;
/** A test's id. */
export type AiTestId = Id<"AITEST">;

/** One AI as the list names it: an exact version of a model at the host that serves it. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type AiId = Branded<string, "AiId">;
/** A provider: who a team has its account with. */
// canon:69w1v3 — The assistant supports several AI providers, chosen by team, project and member; Anthropic is one of them
export type AiProviderId = Branded<string, "AiProviderId">;
/** A plan of a provider: what a team or member signs up for, such as pay-per-use keys or a subscription. */
export type AiPlanId = Branded<string, "AiPlanId">;

/** A calendar day, `YYYY-MM-DD`. */
export type Day = Branded<string, "Day">;

/** An amount of money: a plain decimal as text (`found/calc`'s `decimalText`), never a floating number, and its
 *  three-letter currency. Amounts of two currencies are never added. */
export type Money = { readonly amount: string; readonly currency: string };

// ---- who owns an account ----

/** Whose accounts or settings an act is about, as its caller says it: the team's, for an administrator; a project's,
 *  for any one of its owners; or the caller's own, which no act names another member for. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export type OwnerGiven =
  { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId } | { readonly kind: "own" };

// ---- the list of AIs: facts with their page and date ----

/** A fact about a provider, a plan or an AI: what is stated, by whom (the provider on a page, Civicsmith's own
 *  measurement, or an administrator for the team's own AI), where, the day it was read, and the words quoted, where
 *  they are; or that it is not known. A fact not known restricts nothing, save that a privacy check it leaves
 *  unanswered is not met; it is shown as not known, never as nothing, zero or no. */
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

/** A way of connecting a plan. None shows Civicsmith's main program a credential, and none is offered ahead of another:
 *
 *  - `key`: an API key, or a plan's own key, entered in a form that the browser sends straight to the gateway's store;
 *  - `key_at_gateway`: a key entered in the gateway's own dashboard;
 *  - `federated`: an organization's own API account, by the hosting platform's federated credentials, with no key stored
 *    anywhere;
 *  - `program`: a subscription signed in to in its provider's own program, run for whoever signs in, who is told the
 *    keyholder's limits as for a sign-in the keyholder makes calls by;
 *  - `program_key`: a key or token of its provider's that the provider's own program runs by, entered in a form that the
 *    browser sends straight to the keyholder, which hands it to that program alone, told the same limits;
 *  - `keyholder`: a subscription signed in to on the provider's page, its token kept by the keyholder;
 *  - `keyholder_token`: a token entered in a form that the browser sends straight to the keyholder;
 *  - `reference`: the name of where a secret is kept, without the secret;
 *  - `built_in`: nothing at all, for the built-in AI and a team's own that asks for none. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export type ConnectWay =
  | "key"
  | "key_at_gateway"
  | "federated"
  | "program"
  | "program_key"
  | "keyholder"
  | "keyholder_token"
  | "reference"
  | "built_in";

/** What a plan is signed in to by, or its key given to: a program of `fleet/provider-programs`' catalog, or a row of `fleet/keyholder`'s
 *  providers, never both, so that a provider's own program is used wherever the list has one. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export type PlanSignIn =
  { readonly by: "program"; readonly program: ProgramId } | { readonly by: "keyholder"; readonly provider: ProviderId };

/** How a sign-in ends: the provider's page shows a code, which the person gives by the form; they type a code Civicsmith shows into that
 *  page; the page is all there is; the provider sends the browser back; the browser ends on an address that shows
 *  nothing, which they give by the form; or there is no page, and they enter a token or a program's key in the form. */
// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
// canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
export type SignInEnd = "code_pasted" | "code_shown" | "page_only" | "returned" | "address_pasted" | "token_entered";

/** Takes a way, and returns what whoever connects by it is told before they do, in the order told: the keyholder's own
 *  limits for each way whose credential passes through it, a provider's own program that it runs among them,
 *  and nothing for the rest. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const wayLimits: (way: ConnectWay) => readonly KeyholderLimit[] = wayLimitsImpl;

/** Takes what a plan is signed in to by, and returns the words of its provider's own that leave a doubt whether the plan
 *  may be used so, in the order shown: each as it stands, with its page and the day it was read. Every screen that
 *  offers the plan shows them, as a quotation, before the member connects; `aiCatalog` answers them to it by plan. Empty where no such words are known. Nothing
 *  here is refused for them. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const doubtfulWords: (signIn: PlanSignIn | null) => readonly ProviderWords[] = doubtfulWordsImpl;

/** One of a provider's terms that bind who connects: the document, the words quoted, the page, the day read, and the
 *  day it takes effect where that is still to come. It is reading a member may open or not. No answer, refusal or
 *  offer in this package depends on one: what a provider rules out unambiguously is stated apart, as what the plan does
 *  not offer (`ListedPlan.ways`, `Unattended`). */
// canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
export type PlanTerm = {
  readonly document: string;
  readonly quote: string;
  readonly page: string;
  readonly read: Day;
  readonly takesEffect: Day | null;
};

/** What a provider meters. */
export type Metered = "input" | "output" | "cache_read" | "cache_write" | "cache_write_long" | "search";

/** One price: what is metered, for how many units, the amount, and the input tokens above which it is the price, where
 *  a plan charges more for a long request. A request that passes them is priced so whole, from its first token. */
export type PriceLine = {
  readonly metered: Metered;
  readonly units: number;
  readonly price: Money;
  readonly aboveInput: number | null;
};

/** What was read of a provider's terms: the words as they stand, `null` for a page read that says nothing of it, the
 *  page, and the day it was read. */
export type TermsRead = { readonly text: string | null; readonly page: string; readonly read: Day };

/** Whether a plan's provider lets it do work nobody is there for, such as a standing question or exploring:
 *
 *  - `allowed`, in the words given, on the condition stated, `null` where they set none;
 *  - `ruled_out`, unambiguously, in the words given;
 *  - `not_clear`, because of `two_meanings` in the words given; because the pages read are `silent` on it; because the
 *    terms were `not_read`; or because they were `not_judged` by the standard that every other answer rests on, with
 *    any words that were found.
 *
 *  Only `ruled_out` refuses anything (`UnattendedRuledOut` of `slice/ai-use`). A condition, and why the terms are not
 *  clear, with any words, are told to the account's owner where they switch such work on: the first is theirs to keep,
 *  the second theirs to judge. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export type Unattended =
  | { readonly answer: "allowed"; readonly condition: ListedWords | null; readonly words: readonly TermsRead[] }
  | { readonly answer: "ruled_out"; readonly words: readonly TermsRead[] }
  | {
      readonly answer: "not_clear";
      readonly because: "two_meanings" | "silent" | "not_read" | "not_judged";
      readonly words: readonly TermsRead[];
    };

/** The same, of a plan connected in any of these ways. */
export type UnattendedBy = Unattended & { readonly ways: readonly ConnectWay[] };

/** A plan as the list holds it: its provider and names; whether it is paid by use, by subscription, or is the built-in
 *  AI; the ways it can be connected; what it is signed in to by, `null` where no way is a sign-in; the guide of steps,
 *  each with the page to open; how the money is known (the provider reports each call's cost, the list's prices give
 *  it, or neither, as with a flat subscription); how much of a day's use the provider charges nothing for, at the
 *  list's prices and from midnight UTC, stated for the built-in AI and `null` for every other plan; the warning to
 *  accept first, where the provider may read and train on what is sent, with its version; and the terms.
 *
 *  `keyDoor` is the door at which its provider takes the plan's key through the gateway (`keyDoors` of
 *  `fleet/keyholder`), stated only where a way is a key the gateway holds (`key`, `key_at_gateway`): a key its owner
 *  keeps (`reference`) is added by the store that has it, and passes no door. By a key at the gateway a plan with a
 *  door serves only an AI whose adapter is one of the door's forms. The plan of a team's own AI, which no list holds,
 *  has an `OwnDoor` there once the gateway knows it (`OwnAi.atGateway`).
 *
 *  `unattended` says for each of its ways, once, whether its provider lets it do work nobody is there for. No list
 *  leaves it out. It is judged again before each list, as terms are read again, and `AccountsForWork` of `slice/ai-use`
 *  keeps to it, at the choice and at each call. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
// canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
export type ListedPlan = {
  readonly plan: AiPlanId;
  readonly provider: AiProviderId;
  readonly name: ListedWords;
  readonly kind: "pay_per_use" | "subscription" | "built_in";
  readonly ways: readonly ConnectWay[];
  readonly signIn: PlanSignIn | null;
  readonly guide: readonly { readonly words: ListedWords; readonly page: string | null }[];
  readonly money: "reported" | "priced" | "none";
  readonly freeEachDay: Fact<Money> | null;
  readonly trainsOnContent: { readonly version: string; readonly warning: ListedWords } | null;
  readonly terms: readonly PlanTerm[];
  readonly keyDoor?: KeyDoorId | OwnDoor;
  readonly unattended: readonly UnattendedBy[];
  readonly standing: ListedStanding;
};

/** The seven privacy and origin checks Civicsmith suggests, and requires of nobody: the provider trains on nothing
 *  sent; no person there reads it by default; how long it is kept is stated; where it runs and under whose law is
 *  stated; it is passed on to nobody unnamed; the team's keep-away and first-use notice hold with it; and its
 *  developer is not a Chinese one. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export type PrivacyCheck =
  | "no_training"
  | "no_human_reading"
  | "retention_stated"
  | "place_and_law_stated"
  | "no_onward_passing"
  | "limits_and_notice_hold"
  | "developer_origin";

/** How a privacy check is answered of an AI: it is met; it is met but for the exceptions stated, each whole and in the
 *  words of whoever states it; or it is not met. There are exceptions only where the answer says so. */
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
export type CheckAnswer = {
  readonly met: "yes" | "with_exceptions" | "no";
  readonly exceptions: readonly string[];
};

/** A privacy check the team wrote in its own words. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export type TeamCheckId = Branded<string, "TeamCheckId">;
/** Any privacy check a team may require: one Civicsmith suggests, or one the team wrote. */
export type CheckId = PrivacyCheck | TeamCheckId;

/** Where a listed AI or plan stands. `lapsed` and `retired` take no new work, and nothing already made with one
 *  changes; `watch` still serves, and says so. `because` is the trigger that moved it, `null` while it is simply
 *  listed; a change of a provider's terms is none of them. */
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
    | "failed_retest"
    | "other"
    | null;
};

/** Whether an AI searches the open web by itself: it does not, or its provider's words bar visiting by program the
 *  pages its search finds; it does, and its provider hands the results over; or it does, and the results are kept from
 *  us, so that no address it names was found in a search's results. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type OwnSearchGiven = "none" | "results_given" | "results_not_given";

/** What an adapter is handed with each call, as data: `search`, whether the AI searches by itself when it is asked so,
 *  which where it is not known is taken as no search; and whatever else the adapter's form takes, by the adapter's own
 *  names. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type AdapterSettings = {
  readonly search: Fact<OwnSearchGiven>;
  readonly [setting: string]: JsonValue;
};

/** How an AI is asked where an account on a plan is connected in any of these ways: the adapter that writes the
 *  request, by its name, the least version of it needed, and the settings it is handed. It goes by the way as well as
 *  the plan, since one plan may take a key at a door and be signed in to in its provider's program, whose forms are not
 *  the same. Where an AI is asked through one adapter in several places, the least version and the settings are the same
 *  in each but for `search`, which no test uses: what tests found stands by the adapter's name. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type AskedBy = {
  readonly ways: readonly ConnectWay[];
  readonly adapter: { readonly name: string; readonly atLeast: number; readonly settings: AdapterSettings };
};

/** What Civicsmith's own tests found of an AI asked through one adapter: each part's result, and the measured cost of a
 *  typical piece of work for each. An AI that does a part well in one form may not in another, so none of it is said of
 *  the AI asked otherwise. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type ListedForm = {
  readonly adapter: string;
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly typical: { readonly [P in AiPart]: TypicalUse | null };
};

/** One AI as the list holds it: its name as people read it; its provider and the host that serves it, which together
 *  receive what is sent; its developer and where the developer is; the exact version asked for, whether its provider
 *  says that name moves from one version to the next, and the names under which the version answers; the plans that
 *  reach it, each with how the AI is asked by each of the plan's ways, once, its prices and its answers to the seven
 *  checks; the announced day it ends; and what was found of it in each form its plans ask it in, once. An answer a
 *  provider states has the provider's words. The answers are the plan's, since one provider answers otherwise for a
 *  key, a subscription and an organization with terms of its own, each of which is a plan. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type ListedAi = {
  readonly ai: AiId;
  readonly name: string;
  readonly provider: AiProviderId;
  readonly host: AiProviderId;
  readonly developer: { readonly name: string; readonly place: Fact<string> };
  readonly model: string;
  readonly moves: Fact<boolean>;
  readonly answersAs: readonly string[];
  readonly plans: readonly {
    readonly plan: AiPlanId;
    readonly asked: readonly AskedBy[];
    readonly prices: Fact<readonly PriceLine[]>;
    readonly checks: { readonly [C in PrivacyCheck]: Fact<CheckAnswer> };
  }[];
  readonly endsOn: Fact<Day>;
  readonly forms: readonly ListedForm[];
  readonly standing: ListedStanding;
};

/** What one piece of work of a part has typically taken: calls and tokens, each from low to high, and money where it
 *  can be told, and how many pieces that was measured over. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type TypicalUse = {
  readonly calls: Span;
  readonly tokens: Span;
  readonly money: MoneySpan | null;
  readonly over: number;
};

/** A range of money, both ends included and in one currency. */
export type MoneySpan = { readonly low: Money; readonly high: Money };

/** A range of whole numbers, both ends included. */
export type Span = { readonly low: number; readonly high: number };

/** What teams' tests found of one AI, listed or not, asked through one adapter, another's tests being a result apart:
 *  each part's result; the speed and cost of standard jobs; and each test counted, by the day it was made and the grade
 *  it carries, with the team named where the service publishes it. `nameUnchecked` says that a team asked to be named
 *  and has not been checked with, so that no name is given. A test counts for six months. No test's conversation is
 *  ever here. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:npzxaq — Results other teams sent
export type SharedResult = {
  readonly ai: AiId | null;
  readonly name: string;
  readonly adapter: string;
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly jobs: readonly { readonly job: string; readonly seconds: Span; readonly typical: TypicalUse }[];
  readonly tests: readonly {
    readonly by: string | null;
    readonly nameUnchecked: boolean;
    readonly day: Day;
    readonly grade: string;
  }[];
};

/** A plan or an AI the list names and this release cannot read, since it says something the release does not know, such as
 *  a way of connecting that its program or provider does not have here: its id, its name where that reads, and the first
 *  place that did not. It serves nothing until the copy is updated. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export type UnreadEntry = {
  readonly of: "plan" | "ai";
  readonly id: string;
  readonly name: string | null;
  readonly at: string;
};

/** The whole list: its number, which only grows; when it was issued; the providers; the plans; the AIs; teams' results;
 *  and what the list names that this release could not read, which the list's text does not itself hold. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export type AiList = {
  readonly format: "civicsmith-ai-list/1";
  readonly number: number;
  readonly issued: Instant;
  readonly providers: readonly { readonly provider: AiProviderId; readonly name: ListedWords; readonly page: string }[];
  readonly plans: readonly ListedPlan[];
  readonly ais: readonly ListedAi[];
  readonly results: readonly SharedResult[];
  readonly unread: readonly UnreadEntry[];
};

/** The text is not a list: a field is missing; a fact has no page or day; a listed version is a moving name, by its
 *  provider's word or, where that is not known, by its own (`latest` and the like); a plan's sign-in is not the one its
 *  ways need; an answer of a provider's to a check has no words quoted, or exceptions that its answer does not match; a
 *  part has a verdict and no test, or the other way round; a built-in plan does not state its free amount or a way to
 *  know its money, or another plan states one; a plan names a door where no way is a key the gateway holds, names a way
 *  twice, or doesn't say once for each of its ways whether it may do unattended work, in words of its provider's where
 *  the answer rests on some; an AI names a plan or provider the list lacks, doesn't say once for each way of a plan
 *  that reaches it how it is asked, says it of a way that a plan read whole has not, is asked through one adapter in two
 *  ways that differ, or has not one result for each adapter it is asked through; or an adapter's settings don't say
 *  whether the AI searches by itself. The detail names the first place found. */
export type ListMalformed = "list_malformed";
/** The list is written in a format this copy does not read; it needs a newer release. */
export type ListFormatUnknown = "list_format_unknown";

/** Takes a list's text, from outside, and returns the list, or refuses it. What a later list adds never cuts an older
 *  release off from the rest of it: a field, a part or a check the release does not know is passed over, and so is, of
 *  how an AI is asked, a way it does not know, whose plan it leaves out; a trigger it does not know reads as `other`;
 *  of a part's result, a figure of an ability it does not know, or one the part fell below, is passed over, and a
 *  reason it is not rated reads as `null`; and a plan or an AI holding any other word it does not know, a program, a
 *  provider of AIs or a door of the keyholder's that this release lacks and a limit a part passed with among them, is
 *  left out and named in `unread`. Pure, and the one reader: the service that publishes the list reads its own by it
 *  before signing, and signs none with anything unread. It judges no signature. Never throws. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export const readAiList: (
  text: string,
) => Outcome<AiList, ListMalformed | ListFormatUnknown, { readonly at?: string }> = readAiListImpl;

// ---- what the composition root gives ----

/** A form by which the browser hands a secret straight to the program that keeps it, sent as `GiveForm` says, and when
 *  it lapses. The page draws it; what is typed in it never comes here. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type SecretForm = { readonly form: GiveForm; readonly lapses: Instant };

/** The list as fetched or shipped: its text and the signature over it. */
export type SignedList = { readonly text: string; readonly signature: string };

/** Fetches the newest signed list from its one address, or answers `null` when it cannot. The request says nothing of
 *  the team: no name, no setting, no version. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export type ListSource = () => Promise<SignedList | null>;

/** An adapter this copy can speak through, and its version. */
export type AdapterServed = { readonly name: string; readonly version: number };

/** Sends what a team chose to send to Civicsmith's service: a test's sealed results; or, by AI and UTC day, counts of
 *  calls, errors, refusals and answers that came from a model other than the one listed, with no content. Answers
 *  whether it was received. */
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
          readonly otherModel: number;
        }[];
      },
) => Promise<boolean>;

/** What reaches outside this package, each given by the composition root. One left `null` is not there in this copy:
 *  what needs it says so, by its own code or state, and everything else works. `gateway` is the keyholder's client, by
 *  which the team's gateway is told of a team's own AI; `tester` is the client of `fleet/ai-tester`, the locked
 *  container that tests one. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export type AiCatalogReach = {
  readonly fetchList: ListSource | null;
  readonly gateway: Pick<Keyholder, "tellGateway" | "forgetAtGateway"> | null;
  readonly tester: AiTester | null;
  readonly send: SendToService | null;
};

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head scope, its tables, its id kinds and its
 *  dependencies. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_CATALOG_PACKAGE: PackageDeclaration<HeadScope> = AI_CATALOG_PACKAGEImpl;

/** What the package's rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AI_CATALOG_READINGS: OwnerReadings = AI_CATALOG_READINGSImpl;

/** This package's hold, for the composition root, which gives it to `slice/ai-accounts` and `slice/ai-use` as they
 *  start and to nothing else. */
export type AiCatalogRoot = Branded<object, "AiCatalogRoot">;

/** What starting this package takes: its store handle, ops hold and scheduler hold; the password confirmer; the clock
 *  and randomness; what reaches outside; the adapters this copy speaks through; the pass marks in force (`PASS_MARKS`
 *  of `found/ai-gate`), by which what a test measured of the team's own AI is judged at each look; the public keys
 *  whose signature a list is accepted by, as `found/signatures` takes them; and the list the release ships with. */
export type AiCatalogStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly confirmPassword: PasswordConfirmer;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly reach: AiCatalogReach;
  readonly adapters: readonly AdapterServed[];
  readonly marks: PassMarks;
  readonly listKeys: readonly string[];
  readonly shippedList: SignedList;
};

/** Takes what the package is given; provides every op below; registers two consumers with `kernel/scheduler`; and
 *  returns the hold, or refuses. It judges no list, since a signature takes a promise to verify: the list the release
 *  ships with is judged as a fetched one is, before the first answer after a start that rests on the list. Where it is
 *  not taken the list held goes on serving, and where none is held no listed AI is offered; keep-away, settings and a
 *  team's own AI work all the same, and administrators are told.
 *
 *  `ai-list` fetches the list once a day. A list is taken only when its signature verifies by one of the keys given, it
 *  reads, its number is greater than the one held, and it still names, read or `unread`, every AI and plan the held one
 *  names, so nothing leaves it unsaid; it is taken whole or not at all, with what it does to accounts
 *  (`AccountsOnPlans`). Otherwise the last list goes on serving.
 *
 *  `ai-catalog-upkeep` finishes what an act began and could not end: it reads tests that are running, and asks again
 *  for the end of one that was stopped while the tester was out of reach; and it has the gateway told of an AI that is
 *  `to_be_told`, and what is `to_be_taken_away` taken away, as `AtGateway` says. Each is found from the rows as they
 *  stand, and repeated or cut short leaves the same state. Called once, at startup. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const startAiCatalog: (
  start: AiCatalogStart,
) => Outcome<AiCatalogRoot, OpNotOwned | OpNameTaken | DryRunMismatch> = startAiCatalogImpl;

/** Takes the hold, and returns the reader of what is kept from AI, which the composition root registers with
 *  `kernel/authority` (`registerKeepAway`): whether the team's material is, and the projects whose own is. It answers
 *  `null` when it cannot read, which refuses every assistant. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const keepAwayReader: (root: AiCatalogRoot) => KeepAwayReader = keepAwayReaderImpl;

// ---- codes shared by the ops ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The reason given is blank or missing, or longer than 2,000 characters. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export type ReasonMissing = "reason_missing";
/** The list of AIs names no plan of that id. */
export type PlanUnknown = "plan_unknown";
/** The list names no AI of that id, and neither does the team. */
export type AiUnknown = "ai_unknown";

/** What refuses a caller who may not set an owner's accounts and settings: the team's are an administrator's, a
 *  project's any one of its owners', and a member's own theirs alone. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type OwnerCode = ArgumentsMalformed | NotASession | NotAnAdministrator | PositionCode;

// ---- refusals its acts and the accounts share ----

/** What `wayLimits` names for the way was not all told first. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export type LimitsNotTold = "limits_not_told";
/** The name given to the account is blank or longer than 80 characters. */
export type NameMalformed = "name_malformed";

// ---- which AIs may be used ----

/** An AI named is not one the team allows. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type NotAllowedAbove = "not_allowed_above";

/** Takes the team or a project and the AIs that may be used for its work, or `null` to narrow nothing. The team's
 *  binds all work in Civicsmith, whoever pays, a member's own subscription included; a project's binds the work done
 *  directly in it, and names only AIs the team allows. An AI the team takes away later is gone from every project's at
 *  once. Until an administrator chooses, every listed AI is allowed; once chosen, an AI listed later is not, until it
 *  is added. A session's act. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
// canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
export const allowAis: Op<
  {
    readonly for: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId };
    readonly ais: readonly AiId[] | null;
  },
  { readonly ais: readonly AiId[] | null },
  OwnerCode | AiUnknown | NotAllowedAbove,
  "authored"
> = OPS.allowAis.op;

/** The team requires the check and nothing of the caller's own stands on it, so it cannot be left off here. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export type CheckLocked = "check_locked";

/** The team has written no check of that id. */
export type CheckUnknown = "check_unknown";

/** Takes an owner, a check, whether it is required and whether an answer that states exceptions is enough. The
 *  team's binds everyone. A project's binds all work done directly in the project, whoever's account pays, and a
 *  member's binds their own work; each adds to what the levels above it require, and takes nothing from it. None is
 *  required until an administrator, a project's owner or the member says so. A session's act. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
export const requireCheck: Op<
  {
    readonly for: OwnerGiven;
    readonly check: CheckId;
    readonly required: boolean;
    readonly acceptsExceptions: boolean;
  },
  readonly CheckStanding[],
  OwnerCode | CheckLocked | CheckUnknown,
  "authored"
> = OPS.requireCheck.op;

/** One check as it stands for some work: whether it is required, by which levels, and whether an answer with stated
 *  exceptions meets it, which it does only where every level that requires it accepts them; `null` where none does. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
export type CheckStanding = {
  readonly check: CheckId;
  readonly required: boolean;
  readonly by: readonly ("team" | "project" | "member")[];
  readonly acceptsExceptions: boolean | null;
};

/** What an administrator recorded of one AI against a check the team wrote: the answer, on what basis, who and when. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export type TeamCheckAnswer = {
  readonly ai: AiId;
  readonly answer: CheckAnswer;
  readonly basis: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** A check the team wrote: its words, who wrote it and when, and the answer recorded for each AI, an AI with none not
 *  meeting it. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export type TeamCheck = {
  readonly check: TeamCheckId;
  readonly words: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly answers: readonly TeamCheckAnswer[];
};

/** The words of a check, or the basis of an answer, are blank or longer than 2,000 characters. */
export type WordsMissing = "words_missing";

/** Takes the words of a check, and writes it. It is required of nothing until a level requires it, as a suggested one
 *  is. Its words are never changed, since what was answered was answered of them: another check is written instead. An
 *  administrator's act. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export const writeCheck: Op<
  { readonly words: string },
  TeamCheck,
  ArgumentsMalformed | NotASession | NotAnAdministrator | WordsMissing,
  "authored"
> = OPS.writeCheck.op;

/** Takes a check the team wrote and removes it, with its answers, for every level that required it. An administrator's
 *  act. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export const removeCheck: Op<
  { readonly check: TeamCheckId },
  { readonly check: TeamCheckId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | CheckUnknown,
  "authored"
> = OPS.removeCheck.op;

/** Takes a check the team wrote, an AI, how the AI answers it and on what basis, and records that in the caller's
 *  name in place of what was recorded before. One recorded of an AI of the team's own goes once what the AI's test
 *  rests on is changed (`saveOwnAi`). An administrator's act. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export const answerCheck: Op<
  { readonly check: TeamCheckId; readonly ai: AiId; readonly answer: CheckAnswer; readonly basis: string },
  TeamCheck,
  ArgumentsMalformed | NotASession | NotAnAdministrator | CheckUnknown | AiUnknown | WordsMissing,
  "authored"
> = OPS.answerCheck.op;

// ---- keeping material away from AI ----

/** Whether material is kept away from AI, who last changed that, when, and why in their words; the last three `null`
 *  where nobody has. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:1tn9ty — Keep-away
export type KeptAway = {
  readonly on: boolean;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly reason: string | null;
};

/** Takes the team or a project, on or off, and a reason, which turning it on needs. The team's keeps everything from
 *  every assistant, whoever's account; a project's keeps what is the project's own, what is limited to it beside other
 *  projects included, and what the project shares follows the team's. It holds from the next call on, a run under way
 *  included. A session's act. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export const keepFromAi: Op<
  {
    readonly what: { readonly kind: "team" } | { readonly kind: "project"; readonly project: ProjectId };
    readonly on: boolean;
    readonly reason: string | null;
  },
  KeptAway,
  OwnerCode | ReasonMissing,
  "authored"
> = OPS.keepFromAi.op;

/** Takes nothing, or a project, and answers whether the team's material, or that project's own, is kept away: the
 *  team's to every member, a project's to those who have joined it. A session's look. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export const keptFromAi: Op<
  { readonly project: ProjectId | null },
  KeptAway,
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
> = OPS.keptFromAi.op;

// ---- who receives what is sent ----

/** Who receives what is sent: the provider, and the host that serves the AI, which may be one and the same. A team's
 *  own AI has ids of its own for both, new ones whenever its host changes. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type Recipient = { readonly provider: AiProviderId; readonly host: AiProviderId };

// ---- looking ----

/** The list as this copy holds it: its number, when it was issued, when it was last fetched (`null` for the shipped
 *  one), whether that is two weeks ago or more, whether a newer one is out that this release cannot read, and what this
 *  release could not read in the one held. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
export type ListState = {
  readonly number: number;
  readonly issued: Instant;
  readonly fetched: Instant | null;
  readonly old: boolean;
  readonly newerUnread: boolean;
  readonly unread: readonly UnreadEntry[];
};

/** Why an AI is not offered for a piece of work, every reason that holds: not allowed by the team or the project; a
 *  required check it does not meet, meets with exceptions that a level requiring it does not accept, or that nobody has
 *  answered for it; it has not passed the test for the part, was tested and not rated, for the gate's reason, or was
 *  not tested for it; it lapsed or was retired, or its plan was; the list says no more how it is asked by the way an
 *  account is connected (`way_ended`), so that its owner connects it again by another; its provider answered that it no
 *  longer serves it on a plan; or it needs a newer release, as where the plan's door takes no form this release has for
 *  it. A part's test is of the AI in the form the account's way asks it in. */
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export type NotOffered =
  | { readonly why: "not_allowed"; readonly by: "team" | "project" }
  | { readonly why: "check_not_met" | "check_has_exceptions" | "check_unanswered"; readonly check: CheckId }
  | { readonly why: "part_not_passed" | "part_not_tested"; readonly part: AiPart }
  | { readonly why: "part_not_rated"; readonly part: AiPart; readonly because: NotRated | null }
  | { readonly why: "model_gone"; readonly plan: AiPlanId }
  | { readonly why: "lapsed" | "retired" | "plan_ended" | "way_ended" | "needs_newer_release" };

/** One AI in the list as a caller may use it: the AI as listed, or as the team's own; and, by part, why it is not
 *  offered to them there, empty where it is. `model_gone` stands here only where no other plan reaches the AI. */
export type CatalogEntry = {
  readonly ai: ListedAi | OwnAi;
  readonly notOffered: { readonly [P in AiPart]: readonly NotOffered[] };
};

/** A form in which this copy can ask, and test, an AI at an address of the team's own: the adapter's name, which
 *  `saveOwnAi` takes, and what the form is called for the person who chooses it. */
// canon:jg6v82 — Test an AI that isn't listed
export type OwnForm = { readonly adapter: string; readonly called: ListedWords };

/** Takes a project, or `null` for work in none, and answers the list's state, `null` where the copy holds none it
 *  can use; the providers and plans, those of the team's own AIs among them; `doubtful`, the words of `doubtfulWords`
 *  for each plan that has some, so a plan not in it has none known; `ownForms`, every form a team's own AI can be asked
 *  and tested in here, whatever the list holds, and none where this copy speaks through no such adapter; the checks the
 *  team wrote; and every AI with why it is or is not offered for the caller's work there. A session's look, for every
 *  member. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
// canon:a77h97 — AI providers
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const aiCatalog: Op<
  { readonly project: ProjectId | null },
  {
    readonly list: ListState | null;
    readonly providers: AiList["providers"];
    readonly plans: readonly ListedPlan[];
    readonly doubtful: readonly {
      readonly plan: AiPlanId;
      readonly words: readonly Pick<ProviderWords, "text" | "page" | "read">[];
    }[];
    readonly ownForms: readonly OwnForm[];
    readonly teamChecks: readonly TeamCheck[];
    readonly entries: readonly CatalogEntry[];
  },
  ArgumentsMalformed | NotASession | PositionCode,
  "look"
> = OPS.aiCatalog.op;

/** Takes nothing, and answers what teams' tests found of each AI, listed or not. A session's look, for every member. */
// canon:npzxaq — Results other teams sent
export const aiResults: Op<Record<never, never>, readonly SharedResult[], NotASession, "look"> = OPS.aiResults.op;

// ---- use added up ----

/** Use added up: calls; the tokens known, and how many calls stated none; the money known, by currency, and how many
 *  calls stated none. A sum with any such call is not the whole, and one with nothing else is not known in tokens, or
 *  not measurable in money, never zero. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type UseTotals = {
  readonly calls: number;
  readonly tokens: number;
  readonly callsWithoutTokens: number;
  readonly money: readonly Money[];
  readonly callsWithoutMoney: number;
};

// ---- a team's own AI that is not listed ----

/** What the team's gateway knows of a team's own AI. It adds a pasted key only to the calls of a provider it knows, so
 *  an account takes such a key only while this is `told` or `typed`. Each state, and what moves it on:
 *
 *  - `not_needed`: the AI takes no pasted key. It stays so.
 *  - `to_be_told`: as the AI was added, at `since`, a name was drawn and kept for it, and the keyholder is asked to
 *    tell the gateway of its address by that name. Done, this is `told`; that it cannot be done makes it `to_be_typed`.
 *    An act cut short, or a keyholder or Cloudflare that does not answer, leaves it so, and `ai-catalog-upkeep` asks
 *    again by the same name, so that no second is made.
 *  - `told`: the gateway knows it as `gateway`, until the AI is removed.
 *  - `to_be_typed`: Civicsmith cannot tell the gateway, `because` the team declined the permission or took it back;
 *    this copy has no keyholder or no gateway, or the team had given it no key to its Cloudflare account that still
 *    worked, and one given later changes nothing here (`not_installed`); Cloudflare refused, or the
 *    keyholder takes the address for none that is public (`refused`); somebody changed there what was told; or the AI
 *    came with a team's copy put back (`put_back`), which carries nothing of what another Civicsmith told a gateway, nor
 *    a name an administrator gave there. It asks no more. An administrator makes the custom provider in Cloudflare's
 *    dashboard, for the scheme and host of the address alone and gives its name (`saveOwnAi`): `typed`.
 *  - `typed`: the gateway knows it as `gateway` by an administrator's word, which nothing here checks. Another name
 *    given corrects it, and an account connected by a key is then `refused` until its key is entered again.
 *
 *  Each AI is told by a name of its own, so of two at one host each has its door, and removing one leaves the other's.
 *  Once the AI is removed, what was told, or may have been, is `to_be_taken_away`, whatever the state since: also where
 *  an ask was left unanswered before another was refused, and where what stands there is `changed_there`. It is taken
 *  away only once the keys of the accounts removed with it are out (`AccountsOnPlans.keysGone`), and no ask to tell of
 *  it can still arrive: none made in the last five minutes is out, or was left unanswered by the keyholder or by
 *  Cloudflare (`tellGateway` of `fleet/keyholder`). `removeOwnAi` says how that ends. Only an administrator's adding or
 *  removing an AI sets any of this off. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
// canon:jg6v82 — Test an AI that isn't listed
export type AtGateway =
  | { readonly state: "not_needed" }
  | { readonly state: "to_be_told"; readonly since: Instant }
  | {
      readonly state: "to_be_typed";
      readonly because: "declined" | "not_installed" | "refused" | "changed_there" | "put_back";
    }
  | { readonly state: "told" | "typed"; readonly gateway: GatewayProvider };

/** An AI a team brings itself: its name; its address; whether it takes a pasted key, which the gateway holds and adds
 *  to each call; what the gateway knows of it, without which it adds none; the model asked for; the adapter that speaks
 *  to it; who hosts it and who made it, in the administrator's words; the recipient members are told of, which `host`
 *  names to them; what the administrator states of each check and of its prices; and its test, `null` until one
 *  finished: the newest test and its day, and each part by the newest test that could rate it, at the marks in force
 *  now. It is used only for the parts it passed, under every check and choice a listed one is, and says that the team
 *  tested it. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
export type OwnAi = {
  readonly ai: AiId;
  readonly plan: AiPlanId;
  readonly name: string;
  readonly address: string;
  readonly takesKey: boolean;
  readonly atGateway: AtGateway;
  readonly model: string;
  readonly adapter: string;
  readonly host: string;
  readonly recipient: Recipient;
  readonly developer: string;
  readonly checks: { readonly [C in PrivacyCheck]: Fact<CheckAnswer> };
  readonly prices: Fact<readonly PriceLine[]>;
  readonly result: {
    readonly test: AiTestId;
    readonly day: Day;
    readonly parts: { readonly [P in AiPart]: PartResult };
  } | null;
};

/** The address is not a public `https` one. */
export type AddressRefused = "address_refused";
/** The AI was added with another address, and an address is never changed: another is added as another AI. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export type AddressFixed = "address_fixed";
/** Whether the AI takes a pasted key is settled as it is added: it is added again as the other. */
export type KeyUseFixed = "key_use_fixed";
/** The name cannot be an administrator's for the AI at the gateway: it has not a custom provider's form there,
 *  `custom-` and its slug; it is one that Civicsmith makes, for an AI or a listed plan's door; or the AI is not
 *  `to_be_typed` or `typed`: it takes no pasted key, or Civicsmith told the gateway of it or is about to, as of every
 *  new one that takes a key. */
export type GatewayNameRefused = "gateway_name_refused";

/** This copy speaks through no adapter of that name. */
export type AdapterUnknown = "adapter_unknown";

/** Takes an AI the team brings, a new one (`ai` is `null`) or one it brought before, and saves it with a plan of its
 *  own, by which an account is connected as any other's is. The plan is paid by use; has the AI's name; is connected in
 *  every way but a provider's sign-in, `built_in` standing for an address that asks for no key, and by a key at the
 *  gateway (`key`, `key_at_gateway`) only once the gateway knows it (`AtGateway`), so no account takes a key before;
 *  and knows money by the prices stated, or not at all where none are. One a provider said it no longer serves is
 *  offered again. What its result rested on having changed, its result is gone; its host having changed, its recipient
 *  is a new one, so members are told again.
 *
 *  Its address, and whether it takes a pasted key, are settled as it is added: another address is another AI, whose key
 *  is entered again, so Civicsmith never sends a stored key to another address; which address a name typed by an
 *  administrator stands for is their word (`AtGateway`). Adding one that takes a pasted key has the gateway told of it,
 *  and gives no name. `gateway` is the name of a custom provider that an administrator made there by hand, for an AI
 *  saved before that is `to_be_typed` or `typed`; `null` leaves what the gateway knows as it stands. An administrator's
 *  act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export const saveOwnAi: Op<
  {
    readonly ai: AiId | null;
    readonly own: Omit<OwnAi, "ai" | "plan" | "recipient" | "result" | "atGateway"> & {
      readonly gateway: GatewayProvider | null;
    };
  },
  OwnAi,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | AiUnknown
  | NameMalformed
  | AddressRefused
  | AddressFixed
  | KeyUseFixed
  | GatewayNameRefused
  | AdapterUnknown,
  "authored"
> = OPS.saveOwnAi.op;

/** Takes an AI the team brought and removes it with the accounts on its plan, whoever's they are, as `removeAccount` of
 *  `slice/ai-accounts` would; each one's owners are told. What Civicsmith told the gateway of it, or may have, is then
 *  taken away there (`atGateway`): `gone`; `to_be_taken_away`, while it must wait (`AtGateway`) or the keyholder or
 *  Cloudflare does not answer, and `ai-catalog-upkeep` goes on with it; or `left`, now or later, where the permission
 *  is gone, this copy has no keyholder any more or one without leave to the gateway, Cloudflare refused, or the keys
 *  are not out a day after the removal. What is `left` is not tried again, and administrators are told once what to
 *  delete by hand. It is `nothing` where nothing can have been told, and `not_known` for an AI that takes a pasted key
 *  and came with a team's copy put back: what the Civicsmith it came from told the gateway may still stand there, for
 *  an administrator to look for. A name an administrator gave is left alone. An administrator's act. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export const removeOwnAi: Op<
  { readonly ai: AiId },
  { readonly ai: AiId; readonly atGateway: "nothing" | "not_known" | "gone" | "to_be_taken_away" | "left" },
  ArgumentsMalformed | NotASession | NotAnAdministrator | AiUnknown,
  "authored"
> = OPS.removeOwnAi.op;

/** What a test of the parts named would cost, before it is run: from the size of the items such a test asks
 *  (`gate`), its low end an AI that answers each at once in few words and its high end one that takes every turn;
 *  with no money where no prices are stated. An administrator's look. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const estimateTest: Op<
  { readonly ai: AiId; readonly parts: readonly AiPart[] },
  Estimate,
  ArgumentsMalformed | NotASession | NotAnAdministrator | AiUnknown,
  "look"
> = OPS.estimateTest.op;

/** A test of the AI is already running. */
export type TestRunning = "test_running";

/** Takes an AI the team brought, the parts to test, whether its address asks for a key, a spending ceiling the test
 *  stops before, the name the team agrees to be named by with its results, `null` for none, what the caller was told
 *  of giving a key, and their password; and starts the test in the locked container (`fleet/ai-tester`). The results
 *  are sealed as the test ends, so whether the team is named is settled here and not when they are sent. An AI whose
 *  prices are not stated in the ceiling's currency, for what is sent and what is written, is refused before the
 *  password is asked of; one that costs nothing has prices of zero. The key is entered for this one test in the form
 *  answered, which goes straight to the keyholder: the one an account holds cannot be read back from the gateway,
 *  and none passes through here or reaches the container. With a key, `limitsTold` is all that `wayLimits("key")`
 *  names, since the same program takes it. Where it refuses `start_unknown` the test may have begun and may be
 *  spending: it stands among `aiTests`, where it is read or stopped as any other, and without its form, so one that
 *  waits for a key ends by itself. While the team's material is kept away a test still runs, since it sends none of
 *  it. An administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const startTest: Op<
  {
    readonly ai: AiId;
    readonly parts: readonly AiPart[];
    readonly withKey: boolean;
    readonly ceiling: Money;
    readonly named: string | null;
    readonly limitsTold: readonly KeyholderLimit[];
    readonly password: string;
  },
  { readonly test: AiTest; readonly give: SecretForm | null },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | PasswordWrong
  | SignInPaused
  | AiUnknown
  | NameMalformed
  | LimitsNotTold
  | TestRunning
  | PricesUnstated
  | AdapterUnknown
  | AddressRefused
  | KeyRouteUnavailable
  | TestMalformed
  | TesterUnavailable
  | StartUnknown,
  "authored"
> = OPS.startTest.op;

/** The tester knows nothing of the test: it never began, or it ended longer ago than the tester keeps one. */
export type TestNotKnown = "test_not_known";

/** A test: the AI, who started it and when, its ceiling and the name the team agreed to; how far it is, `stopping`
 *  while the tester has not yet been reached to end it and to say what became of it, so that it may still be spending;
 *  what it spent, of which calls under way count as ones whose cost is not known; why it ended before all was asked, or
 *  came to nothing; what its provider's AI was told first and answered, which is no approval, `null` where none was;
 *  what it found, by the marks in force when it ended; why its results are not sealed and so cannot be sent, `null`
 *  where they are or none were found; and whether they went to Civicsmith's service, `null` until an administrator
 *  says. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type AiTest = {
  readonly test: AiTestId;
  readonly ai: AiId;
  readonly by: Actor;
  readonly at: Instant;
  readonly ceiling: Money;
  readonly named: string | null;
  readonly state: "running" | "stopping" | "found" | "stopped" | "failed";
  readonly partsDone: readonly AiPart[];
  readonly spent: UseTotals;
  readonly because: EndedEarly | TestFailed | TestNotKnown | null;
  readonly disclosure: Disclosure | null;
  readonly parts: { readonly [P in AiPart]: PartResult } | null;
  readonly unsealed: Unsealed | null;
  readonly sent: boolean | null;
};

/** Takes nothing, and answers the team's tests, the newest first. An administrator's look. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const aiTests: Op<Record<never, never>, readonly AiTest[], NotASession | NotAnAdministrator, "look"> = OPS
  .aiTests.op;

/** No test of that id is held, or it is not in a state the act applies to. */
export type TestAbsent = "test_absent";
/** The test's results are not sealed, so there is nothing to send; `AiTest.unsealed` says why. */
export type ResultsUnsealed = "results_unsealed";
/** Civicsmith's service did not take the results; they are still held and can be sent again. */
export type ServiceUnavailable = "service_unavailable";

/** Takes a test that found something, and answers exactly what its sealed results hold, all of it and nothing else, or
 *  would hold where they are not sealed; `null` only where that is longer than the tester could answer. It is shown
 *  before anything is sent. An administrator's look. */
// canon:jg6v82 — Test an AI that isn't listed
export const aiTestHolds: Op<
  { readonly test: AiTestId },
  { readonly holds: JsonValue },
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent,
  "look"
> = OPS.aiTestHolds.op;

/** Takes a running test and stops it. Where the tester could not be reached it is `stopping`: the end is asked for
 *  again until it is, and the test goes on meanwhile, to its ceiling at most. One that was over already keeps what it
 *  found. An administrator's act. */
export const stopTest: Op<
  { readonly test: AiTestId },
  AiTest,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent,
  "authored"
> = OPS.stopTest.op;

/** Takes a finished test and sends its sealed results, once. Its weight says that something leaves. The team uses its own
 *  result whether they are sent or not. An administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const sendTestResults: Op<
  { readonly test: AiTestId },
  AiTest,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent | ResultsUnsealed | ServiceUnavailable,
  "authored"
> = OPS.sendTestResults.op;

/** Takes a finished test whose results weren't sent, and records that they stay with the team, which goes on using its own
 *  result. Nothing leaves by it, and its weight says so. An administrator's act. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const keepTestResults: Op<
  { readonly test: AiTestId },
  AiTest,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TestAbsent,
  "authored"
> = OPS.keepTestResults.op;

/** Takes on or off, and switches regular re-testing in this copy. While it is off, administrators are reminded. An
 *  administrator's act. */
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
export const switchRetests: Op<
  { readonly on: boolean },
  { readonly on: boolean },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = OPS.switchRetests.op;

// ---- what work would take ----

/** What AI work would take: from this copy's own acts where there are enough, else from the list's measurements,
 *  `list` where any of it is, or, for a test, from the gate's items; its calls; its tokens, `null` where no step
 *  stated them whole; the money that can be told, one range for each currency; and how many of the calls that leaves
 *  out, being on a plan not measurable in money, so none is taken for the whole; or that there is no estimate yet. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type Estimate =
  | {
      readonly known: true;
      readonly from: "own_acts" | "list" | "gate";
      readonly calls: Span;
      readonly tokens: Span | null;
      readonly money: readonly MoneySpan[];
      readonly callsWithoutMoney: Span;
    }
  | { readonly known: false };

// ---- what the accounts and their use ask ----

/** Whose settings are read: the team's, a project's, or one member's own. */
export type SettingsOwner =
  | { readonly kind: "team" }
  | { readonly kind: "project"; readonly project: ProjectId }
  | { readonly kind: "member"; readonly member: Actor };

/** A plan as an account is connected to it: how an AI is asked, and what a plan says of unattended work, go by both. */
export type OnPlan = { readonly plan: AiPlanId; readonly way: ConnectWay };

/** An AI that a plan reaches, as an account connected so asks it: its name; the model asked for, and every name that
 *  version answers under; who receives what is sent; its address, `null` for a listed AI; its prices on the plan,
 *  `null` where none are stated; and the form it is asked in, with what tests found of it so asked, `null` where nobody
 *  says any more how it is asked that way. `servable` is whether this copy speaks through the adapter, in the version
 *  needed. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export type AskedAi = {
  readonly ai: AiId;
  readonly name: string;
  readonly model: string;
  readonly answersAs: readonly string[];
  readonly recipient: Recipient;
  readonly address: string | null;
  readonly prices: readonly PriceLine[] | null;
  readonly form:
    | (Pick<ListedForm, "parts" | "typical"> & {
        readonly adapter: { readonly name: string; readonly settings: AdapterSettings };
        readonly servable: boolean;
      })
    | null;
};

/** What administrators have to do by hand at the gateway: for a team's own AI that is `to_be_typed` (`AtGateway`), make
 *  the custom provider and give its `name`; or delete what Civicsmith made, or may have, for one since removed and
 *  could not take away, by the gateway's name for it. */
export type GatewayByHand =
  | { readonly needs: "name"; readonly ai: AiId }
  | { readonly needs: "left"; readonly gateway: GatewayProvider; readonly aiName: string };

/** The catalog as it stands at one instant (rule: asked within). Every part of it answers at once, so that whoever
 *  judges by it and then writes awaits nothing between. It is not kept past an await. */
export type CatalogNow = {
  /** The list held, `null` where the copy holds none it can use. */
  readonly list: ListState | null;
  /** Every plan, the list's and then those of the team's own AIs. */
  readonly plans: readonly ListedPlan[];
  /** One of them by its id, `null` for one that is neither or that this release cannot read. */
  readonly plan: (plan: AiPlanId) => ListedPlan | null;
  /** Since when a plan's warning has stood as it does, by the lists this copy took, `null` where it has none. */
  readonly warnedSince: (plan: AiPlanId) => Instant | null;
  /** What the plan says of unattended work by that way, `not_read` where the list says nothing of either. */
  readonly unattended: (on: OnPlan) => Unattended;
  /** One AI, listed or the team's own, `null` where there is none of that id. */
  readonly ai: (ai: AiId) => ListedAi | OwnAi | null;
  /** Every AI the plan reaches, listed or the team's own, as an account connected so asks it, in the list's order. */
  readonly asked: (on: OnPlan) => readonly AskedAi[];
  /** Every reason the AI is not offered to an account connected so, for a part of the work of a project and a member,
   *  each `null` for none. */
  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  readonly offered: (
    ai: AiId,
    on: OnPlan,
    work: { readonly part: AiPart; readonly project: ProjectId | null; readonly member: Actor | null },
  ) => readonly NotOffered[];
  /** Whether some AI there is has the recipient, so that a member can be told of it. */
  readonly knows: (recipient: Recipient) => boolean;
  /** The AIs allowed for work in a project or none, `null` where nothing is narrowed. */
  readonly allowed: (project: ProjectId | null) => readonly AiId[] | null;
  /** The checks one owner requires; and those in force for a member's work in a project or none, by every level. */
  readonly checksOf: (owner: SettingsOwner) => readonly CheckStanding[];
  readonly checksFor: (project: ProjectId | null, member: Actor) => readonly CheckStanding[];
  /** Whether the team's material, or a project's own, is kept away, for telling it: what may be read is judged by
   *  `keepAwayReader`. */
  readonly keptAway: (of: Exclude<SettingsOwner, { readonly kind: "member" }>) => KeptAway;
  /** Since when regular re-testing is switched off, `null` while it is on. */
  readonly retestsOffSince: Instant | null;
  /** The team's tests that found something or failed, the oldest first. */
  readonly testsOver: readonly AiTestId[];
  /** What an administrator has to do at the gateway by hand. */
  readonly atGateway: readonly GatewayByHand[];
};

/** Where a page of an owner's changes begins: at the newest; at those made no later than an instant; or right after one
 *  of them. */
export type ChangesFrom = "newest" | { readonly noLaterThan: Instant } | { readonly after: string };

/** One change to what an owner allows, requires or keeps away, or to the team's own AIs or re-tests: its name, who,
 *  when, what was done and what was set, never a secret. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export type CatalogChange = {
  readonly change: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly what:
    | "allowed"
    | "check_required"
    | "check_written"
    | "check_removed"
    | "check_answered"
    | "kept_away"
    | "own_ai_saved"
    | "own_ai_removed"
    | "retests_switched";
  readonly set: JsonValue;
};

/** What this package answers to `slice/ai-accounts` and `slice/ai-use` (rule: asked within).
 *
 *  - `ready` waits until the list the release ships with has been judged. It is awaited before `now` in every call.
 *  - `now` is the catalog as it stands.
 *  - `modelGone` records that a provider said it no longer serves an AI on a plan: no account on that plan is offered
 *    it, until a newer list is taken or, for a team's own, an administrator saves it again. `names` are those the model
 *    asked for answers under; where the AI is asked for by another model since, nothing is recorded.
 *  - `changes` answers at most `limit` of an owner's changes, the newest first: by their instant, and of one instant
 *    the later written first. `null` where `after` names no change of that owner's. */
export type CatalogHeld = {
  readonly ready: () => Promise<void>;
  readonly now: () => CatalogNow;
  readonly modelGone: (
    tx: Transaction,
    gone: { readonly ai: AiId; readonly plan: AiPlanId; readonly names: readonly string[] },
  ) => void;
  readonly changes: (of: SettingsOwner, from: ChangesFrom, limit: number) => readonly CatalogChange[] | null;
};

/** Takes the hold, and returns what those two packages ask of this one. */
export const catalogHeld: (root: AiCatalogRoot) => CatalogHeld = catalogHeldImpl;

/** What `slice/ai-accounts` does in this package's acts, where it is given a transaction in that one, so that both land
 *  together or not at all; and what it answers of them:
 *
 *  - `listTaken`, as a list is taken, with its plans: an account that may be lent no more has its loans ended, and the
 *    team is given the built-in AI's account where it is to have one.
 *  - `planGone`, as a team's own AI is removed: every account on its plan is removed with it, whoever's.
 *  - `doorChanged`, as an administrator corrects a name they gave at the gateway: every account on the plan whose key
 *    the gateway holds, or is to be given, is `refused` until its key is entered again.
 *  - `settled`, once such a transaction has landed, with the call that made it, `null` where none did: what the
 *    accounts presented is done away with, now or, where whoever keeps it does not answer, later.
 *  - `keysGone`, at any time after `planGone`: whether no key of an account that was on the plan is left at the
 *    gateway, and no form is still open by which one could come. It answers at once, by what the accounts' own rows
 *    say. */
export type AccountsOnPlans = {
  readonly listTaken: (tx: Transaction, plans: readonly ListedPlan[]) => void;
  readonly planGone: (
    tx: Transaction,
    gone: { readonly plan: AiPlanId; readonly aiName: string; readonly by: Actor },
  ) => void;
  readonly doorChanged: (tx: Transaction, changed: { readonly plan: AiPlanId; readonly by: Actor }) => void;
  readonly settled: (ctx: CallContext | null) => Promise<void>;
  readonly keysGone: (plan: AiPlanId) => boolean;
};

/** The accounts are registered already. */
export type AccountsRegistered = "accounts_registered";

/** Takes the hold and what the accounts do in this package's acts, and registers it, once, as `slice/ai-accounts`
 *  starts. Until then no list is taken in place of the one held, nothing is taken away at the gateway, and an act that
 *  would reach accounts throws. */
export const registerAccountsOnPlans: (
  root: AiCatalogRoot,
  accounts: AccountsOnPlans,
) => Outcome<true, AccountsRegistered> = registerAccountsOnPlansImpl;
