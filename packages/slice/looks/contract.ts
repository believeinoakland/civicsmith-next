// The contract of `slice/looks`: the one log of where the record has looked, members' leads, how a subject with no
// recorded look is read, and the frontier. It holds the one place a look is recorded, and every refusal of one lives
// there. A package that shares the corpus records a look in the transaction of the act it records; work in another
// scope hands its look over a moment later, once only. What it holds is about looking and never evidence: no bundle
// carries any of it, and neither a look nor a lead can be cited. It imports nothing above the kernel: what the
// packages above it know (who may see a run or a sweep, what is known to exist, what could now be read better) reaches
// it through the slots below. Team-wide, in the corpus scope.
//
// Rule: what is taken from a source. Some of what a look says belongs to a document, its source: a reference,
// to the document that mentions it; and the address of a look made under a link, an extraction or a derivation from one
// document, as its subject or as what it found, to that document. It is kept apart from the look's row and goes with its
// source, by an expunging (`forgetLookWords`) or a purge: from then on no table or index holds it, nothing is compared
// with it, and a look handed over later is recorded without it. The look stays, with everything else
// it says and the looks it answered or was answered by, and reads `null` there. While the document is not released for
// use, or was removed from the live record, no call is told it, the scheduler's and the operator's included: it reads
// `null` and `withheld`, and comes back with the document. Whoever asks how a subject stands by giving those very words
// is still answered that it was looked at, but for a reference kept from the call (`SubjectNotLooked`). Any other address is the look's own and stays in its row: one the team asked under
// any act (`UnderAct`), when that act is expunged or purged too; and a document's, at which it was captured. A passage
// stays named by its place in its document. No expunging or purge of a source reaches what a look took from it before looks kept the source beside it: such an address is told as
// any other; such a reference is withheld as said here, and its words go by `expungeWords`.
//
// Rule: what is kept inside the team. The words of a document that lie in a text kept inside the team are given to no
// caller but a member, signed in or away, and the scheduler's own call, which answers nobody (`registerKeptReader`). A
// look holds no place in a document, so all of a document counts where anything of it is kept. A reference to such a
// document reads `null` to any other caller, with `membersOnly`, whether or not its words are held still; what a look
// at it found reads `null`, and `purged` doesn't name it. How the look came out is told, and how many there are. A
// run's own look at such a reference is told by itself alone, and moves neither how the reference stands nor a count:
// else a run could learn whether words that it guessed stand there. A look under an extraction or a derivation from
// such a document that names an entity, as its subject or as what it found of anything but a reference, is withheld
// whole, since it tells whom the text names; no answer says so. An address isn't the text, and one that was taken from
// such a document is told like any other.

import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, InstantMalformed, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  CallerClass,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ActReader, CutUnauthored, Provenance } from "@civicsmith/kernel-provenance";
import type { PassageRef, RecordHold, UsesUnreadable } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { cutLookAddress as cutLookAddressImpl } from "./src/cut.ts";
import {
  ACT_AUTHORITY_KINDS as ACT_AUTHORITY_KINDSImpl,
  expungeWords as expungeWordsImpl,
  FRONTIER_CHANNELS as FRONTIER_CHANNELSImpl,
  LEAD_ID as LEAD_IDImpl,
  LEAD_TEXT_MAX as LEAD_TEXT_MAXImpl,
  LOOK_DEPTH_MAX as LOOK_DEPTH_MAXImpl,
  LOOK_PART_MAX as LOOK_PART_MAXImpl,
  LOOK_STATES as LOOK_STATESImpl,
  LOOK_WORDS_MAX as LOOK_WORDS_MAXImpl,
  LOOKS_PACKAGE as LOOKS_PACKAGEImpl,
  LOOKS_PAGE_MAX as LOOKS_PAGE_MAXImpl,
  listLeads as listLeadsImpl,
  readFrontier as readFrontierImpl,
  readLead as readLeadImpl,
  recordLead as recordLeadImpl,
  recordLeadLook as recordLeadLookImpl,
  SHARE_REASON_MAX as SHARE_REASON_MAXImpl,
  shareLead as shareLeadImpl,
  TALLY_MAX as TALLY_MAXImpl,
} from "./src/declare.ts";
import {
  forgetLookWords as forgetLookWordsImpl,
  wordsExpungedUnderHold as wordsExpungedUnderHoldImpl,
} from "./src/expunge.ts";
import {
  answeredAfter as answeredAfterImpl,
  appendLook as appendLookImpl,
  carryLook as carryLookImpl,
  endRunLooks as endRunLooksImpl,
} from "./src/log.ts";
import { logOpened as logOpenedImpl, readMissing as readMissingImpl } from "./src/missing.ts";
import { LOOKS_READINGS as LOOKS_READINGSImpl } from "./src/readings.ts";
import {
  looksUnder as looksUnderImpl,
  readLook as readLookImpl,
  subjectsLooked as subjectsLookedImpl,
  textStates as textStatesImpl,
} from "./src/reads.ts";
import { leadsLeftOut as leadsLeftOutImpl, looksRebuild as looksRebuildImpl } from "./src/shared.ts";
import {
  registerAuthority as registerAuthorityImpl,
  registerEntityReader as registerEntityReaderImpl,
  registerFrontierSource as registerFrontierSourceImpl,
  registerKeptReader as registerKeptReaderImpl,
  registerRepairReader as registerRepairReaderImpl,
} from "./src/slots.ts";
import { startLooks as startLooksImpl } from "./src/start.ts";

// ---- binding ----

/** What looks declares to the store and to ops: its name, the corpus scope, its tables, the lead's id kind and its
 *  dependencies. The log's own rows are append-only and name no bundle, so only a purge of the whole store clears
 *  them; what was taken from a document stands in tables of its own, whose rows name it, so that a purge of that one
 *  clears them (rule: what is taken from a source). No look is written into a bundle. Every lead, whom it was shared
 *  with and why, the looks made on it, their words and which of them were answered stand in tables that are never exported. Of a lead shared with a project the
 *  same rows stand a second time, from the moment it is first shared, in one table that is; so a private lead leaves
 *  with no export, and nothing exported tells that one is held. Neither the last position of the feed of answered looks
 *  is exported, nor when looks was first started here until a row that is exported is written: starting looks leaves
 *  every table that is exported empty, so that a team's copy can be put back; nor what `wordsExpungedUnderHold` tells.
 *  Everything else is exported, the ids of the documents whose words were expunged among it, so that a look handed over in
 *  a copy put back is recorded without them too. No table holds the words a run searched with: the log refuses a look that gives them as
 *  words (`run_words`), and whoever gives one promises that nothing else of it carries them (`WebSearchSubject`). */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
// canon:j617gs — The record and the observation log are separate, with different lifetimes
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:82rer0 — The log is never written into a record item's own document
// canon:cntv9f — A lead is readable by its author and those it was shared with
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const LOOKS_PACKAGE: PackageDeclaration<CorpusScope> = LOOKS_PACKAGEImpl;

/** What looks' rows name, for an export, stated for each table whose rows travel: nothing a check follows. A capture a
 *  look names is the register's to answer for, and may have been removed since the look. The composition root registers
 *  it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const LOOKS_READINGS: OwnerReadings = LOOKS_READINGSImpl;

/** A lead shared with no project, as what an export leaves out. */
export type PrivateLeads = "private_leads";

/** What looks leaves out of every export, in the form the package that exports the record takes it: the package; the
 *  code; the table that settles which leads an export carries, a lead that is in none of its rows being left out; and
 *  the count of a member's leads left out. That takes the member and instants, and returns, for each instant in their
 *  order, how many leads the member had written by then and had not yet shared with any project. A lead shared later is
 *  in none of the rows that table held then, by its words or its looks either. One shared at that very
 *  instant is counted. It counts the member's own leads, and is asked for that member alone. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export type LeadsLeftOut = {
  readonly owner: PackageName;
  readonly what: PrivateLeads;
  readonly table: string;
  readonly of: (member: Actor, at: readonly Instant[]) => readonly number[];
};

/** Takes looks' handle, and returns what looks leaves out of every export. The composition root registers it with the
 *  package that exports the record. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const leadsLeftOut: (looks: Looks) => LeadsLeftOut = leadsLeftOutImpl;

/** Takes looks' handle, and returns what looks does over its own tables once a team's copy is put back: the leads the
 *  copy carried, with the looks made on them, are written into the tables that are never exported, where every read of
 *  a lead looks, each of them named as coming back in part; and the feed of answered looks goes on past every position
 *  the copy carried. The composition root registers it with the package that puts a copy back. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const looksRebuild: (looks: Looks) => OwnerRebuild = looksRebuildImpl;

/** Looks' handle: given by the composition root to the packages that record looks or read them. */
export type Looks = Branded<object, "Looks">;

