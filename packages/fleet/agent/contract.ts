// The contract of `fleet/agent`: the assistant's worker, a program beside the main program. It walks one run of the
// assistant, step by step, through a table that code fixes: a model judges inside a step, and never what comes next or
// when it ends. It holds the adapter for each form in which a provider's AI is asked, and what an AI is told in each
// part. It holds no record and no provider's token. Before each step and each call it asks the main program, at a door
// of the main program's that nothing else is bound to (`Desk`), and there it does everything it does to the record.
//
// A provider's name stands in this package's adapters, and nowhere else in the assistant. Importing this module
// brings in the types, the tables, the adapters and the client, and never the program, whose entry the bundler alone
// reads. A refusal is a returned code. Nothing here carries a sentence that a member reads; what an AI is told is
// written here, in plain language, to the AI.

import type { ConnectionName, GatewayProvider, KeyDoorId, ProviderId } from "@civicsmith/fleet-keyholder";
import type { Ask, ProgramId, SignInRef } from "@civicsmith/fleet-provider-programs";
import type { AiPart, JsonValue, Message } from "@civicsmith/found-ai-gate";
import { withLessEffort as withLessEffortImpl } from "./src/adapters/effort.ts";
import { ADAPTERS as ADAPTERSImpl } from "./src/adapters/index.ts";
import {
  BOUNDS as BOUNDSImpl,
  CALL_MINUTES as CALL_MINUTESImpl,
  EXCHANGE_BOUNDS as EXCHANGE_BOUNDSImpl,
  PART_BOUNDS as PART_BOUNDSImpl,
} from "./src/bounds.ts";
import { agent as agentImpl } from "./src/client.ts";
import { agentConfiguration as agentConfigurationImpl } from "./src/configuration.ts";
import { answerDesk as answerDeskImpl } from "./src/desk.ts";
import { exchangeTold as exchangeToldImpl, instructionsFor as instructionsForImpl } from "./src/instructions.ts";
import { RULES as RULESImpl } from "./src/rules.ts";
import { nextStep as nextStepImpl } from "./src/table.ts";
import { INSTRUCTIONS_VERSION as INSTRUCTIONS_VERSIONImpl } from "./src/version.ts";

// ---- how much a run may do ----

/** What bounds a run, a closed list. `minutes`: from its start, but for the time it waits. `passes`: times through the
 *  table's loop. `calls`: to its AI. `tokens`: sent and answered. `sent`: bytes sent to the AI in all, the conversation
 *  again with each call, which is what the worker's own time goes on. `looks`: searches and reads. `pages`: of held
 *  documents. `web`: searches, an AI's own among them, and pages of the open web. `captures`: requested. `proposals`:
 *  made. What is gathered about a person counts to these as anything else does. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:h4q6j7 — The member's question bounds what the assistant looks into, for a person as for any other party
export type Bound =
  "minutes" | "passes" | "calls" | "tokens" | "sent" | "looks" | "pages" | "web" | "captures" | "proposals";
/** Every bound, in the order they are asked, so that of two spent at once the first is the one named. */
export const BOUNDS: readonly Bound[] = BOUNDSImpl;
/** A figure for each bound. Zero allows none. */
export type Bounds = { readonly [B in Bound]: number };

/** The most each part may be allowed, and what it is allowed where a member says nothing. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export const PART_BOUNDS: {
  readonly [P in AiPart]: { readonly usual: Bounds; readonly most: Bounds };
} = PART_BOUNDSImpl;
/** The same for a run that goes the way `exchange` (`nextStep`), whatever its part, in whose place these stand. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export const EXCHANGE_BOUNDS: { readonly usual: Bounds; readonly most: Bounds } = EXCHANGE_BOUNDSImpl;

// ---- the table a run walks ----

/** A step. `plan`: what to look for, and where. `look`: search and read, and note what is there and what is not.
 *  `compose`: the answer, the draft, or what to propose. `mend`: put right what the system's check of it sent back.
 *  `send`: propose what passed; code alone does it, and asks no AI. `transcribe`: a page's picture, word for word. */
