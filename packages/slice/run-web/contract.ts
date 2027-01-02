// The contract of `slice/run-web`: the open web, in a run of the assistant's. It makes a run's searches and reads pages
// for it, keeps what each search was and how it came out, and is the one place that says whether an address was shown
// to a run, and by what, so that a page read, a capture asked for and a fetch directed are all judged by one answer.
//
// It knows no more of a run than `slice/assistant`, above, tells it: that a run, or one reading for a standing
// question, began, for whom, what it was shown and what it sent, and that it ended. Whether a run may go on, what it
// may cost and which ops its part has are judged there, before anything here is asked; and there its words are shown to
// its member, and to nobody else. Which engine searches, and asking it, are `slice/web-search`'s; fetching a page is
// `intake/fetch`'s; that a search was made stands in the log of looks. It lives in the head, beside the run.
//
// Rule: whether an address was shown. Every address is kept as `readPublicAddress` of `intake/addresses` gives it, in
// both schemes alike, and is taken out of words by `addressesIn` of `slice/answer-check`. Showings and sendings stand
// in one order.
//
// | What came | It shows the address as |
// |---|---|
// | the results that a search handed over, whichever engine made it, an AI's own among them; a page read here; the words of a published case, which anybody reads (`showDocument`, by its edition) | found |
// | a document's own words, as an op whose tool says that it gives them answered them (`showDocument`) | found; where the document is confidential, in confidence |
// | what the run's member asked or typed | the member's |
// | anything else, an AI's words above all: this run's or another's, a search's summary, a proposal read back, a machine's transcription | not at all |
//
// An address that the run had sent before, in the argument of any op or the words of an AI's own search, is not shown
// by what comes after; one that was shown first stays so. Of several showings the strongest governs: found, the
// member's, in confidence. A document is confidential where it is limited to projects, or its source's identity is
// withheld or not yet stated (`restsOf` of `intake/sources`), and where that can't be read: judged at each asking, by
// every project it is limited to, whatever the call may see.
//
// Rule: an address made from another. Where it was not shown, and differs from one so found only by a date or a short
// number (`addressVaried` of `intake/addresses`), it is varied. The first time it is tried, to be read or captured, it
// takes one of the few that `RUN_WEB_LIMITS.varied` allows, for good; tried again it takes none. One made from an
// address that only the member, or only a confidential document, showed is refused as that one is.
//
// Rule: how long it is kept.
//
// | What | Goes |
// |---|---|
// | the showings and sendings of a run or a reading, and what its searches brought | in the transaction that ends it, a litigation hold or none (`endRunWeb`), but for the next row |
// | each address tried that a document of the record showed, with that document (`placesProposed`) | with the document (`forgetWebOf`), or when the run is expunged; the run's end leaves it |
// | the words of its searches | with what it was asked and answered (`forgetRunWeb`), or with a document that it had read (`forgetWebOf`) |
// | each address tried that was made from another, with that one | when the run is expunged, or with the document that showed that one |
// | that a search was made, when, by what and how it came out | never; and its look stays in the log |
//
// Rule: what a refusal tells. Which bound was spent goes as a fact (`RefusalFact` of `kernel/ops`), and what the
// package beneath told is passed on whole. That an address stands in a confidential document is told to the run and its
// member, who read it there, and never which document it is.

import type { OwnSearch, OwnSearchGiven } from "@civicsmith/fleet-agent";
import type { PublicAddress } from "@civicsmith/intake-addresses";
import type { Capturing } from "@civicsmith/intake-capture";
import type { Fetching, FetchPurpose } from "@civicsmith/intake-fetch";
import type { Sources } from "@civicsmith/intake-sources";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { RunClosed } from "@civicsmith/kernel-credentials";
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { AddressVaried } from "@civicsmith/kernel-provenance";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HeadScope,
  HoldAnswer,
  HoldFound,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { AiId } from "@civicsmith/slice-ai-catalog";