/** Answers whether the call is a member's own session and that member has joined the project, as an owner or a
 *  participant: participation, never sight, so an administrator who has not joined is answered `false`, and so is
 *  every other class. Read from the record at every call. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
export type JoinedReader = (ctx: CallContext, project: Id<string>) => boolean;

/** Takes the kind of a lawful demand, and answers whether an active jurisdiction profile lists it, one that others
 *  describe otherwise included. Given by the composition root, from the team's active jurisdiction profiles. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:sqnf2v — No jurisdiction in the product's code
export type KnownDemand = (kind: string) => boolean;

/** What looks is given at startup: its store handle; its holds on ops and the record; provenance's handle, which says
 *  where a capture is held; the reader of who has joined a project; whether a kind of lawful demand is one the profiles
 *  list; the clock; and the randomness its looks' ids are drawn from. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type LooksStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly provenance: Provenance;
  readonly joined: JoinedReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what looks is given, opens the log where it was never opened (`LogOpened`), provides every op below, and
 *  returns the handle, or refuses as `provideOp` does. Called once, at startup. */
// canon:7zf3ds — `slice/looks`: the one log of where the record has looked
// canon:kj10z9 — A hidden project's run never moves the earliest-look date
export const startLooks: (
  start: LooksStart,
) => Outcome<Looks, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch> = startLooksImpl;

// ---- what a look says ----

/** What a look found of its subject. `present`: it is there. `partial`: part of it was got. `looked_absent`: the look
 *  was made and it is not there, at the look's level and for its subject alone. `looked_indeterminate`: the look was
 *  tried and could not tell, one that our own pacing held back, or that met what kept it from being made, included. A
 *  subject nobody tried to look at has no state: that is read (`MissingLook`), never recorded. */
// canon:rrzspw — "Never looked" is never stored; it is read
// canon:q6he54 — An absence is never generalized without an authority for the generalization
export type LookState = "present" | "partial" | "looked_absent" | "looked_indeterminate";

/** The states, in the order above. */
export const LOOK_STATES: readonly LookState[] = LOOK_STATESImpl;

/** The kinds of authority whose id names an act another package keeps, so that who may see it is that package's to say
 *  (`registerAuthority`): an assistant's `run`; a `sweep` in force; a `watch` of an address; something `follow`ed; a
 *  member's named `request`; a `step`, on questions, in a project or for the team; a project's `objective`; the bringing in
 *  of a public `register`. */
// canon:7senfn — Authority, for a look
export type ActAuthorityKind = "run" | "sweep" | "watch" | "follow" | "request" | "step" | "objective" | "register";

/** The kinds, in the order above. */
// canon:7senfn — Authority, for a look
export const ACT_AUTHORITY_KINDS: readonly ActAuthorityKind[] = ACT_AUTHORITY_KINDSImpl;

/** A look made because of an act another package keeps. An address asked under one is the look's own, and stays when the
 *  act is expunged or purged (rule: what is taken from a source). */
export type UnderAct = { readonly kind: ActAuthorityKind; readonly act: Id<string> };
/** A look at an address because a held document links to it: that document, whose own the address is (rule: what is taken
 *  from a source). */
export type UnderLink = { readonly kind: "link"; readonly document: Id<string> };
/** A look that was a capture, asked for there and then: the document it brought in or found unchanged. */
export type UnderCapture = { readonly kind: "capture"; readonly document: Id<string> };
/** A capture asked for there and then that brought nothing in: the project the member was working in, or `null` when
 *  in none. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export type UnderFailedCapture = {
  readonly kind: "capture";
  readonly document: null;
  readonly project: Id<string> | null;
};
/** A look that was a reading of a document's text or of its references: the document. */
export type UnderExtraction = { readonly kind: "extraction"; readonly document: Id<string> };
/** A look that derived something: every document it derived from, at least one. Indexing a document's text and
 *  resolving a mention name the one document; deriving the connections of an entity names each document considered. */
export type UnderDerivation = { readonly kind: "derivation"; readonly from: readonly Id<string>[] };
/** A look made on a member's lead. Only `recordLeadLook` records one. */
// canon:p206m9 — A member's lead is an authority
export type UnderLead = { readonly kind: "lead"; readonly lead: LeadId };

/** Why a look was made. There is no authority for a member's own search, view or read, nor for a member's assessment
 *  of how a document arrived, and a package never gives one as another authority's: a `request` is one kept as an act,
 *  naming what to fetch or to read again, never words typed into a search; a `step` is one stated in its inquiry before
 *  the look was made. A `run` is refused where a member's own session looked (`run_not_theirs`). */
// canon:7senfn — Authority, for a look
// canon:7mz2pk — An absence with no authority behind it is not recordable
// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:40jnx4 — A member's assessment of how a document arrived belongs to its provenance, not to the log of looks
export type LookAuthority =
  UnderAct | UnderLink | UnderCapture | UnderFailedCapture | UnderExtraction | UnderDerivation | UnderLead;

/** An address, as `intake/capture` normalizes it. */
export type AddressSubject = { readonly kind: "address"; readonly address: string };
/** A capture, by its digest. */
export type CaptureSubject = { readonly kind: "capture"; readonly capture: Sha256Hex };
/** A passage of a held document, whose place `readExtent` of `found/passages` reads: it is kept as it was read. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export type PassageSubject = { readonly kind: "passage"; readonly passage: PassageRef };
/** A reference as one document's reading carries it, before it is resolved. The same words in another document are
 *  another subject, so what one document mentions says nothing of what another does. The words are that document's (rule:
 *  what is taken from a source). */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export type ReferenceSubject = {
  readonly kind: "reference";
  readonly reference: string;
  readonly document: Id<string>;
};
/** A registered entity, such as a person or an organization (`registerEntityReader`). */
export type EntitySubject = { readonly kind: "entity"; readonly entity: Id<string> };
/** Something with no other name than the words it was looked for in, such as what a member's step looked for: at most
 *  `LOOK_WORDS_MAX` characters. Never what a run looked for (`run_words`). */
export type DescribedSubject = { readonly kind: "described"; readonly words: string };

/** What was looked for, one thing: never an area, a path or a site, so an absence says nothing of any other subject.
 *  Two looks are at one subject when their subjects are equal field by field; at one passage, when their places mean
 *  one, whatever form a person reads of each (`canonicalExtent`). */
// canon:q6he54 — An absence is never generalized without an authority for the generalization
export type LookSubject =
  AddressSubject | CaptureSubject | PassageSubject | ReferenceSubject | EntitySubject | DescribedSubject;

/** The open web, as one search of a run's went over it: by which engine, by the code its owner has for it, or `null`
 *  where that is not known, as of an AI's own search whose provider does not say. The code is lower-case words of
 *  `[a-z0-9]` joined by underscores. The look that has it says when the search was made and how it came out: `partial`
 *  where it gave results, which the look does not name; `looked_absent` where it gave none; `looked_indeterminate`,
 *  and only then with a condition, which says why, where it was refused or, though the run tried it, could not be made,
 *  as where its engine was not set up; or where it was answered and whether it gave any isn't known, as of an AI's own
 *  search whose provider keeps its results from us.
 *
 *  It holds no words of the search. The log takes no result, change, bound or detail with it. That the engine and the
 *  condition are codes from closed lists, and never words of the search put as one, is the promise of whoever gives
 *  the look, since the log cannot tell; so is it that a run's search is always given as this subject, and never as a
 *  look at an address or another thing whose name carries the search's words, such as the address of an engine's page
 *  of results. A member who wants a search on the record with its words states it as a lead and records a look on it
 *  (`recordLead`, `recordLeadLook`).
 *
 *  Nothing says what two such searches were for, so no two are ever at one subject, those of one run by one engine
 *  included: each is a row of its own, is a revisit of none, and neither answers another look nor is answered by one;
 *  nobody can ask how such a subject stands. */
// canon:arfq6z — What each level's looks record
// canon:q6he54 — An absence is never generalized without an authority for the generalization
export type WebSearchSubject = { readonly kind: "web_search"; readonly engine: ForeignCode | null };