export type StepName = "plan" | "look" | "compose" | "mend" | "send" | "transcribe";
/** How a step came out: done; nothing in it that an earlier pass had not; the check sent part of it back; its AI gave
 *  nothing that could be read, asked again or not; or it was cut off before its end. */
export type StepCame = "done" | "nothing_new" | "sent_back" | "unreadable" | "cut_off";
/** Where a run is in its table: the step it did last (`null` before the first), and its pass, from 1. */
export type Place = { readonly did: StepName | null; readonly pass: number };
/** What comes next: a step, in this pass or the next; or the end, `finished` where the table was walked, `nothing_new`
 *  where another pass would add nothing, or `unreadable`. */
export type Next =
  { readonly step: StepName; readonly pass: number } | { readonly end: "finished" | "nothing_new" | "unreadable" };

/** Takes a part, where a run is and how its last step came out (`null` before the first), and returns what comes next.
 *  Pure, and the only place where it is decided: neither an AI's answer nor what an AI is told can add a step, a pass
 *  or an end. What was composed is always checked before it is sent, and is mended once at most. Where the run goes
 *  the way `exchange`, whatever its part, the program looks, lays out one message and reads the replies: it has the step
 *  `compose` alone, asked again where a reply was sent back, and nothing is sent. How often that is, who reads the
 *  replies bounds, and the run's `calls`. */
// canon:8yk35n — Control flow is code; judgment is inside a step
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
export const nextStep: (part: AiPart, at: Place, came: StepCame | null, way?: "exchange") => Next = nextStepImpl;

// ---- what an AI is told ----

/** The version of everything below that an AI is told. It changes whenever a word of it does, or a tool's form. A run
 *  keeps it, and a test of an AI is of one version. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
export const INSTRUCTIONS_VERSION: string = INSTRUCTIONS_VERSIONImpl;

/** Names one rule. */
declare const ruleId: unique symbol;
/** A rule's name, stable while its words change. */
export type RuleId = string & { readonly [ruleId]: "RuleId" };
/** The rules an AI follows, each in the plain language it was approved in. */
// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
// canon:esqt04 — The assistant
export const RULES: readonly { readonly rule: RuleId; readonly words: string }[] = RULESImpl;

/** Takes a part and a step that asks an AI, and returns what the AI is told: what the step is for and the form of its
 *  answer, and the rules that hold in it, each quoted from `RULES` whole. Every sentence of it that binds is one of
 *  those, which a test of this package checks. It names no op, since the tools are told of by their owners' own words;
 *  it holds nothing of a team, a member or the record; and nothing rests on an AI keeping to it. The main program calls
 *  it and sends the worker the words (`StepOrder.told`), so that the version a run keeps is of the words its AI was
 *  told whichever build the worker is of. */
// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
// canon:247219 — A rule the assistant is told is an instruction; a rule the system refuses is a fence
// canon:afg9r0 — The assistant holds no copy of the rules; it asks the system
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export const instructionsFor: (part: AiPart, step: Exclude<StepName, "send">) => string = instructionsForImpl;
/** What the AI of an exchange is told: the rules that hold in every step, quoted from `RULES`, and no word beside them,
 *  since the message itself says what is asked. It is not among what `INSTRUCTIONS_VERSION` is of; a job of
 *  `found/ai-jobs` that is handed it is of another version whenever a word of it changes. */
// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
export const exchangeTold: () => string = exchangeToldImpl;

// ---- the adapters ----

/** A tool as an AI is told of it: the name to call it by, which never begins with `unknown_`, what it is for, and its arguments as a JSON Schema, in which
 *  every field of every object is named and required and no other is taken, or `whole` is `false`, and the AI is then
 *  not held to the schema by its provider. */
export type Tool = {
  readonly name: string;
  readonly purpose: string;
  readonly takes: JsonValue;
  readonly whole: boolean;
};

/** One turn of what was said: ours, or the AI's own as its provider gave it (`Answered.kept`), sent back whole, since a
 *  model may need its own words. */
