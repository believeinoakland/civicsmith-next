// The contract of `fleet/ai-tester`: the container that runs the first test gate against an AI, as the main program uses
// it. A team starts it against an AI Civicsmith does not list; Civicsmith starts the same program, on its own account,
// against the AIs it does. It asks `found/ai-gate`'s items of the AI, has the gate score what came back, and seals the
// results where they were made. It never holds the AI's key: `fleet/keyholder` takes that from the browser of whoever
// enters it, keeps it for the one test, and adds it to the calls the tester sends through it. Importing this contract brings in none of that. A refusal is a returned code, and nothing
// here carries a sentence a person reads. No provider is named but in `TEST_ADAPTERS` and `TEST_FORMS`.
//
// Its types stand where `slice/ai-catalog` states a tester (`AiTester`): that package's own values pass here as they
// are, and this package, a foundation, imports none of them.

import type { GiveForm, Keyholder } from "@civicsmith/fleet-keyholder";
import type { AiPart, JsonValue, Measure, PartResult, Run } from "@civicsmith/found-ai-gate";
import { TEST_ADAPTERS as TEST_ADAPTERSImpl, TEST_FORMS as TEST_FORMSImpl } from "./src/adapters.ts";
import { aiTester as aiTesterImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";

// ---- what is tested ----

/** A way of speaking to an AI, and the version of it this release has. A saved AI names one. */
export type TestAdapter = { readonly name: string; readonly version: number };

/** The adapters the tester speaks through, which are the assistant's own (`ADAPTERS` of `fleet/agent`), those by which an
 *  AI is asked at an address with a key: OpenAI's Responses form; the chat completions form, which most other hosts
 *  and self-hosted servers take; and Anthropic's Messages form. An AI's address is what stands before the form's own path,
 *  as `https://api.example.com/v1`; an address that ends in that path is taken too. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
export const TEST_ADAPTERS: readonly TestAdapter[] = TEST_ADAPTERSImpl;

/** What each of `TEST_ADAPTERS` is called for a person who is to say which their AI is asked in, in the same order: the
 *  adapter's name, and by language tag the name its makers give the form, with who else takes it. */
// canon:jg6v82 — Test an AI that isn't listed
export const TEST_FORMS: readonly {
  readonly adapter: string;
  readonly called: { readonly [language: string]: string };
}[] = TEST_FORMSImpl;

/** An amount of money: a plain decimal of zero or more as text, and a currency's three capital letters. */
export type Money = { readonly amount: string; readonly currency: string };

/** One price: what is metered, for how many units, the amount, and the input tokens above which it is the price, or
 *  `null` where it holds from the first. `metered` is `input`, `output`, `cache_read`, `cache_write` or
 *  `cache_write_long`; or `search`, the provider's own, which a test never asks for. */
export type PriceLine = {
  readonly metered: string;
  readonly units: number;
  readonly price: Money;
  readonly aboveInput: number | null;
};

/** The AI to test: its name; its address; the exact model asked for; the adapter that speaks to it; who hosts it, in the
 *  words of whoever brought it; and its prices, where they are stated. An AI that costs nothing has prices of zero.
 *  Every call asks that nothing be kept with the provider, but for an address of the chat completions form that refuses
 *  the field for it (`store`) as one it does not know: it is asked again without. */
export type AiTested = {
  readonly name: string;
  readonly address: string;
  readonly model: string;
  readonly adapter: string;
  readonly host: string;
  readonly prices: { readonly known: true; readonly value: readonly PriceLine[] } | { readonly known: false };
};

/** What Civicsmith's own run of a listed AI states, and a team's test leaves out. `secret`: that of the set in use, or
 *  `null` for a set drawn for this run alone. `each`: how many items of every form; fewer than the gate's `FULL_SET` is
 *  for trying, and is not judged. `answersAs`: the names the AI answers under, empty where any is taken. `settings`:
 *  what the list hands the assistant's adapter, less whether the AI searches by itself, which no test has it do. Those the
 *  adapter takes are taken (`Adapter.settings` of `fleet/agent`) and no other; none of them makes a call cost more than
 *  it is weighed at. */
export type OwnRun = {
  readonly secret: string | null;
  readonly each: number;
  readonly answersAs: readonly string[];
  readonly settings: { readonly [field: string]: JsonValue } | null;
};

/** A test to run. `test` is the caller's id for it, new for each: 1 to 128 letters, digits, `-` or `_`. `withKey`:
 *  whether the AI's address asks for a key, which is given by the form that `start` answers. `parts` are those to try, at least one; one that reads
 *  pictures is left out for an AI that takes none. `team` is the team's name, only where the team agreed to be named with
 *  its results. */
export type TestAsked = {
  readonly test: string;
  readonly ai: AiTested;
  readonly withKey: boolean;
  readonly parts: readonly AiPart[];
  readonly ceiling: Money;
  readonly team?: string | null;
  readonly own?: OwnRun;
};

// ---- how far it is, and what it spent ----

/** Use added up: calls that were or may have been charged, those under way among them; the tokens known, and how many
 *  calls stated none; the money known by the prices stated, and how many calls it is not known for. A sum with any such
 *  call is not the whole. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type UseTotals = {
  readonly calls: number;
  readonly tokens: number;
  readonly callsWithoutTokens: number;
  readonly money: readonly Money[];
  readonly callsWithoutMoney: number;
};

/** Why a test ended before everything was asked. */
export type EndedEarly =
  /** The next call might have taken the spending past the ceiling. */
  | "ceiling"
  /** The provider would not take the key, or not for this model. */
  | "key_refused"
  /** The provider says that the account has no credit left. */
  | "credit_spent"
  /** The keyholder holds no key for the test: none was given in the time there was, it was destroyed, or
   *  the one there is goes to another address. */
  | "key_absent"
  /** The keyholder, through which every call under a key goes, did not answer, however long it was tried. */
  | "keyholder_unreachable"
  /** The address knows no such model, or is not the adapter's form of address. */
  | "model_unknown"
  /** The provider did not answer, or was too busy to, however long it was tried. */
  | "provider_unreachable"
  /** The test ran for as long as one may, a day. */
  | "out_of_time"
  /** The platform was about to stop the container. */
  | "interrupted";

/** Why a test came to nothing. */
export type TestFailed =
  | EndedEarly
  /** The address took no request in the form the adapter speaks, or not the statement that comes before all else. */
  | "form_refused"
  /** Every asking was more than the account may send in a minute, or was answered only as far as that let it be. */
  | "account_limit"
  /** `stop` ended it. */
  | "stopped"
  /** The container was lost with the test in it, or its program failed. All that was asked and answered was in that
   *  container alone, so it cannot go on. What it spent is what it was last known to have. */
  | "tester_lost";

// ---- what it found ----

/** The first thing said to the provider's AI under a key: how the key was entered and what this test uses it for; and
 *  what the AI answered, or `null` where it answered nothing. It is a disclosure, and no answer is an approval. It stands
 *  only where the AI was told; where it could not be, nothing else is asked under the key. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type Disclosure = { readonly said: string; readonly replied: string | null };

/** Everything the sealed results hold, and all of it: nothing is sealed that is not here. `challenge` is the one Civicsmith's
 *  service gave for this test, `null` where it gave none. `gate`, `each` and `secret` draw the set again, answers and all,
 *  so that every score can be made anew from `runs`; `secret` is `null` where the caller gave it, and `set` then says
 *  whose it is. `ai.at` is the host its address names, and no more of the address. `answeredAs` are the names of the
 *  models that answered. `leftOut` are the parts asked for whose form of request the provider would not take. It never
 *  holds the key, which never reaches the tester. Of the team it holds the name it agreed to give,
 *  and what it says of its AI: `ai.name` and `ai.host` in the team's own words, and `ai.at`, which for a server of its own
 *  may say whose it is. */
// canon:jg6v82 — Test an AI that isn't listed
export type TestResults = {
  readonly format: "civicsmith-ai-test/1";
  readonly challenge: string | null;
  readonly gate: string;
  readonly each: number;
  readonly set: string;
  readonly secret: string | null;
  readonly ai: {
    readonly name: string;
    readonly host: string;
    readonly at: string;
    readonly model: string;
    readonly adapter: TestAdapter;
  };
  readonly team: string | null;
  readonly image: string | null;
  readonly started: string;
  readonly ended: string;
  readonly endedEarly: EndedEarly | null;
  readonly leftOut: readonly AiPart[];
  readonly answeredAs: readonly string[];
  readonly disclosure: Disclosure | null;
  readonly spent: UseTotals;
  readonly measure: Measure;
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly runs: readonly Run[];
};

/** Why results are not sealed. The team has its result all the same; it cannot be sent. */
export type Unsealed =
  /** The tester was installed with no key to seal to, or with one that is not a key. */
  | "no_results_key"
  /** Civicsmith's service gave no challenge before the test, so it would count no result of it. */
  | "no_challenge"
  /** The caller gave the set's secret: the run is Civicsmith's own and is sent to nobody. */
  | "own_set"
  /** The results are longer than the service takes. */
  | "too_long";

/** What a test found: each part's result by the gate's marks in force, `not_tested` for one not tried; what was measured,
 *  from which new marks judge again; the UTC day it ended; why it ended early, or `null`; what was spent; what the AI was
 *  told first, `null` where no key was used; and the sealed results, or why there are none, with exactly what they hold.
 *  `holds` is there unsealed too, and is `null` only where it is longer than an answer can carry.
 *
 *  `sealed` is `JSON.stringify(holds)` encrypted as a JWE in its compact form (RFC 7516; `ECDH-ES` over X25519,
 *  `A256GCM`, not compressed), so any JOSE library that has these opens it for whoever has the private key, and nobody else
 *  does. One changed after it was sealed does not open. */
// canon:jg6v82 — Test an AI that isn't listed
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type TestFound = {
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly measure: Measure;
  readonly day: string;
  readonly endedEarly: EndedEarly | null;
  readonly spent: UseTotals;
  readonly disclosure: Disclosure | null;
  readonly sealed: string | null;
  readonly unsealed: Unsealed | null;
  readonly holds: TestResults | null;
};

/** How far a test is: the parts whose askings have all ended, and what is spent so far; what it found, where at least
 *  one asking ran to its end; or why it came to nothing, with what was spent. Each says what the AI was told first, once
 *  it was, since an objection is the account's owner's to see. `unreachable`: the tester gave no answer this time, which
 *  says nothing of the test. */
export type TestState =
  | {
      readonly state: "running";
      readonly partsDone: readonly AiPart[];
      readonly spent: UseTotals;
      readonly disclosure: Disclosure | null;
    }
  | { readonly state: "found"; readonly found: TestFound }
  | {
      readonly state: "failed";
      readonly because: TestFailed;
      readonly spent: UseTotals;
      readonly disclosure: Disclosure | null;
    }
  | { readonly state: "unreachable" };

// ---- the client ----

/** The form by which the browser of whoever enters the key sends it straight to the keyholder, as `GiveForm` says, and
 *  when it lapses. The page draws it; what is typed in it never comes to this program or to the tester. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export type KeyForm = { readonly form: GiveForm; readonly lapses: string };

/** This copy has no keyholder, or it did not answer or was not installed for this; so no key can be given, and nothing
 *  was started. A test of an AI that asks for no key needs none. */
export type KeyRouteUnavailable = "key_route_unavailable";
/** The tester could not be started or reached. Nothing was asked of the AI. */
export type TesterUnavailable = "tester_unavailable";
/** The tester did not answer, so the test may have begun. `read` tells once it answers, and `stop` ends one that did. */
export type StartUnknown = "start_unknown";
/** The tester's release speaks through no adapter of that name. */
export type AdapterUnknown = "adapter_unknown";
/** The address is not `https` with a public host by name, or has a sign-in in it. */
export type AddressRefused = "address_refused";
/** The prices are not stated for what is sent and what is written, or not in the ceiling's currency, or one is of something
 *  that `PriceLine` does not name, so no ceiling could be kept to. */
export type PricesUnstated = "prices_unstated";
/** The request is not in the form `TestAsked` states, or adds a setting that is not taken. */
export type TestMalformed = "test_malformed";

/** Whether a test was started, with the form its key is given by: `null` where it needs none, was given it already,
 *  or has ended. */
export type Started =
  | { readonly ok: true; readonly value: KeyForm | null }
  | {
      readonly ok: false;
      readonly code:
        | TesterUnavailable
        | KeyRouteUnavailable
        | StartUnknown
        | AdapterUnknown
        | AddressRefused
        | PricesUnstated
        | TestMalformed;
    };

/** What a running tester says of itself: the build of its worker, `null` where it was installed with none stated; whether
 *  it was installed with its container; whether it is bound to the keyholder; whether it can seal results, and reach
 *  Civicsmith's service. `null` in place of
 *  all where it did not answer. The image's own build is in each result it makes. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type TesterVersion = {
  readonly build: string | null;
  readonly container: boolean;
  readonly keyholder: boolean;
  readonly seals: "ready" | "no_results_key" | "results_key_malformed";
  readonly service: boolean;
};

/** The tester as the main program calls it. No call throws. */
export type AiTester = {
  /** Starts a test in a container of its own, which reaches the AI's host and Civicsmith's service and nothing else, and
   *  is destroyed when the test ends. A test already started under the id is left as it is and answers as started.
   *
   *  Where the AI asks for a key, the keyholder is first told of the test and of the one address its calls go to, and the
   *  form it answers is given on. The test then waits for the key, 15 minutes at most, before it asks the AI anything.
   *  The container's calls go to the keyholder, which adds the key and sends them to that address alone. The key is
   *  destroyed when the test ends, however it ends, and by the keyholder itself once it has heard nothing of the test for
   *  half an hour. So a test under a key needs the keyholder up from its start to its end, and its result rests on two
   *  programs of the team's account: whoever altered its keyholder could alter what the tester is answered.
   *
   *  No call is made that could take the spending past the ceiling: each is weighed first at the most it could cost, by
   *  the prices stated, with every byte sent taken for a token and the AI writing all it may. A call whose cost is never
   *  learned counts at that most. It rests on the prices being the provider's, and on the provider keeping to the most
   *  the AI is told to write. An AI that is busy is waited for and asked again, and so, a few times, is one that
   *  answered before and is now refused with nothing said of its key or its model. A tool call that the AI wrote so that
   *  its provider refuses it is the AI's own slip: it counts as one that cannot be read. An answer that used up all it may
   *  write before it said a word is one cut at its length, also where the provider says so by an error. A request larger
   *  than the account may send in a minute is tried with less to be written, also where that is told in a stream, when each
   *  try counts at the most it could cost; an asking that does not come through so, or
   *  whose answer is then cut, is not reached, and is never the AI's failure. It ends no test and leaves its part
   *  unfinished; a test in which no asking came through for it comes to nothing by `account_limit`. */
  // canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  readonly start: (test: TestAsked) => Promise<Started>;
  /** Answers how far a test is, or `null` where the tester knows no test of that id. What a test found is kept for 30
   *  days after it ended. */
  readonly read: (test: string) => Promise<TestState | null>;
  /** Ends a test and its container, one that is still starting too, has the keyholder destroy its key, and answers
   *  whether the tester was reached: where it was not, the test goes on, to its ceiling at most, but no further than its
   *  next call where it had a key and the keyholder was reached. One that ended already keeps what it found. */
  readonly stop: (test: string) => Promise<boolean>;
  /** Asks the tester which build answers and what it was installed with. */
  readonly version: () => Promise<TesterVersion | null>;
};

/** The main program's service binding to the tester, as the platform gives it. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type TesterBinding = {
  readonly fetch: (
    url: string,
    init: { readonly method: string; readonly body?: string },
  ) => Promise<{ readonly headers: { get(name: string): string | null }; json(): Promise<unknown> }>;
};

/** Takes the binding, or `null` where this copy has no tester, which every call then says; and the keyholder's client,
 *  or `null` where it has none, of which the two calls on a test's key are used; and returns the tester. The tester's own
 *  Worker is bound to the same keyholder. */
export const aiTester: (
  binding: TesterBinding | null,
  keyholder: Pick<Keyholder, "beginTest" | "endTest"> | null,
) => AiTester = aiTesterImpl;

// ---- what an installation gives the tester ----

/** What an installation of the tester sets: the names of its bindings to its containers' class and to the keyholder's door
 *  for a tester, and of the settings that hold the address of Civicsmith's service, the public half of the key results
 *  are sealed to, and its version; how that class's containers are run, with the size of the machine and the most at
 *  once, which is as many tests; and its limits. `cpuMs` is the CPU limit of one invocation, `null` for the platform's
 *  own; `schedules` are cron lines, of which it has none; and `compatibilityDate` and `compatibilityFlags`, the
 *  platform's behavior it runs under. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
export type WorkerConfiguration = {
  readonly tests: "TESTS";
  readonly testClass: string;
  readonly keyholder: "KEYHOLDER";
  readonly serviceAddress: "SERVICE_ADDRESS";
  readonly resultsKey: "RESULTS_KEY";
  readonly version: "VERSION";
  readonly containers: {
    readonly schedulingPolicy: "default";
    readonly ssh: false;
    readonly logs: false;
    readonly machine: string;
    readonly most: number;
  };
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The tester's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