/** An address that was cut back since the look (`cutLookAddress`): the shorter one, which says where the look was made
 *  and names no one page. `was` is an opaque mark that every look at the same longer address cut in one act carries, and
 *  no look at another, so two are at one subject when their marks agree. A look made at that address after the act, and
 *  cut by a later one, carries another mark: nothing is kept by which the two could be joined. It is only ever read: nobody can ask how such a subject
 *  stands, or record another look at it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type CutAddress = { readonly kind: "cut_address"; readonly address: string; readonly was: string };

/** An address as it is read: `null` where it was taken from a document and is gone with it, cut back before or not; and, with `withheld`, while that document is out of use (rule: what is taken from a source). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type AddressSeen = {
  readonly kind: "address";
  readonly address: string | null;
  readonly withheld?: true;
};

/** A subject as it is read: an address (`AddressSeen`), or one cut back since; a described one with its words, `null`
 *  once they are expunged; a reference, whose own text is its document's words, `null` once they are expunged or gone
 *  with the document, with `withheld`, while the document is out of use (rule: what is taken from a source), and, with
 *  `membersOnly`, to a caller from whom they are kept (rule: what is kept inside the team); a
 *  run's search of the open web, which never had any; a lead, with its author's own words, `null` once expunged; and,
 *  for a row that sums up a run, the run. */
// canon:arfq6z — What each level's looks record
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type SubjectSeen =
  | Exclude<LookSubject, AddressSubject | DescribedSubject | ReferenceSubject>
  | AddressSeen
  | WebSearchSubject
  | CutAddress
  | {
      readonly kind: "reference";
      readonly reference: string | null;
      readonly document: Id<string>;
      readonly withheld?: true;
      readonly membersOnly?: true;
    }
  | { readonly kind: "described"; readonly words: string | null }
  | { readonly kind: "lead"; readonly lead: LeadId; readonly words: string | null }
  | { readonly kind: "run"; readonly run: Id<string> };

/** The longest words of a described subject, in characters. */
export const LOOK_WORDS_MAX: 2000 = LOOK_WORDS_MAXImpl;

/** The most bytes one part of a look (its authority, its subject, its result or its detail) takes, written as JSON in
 *  UTF-8, so that a look's row stays within what the store holds. */
export const LOOK_PART_MAX: 300_000 = LOOK_PART_MAXImpl;
/** How deep the extent of a passage may nest; one that nests deeper is refused as `look_malformed`. */
export const LOOK_DEPTH_MAX: 32 = LOOK_DEPTH_MAXImpl;

/** What a look found: a capture, new bytes at a changed address included; a passage of a held document; anything else
 *  the record holds for the whole team, by its id, a row of a registered kind and a registered entity included; or an address where the thing
 *  is and nothing was captured. A bundle kept in a project's own scope is not named: the log cannot reach it to ask who
 *  may see it, so a look naming one would be seen by no one. */
// canon:m8ym60 — A look recorded as present names what it found, or is refused
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
export type LookResult =
  | { readonly kind: "capture"; readonly capture: Sha256Hex }
  | { readonly kind: "passage"; readonly passage: PassageRef }
  | { readonly kind: "record"; readonly id: Id<string> }
  | { readonly kind: "address"; readonly address: string };

/** A result as it is read: what the look found, an address as `AddressSeen` says or cut back since among them; or, for the row that sums up a run, the latest of the run's looks
 *  the caller may see that found its subject present. */
// canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type ResultSeen =
  | Exclude<LookResult, { readonly kind: "address" }>
  | AddressSeen
  | CutAddress
  | { readonly kind: "look"; readonly look: LookId };

/** The source could not be reached. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
export type SourceUnreachable = "source_unreachable";
/** What was captured is only an application's shell. */
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
export type ApplicationShell = "application_shell";
/** No text could be made out. */
export type TextUndetermined = "text_undetermined";
/** No reader is held for this kind of document, so nothing read it: never "the reader found nobody", which is
 *  `looked_absent` with no condition. */
// canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
export type NoReader = "no_reader";
/** The machine judged the thing present and could name nothing it found. Set by the log, never given to it. */
// canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
export type NothingNamed = "nothing_named";

/** The circumstance a look met: one of the log's own, or a code of the package that looked. */
export type LookCondition =
  SourceUnreachable | ApplicationShell | TextUndetermined | NoReader | NothingNamed | ForeignCode;

/** A bound that stopped a look short: its code, as the package that looked declares it, and its size. */
export type LookBound = { readonly bound: ForeignCode; readonly limit: number };

/** How the subject stood against the last look at it: seen for the first time, the same, different, or no longer
 *  there. */
export type LookChange = "first" | "unchanged" | "changed" | "gone";

/** What else the package that looked says of the look: a code of its own and the values that go with it, such as the
 *  pages read, the count found or the status a source answered. A value that is text is a code from a closed list of
 *  that package's. Neither it nor a bound's code is ever a sentence, what was said or read, or the id, title, address
 *  or name of a document, project, person or anything else: whoever sees the look reads it, and no sight is asked for
 *  it. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:gnj4dd — The log is not a transcript, a measure of the system's cost, a capture, or a record of a member's browsing
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type LookDetail = {
  readonly code: ForeignCode;
  readonly values: Readonly<Record<string, ForeignCode | number | boolean | null>>;
};

/** A look as it is given to the log. `at` is when it was made. `governed` says our own pacing held it back. `result`
 *  may be `null` for a partial look, which then says that what was got is not named. */
// canon:5hfczm — What a row of the log carries
// canon:am74t8 — Governed
// canon:qfja78 — A partial look names what was obtained where it can, and says so where nothing can be named
export type LookGiven = {
  readonly at: Instant;
  readonly level: SearchLevel;
  readonly authority: Exclude<LookAuthority, UnderLead>;
  readonly subject: LookSubject | WebSearchSubject;
  readonly state: LookState;
  readonly governed: boolean;
  readonly condition: LookCondition | null;
  readonly bound: LookBound | null;
  readonly result: LookResult | null;
  readonly change: LookChange | null;
  readonly detail: LookDetail | null;
};

/** A look's id, opaque: it tells nothing of how many were recorded or when. Made only by looks. */
// canon:dcw5xt — An id carries no count and is never issued again
export type LookId = Branded<string, "LookId">;

/** A recorded look as a caller may see it. `by` and `class` are who looked. `endsRun` marks the row that sums up a run
 *  at one level (`endRunLooks`). `revisits` counts the routine revisits that repeated the row and wrote none of their
 *  own, and `lastSeen` is when the latest of them was made, `null` when there were none. `purged` lists, by its id or
 *  digest, each thing the row names that has been purged since: the row is never rewritten for it, as it is for an
 *  address cut back, though what was taken from that thing is gone with it. It is answered only
 *  to a call with no member behind it, the scheduler's or the operator's class; to every other caller such a row is
 *  withheld (`registerAuthority`), so what they are answered has none. `result` is `null` too where the subject says
 *  `membersOnly` (rule: what is kept inside the team). */
// canon:5hfczm — What a row of the log carries
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type Look = {
  readonly id: LookId;
  readonly at: Instant;
  readonly by: Actor;
  readonly class: CallerClass;
  readonly level: SearchLevel;
  readonly authority: LookAuthority;
  readonly subject: SubjectSeen;
  readonly state: LookState;
  readonly governed: boolean;
  readonly condition: LookCondition | null;
  readonly bound: LookBound | null;
  readonly endsRun: boolean;
  readonly result: ResultSeen | null;
  readonly change: LookChange | null;
  readonly detail: LookDetail | null;
  readonly revisits: number;
  readonly lastSeen: Instant | null;
  readonly purged: readonly string[];
};

// ---- who sees a look ----

/** A reader is already registered for that kind of authority. */
export type AuthorityRegistered = "authority_registered";