export type Turn =
  | { readonly from: "us"; readonly messages: readonly Message[] }
  | { readonly from: "ai"; readonly kept: readonly JsonValue[] };

/** What an AI is asked in one call: the model by its provider's name; the settings the list of AIs hands the adapter;
 *  what it is told; its tools; the form its answer must have, as a JSON Schema, or `null` for plain words; the turns so
 *  far; an opaque name for the member, or `null`; the most tokens it may write; and the most searches of the open web
 *  it may make by a search of its own, zero for none. */
export type Asking = {
  readonly model: string;
  readonly settings: JsonValue;
  readonly told: string;
  readonly tools: readonly Tool[];
  readonly answer: JsonValue | null;
  readonly turns: readonly Turn[];
  readonly endUser: string | null;
  readonly mostWritten: number;
  readonly mostSearches: number;
};

/** What goes out for one call: a request to the provider, by the path under its address, the headers its form asks for,
 *  none a credential, and the body; or what a provider's own program is asked. */
export type Outgoing =
  | {
      readonly by: "request";
      readonly path: string;
      readonly headers: Readonly<Record<string, string>>;
      readonly body: string;
    }
  | { readonly by: "program"; readonly ask: Ask };

/** What came back, read whole: a provider's answer, streamed or not, its headers' names in small letters, and among them
 *  `date`, by the clock of whoever received it, from which a wait the provider asks for is reckoned; or a program's text
 *  with whether it was whole (`null` where the program does not say). */
export type Incoming =
  | {
      readonly by: "request";
      readonly status: number;
      readonly headers: Readonly<Record<string, string>>;
      readonly body: string;
    }
  | { readonly by: "program"; readonly text: string; readonly whole: boolean | null };

/** What a provider meters, by the names `slice/ai-accounts` counts them by. `null` is what was not stated, never
 *  zero. */
export type Metered = "input" | "output" | "cache_read" | "cache_write" | "cache_write_long" | "search";

/** That an AI made a search of the open web by a search of its own: the words it asked, `null` where the provider does
 *  not say them; the engine it used, by one of its adapter's own codes (`Adapter.engines`), `null` where the provider
 *  names none, or one the adapter has no code for; and how it came out. Of its results it holds nothing. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type OwnSearchMade = {
  readonly words: string | null;
  readonly engine: string | null;
  readonly came: "answered" | "refused" | "failed";
};
/** Such a search with the results as the provider handed them over as results, word for word, or `null` where it hands
 *  none over. An address that stands only in what the AI wrote is never among them. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type OwnSearch = OwnSearchMade & {
  readonly results: readonly { readonly address: string; readonly title: string; readonly says: string }[] | null;
};

/** An AI's answer, in the one form all providers' are read into: its words, which are those of its final answer alone
 *  where the provider marks one, and never a remark that the provider marks as such; the tools it calls, a call's `takes` being
 *  `null` where what it sent could not be read; the searches it made of its own; why it stopped; the model its provider
 *  says answered; what was metered; the cost its provider stated, or `null`; and its own turn, to be sent back. That is
 *  as it came but for what a provider may refuse in the next request: a call that could not be read has no arguments in
 *  it, a call by a name that no provider takes goes by one that begins with `unknown_`, and what says nothing is left out.
 *  In `calls` such a call has the name the AI gave it. A call's `id` is the one it has in that turn, one of our own where
 *  its provider gave none, or gave the same to two. One that
 *  stopped for `calls` and has none is not done with the provider's own tools: it goes on once its own turn is sent back
 *  with nothing after it. An answer cut at its length is never taken for a whole one, and one whose provider or program
 *  does not say why it stopped, or says it in a word not known here, is `length_unknown` and has no calls;
 *  so is one of marked remarks alone, whose words are none. */
export type Answered = {
  readonly text: string;
  readonly calls: readonly { readonly id: string; readonly tool: string; readonly takes: JsonValue }[];
  readonly searched: readonly OwnSearch[];
  readonly stopped: "finished" | "calls" | "length" | "length_unknown" | "refused";
  readonly model: string | null;
  readonly metered: { readonly [M in Metered]: number | null };
  readonly cost: { readonly amount: string; readonly currency: string } | null;
  readonly kept: readonly JsonValue[];
};