import type { FrontierSource, LookId, Looks } from "@civicsmith/slice-looks";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type {
  EngineId,
  EngineUnready,
  SearchNoCredit,
  SearchRefused,
  SearchUnreached,
  WebResult,
  WebSearch,
  WordsTooLong,
} from "@civicsmith/slice-web-search";
import {
  RUN_WEB_LIMITS as RUN_WEB_LIMITSImpl,
  RUN_WEB_PACKAGE as RUN_WEB_PACKAGEImpl,
  RUN_WEB_READINGS as RUN_WEB_READINGSImpl,
  readWebPage as readWebPageImpl,
  searchWeb as searchWebImpl,
} from "./src/declare.ts";
import { placesProposed as placesProposedImpl } from "./src/places.ts";
import {
  beginRunWeb as beginRunWebImpl,
  endRunWeb as endRunWebImpl,
  forgetRunWeb as forgetRunWebImpl,
  forgetWebOf as forgetWebOfImpl,
} from "./src/runs.ts";
import {
  carryOwedLooks as carryOwedLooksImpl,
  ownSearches as ownSearchesImpl,
  searchBy as searchByImpl,
  searchesOf as searchesOfImpl,
} from "./src/searches.ts";
import {
  addressesTried as addressesTriedImpl,
  addressStands as addressStandsImpl,
  sentByRun as sentByRunImpl,
  showDocument as showDocumentImpl,
  showMembers as showMembersImpl,
  tryAddress as tryAddressImpl,
} from "./src/shown.ts";
import { startRunWeb as startRunWebImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head, its tables and its dependencies. How each
 *  search came out leaves with a team's copy of either kind, and never its words; showings, sendings, addresses tried
 *  and places never do. No table says who gave the team something, so none is a source's, and nothing is rebuilt once
 *  a copy is put back: no run is under way in one. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RUN_WEB_PACKAGE: PackageDeclaration<HeadScope> = RUN_WEB_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:7z23py — Transcripts are internal notes, never in the record
export const RUN_WEB_READINGS: OwnerReadings = RUN_WEB_READINGSImpl;
/** This package's handle, given by the composition root to `slice/assistant`, and to no other package. */
export type RunWeb = Branded<object, "RunWeb">;
/** What this package is given at startup: its store handle and its hold on ops; what searches the open web; the handles
 *  by which it fetches a page, keeps a look, asks what a document is limited to, what it stands on and who may see it;
 *  the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type RunWebStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly search: WebSearch;
  readonly fetching: Fetching;
  readonly looks: Looks;
  readonly capturing: Capturing;
  readonly sources: Sources;
  readonly stances: ProjectStances;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** An op given cannot be provided; the detail names it and carries the code. */
export type RunWebRefused = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;
/** Takes what this package is given, provides the two ops below, and returns the handle, or refuses. It registers
 *  nothing with the scheduler: what is left to do `slice/assistant` has done (`carryOwedLooks`). Called once by the
 *  composition root, at startup, before `startAssistant`. */
export const startRunWeb: (start: RunWebStart) => Outcome<RunWeb, RunWebRefused, { readonly of?: string }> =
  startRunWebImpl;
/** The most characters held of the words of one search that an AI made by itself; and the most addresses one run, or
 *  one reading for a standing question, may try that it made from one it was shown, each counted once, whether to read
 *  it, to capture it or both. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const RUN_WEB_LIMITS: { readonly search: 2_000; readonly varied: 5 } = RUN_WEB_LIMITSImpl;

// ---- a run, as it is told of ----

/** One answer that a run works toward: its only one, 1; or, of a run that reads for a standing question, each
 *  reading's, in turn. */
export type RunAnswer = { readonly run: RunId; readonly answer: number };
/** Takes the open transaction of the caller, an answer that a run begins to work toward, the member it is for, `null`
 *  for a run of the team's, and the project the run is over, `null` for none, since a litigation hold over that project
 *  covers the words of its searches; from here until `endRunWeb` its addresses are judged and its searches made. Given
 *  again it changes nothing. */
export const beginRunWeb: (
  web: RunWeb,
  tx: Transaction,
  began: RunAnswer & { readonly member: Actor | null; readonly over: Id<string> | null },
) => void = beginRunWebImpl;
/** Takes a run and words its member asked or typed for it, and keeps the addresses in them as the member's. */
export const showMembers: (web: RunWeb, run: RunId, words: string) => void = showMembersImpl;
/** Takes a run, a document and words of the document's own that an op answered the run, and keeps the addresses in
 *  them as shown by that document; or a published case, by its edition, and keeps those in its words as found. It is given nothing else that the record answers: what a machine or a member wrote,
 *  such as a hypothesis, a suggested version, a step or how a find was judged, shows nothing. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const showDocument: (web: RunWeb, run: RunId, document: Id<string>, words: readonly string[]) => void =
  showDocumentImpl;
/** Takes a run and the arguments, as text, that its AI gives an op, before the op is used, and keeps the addresses in
 *  them as sent by the run. */
export const sentByRun: (web: RunWeb, run: RunId, words: string) => void = sentByRunImpl;
/** Takes the open transaction of the caller, and ends what a run, or its reading, had of the web, by the rule: nothing
 *  is shown, tried or searched for it from here, and what comes afterward is dropped unread. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const endRunWeb: (web: RunWeb, tx: Transaction, run: RunId) => void = endRunWebImpl;
/** An expunging, as the package that does it hands it on into its own transaction: the ground, the member whose act it
 *  is, and what the hold's check answered. Asked of one thing, the answer covers what belongs to that alone, and only
 *  that goes; asked of the whole store it covers everything. What a document showed belongs to that document; the words
 *  of a run's searches, and what the run tried that no document stands behind, to the project the run is over, and of a
 *  run over none to nothing, so that they need the whole store's. So a hold keeps only what it covers. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type ExpungingWith = { readonly ground: ExpungeGround; readonly by: Actor; readonly hold: HoldAnswer };
/** What a removal left, as what the hold must be asked of before the rest goes: the caller asks of each (`askHold`), in
 *  a transaction of its own, and calls again with that answer. Empty once nothing is left. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type WebForgotten = { readonly left: readonly HoldFound["over"][] };
/** Takes the open transaction of the caller and an answer, `null` in place of its number for every one of the run's,
 *  and removes the words of its searches; and, with an expunging, the addresses the run tried too, places among them,
 *  leaving tombstones, as far as the hold's answer covers them. Words that are left are answered to nobody from here.
 *  Or refuses, and changes nothing: the ground is incomplete, or a hold keeps what the answer covers. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetRunWeb: (
  web: RunWeb,
  tx: Transaction,
  of: { readonly run: RunId; readonly answer: number | null },
  expunging: ExpungingWith | null,
) => Outcome<WebForgotten, GroundIncomplete | HoldInPlace | HoldUnknown> = forgetRunWebImpl;
/** Takes the open transaction of the caller, a document expunged, the expunging and every run that had read it, and
 *  removes all that is held of it: what it showed, places among it, each address tried that was made from one it
 *  alone showed, and the words of every search of those runs, since no code can tell whether any came from it; as far
 *  as the hold's answer covers them, and else as `forgetRunWeb` does. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetWebOf: (
  web: RunWeb,
  tx: Transaction,
  document: Id<string>,
  expunging: ExpungingWith,
  runs: readonly RunId[],
) => Outcome<WebForgotten, GroundIncomplete | HoldInPlace | HoldUnknown> = forgetWebOfImpl;

// ---- whether an address was shown ----

/** How an address stands to a run, by the rules in the head: found; varied from one found, with that one and what was
 *  changed, and, where it was not tried yet and as many as may be were, spent; its member's; in a confidential document
 *  alone; or shown by nothing, so that an AI may have composed it. One made from an address that only a confidential
 *  document showed reads as in one; one made from an address that only its member showed reads as composed, so that it
 *  never passes for theirs, and `tryAddress` says why. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type AddressStands =
  | { readonly is: "found" | "member" | "in_confidence" | "composed" }
  | {
      readonly is: "varied" | "varied_spent";
      readonly from: PublicAddress;
      readonly varied: AddressVaried;
    };
/** Takes the call's context, a run and an address, and answers how it stands; `null` for a run that has ended, or that
 *  was never begun. It writes nothing. It is asked in the run's own call and in the scheduler's alike, and answers both
 *  the same. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const addressStands: (
  web: RunWeb,
  ctx: CallContext,
  run: RunId,
  address: PublicAddress,
) => AddressStands | null = addressStandsImpl;

/** The address is not one the run was shown, whoever showed it, nor differs from one only by a date or a short number
 *  (`addressVaried` of `intake/addresses`), so it may be one an AI composed. The assistant suggests it to the member,
 *  who decides. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type AddressComposed = "address_composed";
/** The address was made from one the run was shown, and the run has tried as many such as it may
 *  (`RUN_WEB_LIMITS.varied`). */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type VariedSpent = "varied_spent";
/** The address was shown by the run's member alone, and is asked to be captured; or it was made from one that only they
 *  had shown. The run may read the very address its member gave it, and only they have it captured. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type AddressUndirected = "address_undirected";
/** The address was shown only by a confidential document of the record: material limited to projects, or from a source
 *  whose identity is withheld or not yet stated. Visiting it could tell its owner who has the document, so it is
 *  neither read nor captured at the assistant's request: the assistant names it, and a member decides. So is any
 *  address made from one that only such a document shows. Which of the two it is, the code does not say. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type AddressInConfidence = "address_in_confidence";
/** Takes the run's own call, the address it asks for and whether to read or to capture it, and, where it may be, keeps
 *  that it was tried, which counts one that is varied; or refuses. `readWebPage` asks it, and `slice/assistant` before
 *  a request to capture reaches the door, so that the AI and the member are told why by one judge. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const tryAddress: (
  web: RunWeb,
  ctx: CallContext,
  run: RunId,
  address: PublicAddress,
  purpose: FetchPurpose,
) => Outcome<true, AddressComposed | VariedSpent | AddressUndirected | AddressInConfidence> = tryAddressImpl;
/** An address that a run tried and had made from one it was shown: when; that address; the one it was made from; and
 *  what was changed. */
export type AddressTried = {
  readonly at: Instant;
  readonly address: PublicAddress;
  readonly from: PublicAddress;
  readonly varied: AddressVaried;
};
/** Takes the call's context and a run, and returns each such address, in turn, to read it or to capture it. They stay
 *  with the run until it is expunged, since a page only read has no receipt to say so. One whose first address a
 *  document showed that the call may not see now is left out. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const addressesTried: (web: RunWeb, ctx: CallContext, run: RunId) => readonly AddressTried[] =
  addressesTriedImpl;

// ---- searching ----

/** What made a search of the open web: an engine of `slice/web-search`'s; or a run's AI by a search of its own, with
 *  the engine it used, by the code its adapter has for it (`fleet/agent`'s `Adapter.engines`), `null` where the
 *  provider does not say or names one the adapter does not know: the member is then told the AI alone. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type SearchedBy =
  | { readonly by: "engine"; readonly engine: EngineId }
  | { readonly by: "ai"; readonly ai: AiId; readonly engine: string | null };
/** An AI's own search was answered, and its provider keeps from us what it gave, or the search was told of too late to
 *  say: whether it found anything isn't known. */
// canon:arfq6z — What each level's looks record
export type ResultsUntold = "results_untold";
/** How a search came out: it gave results, or none; it was answered, and whether it gave any isn't known; the service
 *  refused it; what pays for it is used up; it was not reached; or its engine was not set up. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export type SearchCame = "found" | "nothing_found" | ResultsUntold | "refused" | "no_credit" | "unreached" | "unready";
/** A search of the open web that a run made, and all that is kept of it: when; by what; the words asked; how it came
 *  out; and, where the service that refused it said, from when it may be asked again, else `null`.
 *
 *  It stands in the log of looks, at the internet's level, under the run, as `look`, which is `null` until the log has
 *  answered (`carryOwedLooks`), as a stop may put off: that it was made, when, by which engine and how it came out,
 *  each a code, and never its words. An AI wrote them from what a member asked, so they can tell what that was. They go
 *  by the rule in the head, and are in no log, item or export: `words` is `null` once they are to go, and where an AI's
 *  provider does not say them or says blank ones. An AI's own words longer than `RUN_WEB_LIMITS.search` are held up to
 *  that length, and `cut` says so. While they are held, or from their own device, a member who wants the search on the
 *  record, to show in a case where the team looked, puts it there with its words by an act of theirs: they state it as
 *  a lead and record the look on it (`slice/looks`' `recordLead` and `recordLeadLook`). The assistant may offer that,
 *  and never does it.
 *
 *  The results go as the run ends, and are in no log, answer or export. `captures` says whether an address among them
 *  could be captured at the assistant's request, which it cannot where an AI's provider hands its results to nobody.
 *  `others` are the engines that stand ready and that the member could choose in place of one that refused, has no
 *  credit, was not reached or is not set up (`slice/web-search`'s `chooseSearch`), which serve from the run's next
 *  search on; there are none otherwise. An AI's own search that was refused or failed is no exception: the words go to
 *  no second company until the member chooses. Where a search brought nothing for any of those reasons, its member is
 *  shown its words beside why, and may search with them in their own browser, by an act of theirs: `ownBrowser` is the
 *  address for that (`ownBrowserSearch` of `slice/web-search`), which no program of ours opens, and `null` for any
 *  other search and once its words are gone. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
// canon:arfq6z — What each level's looks record
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
export type WebSearched = {
  readonly at: Instant;
  readonly by: SearchedBy;
  readonly words: string | null;
  readonly cut: boolean;
  readonly look: LookId | null;
  readonly came: SearchCame;
  readonly askAgain: Instant | null;
  readonly captures: boolean;
  readonly others: readonly EngineId[];
  readonly ownBrowser: string | null;
};
/** Takes an answer of a run's, and returns the searches made toward it, the latest first and 100 at most. It asks no
 *  caller: `slice/assistant` shows them to the run's own member alone. */
export const searchesOf: (web: RunWeb, of: RunAnswer) => readonly WebSearched[] = searchesOfImpl;
/** Takes a run and what the settings of its AI say of a search of its own (`Adapter.search` of `fleet/agent`), and
 *  returns which search the run is to use from its next step: the AI's own; the system's (`searchWeb`), which an AI
 *  with none has from the start; or none. After an AI's own was refused it is given no more of them in the run; after
 *  one only failed it may make another. Either way the system's takes its place once the run's member has chosen an
 *  engine since (`searchServing` of `slice/web-search`), the same one as before included, and not before: until then,
 *  and in a run of no one member's, the run goes on without the one that was refused. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
export const searchBy: (web: RunWeb, run: RunId, own: OwnSearchGiven) => "own" | "system" | "none" = searchByImpl;
/** Takes a run, its AI, a call of it by its id, when, and the searches the AI made by itself in that call, and keeps
 *  each as any search is kept, with its look and the addresses in the results its provider handed over. Told again of
 *  the same call it adds nothing. Told of a run that has ended, or later than the call itself (`results` is `null`), it
 *  keeps that they were made, and nothing of what they brought. Where one was refused or failed it waits to be told
 *  which engines stand ready (`enginesReady` of `slice/web-search`), and for nothing else. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const ownSearches: (
  web: RunWeb,
  of: RunAnswer,
  made: {
    readonly ai: AiId;
    readonly call: string;
    readonly at: Instant;
    readonly searched: readonly OwnSearch[];
  },
) => Promise<void> = ownSearchesImpl;
/** Takes a limit, and hands to the log of looks each look of a search that it has not yet answered, by the message id
 *  drawn for it at random, repeated until it is; returns how many are left. Each search has a look of its own, under
 *  the run, at the internet's level (`carryLook` of `slice/looks`): `partial` where it gave results, `looked_absent`
 *  where it gave none, and `looked_indeterminate`, with the code, where it was refused, could not be made, or whether
 *  it gave any isn't known (`ResultsUntold`). It is handed over as the search is kept; `assistant-runs` asks for those
 *  that a stop left. */
// canon:arfq6z — What each level's looks record
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const carryOwedLooks: (web: RunWeb, limit: number) => number = carryOwedLooksImpl;

/** Takes the words of a search, and answers what a search of the open web gives for them, and by which engine, each
 *  address as the service gave it. They are whatever the AI thinks most likely to find the thing, a question, an exact
 *  phrase or the member's own words among them, and are refused only where they are longer than `slice/web-search`'s
 *  `searchWords` takes. They may come from anything the run read, confidential material included, and the screen says
 *  so: no search is held back for that or put to the member first, an AI's own included. The words go to that service,
 *  and nothing else does; the search is the act of the run's member. The engine is the one that serves that member, or
 *  the team's for a run of no one member's (`searchFor`). Where it refuses, or could not search, no other is tried in
 *  its place: the refusal says why by its own code, and when to ask again where the service said (`askAgain`), and the
 *  member is told and offered another (`WebSearched`). Which run is offered it, `searchBy` says. Admitted to the
 *  assistant alone, in a run that was begun (`beginRunWeb`); in one that has ended by then nothing is searched, and it
 *  is refused so. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const searchWeb: Op<
  { readonly words: string },
  { readonly engine: EngineId; readonly results: readonly WebResult[] },
  ArgumentsMalformed | RunClosed | WordsTooLong | SearchNoCredit | EngineUnready | SearchRefused | SearchUnreached,
  "look"
> = searchWebImpl;

// ---- a page ----

/** The page was not reached, by what fetch has no code of its own for; or it came once the run, or its reading, had
 *  ended, and was dropped unread. */
export type WebUnreached = "web_unreached";
/** What was served is no page whose words can be read here, as a PDF file, a picture or a spreadsheet isn't; the refusal
 *  tells what it is, or why it could not be read. The assistant may ask for its capture, and read it then. */
export type WebUnreadable = "web_unreadable";
/** Takes the address of a public page, and answers its words and the addresses on it, which are those it links to
 *  anywhere and those written in the words answered, fetched by the system as the act of the run's member. The address
 *  is one the run found, one its member gave it, or one varied from one found, by the rules in the head, and is counted
 *  as `tryAddress` does. An address the page's own redirect leads to is read too, since the source named it, unless
 *  only a confidential document shows it (`runMandate` of `slice/assistant`). The page is no capture, and nothing of it
 *  enters the record: fetch is told that it is only read (`Order.purpose`). A refusal of fetch's has its own code, and
 *  carries on when to ask again and what is wrong with the team's browser, where fetch says them (`askAgain`,
 *  `browser`). Admitted as `searchWeb`. */
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const readWebPage: Op<
  { readonly address: string },
  { readonly title: string | null; readonly words: string; readonly addresses: readonly string[] },
  | ArgumentsMalformed
  | RunClosed
  | AddressComposed
  | VariedSpent
  | AddressUndirected
  | AddressInConfidence
  | WebUnreached
  | WebUnreadable
  | ForeignCode,
  "look"
> = readWebPageImpl;

// ---- places to look ----

/** Takes the handle, and returns the places runs proposed to look, for the frontier's channel `proposal`, at the
 *  internet and at the documents' level: each address a run tried that a document of the record showed it, with that
 *  document (`KnownHow.foundIn`), seen by whoever sees the document. It is kept as the run ends, stays known once it
 *  was looked at, and goes with the document, or as the run is expunged. An address a search, a page or a member showed
 *  is no such place, nor is one the assistant made. */
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
export const placesProposed: (web: RunWeb, level: SearchLevel) => FrontierSource = placesProposedImpl;