/** Takes the handle, a kind of authority and the reader the package that keeps such acts offers, and registers it;
 *  there is one for each kind. Called by the composition root, at startup. While none is registered for a kind, every
 *  look under it is withheld from every caller; anything a reader answers but `true` withholds it too, and so does a
 *  reader that throws, whose error goes no further.
 *
 *  A look is seen whole or not at all, but for what was taken from a document that is out of use (rule: what is taken
 *  from a source). It is seen when the call may see its authority (the act, by its reader; the
 *  lead, by `Lead`'s rule; the project of a capture that brought nothing in) and everything the record holds that the
 *  look names: the documents of its authority, its subject and its result, a capture's being any one of the
 *  documents that are its homes when the look was recorded, whether or not the call that recorded it could see them;
 *  where the bytes had none then, the homes held when the look is read stand for them. That a capture has another home
 *  is never said. A row that sums up a run is seen when the call may see the
 *  run and one of its looks at that level, and is read from those of them it may see. A document removed by a gated
 *  deletion counts as seen by a call that may see its history. A look naming anything purged since, a document, a
 *  capture whose every home then was purged, the act or project of its authority, or any other record, is withheld from every
 *  member and from every assistant, whoever could see it before and whatever their part in it: only a call of the
 *  scheduler's or the operator's class sees it, with what was purged marked (`Look.purged`), and no reader is asked
 *  about an act that was purged. The words kept with it can still be expunged, by naming what was purged
 *  (`expungeWords`). A stranger sees no look.
 *
 *  A look a caller may not see is answered everywhere below as though it had not been recorded: every list, latest
 *  look, date, count and cause is computed from the looks the caller may see, and no read says that anything was left
 *  out. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export const registerAuthority: (
  looks: Looks,
  kind: ActAuthorityKind,
  reader: ActReader,
) => Outcome<true, AuthorityRegistered> = registerAuthorityImpl;

/** Answers whether an id names a registered entity that the call may see. */
export type EntityReader = (ctx: CallContext, entity: Id<string>) => boolean;

/** The reader of entities is already registered. */
export type EntityReaderRegistered = "entity_reader_registered";

/** Takes the handle and who may see an entity, by the documents behind it, as `entitySeen` of `substrate/entities` answers
 *  it, and registers it; there is one.
 *  Called by the composition root, at startup, once that registry has started, which is after the log has. It is asked
 *  of an entity a look names as its subject or found by its id, for which the record isn't asked, since it answers an
 *  entity to every call; never of a document. While none is registered, and wherever it answers anything but `true` or
 *  throws, a look that names an entity is withheld. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const registerEntityReader: (looks: Looks, reader: EntityReader) => Outcome<true, EntityReaderRegistered> =
  registerEntityReaderImpl;

/** Tells, for a call, whether any of a document's words are kept from it, by its id. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KeptReader = (ctx: CallContext) => (document: Id<string>) => boolean;

/** The reader of what is kept inside the team is already registered. */
export type KeptReaderRegistered = "kept_reader_registered";

/** Takes the handle and what tells which documents have words kept from a call, as `keptFrom` of `intake/text` has it,
 *  and registers it; there is one. Called by the composition root, at startup, once that package has started, which is
 *  after the log has. It is asked for no member's call, nor for the scheduler's; while none is registered, and where it
 *  answers anything but `false` or throws, a document is one of which something is kept from every other caller (rule:
 *  what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const registerKeptReader: (looks: Looks, reader: KeptReader) => Outcome<true, KeptReaderRegistered> =
  registerKeptReaderImpl;

// ---- recording a look ----

/** Why a look is not recorded. */
export type LookRefused =
  /** A field is not of its shape: text that is blank or past its limit, a part past `LOOK_PART_MAX`, a passage whose
   *  place is none, a derivation from no document, a bound that is
   *  not a positive number, an instant later than now; a condition's or a bound's code, or a detail's code, text or
   *  value's name, that is not 1 to 100 characters of `a-z`, `0-9`, `_`, `-`, `.` and `:` (a value's name may hold
   *  capitals); the condition is `nothing_named`, which only the log
   *  sets; or a search of the open web is at another level than the internet's, names its engine by what is no code of
   *  an engine's (`WebSearchSubject`), or gives a result, a change, a bound or a detail. */
  | "look_malformed"
  /** The look names no authority, or one with a blank id. */
  // canon:7mz2pk — An absence with no authority behind it is not recordable
  | "authority_unnamed"
  /** The assistant made the look and it is under another authority than a run, or under a run other than the one the
   *  call is for; or the look is a search of the open web and is under another authority than a run, whoever made it. */
  // canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
  | "run_owed"
  /** The look is under a run, and neither the assistant made it nor the scheduler, which makes what a run asked for
   *  once pacing allows. */
  // canon:x2ecqv — A member's own search, view or read is not an observation
  | "run_not_theirs"
  /** The look is under a run, and its subject is described in words, or is a reference and the look is at the internet's
   *  level: the words a run looked for something in are never kept. A search of the open web is given as
   *  `WebSearchSubject`. */
  // canon:arfq6z — What each level's looks record
  // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
  | "run_words"
  /** Our own pacing held the look back, and it is given as present or absent. */
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  | "governed_definite"
  /** What was captured is an application's shell, and the look is given as anything but indeterminate, or as
   *  unchanged. */
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  // canon:k02as2 — A shell's match never reads "unchanged"
  | "shell_misread"
  /** The condition says the look could not tell and the look claims that it could: `source_unreachable` or `no_reader`
   *  on any state but indeterminate, or `text_undetermined` on present or absent. Or the look is a search of the open
   *  web, and has a condition on any state but indeterminate, or none on that one. */
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  | "condition_misread"
  /** The state and the change disagree: `gone` on any state but absent, or another change on absent. */
  | "change_misread"
  /** The look is given as present and names nothing it found, and it is not the assistant's, or is a search of the open
   *  web, whoever made it. */
  // canon:m8ym60 — A look recorded as present names what it found, or is refused
  | "present_unnamed"
  /** The look is given as absent and names something found. */
  | "absent_named";

/** The look was recorded as a row: its id and the state recorded, which is `looked_indeterminate`, with the condition
 *  `nothing_named`, where the assistant gave it as present and named nothing. A search of the open web given so is
 *  refused instead (`present_unnamed`). */
// canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
export type LookLogged = { readonly logged: "row"; readonly look: LookId; readonly state: LookState };
/** The look was a routine revisit: no row was written; the count of revisits and the last-seen instant moved. */
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
export type LookCounted = { readonly logged: "counted"; readonly lastSeen: Instant };

/** Takes the handle, the caller's open transaction, which it joins with its own store handle, the call's context and a
 *  look, and records it, by the context's caller; or refuses, writing nothing. This and `carryLook` are the one place
 *  a look is recorded, by the same rules. A look given as present and `unchanged`, where the last look at that subject
 *  and level under the same authority also found it present and names the same things, is counted and writes no row;
 *  every other look writes one, so a first look, a change, a disappearance, an indeterminate result and a governed hold
 *  always do. The last look is judged among those that name nothing the new one does not, and a capture is the same
 *  thing only while a document that was its home then is its home still: a revisit is then told of to everyone who sees
 *  the row it is counted on, and nobody is told, by a new row, that the bytes gained or lost a home they may not see.
 *  Someone who sees only a home gained since is not told of the revisit. A search of the open web always writes a row
 *  of its own (`WebSearchSubject`). A look that was never tried is not given; one tried that could not be made is, as
 *  `looked_indeterminate`. Whether what it names is held is not asked: a look naming a document the record does not
 *  hold is recorded and seen by no one. A look under a run is taken after the run was summed up too, since what a run asked for may be done
 *  after it ends. It works only when the caller's transaction is open in the corpus scope: passing any other is a
 *  defect and throws, as is passing the context of a call made for a member who is away, which only reads. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
// canon:y120j7 — A re-fetch at ratification that was not attempted writes no row
// canon:p832q6 — No transaction spans two scopes
export const appendLook: (
  looks: Looks,
  tx: Transaction,
  ctx: CallContext,
  look: LookGiven,
) => Outcome<LookLogged | LookCounted, LookRefused> = appendLookImpl;

/** Who made a look that is handed over after its act: the actor, its class, and the run an assistant's look was for
 *  (`null` for any other class), as the act's own record holds them. */
export type LookedBy = { readonly by: Actor; readonly class: CallerClass; readonly run: Id<string> | null };

/** The same package already handed over another look under this message id. */
export type MessageReused = "message_reused";
/** The message id is blank or longer than 200 characters. */
export type MessageMalformed = "message_malformed";

/** Takes the handle, the declaration of the handing package and the message id it gives the look, who made it, and the
 *  look, and records it in a transaction of its own, by the rules of `appendLook`; or refuses. For work in another
 *  scope, which keeps the look beside its act and hands it over once that act is committed, again until it is
 *  answered: a message already taken records nothing more and is answered as it was the first time, the words of its
 *  subject and what was taken from a source no longer compared once they are gone, nor any of the look once an address of it was cut back. The
 *  message id is kept and leaves with an export, so it never holds words of a search or of a document. Looks are read in the order they
 *  were made, whenever they were handed over. */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
export const carryLook: (
  looks: Looks,
  from: PackageDeclaration,
  message: string,
  by: LookedBy,
  look: LookGiven,
) => Outcome<LookLogged | LookCounted, LookRefused | MessageReused | MessageMalformed> = carryLookImpl;