/** What went wrong with a provider, in the words `slice/ai-accounts` takes: it does not honor what the call presented;
 *  the account has no credit; it is down or too slow; it no longer serves the model; or a limit of its own is reached,
 *  until an instant where it says one. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export type Trouble =
  | { readonly what: "credential_refused" | "no_credit" | "down" | "model_gone" }
  | { readonly what: "limit"; readonly until: string | null };

/** Why a call brought no answer: trouble with the provider; more was sent than the AI takes; or the provider did not
 *  take the request's form, which is a fault of the adapter or its settings, and is no trouble of the account's. */
export type Unread = Trouble | { readonly what: "too_long" | "form_refused" };

/** Whether an AI searches the open web by itself in one form: it has no such search; it has one, whose results its
 *  provider hands over; or it has one whose results are kept from us, so that no address it names was found in a
 *  search's results, and none can be captured at the assistant's request on that ground. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type OwnSearchGiven = "none" | "results_given" | "results_not_given";

/** One form in which AIs are asked, and nothing of how a call is paid for, sent or tried again. `name` is the form's own
 *  where it is a `CallForm` of `fleet/keyholder`, by which a door says what it takes. `settings` says whether
 *  it can be asked under those settings; one that cannot is a list this release does not read. `search` says, under
 *  settings it can be asked by, whether the AI has a search of the open web of its own in this form, and whether its
 *  provider hands the results over. What the provider says of that is data in the settings: one whose words bar
 *  visiting by program the pages its search finds is listed there as having none, with whatever way of connecting those
 *  words are of, so that the search is passed over and the system's serves in its place. `engines` are its codes for
 *  the engines such a search is known to use, each lower-case words of `[a-z0-9]` joined by underscores, and `read`
 *  puts the code in place of the provider's name for one. `write` always asks that nothing be kept with the provider.
 *  It offers the AI's own search where `mostSearches` is over zero, with that as its limit where the form takes one,
 *  asking for the results where the form gives them on request, and still offers it for a search that an earlier answer
 *  asked for, by a leave that allowed it, and that the provider has yet to make; and never any other tool of the
 *  provider's own, since what one of those brings was not fetched by the system. To a program that takes no model by name (`modelTaken`) it
 *  names none. `read` is given the turns the call was asked with, by which a search that an earlier answer asked for and
 *  this one brings is told with its words, `null` without them, and no call has the id of an earlier turn's. It never
 *  throws, whatever came. */
// canon:251ejq — One adapter per provider, with plans, prices and models held as data
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type Adapter = {
  readonly name: string;
  readonly version: number;
  readonly by: "request" | "program";
  readonly pictures: boolean;
  readonly settings: (settings: JsonValue) => boolean;
  readonly search: (settings: JsonValue) => OwnSearchGiven;
  readonly engines: readonly string[];
  readonly write: (asking: Asking) => Outgoing;
  readonly read: (came: Incoming, turns?: readonly Turn[]) => Answered | Unread;
};

/** Every adapter of this release: one for each form in which a provider, or a host of its models, is asked; one for a
 *  plan whose form differs from its provider's own, as in taking no limit on what is written; one for the hosting
 *  platform's built-in AI; and one for each provider's own program, named `program-` and the program's id, which takes
 *  words and gives words, so its tools are described in what it is told and its calls read out of what it says. `fleet/ai-tester` tests an AI through the same
 *  adapter that the assistant asks it by. */
// canon:69w1v3 — The assistant supports several AI providers, chosen by team, project and member; Anthropic is one of them
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
export const ADAPTERS: readonly Adapter[] = ADAPTERSImpl;

// ---- what one call presents ----

