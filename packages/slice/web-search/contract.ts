// The contract of `slice/web-search`: the engines that search the open web for an AI with no search of its own, which
// of them the team and each member chose, and the key by which one of them is reached. `slice/assistant` asks here for
// each search, once it has judged that the search may be made; what a run keeps of one is `slice/run-web`'s. An engine is
// asked for words and told nothing else: not whose they are, nor the run, nor the team.
//
// Nothing of a search is kept or logged here, its words and its results least of all. What is held is the choices, the
// name of the connection under which `fleet/keyholder` holds an engine's key, and whether an engine last said that it
// has no credit. No key ever comes here. It lives in the head. Nothing here carries a sentence that a member reads.

import type {
  ConnectionName,
  GiveForm,
  Keyholder,
  KeyholderLimit,
  Receipt,
  Withdrawal,
} from "@civicsmith/fleet-keyholder";
import type { ArgumentsMalformed, NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  HeadScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { OPS, WEB_SEARCH_PACKAGE as WEB_SEARCH_PACKAGEImpl } from "./src/declare.ts";
import { SEARCH_GATEWAY as SEARCH_GATEWAYImpl } from "./src/engines/exa.ts";
import { ownBrowserSearch as ownBrowserSearchImpl } from "./src/engines/own-browser.ts";
import { SEARCH_ENGINES as SEARCH_ENGINESImpl, USUAL_ENGINE as USUAL_ENGINEImpl } from "./src/engines.ts";
import { WEB_SEARCH_READINGS as WEB_SEARCH_READINGSImpl } from "./src/readings.ts";
import {
  enginesReady as enginesReadyImpl,
  searchFor as searchForImpl,
  searchServing as searchServingImpl,
} from "./src/search.ts";
import { startWebSearch as startWebSearchImpl } from "./src/start.ts";
import { SEARCH_WORDS as SEARCH_WORDSImpl, searchWords as searchWordsImpl } from "./src/words.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head, its tables and its dependencies. */
export const WEB_SEARCH_PACKAGE: PackageDeclaration<HeadScope> = WEB_SEARCH_PACKAGEImpl;
/** What its rows name, for an export: the team's engine travels, with who chose it and when. The engine a member chose
 *  for themselves never does, nor the name of a key's connection. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WEB_SEARCH_READINGS: OwnerReadings = WEB_SEARCH_READINGSImpl;

/** The handle, given by the composition root to `slice/assistant` alone. */
export type WebSearch = Branded<object, "WebSearch">;

// ---- the engines ----

/** Names an engine: lower-case words of `[a-z0-9]` joined by underscores, a code whose words are bound at the edge. */
export type EngineId = Branded<string, "EngineId">;
/** How an engine is reached, a closed list: by the search that the hosting platform offers in the team's own account,
 *  paid by the credit there; or as a service asked with a key of the team's, which the keyholder holds and adds. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type EngineReached = "hosting_account" | "service_key";
/** What an engine keeps of a search and does with it, for the screen to say in words of its own: whether it trains its
 *  AI on searches; whether it takes a license over them for good; for how many days at most it keeps them, `null` where
 *  it states no limit; whether it asks that nothing personal be put in them; and the engine's own words for each, with
 *  the page they stand on and the day it was read. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type EngineTerms = {
  readonly trainsOnSearches: boolean;
  readonly licenseForGood: boolean;
  readonly keepsDays: number | null;
  readonly asksNothingPersonal: boolean;
  readonly said: readonly { readonly words: string; readonly page: string; readonly read: string }[];
};
/** An engine: its code; its own name, the same in every language; how it is reached; and its terms. */
export type SearchEngine = {
  readonly engine: EngineId;
  readonly name: string;
  readonly reached: EngineReached;
  readonly terms: EngineTerms;
};
/** Every engine of this release, as data, the usual one first. Each has one adapter; one is added by an adapter and its
 *  row. Each is a service that offers programs its results: no search site's page for people is fetched. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const SEARCH_ENGINES: readonly SearchEngine[] = SEARCH_ENGINESImpl;
/** The engine that serves where neither an administrator nor the member chose. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const USUAL_ENGINE: EngineId = USUAL_ENGINEImpl;

/** Takes the words of a search, a member's own sentence among them, and returns the address at which a member's own
 *  browser searches for them. It is opened by the member, in a page of theirs, and is offered beside the words where no
 *  engine could search, by whoever tells of the search (`WebSearched` of `slice/run-web`), since a screen can't ask
 *  this itself. No program of ours ever asks for it. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const ownBrowserSearch: (words: string) => string = ownBrowserSearchImpl;

// ---- what the composition root gives ----

/** An answer over HTTP, as much of the platform's own as is read of it. */
export type HttpAnswer = {
  readonly status: number;
  readonly headers: { get(name: string): string | null };
  text(): Promise<string>;
};
/** The part of the hosting platform's AI binding that searches, as the platform gives it. */
export type HostingSearch = {
  readonly websearch: (request: {
    readonly gatewayId: string;
    readonly query: string;
    readonly provider: string;
    readonly limit: number;
  }) => Promise<HttpAnswer>;
};
/** What the gateway that searches pass must be set to, by the names the platform's API has for its settings, for the
 *  programs that install a copy. A gateway logs what is sent and returned unless told not to; and since the binding's
 *  search takes no such word with a call, only the gateway's own setting keeps the words and results of searches out of
 *  its log. With it a search paid by credit still leaves a line there of when it was, what it cost and how it came out,
 *  with neither. The search has a gateway of its own, so that no other use of one turns its log on again. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export const SEARCH_GATEWAY: {
  readonly collect_logs: false;
  readonly logpush: false;
  readonly cache_ttl: 0;
  readonly authentication: true;
} = SEARCH_GATEWAYImpl;

/** What reaches outside this package, each `null` where this copy has none: the hosting platform's search, with the name
 *  of the gateway set as `SEARCH_GATEWAY` says; and the keyholder. */
export type WebSearchReach = {
  readonly hosting: { readonly search: HostingSearch; readonly gateway: string } | null;
  readonly keyholder: Pick<Keyholder, "version" | "begin" | "confirm" | "state" | "call" | "disconnect"> | null;
};
/** What this package is given at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type WebSearchStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly reach: WebSearchReach;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Takes what this package is given, provides every op below, and returns the handle, or refuses. Every op admits a
 *  member's own session alone. Called once by the composition root, at startup. */
export const startWebSearch: (start: WebSearchStart) => Outcome<WebSearch, OpNotOwned | OpNameTaken | DryRunMismatch> =
  startWebSearchImpl;

// ---- which engine serves ----

/** How an engine stands. `ready`: it can be asked. `no_credit`: when last asked it said that what pays for it is used
 *  up. `set_up_refused`: when last asked it, or what reaches it, said that it is not set up as it must be, in the
 *  team's hosting account or with the keyholder. Either can still be chosen and is asked all the same, since it may
 *  have been mended, and is `ready` again once it answers. `key_needed`: no key was given. `key_refused`: it no longer
 *  honors the key held, or the key held no longer opens. `not_set_up`: this copy has not what reaches it. */
export type EngineStanding = "ready" | "no_credit" | "set_up_refused" | "key_needed" | "key_refused" | "not_set_up";
/** The engines, with how each stands; the one an administrator chose for the team, and the one the caller chose for
 *  themselves, each `null` for none; and the one that serves the caller: their own, else the team's, else the usual. A
 *  choice that no longer stands ready still serves, and the search then says why it could not be made. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type SearchSettings = {
  readonly engines: readonly (SearchEngine & { readonly standing: EngineStanding })[];
  readonly team: EngineId | null;
  readonly own: EngineId | null;
  readonly serves: EngineId;
};
/** Answers which engines search the open web for the caller. Any member may ask. An AI that has a search of its own
 *  uses that, whatever is chosen here. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const searchSettings: Op<Record<never, never>, SearchSettings, ArgumentsMalformed | NotASession, "look"> = OPS
  .searchSettings.op;

/** This release has no engine of that name. */
export type EngineUnknown = "engine_unknown";
/** The engine is not set up: this copy has not what reaches it, or what reaches it says that it is not set up as it
 *  must be; no key was given; or the one held is not honored. */
export type EngineUnready = "engine_unready";
/** Takes an engine, or `null` for the usual one, and sets it as the team's, for every search made for a member who chose
 *  none and for work of no one member's. Admitted to an administrator's session. Rung: reversible. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setTeamSearch: Op<
  { readonly engine: string | null },
  SearchSettings,
  ArgumentsMalformed | NotASession | NotAnAdministrator | EngineUnknown | EngineUnready,
  "authored"
> = OPS.setTeamSearch.op;
/** Takes an engine, or `null` for the team's, and sets it as the caller's own, for the searches made for them from the
 *  next on. Choosing again what was chosen before counts as a choice made now (`searchServing`). It carries no rung, on
 *  the ground of the caller's own settings. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const chooseSearch: Op<
  { readonly engine: string | null },
  SearchSettings,
  ArgumentsMalformed | NotASession | EngineUnknown | EngineUnready,
  "authored"
> = OPS.chooseSearch.op;

// ---- an engine's key ----

/** The engine is reached with no key. */
export type EngineTakesNoKey = "engine_takes_no_key";
/** Not all of the keyholder's limits (`keyholderLimits`) were told. */
export type LimitsNotTold = "limits_not_told";
/** The keyholder gave no answer; the same may be asked again. Nothing was changed here. */
export type KeyholderUnreachable = "keyholder_unreachable";
/** No key waits for the caller to finish: none was given in time, another began since, or it is another's. */
export type KeyNotGiven = "key_not_given";
/** Takes an engine and the limits its administrator was told, and begins the giving of its key: the form by which their
 *  browser sends it to the keyholder's own address, until it lapses. The key passes through no other program of ours. A
 *  key held already serves until the new one is confirmed. The browser then comes back with the keyholder's `Returned`,
 *  whose receipt goes to `finishSearchKey`. Admitted to an administrator's session. Rung: reversible. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:t0cxsk — No secret is ever written into the record
export const beginSearchKey: Op<
  { readonly engine: string; readonly limitsTold: readonly KeyholderLimit[] },
  { readonly give: GiveForm; readonly lapses: Instant },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | EngineUnknown
  | EngineTakesNoKey
  | LimitsNotTold
  | EngineUnready
  | KeyholderUnreachable,
  "authored"
> = OPS.beginSearchKey.op;
/** Takes the connection and the receipt that the browser brought back, and puts the key in use. It is for the
 *  administrator who began, in a session of theirs, so that nobody led into finishing another's gives the team a key.
 *  Finished again, it answers as before. Rung: reversible. */
export const finishSearchKey: Op<
  { readonly connection: ConnectionName; readonly receipt: Receipt },
  SearchSettings,
  ArgumentsMalformed | NotASession | NotAnAdministrator | KeyNotGiven | EngineUnready | KeyholderUnreachable,
  "authored"
> = OPS.finishSearchKey.op;
/** Takes an engine, and has the keyholder erase its key; answers the settings, and what became of the key with the
 *  service, which most likely honors it until it is ended there. Whoever chose that engine keeps their choice, and
 *  their searches say that it is not set up. Rung: reversible, by giving a key anew. */
export const removeSearchKey: Op<
  { readonly engine: string },
  { readonly settings: SearchSettings; readonly withdrawn: Withdrawal },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | EngineUnknown
  | EngineTakesNoKey
  | EngineUnready
  | KeyholderUnreachable,
  "authored"
> = OPS.removeSearchKey.op;

// ---- a search ----

/** The most a search's words may be: the least that any engine takes. */
export const SEARCH_WORDS: { readonly characters: 600; readonly words: 75 } = SEARCH_WORDSImpl;
/** Words that may go to an engine. Made only by `searchWords`. */
export type SearchWords = Branded<string, "SearchWords">;
/** The words are over `SEARCH_WORDS`. */
export type WordsTooLong = "words_too_long";
/** Takes words, and returns them as a search's, with each run of spaces made one; or refuses them where they are too
 *  long, or are blank or hold what is no text (`arguments_malformed`). A question may be searched for, an exact phrase,
 *  and a member's own words. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const searchWords: (words: string) => Outcome<SearchWords, ArgumentsMalformed | WordsTooLong> = searchWordsImpl;

/** One result, as the engine gave it, word for word: its address, title and words, a title or words it gave none of
 *  being empty. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type WebResult = { readonly address: string; readonly title: string; readonly says: string };

/** What pays for the engine is used up: the credit in the team's hosting account, or its account with the service. An
 *  administrator adds to it there. */
export type SearchNoCredit = "search_no_credit";
/** The engine refused the search, by whatever words of its own, a limit on how often it may be asked among them. It is
 *  never asked in another guise, by another way, or again before it said it may be. */
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
export type SearchRefused = "search_refused";
/** No answer came in 30 seconds, or none in a form the engine documents. */
export type SearchUnreached = "search_unreached";
/** Why a search was not made. */
export type SearchCode = SearchNoCredit | EngineUnready | SearchRefused | SearchUnreached;
/** What is told beside a refusal: the engine it is of; from when it may be asked again, `null` where it didn't say; and
 *  the other engines that stand `ready`, which the member may choose in its place. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type NotSearched = {
  readonly engine: EngineId;
  readonly askAgain: Instant | null;
  readonly others: readonly EngineId[];
};
/** Takes the handle, the member the search is made for, `null` for work of no one member's, and the words; asks the
 *  engine that serves them (`searchServing`), and answers which it was and its results, 10 at most and as many as none,
 *  in its own order. A result whose address is not public (`readPublicAddress`) is left out.
 *
 *  Where it refuses or fails no other engine is asked in its place. Nothing is asked twice but one thing: the hosting
 *  platform's search refuses the first request an account ever makes while it readies itself, so a request refused in
 *  those words is made once more, within the same 30 seconds. It judges neither the member nor the question: that a
 *  search may be made for them is settled before it is asked. Internal: it is `slice/assistant`'s to call. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
export const searchFor: (
  search: WebSearch,
  asked: { readonly member: Actor | null; readonly words: SearchWords },
) => Promise<Outcome<{ readonly engine: EngineId; readonly results: readonly WebResult[] }, SearchCode, NotSearched>> =
  searchForImpl;
/** Takes the handle and a member, `null` for work of no one member's, and returns the engine that serves them now, and
 *  when that member last chose one for themselves, the team's again included, or `null` where they never did: for
 *  `slice/assistant`, which puts an engine in place of an AI's own search only once the member chose it since. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const searchServing: (
  search: WebSearch,
  member: Actor | null,
) => { readonly engine: EngineId; readonly chosenAt: Instant | null } = searchServingImpl;
/** Takes the handle, and answers every engine that stands `ready` now (`EngineStanding`), the usual one first: those a
 *  member may choose where an AI's own search was refused or failed, which no engine of these was asked for. It waits
 *  for the keyholder alone, and asks no engine. Internal: it judges no caller. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
export const enginesReady: (search: WebSearch) => Promise<readonly EngineId[]> = enginesReadyImpl;