/** An address to cut back in what looks keeps: the longer one, the shorter one it is kept as from now on, and what the
 *  litigation hold's check answered of the whole store (`kernel/store`'s `askHold`), since looks' rows belong to no
 *  document. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type LookCut = { readonly address: string; readonly kept: string; readonly hold: HoldAnswer };

/** Takes the handle, the caller's open transaction, which it joins, the context of the member's own call and a cut, and
 *  drops the longer address from everything kept here; or refuses, writing nothing. Every look, whoever made it, whose
 *  subject or result is that address reads it as a `CutAddress` from then on, a subject described in that address and
 *  nothing more among them; all else each says stays, with its id, its revisits and the looks it answered or was
 *  answered by. No look at the shorter address is then at the same subject, nor is one made later at the longer. The
 *  frontier, which keeps nothing of its own, no longer offers it: it is no `candidate`, and no channel is asked of it.
 *  Where a lead's words or its locator, a reason for sharing one, or what a looker wrote is that address and nothing
 *  more, the shorter one takes its place. Words that only hold it among others stay as their author wrote them, for
 *  `expungeWords`, and so does a reference, whose words are its document's. A shorter address put in the place of one
 *  taken from a source goes with that source as the longer would have.
 *
 *  The address is found however it is spelled (`found/html-capture`'s `normalizeAddress`), over `http` or `https`, with
 *  its scheme or not, and within the address of an archive's copy of it, escaped there or not. What follows `#` tells no
 *  two addresses apart, save where that alone is cut: then only looks at what followed it are. A cut address can be cut further, by its shorter form; every look
 *  that is kept under that form is then cut.
 *
 *  The longer address is destroyed as an expunging on the confidential ground destroys, so a hold does to it what
 *  `slice/litigation-holds` says ("what is covered, and what is locked"); and it is made through the store's `expunge`,
 *  so a tombstone of that
 *  ground names each row by its key, beside the one that took its place. An answer asked of one bundle is a defect and
 *  throws, and so is a shorter address that is not the longer one cut back (`kernel/provenance`'s `isCutBack`). Internal: it applies no sight, and answers nothing of what it reached; whether somebody's public look at the
 *  address keeps it whole is the caller's to weigh first. It works only when the caller's transaction is open in the
 *  corpus scope: passing any other is a defect and throws, as is passing the context of a member who is away. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p832q6 — No transaction spans two scopes
export const cutLookAddress: (
  looks: Looks,
  tx: Transaction,
  ctx: CallContext,
  cut: LookCut,
) => Outcome<true, CutUnauthored | HoldInPlace | HoldUnknown> = cutLookAddressImpl;

/** The rows that sum a run up, in the levels' order; and the bound given, where the run looked nowhere and so no row
 *  keeps it, else `null`: the run's owner then states it in its own account of the run. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export type RunSummed = { readonly rows: readonly LookId[]; readonly boundUnkept: LookBound | null };

/** Takes the handle, a run, who ran it, when it ended and the bound that stopped it (or `null`), and writes the rows
 *  that sum the run's looks up, one for each level it looked at, in a transaction of its own, each with the bound; and
 *  returns them: none when the run looked nowhere, which is never written as a look. Called again for the same run it
 *  writes nothing and answers as it did the first time.
 *
 *  What a row says of the run's looks is worked out whenever it is read, from the looks at its level that the caller
 *  may see, those recorded after the run ended included, and the row stored is never changed for it: `present` only
 *  when one of them is, naming the latest that is; else `partial` when one is; else `looked_indeterminate` when one is;
 *  and `looked_absent` only when every one is. A level the run first looked at after it was summed up has no such row.
 *  A summary is no look at a subject: the frontier and every read of a subject pass it over. */
// canon:qxbc6a — A summary row over a run's looks reads present only if one of them did, and points at that look
// canon:rrzspw — "Never looked" is never stored; it is read
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export const endRunLooks: (
  looks: Looks,
  run: Id<string>,
  by: LookedBy,
  at: Instant,
  bound: LookBound | null,
) => Outcome<RunSummed, "look_malformed"> = endRunLooksImpl;

// ---- when no look is recorded ----

/** When the log was opened: `first`, the first time looks started on this store, which nothing changes; and `since`,
 *  when the last purge of the whole store cleared the log, as `kernel/store` keeps that instant, or `first` when there
 *  was none after it. The log is open again from that very instant, with no restart. Neither is moved by a look. */
// canon:kj10z9 — A hidden project's run never moves the earliest-look date
// canon:jxz31e — The date of the first recorded look at a level is the same for every viewer
export type LogOpened = { readonly first: Instant; readonly since: Instant };

/** Takes the handle and returns when the log was opened, the same for every caller and every level. */
// canon:jxz31e — The date of the first recorded look at a level is the same for every viewer
export const logOpened: (looks: Looks) => LogOpened = logOpenedImpl;

/** Why no look is recorded for a subject, in the order they are read: it was looked at before looks were recorded; the
 *  record of the look was purged; nobody looked, so far as the caller may know. */
// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
export type MissingCause = "before_log" | "purged" | "nobody_looked";

/** What a look at a subject made before the log was open would have left in the record beside the log. `held`: a trace
 *  is held, whoever made it and whenever, as a document held is a trace of its capture.
 *  `none`: a look leaves a trace whatever it finds, and none is held. `positive_only`: a look leaves a trace only when
 *  it finds something, and none is held, so the record can confirm that a look happened and never that none did. */
// canon:b59qa5 — Where an earlier look would have left only a positive trace, the earlier period is undetermined
export type EarlierTrace = "held" | "none" | "positive_only";

/** How a subject with no recorded look is read: the one cause left, or `undetermined`; every cause that could not be
 *  ruled out, in order; and whether it came in too close to the log's opening to say which came first. */
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
// canon:ms7dgg — A subject entering within the stored precision of the first recorded look is undetermined, by name
export type MissingLook = {
  readonly missing: MissingCause | "undetermined";
  readonly notRuledOut: readonly MissingCause[];
  readonly atOpening: boolean;
};

/** Takes when the log was opened, the earliest instant the subject can have been looked for (when the record first
 *  held or named it; `null` when that cannot be said, as for a subject whose record was brought over from before the
 *  log) and what an earlier look would have left, and returns how the missing look is read. "After" and "before" are by
 *  more than the coarser precision of the two instants, and a subject whose instant is `null` came in after neither.
 *
 *  Each cause is ruled out so, and every cause left is named:
 *  - `before_log`, where the subject came in after `first`; and, with a trace of `none`, where the whole store was
 *    never purged, unless it came in within the precision of `first`;
 *  - `purged`, where the subject came in after `since`; and, with a trace of `held` or `none`, where the whole store
 *    was never purged;
 *  - `nobody_looked`, where a trace is `held` and the subject came in before `since` or its instant is `null`.
 *  At least one is always left. One alone is the answer, and more are `undetermined`; a subject that came in within the
 *  precision of `first` or of `since` always leaves two at least, and `atOpening` says so of it alone.
 *
 *  A subject that came in after `since` therefore reads `nobody_looked` whatever its trace. Every look since is in the
 *  log, so a trace of one with no look to show is of a look this caller may not see, and any other answer would tell
 *  them of it. Pure. */
// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
// canon:b59qa5 — Where an earlier look would have left only a positive trace, the earlier period is undetermined
// canon:ms7dgg — A subject entering within the stored precision of the first recorded look is undetermined, by name
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const readMissing: (opened: LogOpened, entered: Instant | null, trace: EarlierTrace) => MissingLook =
  readMissingImpl;

// ---- reading the log ----

/** The most items one page or one ask holds. A larger limit is read as this one, and a limit that is not a positive
 *  whole number as one item. */
export const LOOKS_PAGE_MAX: 200 = LOOKS_PAGE_MAXImpl;

/** A page of a read: its items and the opaque position to read the next page after, or `null` when nothing more that
 *  the caller may see follows. A page is filled with what the caller may see, so its length and its position say
 *  nothing of what was passed over. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type LooksPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The position named is not one this read made. */
export type PositionMalformed = "position_malformed";
/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** No look of that id is recorded, or the caller may not see it; the two answer alike. */
export type LookUnknown = "look_unknown";

/** Takes the handle, the call's context and a look's id, and returns the look, or refuses. */
export const readLook: (looks: Looks, ctx: CallContext, look: LookId) => Outcome<Look, LookUnknown> = readLookImpl;