/** What an account presents for one call, as `slice/ai-accounts` answers it, and never a key or a provider's token:
 *  each is a reference, by which whatever keeps the secret adds it.
 *
 *  - `gateway`: the place of a key in the gateway's store. The worker calls the provider's own endpoint there, by the
 *    door the call goes by (`AiAsked.door`), naming the place, asks that no credit of the gateway's pay and that no content be logged.
 *  - `keyholder`: a connection. `fleet/keyholder` adds the token.
 *  - `program`: a sign-in in the provider's own program, or a key that only starts it, which the keyholder keeps as it
 *    keeps a sign-in. `fleet/keyholder` runs that program and alone can reach it, so the call goes to the keyholder.
 *  - `federated`: a binding of this worker's own deployment, which calls the provider itself.
 *  - `reference`: a store that adds the secret to the call: a binding of this worker's own deployment too, under the
 *    store's name, with the secret's name in it.
 *  - `built_in`: the platform's own AI.
 *
 *  Where the binding it names is not there (`AgentVersion.bound`), no call goes out, and it is told of as failed, with
 *  the trouble `credential_refused`. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export type Presents =
  | { readonly by: "gateway"; readonly place: string }
  | { readonly by: "keyholder"; readonly provider: ProviderId; readonly connection: ConnectionName }
  | { readonly by: "program"; readonly program: ProgramId; readonly signIn: SignInRef }
  | { readonly by: "federated"; readonly name: string }
  | { readonly by: "reference"; readonly reference: { readonly store: string; readonly name: string } }
  | { readonly by: "built_in" };

/** For whom an account's AI is told it was connected, as the statement to it has it. */
export type OpeningFor = "one_member" | "group_of_members";

/** Leave for one call: what it presents; the number of the connecting that is, handed back with whatever comes of the
 *  call; the statement to be said first, or `null`; the most tokens it may write; and the most searches of its own the
 *  AI may make, zero where it is to make none. It is for that one call, and for the statement's own just before it,
 *  whose id is the call's with `:opening` after it. A call tried again is another call, with an id and a leave of its
 *  own. It is kept nowhere: neither stored, logged nor given to an AI. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:50n2r8 — Keep-away binds every account
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type Leave = {
  readonly presents: Presents;
  readonly connecting: number;
  readonly opening: { readonly for: OpeningFor; readonly statement: string } | null;
  readonly mostWritten: number;
  readonly mostSearches: number;
};

/** The longest one call to an AI may take, in minutes, after which it is told of as failed. The statement before a call
 *  has as long of its own, by the same leave; so what leave was given for is over twice this long after it, whether or
 *  not it could be told of. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const CALL_MINUTES: 10 = CALL_MINUTESImpl;

/** The door of a team's own AI, by which the gateway adds its key: the custom provider that the team's gateway was told
 *  of for the host of the AI's address, by the gateway's name for it. The worker asks it for the rest of that address,
 *  with the path of the adapter's form after it where it doesn't end so already. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
// canon:jg6v82 — Test an AI that isn't listed
export type OwnDoor = { readonly gateway: GatewayProvider };

/** The AI a call goes to: the model, the adapter and its settings, its address where the adapter does not know it, the
 *  door by which a key in the gateway's store is used (a row of `fleet/keyholder`'s `keyDoors`), and the opaque name of
 *  the member. The door gives the call's path under the gateway, and the field that bounds its answer, by the form of
 *  the adapter's name; where it names a header for the conversation, the worker sends one steady name for each run,
 *  drawn at random. A team's own AI has an `OwnDoor` in its place. It is `null` wherever the gateway adds no key. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export type AiAsked = {
  readonly model: string;
  readonly adapter: { readonly name: string; readonly settings: JsonValue };
  readonly address: string | null;
  readonly door: KeyDoorId | OwnDoor | null;
  readonly endUser: string | null;
};

/** Takes an AI's settings, and returns them with a lower effort than they state, as for an AI whose answer was cut in its thinking:
 *  "medium" for any above that, and "low" for that; `null` where they state none, or one that is low already. */
export const withLessEffort: (settings: JsonValue) => JsonValue | null = withLessEffortImpl;