/** Takes the handle, the call's context, an authority, a position (or `null` for the start) and a limit, and returns
 *  the looks made under it, oldest first, the rows that sum a run up included. */
export const looksUnder: (
  looks: Looks,
  ctx: CallContext,
  authority: LookAuthority,
  after: string | null,
  limit: number,
) => Outcome<LooksPage<Look>, PositionMalformed> = looksUnderImpl;

/** What is asked of one subject: the subject, and what `readMissing` needs should no look at it be recorded. */
export type SubjectAsked<S extends LookSubject = LookSubject> = {
  readonly subject: S;
  readonly entered: Instant | null;
  readonly trace: EarlierTrace;
};

/** A subject that was looked at. `latest` is the row of the latest look made: for a routine revisit, the row it
 *  repeats, whose `lastSeen` is then when it was made; so the state is the latest look's either way. `lastVerified` is
 *  when a look last found the subject present, routine revisits included, or `null`. `unreachableSince` is when the
 *  earliest look after that whose condition is `source_unreachable` was made, or the earliest of all where none found
 *  it present; `null` when there is none. An indeterminate look for any other reason says nothing of reaching the
 *  source and is passed over there, as is one our own pacing held back. A latest look that could not tell leaves
 *  `lastVerified` where it was, so a consumer that looks again by age never takes such a look's instant as the age of
 *  what was found before it. */
// canon:de8atk — "Last verified" and "source unreachable since" are read from the looks
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
// canon:qrmz9n — An indeterminate result never inherits a definite result's lifetime
// canon:dwgd18 — The frontier at a level is the latest row for each subject, a view of the log
export type SubjectLooked = {
  readonly looked: true;
  readonly latest: Look;
  readonly lastVerified: Instant | null;
  readonly unreachableSince: Instant | null;
};
/** A subject no look at which is recorded, and how that is read. `membersOnly`, which `subjectsLooked` alone says, tells that the
 *  subject was asked for by the words of a reference kept from the call: whether it was looked at is not told, and `missing` is what would be said
 *  were it not (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type SubjectNotLooked = {
  readonly looked: false;
  readonly missing: MissingLook;
  readonly membersOnly?: true;
};

/** Takes the handle, the call's context, a level and at most `LOOKS_PAGE_MAX` subjects, and answers each in the order
 *  asked, from the looks the caller may see at that level alone; more than that is a defect and throws. The latest
 *  look is the one made latest and, of two made at one instant, the one recorded last. */
// canon:de8atk — "Last verified" and "source unreachable since" are read from the looks
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
export const subjectsLooked: (
  looks: Looks,
  ctx: CallContext,
  level: SearchLevel,
  asked: readonly SubjectAsked[],
) => readonly (SubjectLooked | SubjectNotLooked)[] = subjectsLookedImpl;

/** All of a capture's text is indexed. */
export type IndexedWhole = { readonly state: "indexed_whole" };
/** Part of a capture's text is indexed: some could not be read, or a bound stopped it, which is named (`null` when
 *  none did). */
export type IndexedPart = { readonly state: "indexed_part"; readonly bound: LookBound | null };
/** The capture holds no text. */
export type NoText = "no_text";
/** None of a capture's text is indexed: it holds none, or it could not be read or indexed, for the condition its look
 *  names (`null` when the look names none). */
export type NotIndexed = { readonly state: "not_indexed"; readonly why: NoText | LookCondition | null };
/** Nobody has tried to read the capture's text. */
export type NotExtracted = { readonly state: "not_extracted" };
/** The capture is held out of use, awaiting its safety check or by it: the code `kernel/record` gives. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
export type HeldFromUse = { readonly state: "held"; readonly code: ForeignCode | UsesUnreadable };
/** Whether the capture's text was read cannot be said, and why; or it was read and whether it was indexed is not
 *  recorded (`null`). */
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
export type TextStateUndetermined = { readonly state: "undetermined"; readonly missing: MissingLook | null };

/** What the record can say of a capture's text. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
export type TextState = IndexedWhole | IndexedPart | NotIndexed | NotExtracted | HeldFromUse | TextStateUndetermined;

/** Takes the handle, the call's context and at most `LOOKS_PAGE_MAX` captures, and answers each one's text state in
 *  the order asked, or `null` for a capture the caller may not see or the record does not hold; more than that is a
 *  defect and throws. A capture out of use reads `held`, whatever was read of it before. Otherwise the state is read
 *  from its latest content-level look under an extraction and its latest under a derivation, which is its indexing:
 *  whole when both found all, in part when either found part. Each of those looks says how the capture stands after it,
 *  what earlier methods read included, so the latest is the whole answer whatever its method. A reading of text is
 *  given to the log under `extraction` and its indexing under `derivation`, whoever asked for it, as the system's own
 *  look: a look under any other authority is not read here. The log knows only attempts made, so a capture whose text
 *  is being read for the first time stands here as its looks so far leave it: that it is being read, and how far, is
 *  `intake/acquisition`'s to say beside this (its `textStatesOf`), as is a source cited and never captured. */
// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:arfq6z — What each level's looks record
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const textStates: (
  looks: Looks,
  ctx: CallContext,
  asked: readonly SubjectAsked<CaptureSubject>[],
) => readonly (TextState | null)[] = textStatesImpl;

// ---- something looked for and found later ----

/** A position in the feed of answered looks, read back only by it. Positions only increase, in a copy put back too, and
 *  are no count: what lies between two of them tells nothing of how many looks were answered. */
// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
export type AnsweredPosition = Branded<number, "AnsweredPosition">;

/** An earlier look that found nothing or could not tell, and a later one that found its subject present:
 *  `found` is the row of the later look (for a routine revisit, the row it repeats) and `foundAt` when it was made.
 *  The earlier look stays as it was. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export type AnsweredLook = {
  readonly position: AnsweredPosition;
  readonly earlier: LookId;
  readonly authority: LookAuthority;
  readonly found: LookId;
  readonly foundAt: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the looks answered since,
 *  in the order they were, with the position to read the next page after (the one given, when none is returned). A look
 *  that found its subject absent or could not tell is answered by a look made later than it that found the same
 *  subject present at the same level, or, for an address looked for on the internet, among the documents. Which of the
 *  two was recorded first does not matter: it is answered as soon as both are, first by the one made earliest of those
 *  then recorded, a routine revisit being known by its row's `lastSeen` alone. It is answered again only by a find that
 *  somebody may see who may not see those that answered it before, since that one names something or was made under an
 *  act that this one does not; so whoever may see a find is answered. A look on a lead is answered once. A search of the
 *  open web answers none and is answered by none. Internal: it applies no sight, for a consumer
 *  that keeps its own position and shows a member only what `readLook` answers that member. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export const answeredAfter: (
  looks: Looks,
  after: AnsweredPosition | null,
  limit: number,
) => { readonly answered: readonly AnsweredLook[]; readonly next: AnsweredPosition | null } = answeredAfterImpl;

// ---- leads ----

/** A lead's id kind: prefix `LEAD`, opaque. It is registered as no kind of record a citation resolves to, so a lead is
 *  never a citation's target. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export const LEAD_ID: IdKind<"LEAD"> = LEAD_IDImpl;
/** A lead's id. */
export type LeadId = Id<"LEAD">;

/** The longest words of a lead, its locator, or what a looker wrote, in characters. */
export const LEAD_TEXT_MAX: 100_000 = LEAD_TEXT_MAXImpl;
/** The longest reason for sharing a lead, in characters. */
export const SHARE_REASON_MAX: 2000 = SHARE_REASON_MAXImpl;

/** A lead shared with a project: the project, the author's reason (`null` once expunged), and when. */
export type LeadShare = { readonly project: Id<string>; readonly reason: string | null; readonly at: Instant };

/** A lead: something a member was told or has reason to believe exists, in their own words; where they think it is, or
 *  `null`; who wrote it and when; the projects it was shared with that the caller may see, oldest first; and what the
 *  look on it made latest that the caller may see found, or `null` when no member has recorded one: a run's own
 *  searches for it are under the run and are not looks on it. Its words and its locator read
 *  `null`, and `expunged` is `true`, once they are expunged. Somewhere to look, never evidence.
 *
 *  A lead is read by its author, in their own session; by a member, in their own session, who has joined a project it
 *  was shared with; and by an assistant whose run is over such a project and sees it. To everyone else, an
 *  administrator who is none of these and the scheduler and operator among them, it does not exist. Its author reads
 *  it still after leaving a project it was shared with. */
// canon:na9nn6 — Lead, as somewhere to look
// canon:cntv9f — A lead is readable by its author and those it was shared with
// canon:86wenk — An AI credential sees no more than the one it acts for
export type Lead = {
  readonly lead: LeadId;
  readonly words: string | null;
  readonly locator: string | null;
  readonly expunged: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly sharedWith: readonly LeadShare[];
  readonly state: LookState | null;
};

/** The words, the locator, the reason or what the looker wrote is blank, or past its limit. */
export type TextMalformed = "text_malformed";
/** No lead of that id is held, or the caller may not read it; the two answer alike. */
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
export type LeadUnknown = "lead_unknown";

/** Takes a member's words and where they think the thing is (or `null`), and records the lead, private to them, as
 *  their act. It fetches nothing and records no look. Admits the interface alone. Rung: reasoned, the words being the
 *  reason. */
// canon:na9nn6 — Lead, as somewhere to look
// canon:0jk819 — The frontier has two sources: derived and authored
export const recordLead: Op<
  { readonly words: string; readonly locator: string | null },
  Lead,
  ArgumentsMalformed | TextMalformed,
  "authored"
> = recordLeadImpl;

/** The caller may read the lead and did not write it: only its author shares it. */
export type NotTheAuthor = "not_the_author";
/** The caller has not joined a project of that id: one that does not exist and one they may not see answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProjectNotJoined = "project_not_joined";

/** Takes a lead of the caller's, a project they have joined and why that project is told, and shares the lead with it,
 *  as their act, answering the lead. Its participants then read it, and may record looks on it; and from then on it
 *  leaves with every full export of the record, with every look made on it, those made before included. It acts on a
 *  lead.
 *  Shared with the same project again, it stands as first shared, with the first reason. A share is not withdrawn.
 *  A lead whose words are expunged can still be shared. Admits the interface alone. Rung: reasoned. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const shareLead: Op<
  { readonly lead: string; readonly project: string; readonly reason: string },
  Lead,
  ArgumentsMalformed | LeadUnknown | NotTheAuthor | ProjectNotJoined | TextMalformed,
  "authored"
> = shareLeadImpl;

/** A look on a lead, with what the looker wrote, `null` once expunged: where they looked and what they found; and when
 *  they recorded it, which the system stamps, beside the look's `at`, which is when they say they looked. */
export type LeadLook = { readonly look: Look; readonly words: string | null; readonly recordedAt: Instant };

/** The state is not one of `LOOK_STATES`. */
export type StateUnknown = "state_unknown";
/** The result is not of its shape, is past `LOOK_PART_MAX`, or names nothing the caller may see. */
export type ResultUnknown = "result_unknown";
/** The look is dated later than now. */
export type LookAhead = "look_ahead";

/** Takes a lead the caller may read, when they looked (`null` for now), what the look found, what it names (or `null`)
 *  and the looker's words on where they looked and what they found, and records the look, as their act: at the internet
 *  level, under the lead, with the lead as its subject. A look that found nothing is a finding with the lead behind it.
 *  A document still awaiting its safety check may be named: naming it is no citation. It acts on a lead. Admits the
 *  interface alone. Rung: reasoned, the words being the reason. */
// canon:p206m9 — A member's lead is an authority
// canon:arfq6z — What each level's looks record
// canon:m8ym60 — A look recorded as present names what it found, or is refused
export const recordLeadLook: Op<
  {
    readonly lead: string;
    readonly at: string | null;
    readonly state: string;
    readonly result: unknown;
    readonly words: string;
  },
  LeadLook,
  | ArgumentsMalformed
  | LeadUnknown
  | InstantMalformed
  | LookAhead
  | StateUnknown
  | ResultUnknown
  | TextMalformed
  | Extract<LookRefused, "present_unnamed" | "absent_named">,
  "authored"
> = recordLeadLookImpl;

/** Takes a lead, a position (or `null`) and a limit, and answers the lead and the looks on it the caller may see,
 *  oldest first. Admits the interface and the assistant. */
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
export const readLead: Op<
  { readonly lead: string; readonly after: string | null; readonly limit: number },
  { readonly lead: Lead; readonly looks: LooksPage<LeadLook> },
  ArgumentsMalformed | LeadUnknown | PositionMalformed,
  "look"
> = readLeadImpl;

/** Takes a position (or `null`) and a limit, and answers the leads the caller may read, newest first, each once. It
 *  gives no count of them. Admits the interface and the assistant. */
// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
// canon:cntv9f — A lead is readable by its author and those it was shared with
export const listLeads: Op<
  { readonly after: string | null; readonly limit: number },
  LooksPage<Lead>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = listLeadsImpl;

/** What an expunging of words reaches: a lead's words and locator, with its reasons for sharing; what one look keeps in
 *  words, a described subject's, a reference's or a looker's; or, by the id or the digest of something `purged` since,
 *  what is kept in words with every look withheld from every member because it names that thing. No member can be shown
 *  such a look, so they name the thing instead. An address is never one's words. A reference is gone already with its
 *  own document's purge (rule: what is taken from a source). */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type WordsItem = { readonly lead: string } | { readonly look: string } | { readonly purged: string };

/** The words of the lead or the look named are expunged. */
export type WordsExpunged = { readonly expunged: true };
/** Any words kept with a look that names something purged by that id or digest are expunged, and whether there were any
 *  is not said. It is the one answer for an id that was purged, is held, is hidden from the caller or names nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type WordsNotSaid = { readonly expunged: "not_said" };

/** The look keeps no words, or they are expunged already; likewise the lead's, its reasons for sharing included. A
 *  reason given to a project the caller may not see is not told of: alone, it is answered so and stays. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type NothingToExpunge = "nothing_to_expunge";

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a lead or a look the caller may read, or the id or digest of something purged, and a ground, and expunges the
 *  words then kept through `kernel/store`, leaving a tombstone and never the words, as the act of a named member in
 *  their own session. The rows that say who looked, when, why and what the look found stay, since the log loses a row
 *  only to a purge of the whole store. A reason for sharing written after a lead's words were expunged is expunged by
 *  calling again. The words belong to no bundle, so the litigation hold is asked of the whole store, and of a lead that
 *  its author never shared as of what is theirs alone. What it does to the confidential ground `slice/litigation-holds`
 *  says ("what is covered, and what is locked").
 *
 *  By something purged, any member may ask, whoever could see the looks before: nobody can read those words any more,
 *  so expunging them takes nothing from anyone. It reaches no look that names only what is still held, and a capture
 *  counts as purged when every document that was its home at the look was. It answers `WordsNotSaid` whatever it did, and
 *  neither `look_unknown`, `nothing_to_expunge`, `hold_in_place` nor `hold_unknown`: where the holds can't be read the
 *  words stay, and the answer does not say so. Where it did nothing, no tombstone is left. Admits the interface alone.
 *  Rung: terminal;
 *  it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const expungeWords: Op<
  { readonly item: WordsItem; readonly ground: ExpungeGround },
  WordsExpunged | WordsNotSaid,
  | ArgumentsMalformed
  | LeadUnknown
  | LookUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeWordsImpl;

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, that document's id,
 *  the ground, the member, and what the litigation hold's check answered of it or of the whole store; and removes from everything kept here what was taken from it, whoever looked (rule: what is taken from a
 *  source), leaving a tombstone for each table, which names the source alone; or refuses, and the caller then removes
 *  nothing. A look not made on its account keeps its words and its address, though it be at the same one. Where nothing
 *  is held it answers the same, and a look handed over later is still recorded without what was taken from it; called
 *  again it does nothing. Where the answer given is that a hold covers it, or can't be told, the confidential ground is
 *  refused. It tells no one: `wordsExpungedUnderHold` has no word of it, since the package whose act it is tells of
 *  that act. The composition
 *  root gives it to `intake/withholding` (`registerDocumentForgetter`), where a refusal is thrown. Nothing calls it for
 *  an act, whose addresses stay. Internal: it applies no sight and judges no caller. It works only when the caller's
 *  transaction is open in the corpus scope: passing any other is a defect and throws. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetLookWords: (
  looks: Looks,
  tx: Transaction,
  source: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => Outcome<true, GroundIncomplete | HoldInPlace | HoldUnknown> = forgetLookWordsImpl;

/** A position in the feed of words expunged under a litigation hold. Positions only increase, and are no count. */
export type LookWordsExpungedPosition = Branded<number, "LookWordsExpungedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged
 *  words here while a litigation hold stood, or could not be asked, in order, each once however many words it took, for
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators: that it was made,
 *  on what ground, by whom and when, and never of which lead or look. `next` is the position to read the next page
 *  after (the one given, when none is returned). It leaves with no export. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const wordsExpungedUnderHold: (
  looks: Looks,
  after: LookWordsExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: LookWordsExpungedPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: LookWordsExpungedPosition | null;
} = wordsExpungedUnderHoldImpl;