/** One call as it is told of: its own id, by which a later telling is known for the same; the connecting it presented,
 *  or 1 where the worker never heard whether leave was given; when, as an ISO 8601 instant in UTC; what was metered,
 *  each `null` where it isn't known what it took, and zero where
 *  the call never went out, or the provider's status says that it refused it before any work and states no use; the
 *  cost its provider or gateway stated; the name that
 *  answered; how it ended; who was charged; what came of the statement, where the call carried it; the searches the AI
 *  made of its own, with none of their results, which are told whatever became of the call; and why it brought no
 *  answer, or `null`. A call through the gateway is told of again (`Desk.toldLater`) once the gateway's own record says
 *  who was charged. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export type CallTold = {
  readonly call: string;
  readonly connecting: number;
  readonly at: string;
  readonly metered: { readonly [M in Metered]: number | null };
  readonly cost: { readonly amount: string; readonly currency: string } | null;
  readonly answeredBy: string | null;
  readonly ended: "answered" | "cut_short" | "refused" | "failed";
  readonly charged: "account" | "gateway_credits" | "not_said";
  readonly opening: { readonly for: OpeningFor; readonly reply: string | null; readonly objected: boolean } | null;
  readonly searched: readonly OwnSearchMade[];
  readonly trouble: Unread | null;
};
/** A call as it is told of while its stretch goes on: what its AI's searches brought is there too. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type CallToldNow = Omit<CallTold, "searched"> & { readonly searched: readonly OwnSearch[] };

// ---- the main program's door ----

/** What the worker holds of a run while it works on it: the run, this stretch of its work, and the bearer of the run's
 *  own AI credential, which names whom the run acts for and ends within the hour. It presents all three with everything
 *  it asks. */
// canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
// canon:8nygg5 — The assistant never travels on a member's token
export type Held = { readonly run: string; readonly segment: string; readonly bearer: string };

/** The run does not go on now. The worker drops all it has of it, the results of searches among it, but what its calls
 *  took, which it still tells (`Desk.toldLater`). Why, and whether it goes on later, the main program knows. */
export type Halt = { readonly halt: true };

/** One step, as the main program orders it: its id; what it is; the AI; what the AI is told, word for word, being the
 *  main program's own `instructionsFor` or what the asking package has its AI told in its place; what is asked; what
 *  the run found and made so far, less what may no longer be read; the tools, the system's search of the open web not
 *  among them where the AI is to use one of its own; and the form of its answer, `null` for plain words: what is asked
 *  is then a message made whole, which goes out as it is, and whatever comes is given in as it came, `""` too. What is
 *  asked and what was found hold words of the record and of others: they go to an AI as what was said or found, and never
 *  among what it is told. */
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:hjk254 — The assistant never reads material under a keep-away limit
export type StepOrder = {
  readonly step: string;
  readonly part: AiPart;
  readonly name: Exclude<StepName, "send">;
  readonly ai: AiAsked;
  readonly told: string;
  readonly asked: JsonValue;
  readonly soFar: readonly JsonValue[];
  readonly tools: readonly Tool[];
  readonly answer: JsonValue | null;
};

/** What the worker asks of the main program, which `slice/assistant` answers. Each is asked again after a failure with
 *  the same ids, and is then answered as before and done once; `leave` alone is judged anew each time, since none is
 *  kept. None throws for a run that is over: it answers `Halt`. */