// ---- the frontier ----

/** How a subject nobody has looked at is known. Derived from what is held: `link`, a held document links to it;
 *  `mention`, a held document mentions it; `adjacency`, it lies beside what is held; `held`, the record holds it and
 *  has not looked into it. `proposal`: the assistant proposed looking there, which directs no fetch. `lead`: a member
 *  wrote it down, the one channel that reaches outside what held documents point at. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
// canon:622vw6 — A derived frontier is blind where the held documents are, and the authored lead is the only channel outside
export type FrontierChannel = "link" | "mention" | "adjacency" | "held" | "proposal" | "lead";

/** The channels that may feed each level: the internet, `lead` and `proposal`; the documents, `link`, `adjacency` and
 *  `proposal`; content, `held`; meaning, `held` and `mention`. */
export const FRONTIER_CHANNELS: Readonly<Record<SearchLevel, readonly FrontierChannel[]>> = FRONTIER_CHANNELSImpl;

/** How a channel knows of a subject: the document or project it came from, or `null`; and whether it was reached
 *  through a hunch, which stays visible wherever the entry goes, after the subject is looked at too. */
// canon:2jc2b0 — A hunch stays visible in whatever builds a plan, and never lends a plan a grade
export type KnownHow = { readonly foundIn: Id<string> | null; readonly throughHunch: boolean };

/** A subject a channel knows of: the subject, what `readMissing` needs, and how it is known. */
export type KnownSubject = SubjectAsked & KnownHow;

/** A channel's reader. `page` takes the call's context, a position of its own to read after (`null` for the start) and
 *  a limit, and returns a page of the subjects it knows of and the caller may see, in an order that does not change
 *  between pages, looked at or not. `known` takes the context and subjects, and answers for each, in the order given,
 *  how the channel knows of it, or `null` where it does not or the caller may not see that it does; a subject known in
 *  several ways is answered with one that is through no hunch, where there is one. A subject stays known once it is
 *  looked at. Each may refuse with a code of its owner's, and applies the caller's sight itself. Neither the order nor a
 *  position tells the words of a reference, which `page` gives whoever calls. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
export type FrontierSource = {
  readonly page: (
    ctx: CallContext,
    after: string | null,
    limit: number,
  ) => Outcome<LooksPage<KnownSubject>, ForeignCode>;
  readonly known: (
    ctx: CallContext,
    subjects: readonly LookSubject[],
  ) => Outcome<readonly (KnownHow | null)[], ForeignCode>;
};

/** A reader is already registered for that channel at that level. */
export type FrontierSourceRegistered = "frontier_source_registered";
/** The channel does not feed that level, or is `lead`, which looks reads itself. */
export type ChannelMisplaced = "channel_misplaced";

/** Takes the handle, a level, a channel and its reader, and registers it; there is one for each channel of a level.
 *  Called by the composition root, at startup. */
// canon:0jk819 — The frontier has two sources: derived and authored
export const registerFrontierSource: (
  looks: Looks,
  level: SearchLevel,
  channel: FrontierChannel,
  reader: FrontierSource,
) => Outcome<true, FrontierSourceRegistered | ChannelMisplaced> = registerFrontierSourceImpl;

/** Answers, for subjects that were looked at, why each could now be read better than its latest look did (a code of
 *  the owner's, such as a newer reader or a superseded calibration), or `null`, in the order given. */
// canon:wcnrqy — The frontier is the list of the next repairs
export type RepairReader = (ctx: CallContext, subjects: readonly SubjectSeen[]) => readonly (ForeignCode | null)[];

/** A repair reader is already registered for that level. */
export type RepairReaderRegistered = "repair_reader_registered";

/** Takes the handle, a level and the reader of what could now be read better there, and registers it; there is one for
 *  each level. Called by the composition root, at startup. */
// canon:wcnrqy — The frontier is the list of the next repairs
export const registerRepairReader: (
  looks: Looks,
  level: SearchLevel,
  reader: RepairReader,
) => Outcome<true, RepairReaderRegistered> = registerRepairReaderImpl;

/** The part of a level's frontier asked for: every subject that was `looked` at; those of them that are `candidates`
 *  for looking again; or the subjects known of and `not_looked` at. */
export type FrontierPart = "looked" | "candidates" | "not_looked";

/** A subject that was looked at. It is a `candidate` when its latest look did not find it present, or it could now be
 *  read better (`repair`). How it came to be looked at is its latest look's authority; `known` is each channel of the
 *  level that knows of it, in the channels' order, and how, empty when none does. Neither a channel nor the repair
 *  reader is asked about a subject whose words are gone, withheld or kept from the call. One whose address was cut back, is gone or is
 *  withheld, or a run's search of the open web, is neither asked about nor ever a `candidate`: what is told of it names
 *  nothing to look at again. */
// canon:9bva5m — Frontier
// canon:wcnrqy — The frontier is the list of the next repairs
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
// canon:2jc2b0 — A hunch stays visible in whatever builds a plan, and never lends a plan a grade
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type FrontierLooked = SubjectLooked & {
  readonly candidate: boolean;
  readonly repair: ForeignCode | null;
  readonly known: readonly (KnownHow & { readonly channel: FrontierChannel })[];
};

/** A subject known of that no look the caller may see was made at: the channel that knows of it, the document or
 *  project it came from, whether through a hunch, and how the missing look is read. */
// canon:9bva5m — Frontier
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
export type FrontierNotLooked = SubjectNotLooked &
  KnownHow & { readonly subject: SubjectSeen; readonly channel: FrontierChannel };

/** No reader is registered for the channel. */
export type ChannelUnfilled = "channel_unfilled";
/** The channel's reader threw or gave no answer of the shape promised. */
export type ChannelUnreadable = "channel_unreadable";
/** Something this answer did not read, so that a short list never passes for a whole one: a channel of the level, or
 *  the reader of what could be read better, and why. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotRead = {
  readonly what: FrontierChannel | "repair";
  readonly why: ChannelUnfilled | ChannelUnreadable | ForeignCode;
};

/** How many of a level's subjects stand in each state by their latest look, over the whole level and not the page,
 *  counting only what the caller may see; subjects nobody looked at are not in it. Counting stops at `TALLY_MAX`
 *  subjects the caller may see, and `bounded` then says so. */
// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
// canon:m3nb22 — A count is a disclosure
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type LookTally = Readonly<Record<LookState, number>> & { readonly bounded: boolean };

/** The most subjects a tally counts. */
export const TALLY_MAX: 10_000 = TALLY_MAXImpl;

/** One page of a level's frontier: the level, when the log was opened, the entries of the part asked, the tally
 *  (`null` at the internet level, where leads are), and what was not read. The entries are of the part asked. */
export type FrontierPage = {
  readonly level: SearchLevel;
  readonly opened: LogOpened;
  readonly entries: LooksPage<FrontierLooked> | LooksPage<FrontierNotLooked>;
  readonly tally: LookTally | null;
  readonly notRead: readonly NotRead[];
};

/** The level is not one of the four search levels. */
export type LevelUnknown = "level_unknown";
/** The part is not one of `FrontierPart`. */
export type PartUnknown = "part_unknown";

/** Takes a level, the part asked, a position (or `null`) and a limit, and answers a page of that level's frontier as
 *  the caller may see it: subjects looked at by their latest look, latest first; subjects not looked at channel by
 *  channel, in the channels' order. At the internet level a lead is a subject, beside addresses looked for there and
 *  each search of a run's. It proposes nothing, fetches nothing and records nothing of who asked. Admits the interface and the
 *  assistant. */
// canon:dwgd18 — The frontier at a level is the latest row for each subject, a view of the log
// canon:9bva5m — Frontier
// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
// canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
// canon:dwbk5b — At the internet level the frontier reads looks on a lead, a run's searches and capture attempts, each only to a viewer who may see why it was made
// canon:x2ecqv — A member's own search, view or read is not an observation
export const readFrontier: Op<
  {
    readonly level: string;
    readonly part: string;
    readonly after: string | null;
    readonly limit: number;
  },
  FrontierPage,
  ArgumentsMalformed | LevelUnknown | PartUnknown | PositionMalformed,
  "look"
> = readFrontierImpl;