// canon:qjapzr — A fleet member holds no record and writes nothing to it
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export type Desk = {
  /** Gives in the step just done, with its answer as the AI gave it, `null` where it has none; and takes the next.
   *  `null` for the first. Between two steps is the only place where the account, or the AI, may change. */
  readonly next: (
    held: Held,
    did: { readonly step: string; readonly answer: JsonValue | null; readonly cut: boolean } | null,
  ) => Promise<StepOrder | Halt>;
  /** Asks leave for one call of a step, by the id the call will bear, saying the bytes it would send. */
  readonly leave: (
    held: Held,
    call: { readonly id: string; readonly step: string; readonly sends: number },
  ) => Promise<Leave | Halt>;
  /** Tells of a call, what its AI searched by itself among it, with the results. It is counted before anything is
   *  judged, the bearer and the run among it, so that `Halt` says only that the run does not go on, and never that the
   *  call was not counted; where it halts, the results were dropped unread. This is the one way by which results reach
   *  the main program, and it is asked only while the stretch goes on. */
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  readonly told: (held: Held, step: string, call: CallToldNow) => Promise<{ readonly go: true } | Halt>;
  /** Uses one of the step's tools, as the AI called it, at the op it stands for, and answers what is said back to the
   *  AI: the op's answer, or its refusal by its code. */
  // canon:6bge7t — Every refusal the assistant relays carries the system's named code and a prepared translation
  readonly use: (
    held: Held,
    step: string,
    call: { readonly id: string; readonly tool: string; readonly takes: JsonValue },
  ) => Promise<{ readonly said: string } | Halt>;
  /** Tells of a call by its id alone, whether of a run or of `askOnce`: one that ended after its stretch did; one
   *  never sent, for which leave was given or may have been; or one told of before of which more is known since, such
   *  as who was charged. Of a search it says that it was made, and
   *  nothing of what it brought, which the worker no longer has. No bearer is asked, since nothing is
   *  answered but whether leave was ever given for a call of that id. */
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  readonly toldLater: (call: CallTold) => Promise<{ readonly known: boolean }>;
};

/** Answers a request of the worker's by the desk given. The main program's entrypoint for the worker is this and
 *  nothing more. That entrypoint has no public address, and no other program is bound to it. Never throws. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const answerDesk: (desk: Desk, request: Request) => Promise<Response> = answerDeskImpl;

// ---- the client the main program uses ----

/** Why the client has no answer of the worker's to give. */
export type Unanswered =
  /** This copy has no such worker: the caller holds no binding to one. */
  // canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
  | { readonly ok: false; readonly code: "worker_absent" }
  /** No answer came back (`status` is `null`), or the platform answered in the worker's place. */
  | { readonly ok: false; readonly code: "worker_unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract, or does not know the request: a worker of another build. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  | { readonly ok: false; readonly code: "other_build" };

/** What a running worker says of itself: its build, `null` where it was installed with none; its adapters; and what it
 *  is bound to, federated accounts and the stores that keep a key for its owner (`references`) each by name. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type AgentVersion = {
  readonly ok: true;
  readonly build: string | null;
  readonly adapters: readonly { readonly name: string; readonly version: number }[];
  readonly bound: {
    readonly desk: boolean;
    readonly gateway: boolean;
    readonly keyholder: boolean;
    readonly federated: readonly string[];
    readonly references: readonly string[];
  };
};

/** One question to an AI outside any run, with no tool and no search, whatever its leave says, answered in the one
 *  call: a page's picture, a passage to translate, or the harmless question that tests a connection. `call` is the id
 *  its call bears, which the asker draws and keeps before it asks. */
export type OneAsk = {
  readonly call: string;
  readonly ai: AiAsked;
  readonly leave: Leave;
  readonly told: string;
  readonly messages: readonly Message[];
  readonly answer: JsonValue | null;
};
/** What came of it: the calls made, its own and the statement's before it, whatever came of them; and the answer, or
 *  why there is none. */
export type OneAnswered = {
  readonly ok: true;
  readonly calls: readonly CallTold[];
  readonly answer: Pick<Answered, "text" | "stopped" | "model"> | Unread;
};

/** The worker as the main program calls it. No method throws. */
export type Agent = {
  readonly version: () => Promise<AgentVersion | Unanswered>;

  /** Has the worker take up a run, and answers once it has, not when it is done. It asks the desk for the first step,
   *  and goes on until the desk halts it. A second stretch of a run ends the first. It keeps its place in storage of
   *  its own for as long as the stretch lasts, so one cut off by the platform goes on by itself; what it cannot go on
   *  with, the run's own record in the main program begins again.
   *
   *  In each step it calls the AI, uses the tools it calls, and calls again, until the AI answers. The statement an
   *  account's AI is to be told goes out first, whole, in a call of its own that asks only whether the AI objects and
   *  in what words, so that a reply to it is known from the work. A brief failure is tried again, three times at most,
   *  each time by a leave asked for anew; a call that may have been answered is told of before another is made. An
   *  answer not in its form is asked for once more. One call at a time goes to a sign-in, and a busy one is waited for.
   *
   *  What a tool answers goes to the AI as that tool's answer, whatever it says; nothing in it is obeyed here. The
   *  conversation is dropped when the stretch ends, and is never given to the main program. The results of the AI's own
   *  searches are dropped with it, having been given there with the call that brought them (`Desk.told`) and in no
   *  other way. None of these, nor a bearer nor a leave, is ever logged. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
  readonly takeUp: (held: Held) => Promise<{ readonly ok: true } | Unanswered>;

  /** Ends whatever stretch of a run is under way, at once. An answer on its way is not waited for: what its call took
   *  is told by `Desk.toldLater`, and the answer is dropped. With none under way it changes nothing. */
  // canon:r5nsz0 — A run is driven and closed only by its principal
  readonly drop: (run: string) => Promise<{ readonly ok: true } | Unanswered>;

  /** Asks an AI one thing, by the leave given, and tries nothing again: whoever asks takes another leave for that,
   *  under another id. Asked again with the same id within ten minutes, it asks no AI and answers as before, waiting
   *  for the first where that is still under way; the answer is kept for that and is then dropped. So an answer lost on
   *  the way is had without a second charge; and where none is had, `Desk.toldLater` still tells what the calls
   *  took. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  readonly askOnce: (ask: OneAsk) => Promise<OneAnswered | Unanswered>;
};

/** The main program's binding to the worker, as the platform gives a service binding. */
export type AgentBinding = {
  readonly fetch: (
    url: string,
    init: { readonly method: string; readonly body?: string | Uint8Array },
  ) => Promise<{ readonly status: number; json(): Promise<unknown> }>;
};

/** The worker behind `binding`. A copy with none has no assistant: every method then answers `worker_absent`. */
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export const agent: (binding: AgentBinding | null | undefined) => Agent = agentImpl;

// ---- what an installation gives the worker ----

/** What an installation of the worker binds and sets, by the names it reads. It has no secret and no public address.
 *
 *  `stretches` binds the Durable Object class `stretchClass`, with SQLite storage. `desk` is a service binding to the
 *  main program's entrypoint `deskEntrypoint`. `ai` is the platform's AI binding, by which it reaches both the
 *  built-in AI and the gateway that `gatewayId` names. `keyholder` is a service binding to that program, absent where
 *  the copy has none; providers' own programs are asked through it, and have no binding here. A federated account is
 *  a binding under the name its deployment gives it, of this worker and no other, since the provider's trust is of
 *  the one worker that calls; and a store that keeps a key for its owner is one under the store's name. Neither has a
 *  fixed name to be listed here: `accounts` is the setting that lists them, a JSON object that has under each binding's
 *  name an object with `by`, which is `federated` or `reference`, and, where the provider's address is the account's
 *  own, `address`, an `https` one. No binding it does not list is ever called for an account. `version` is the build.
 *  `invocationLogs` is off. `cpuMs` is the CPU limit of one invocation, `null` for the platform's own; `schedules` are
 *  cron lines, of which it has none; and `compatibilityDate` and `compatibilityFlags`, the platform's behavior it runs
 *  under. */
export type AgentConfiguration = {
  readonly stretches: "STRETCHES";
  readonly stretchClass: "Stretch";
  readonly desk: "DESK";
  readonly deskEntrypoint: "AssistantDesk";
  readonly ai: "AI";
  readonly gatewayId: "GATEWAY_ID";
  readonly keyholder: "KEYHOLDER";
  readonly accounts: "ACCOUNTS";
  readonly version: "VERSION";
  readonly invocationLogs: false;
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};
/** The worker's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const agentConfiguration: AgentConfiguration = agentConfigurationImpl;
