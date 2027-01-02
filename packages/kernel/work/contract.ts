// The contract of `kernel/work`: how a package asks for work that returns a proposal, without knowing who does it.
// A package declares each kind of work it asks for, naming its own op that receives the result; routes register (the
// member's and the assistant's); every request goes to the member's route, a member hands it to the assistant's by
// starting a run, and the route that does the work sends the result to the receiving op through the door, as its own
// caller. Work holds no table and keeps no state that changes after startup:
// a request lives in the route that took it.
//
// Rule: what becomes of a proposal. Each package that receives proposals keeps this for its own:
//
//   it stands   a member's act                 then
//   open        takes it up                    taken up, once and for good
//   open        sets it aside                  set aside, with who, when and why
//   set aside   takes it up                    taken up, as an open one is; that it had been set aside, by whom, when
//                                              and why, stays kept beside who took it up and when
//   set aside   sets it aside                  refused as one not held: the first setting aside stays
//   taken up    either                         refused as one not held
//
// Where a package tells an act for a hidden project to nobody outside it, one stands for each caller as the acts they
// may learn of leave it. Nothing puts one that was set aside back among the open: whoever wants it takes it up. What
// refuses the taking up of an open one refuses this alike, and it is judged anew as it is taken up: what it rests on
// may have changed. Once what it names is out of the caller's sight, or expunged, it is as one not held, a row kept
// of it emptied too; and with an expunging goes the reason, which may quote what went. Of two members who take one up
// at once, the first written holds; that another set it aside a moment before keeps nobody from taking it up. One set
// aside counts for nothing: nothing rests on it, counts it among what is open, or takes its words. One taken up after
// it was set aside is still answered among those set aside, with both acts, to whoever may see all that was proposed;
// nothing counts it as one that is set aside.
//
// Rule: on what a machine's words rest. What a proposal names, cites and chooses goes by that alone, as above. Its free
// words, those that are the AI's own, may draw on anything that its run had read by then, and so may why a member set it
// aside, which may quote them, and which that member themselves is always told. That it was proposed at all, its kind and
// the papers it cites may tell of that too. So one that no member took up is there for a call that may see all of it, and
// for no other:
//
//   of what its run had read      a call is told
//   it may see all                the proposal as it is held
//   something is kept from it     nothing: to it there is none, in a list, a count or an act. Only one that this member set
//                                 aside themselves, or that somebody took up, stays, without the words;
//                                 and of a flag in a document to be covered its place is told (`keptByReads`)
//   nothing is kept from it,      the proposal with a text of nothing in place of the words beside it, and nothing where
//   but something is gone         the words are the proposal
//
// Nothing beside says that words were left out, or that one was. `proposalsTold` alone judges it, by what the package that
// keeps the runs says (`registerRunReads`). What a member took up is theirs and stays, and only somebody who was told the words could take
// them up; of the proposal kept beside it, the words that they changed are still the AI's. Once a document is expunged,
// or a file of it gives way, the free words go for good that any run which had read it proposed (`WordsForgetter`).
//
// A package that receives proposals does five things for it:
//   1. it exports one constant, `FreeWords`, beside the op that proposes: one for each such op, made by `freeWordsOf`; an
//      op that takes no free words has one too, with both lists empty, since its proposals are fenced alike;
//   2. every read that tells a proposal, the list and each other, asks `proposalsTold` with that constant for one answer
//      alone, after its own judging of what the proposal names; a position to read on from is judged likewise, or it
//      would tell that something stands there; so are the acts that take one up and set one aside: what is taken up is
//      what was told, a text of nothing among it, and is kept so (`uptakeKept`), and one that is `null` is refused as one
//      not held;
//   3. it gives its `WordsForgetter` as it starts, which `forgetsWords` of `kernel/passages` makes of what takes its rows'
//      words away;
//   4. its op takes a text of nothing from a machine wherever words stand `beside`: an AI may give no reason, though it is
//      asked for one, and if none could, a text left out would show that something is hidden. A screen says one and the
//      same wherever no reason stands, whoever gave none: "No explanation is shown.";
//   5. the composition root gives the constant with the op as a tool (`free` of `ToolGiven`, `slice/run-kinds`), by which
//      proposals are counted.
// One whose tools give no `free` doesn't do so yet: it still tells such words by what the proposal names alone, and removes
// them only with that.

import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ArgumentShape,
  CallContext,
  ForeignCode,
  Op,
  OpDescription,
  OpName,
  RecordShape,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldAsking,
  HoldInPlace,
  HoldUnknown,
} from "@civicsmith/kernel-store";
import { newDraftId as newDraftIdImpl, parseDraftMark as parseDraftMarkImpl } from "./src/draft.ts";
import {
  openProposalsShape as openProposalsShapeImpl,
  parseAcceptance as parseAcceptanceImpl,
  parseOpenProposalsAsked as parseOpenProposalsAskedImpl,
  parseProposalsAsked as parseProposalsAskedImpl,
  parseProposed as parseProposedImpl,
  parseSettingAside as parseSettingAsideImpl,
  proposedShape as proposedShapeImpl,
} from "./src/envelopes.ts";
import { machineConnectionGrade as machineConnectionGradeImpl } from "./src/grade.ts";
import {
  parseWorkProposalId as parseWorkProposalIdImpl,
  parseWorkRequestId as parseWorkRequestIdImpl,
} from "./src/ids.ts";
import {
  askForWork as askForWorkImpl,
  bindWorkPackage as bindWorkPackageImpl,
  createWork as createWorkImpl,
  isMadeAbout as isMadeAboutImpl,
  leftWordsTakers as leftWordsTakersImpl,
  newProposalId as newProposalIdImpl,
  newRequestId as newRequestIdImpl,
  registerLeftWords as registerLeftWordsImpl,
  registerRoute as registerRouteImpl,
  registerRunQuestions as registerRunQuestionsImpl,
  registerRunReads as registerRunReadsImpl,
  registerWordsForgetter as registerWordsForgetterImpl,
  wordsForgetters as wordsForgettersImpl,
} from "./src/kernel.ts";
import { declareWorkKind as declareWorkKindImpl } from "./src/kinds.ts";
import {
  askedToForget as askedToForgetImpl,
  freeWordsOf as freeWordsOfImpl,
  keptByReads as keptByReadsImpl,
  proposalsTold as proposalsToldImpl,
  uptakeKept as uptakeKeptImpl,
  withoutFreeWords as withoutFreeWordsImpl,
} from "./src/told.ts";
import { judgeUptake as judgeUptakeImpl } from "./src/uptake.ts";

// ---- the work kernel ----

/** The work kernel: every package's kinds of work and the registered routes. Held by the composition root alone,
 *  which binds each asking package to it and registers the routes, all at startup. */
export type WorkKernel = Branded<object, "WorkKernel">;

/** Takes the randomness request and proposal ids are drawn from (given, never drawn directly), and returns a work
 *  kernel with no kind and no route. */
export const createWork: (randomness: { fill(bytes: Uint8Array): void }) => WorkKernel = createWorkImpl;

// ---- requests and proposals ----

/** A request's id, unique among the requests a work kernel has made. Made only by `newRequestId`, `askForWork`
 *  and `parseWorkRequestId`. */
export type WorkRequestId = Branded<string, "WorkRequestId">;

/** A value given as a request id is not one in the form `askForWork` makes. */
export type WorkRequestIdMalformed = "work_request_id_malformed";

/** Takes a value from outside, as a receiving op's parser reads it, and returns it as a request id, or refuses it. */
export const parseWorkRequestId: (value: unknown) => Outcome<WorkRequestId, WorkRequestIdMalformed> =
  parseWorkRequestIdImpl;

/** A proposal's id: opaque, and its own whatever request it answers, so one request may bring several proposals and none
 *  replaces another. Drawn only by `newProposalId`, by the package that receives the proposal, and read back by
 *  `parseWorkProposalId`. */
// canon:3c03sk — Proposal
export type WorkProposalId = Branded<string, "WorkProposalId">;

/** A value given as a proposal's id is not one in the form `newProposalId` makes. */
export type WorkProposalIdMalformed = "work_proposal_id_malformed";

/** Takes a value from outside and returns it as a proposal's id, or refuses it. */
export const parseWorkProposalId: (value: unknown) => Outcome<WorkProposalId, WorkProposalIdMalformed> =
  parseWorkProposalIdImpl;

/** What whoever did the work sends to a kind's receiving op: the request it answers, or `null` where a member started
 *  the run directly and no package asked; and the proposal. Several may answer one request, each sent and held apart.
 *  The receiving op reads who proposed from its call context's class, and holds what it receives apart from the record
 *  until a member's act decides. It does not tell a proposal sent again from a new one: except in a package that holds
 *  one proposal of the same thing, the same content sent twice is held twice, each to be taken up apart, so whoever
 *  sends keeps what it has sent and the ids it was answered, and after a lost answer reads the package's open
 *  proposals before sending again. */
// canon:3c03sk — Proposal
export type Proposed<P extends JsonValue> = { readonly request: WorkRequestId | null; readonly proposal: P };

/** What every receiving op answers, with whatever else it says: the proposal under which what was sent is held. That is
 *  its own new id; or, in a package that holds one proposal of the same thing, the id already held; or `null` where a
 *  member's own act already did what is proposed and nothing is held. */
export type ProposalHeld = { readonly proposal: WorkProposalId | null };

/** A value from outside is not of the shape asked for. */
export type ArgumentsMalformed = "arguments_malformed";

/** Takes what a receiving op was sent, as its parser, and returns the request (which must be stated, `null` for none)
 *  and the proposal, or refuses it. It judges the envelope alone: the proposal is an object as sent, whose content the
 *  receiving op judges before holding it. */
export const parseProposed: <P extends JsonValue>(input: unknown) => Outcome<Proposed<P>, ArgumentsMalformed> =
  parseProposedImpl;

/** Takes the shape of a receiving op's proposal, and returns what the op tells a model of its arguments: the envelope
 *  `parseProposed` reads, about it. */
export const proposedShape: (proposal: ArgumentShape) => RecordShape = proposedShapeImpl;

// ---- the proposals still to be decided ----

/** What is asked of a receiving package's read of its open proposals: those answering one request, or, for `null`,
 *  every one, a proposal of no request included; the proposal to read after (`null` for the start); and the most to
 *  answer. A package whose proposals belong to a project asks for the project beside these. */
export type OpenProposalsAsked = {
  readonly request: string | null;
  readonly after: string | null;
  readonly limit: number;
};

/** What is asked of a receiving package's read of its proposals: as of the open ones; with `aside`, those that members
 *  set aside in place of the open ones, each with its `aside`, one taken up since with `taken` too; and with `about`, 1
 *  to 200 ids of projects and questions, only those made in or for one of these projects, or on one of these questions.
 *  The open ones and those set aside are never answered together, so that what was set aside is always told apart. A
 *  receiving package's one read answers both, and by `about` a project's list of what was set aside is gathered from
 *  all of them. For an id of what the caller may not see it finds nothing, not even one that they see otherwise, or it
 *  would tell what was made there; and it doesn't say so. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProposalsAsked = OpenProposalsAsked & {
  readonly aside?: boolean;
  readonly about?: readonly string[] | null;
};

/** Who set a proposal aside, when, and the reason they gave or `null`. */
export type SetAside = Omit<ProposalSetAside, "proposal">;

/** A proposal as its package's read of proposals answers it: its id, which its acceptance names; the request it
 *  answers, or `null`; what it proposes, as sent; who proposed it; whether it is machine work; and when; of one set
 *  aside alone, `aside`; and of one set aside and taken up since, `taken`, by whom and when. Each receiving package
 *  that holds more than one proposal of a thing offers a look answering these, only to a caller who may see everything
 *  the proposal names: by it a member finds what a request brought, and what was set aside. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type OpenProposal<P extends JsonValue> = {
  readonly id: WorkProposalId;
  readonly request: WorkRequestId | null;
  readonly proposal: P;
  readonly by: CallContext["caller"];
  readonly machine: boolean;
  readonly at: Instant;
  readonly aside?: SetAside;
  readonly taken?: Omit<SetAside, "reason">;
};

/** Takes what a read of open proposals was sent, as its parser, and returns it, or refuses it: ids in the form work
 *  makes, and a limit of 1 to 200. */
export const parseOpenProposalsAsked: (input: unknown) => Outcome<OpenProposalsAsked, ArgumentsMalformed> =
  parseOpenProposalsAskedImpl;

/** Takes what a read of proposals was sent, as its parser, and returns it, `aside` being `false` and `about` `null`
 *  where they were left out; or refuses it, as `parseOpenProposalsAsked` does. That one refuses both, so a package that
 *  answers no proposals set aside is never taken to have none. */
export const parseProposalsAsked: (input: unknown) => Outcome<Required<ProposalsAsked>, ArgumentsMalformed> =
  parseProposalsAskedImpl;

/** What a read of proposals tells a model of its arguments. Of `aside` and `about` it says nothing: what a member
 *  set aside isn't offered to a machine to draw on. */
export const openProposalsShape: RecordShape = openProposalsShapeImpl;

/** How work learns on which question a proposal was made, of the run that sent it: `over` answers the question that the
 *  one run of a caller was over, by the name a proposal is kept under, or `null` for a run over anything else and for a
 *  member; `sees`, whether a call may see a question. Work asks `sees` before it finds anything by a question, and
 *  tells nobody what `over` answered. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunQuestions = {
  readonly over: (by: string) => Id<string> | null;
  readonly sees: (ctx: CallContext, question: Id<string>) => boolean;
};

/** The questions of runs are read already. */
export type RunQuestionsRegistered = "run_questions_registered";

/** Takes the work kernel and how the questions of runs are read, and registers it; there is one, filled by the
 *  composition root at startup. Until it is, a proposal is found by its project alone. */
export const registerRunQuestions: (
  work: WorkKernel,
  questions: RunQuestions,
) => Outcome<true, RunQuestionsRegistered> = registerRunQuestionsImpl;

/** Takes a package's hold, the call's context, by whom a proposal was sent and for which project it is held (or `null`),
 *  and `about` as a read was asked it, and answers whether the proposal is about one of these ids: its project, where the
 *  call sees that; or the question that the run which sent it was over, where the call may see that. For `about` left
 *  out, `null`, it is. Every receiving package asks it here, so that none keeps the question of a run or judges who may
 *  see one; it judges nothing else, and whether the call may see the proposal stays the package's to judge. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const isMadeAbout: (
  hold: WorkHold,
  ctx: CallContext,
  made: { readonly by: string; readonly project: string | null },
  about: readonly string[] | null,
) => boolean = isMadeAboutImpl;

// ---- a machine's free words ----

/** The places in a proposal where its proposer's own words stand (rule: on what a machine's words rest): `whole`, those
 *  without which nothing is proposed, as a question's; `beside`, those that can be left out, as why. A place is the names
 *  of the fields that lead to a text, with points between (`why`, `sentences.*.why`), `*` for each item of a list or each
 *  field of an object. *Free* is every text but one that the package itself holds to the document cited, as a quotation:
 *  that a run read a name somewhere doesn't make it one that the cited document has. An id, a code, a date or a figure is
 *  none. Both empty state that the op takes no free words. */
export type FreeWords = { readonly whole: readonly string[]; readonly beside: readonly string[] };

/** Every place in a proposal where some text may stand, by its type: a field added to it is a place more. A code, an id and
 *  a date are texts too, since a machine may send any text there. A passage is one place, and so is a value of any JSON;
 *  and so is each of `Ends`, all of which is free words. */
export type TextPlaces<P, Ends extends string = never, At extends string = ""> = At extends Ends
  ? At
  : [JsonValue] extends [P]
    ? At
    : P extends string
      ? At
      : P extends number | boolean | null | undefined
        ? never
        : P extends readonly (infer Item)[]
          ? TextPlaces<Item, Ends, `${At}.*`>
          : P extends { readonly document: unknown; readonly extent: unknown }
            ? At
            : {
                [K in keyof P & string]-?: TextPlaces<
                  P[K],
                  Ends,
                  `${At extends "" ? "" : `${At}.`}${string extends K ? "*" : K}`
                >;
              }[keyof P & string];

/** Takes, for every place in what an op's proposals may say where a text may stand, whether a machine's words there are free
 *  (`whole` or `beside`), or `null` where the package holds the text: to the document cited, to what the record holds, to a
 *  closed list or a form; or refuses it from a machine. Returns the op's constant. A place left out doesn't compile, so a
 *  field added later is judged before any machine sends it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const freeWordsOf: <P, Ends extends string = never>(
  texts: {
    readonly [Place in TextPlaces<P, Ends>]: Place extends Ends ? "whole" : keyof FreeWords | null;
  },
) => FreeWords = freeWordsOfImpl;

/** What a proposal was made by, as its package keeps it: the name of the call that sent it, or the id of the run where that
 *  is kept in its place; whether that was a machine; and when it was held, to the millisecond. An `OpenProposal` is one. */
export type MadeBy = { readonly by: string; readonly machine: boolean; readonly at: Instant };

/** How work learns what a machine's words rest on: takes a call's context, and returns what answers, for one answer to that
 *  call, how all that the run of that name had read by an instant, and what the run is over, stands to it:
 *  - `true`: it may see all of it.
 *  - `"gone"`: nothing of it is kept from the call, but something is there for nobody any more, as a paper expunged is that
 *    it could see. It is answered only to a call that may know of that, since it tells that something went.
 *  - `false`: something of it is kept from the call, whatever else is gone; or nothing is known of the run. */
export type RunReads = {
  readonly seen: (ctx: CallContext) => (made: Pick<MadeBy, "by" | "at">) => boolean | "gone";
  /** Whether the call sees what the run of that name is over, also where what it had read isn't known; `false` where there
   *  is no such run. Left out, it is `false` of every run. */
  readonly overSeen?: (ctx: CallContext) => (by: string) => boolean;
};
/** What runs read is asked of somebody already. */
export type RunReadsRegistered = "run_reads_registered";
/** Takes the work kernel and how it is read what runs had read, and registers it; there is one, filled by the composition
 *  root at startup. Until it is, nothing is known of any run: no open proposal of a machine's is told, but to the system's
 *  own calls, and no free word of one. */
export const registerRunReads: (work: WorkKernel, reads: RunReads) => Outcome<true, RunReadsRegistered> =
  registerRunReadsImpl;

/** Takes a package's hold, the call's context and where the free words of one op's proposals stand, and returns what tells
 *  each proposal of one answer: made anew for the next, and before anything is waited for, since it asks of a run once.
 *  Given by what a proposal was made and what holds it, as an `OpenProposal` or any object with its `proposal` and, once
 *  it was set aside, its `aside`, it answers what the call is to be told of it. A member's, and one whose run's reads the
 *  call may all see: the very same. One of whose run's reads something is kept from the call: `null`, unless a member took
 *  it up or this caller set it aside. To the system's own calls (`scheduler`) nothing is kept from, so a run of which
 *  nothing is known takes only the words. Any other that has no free words: the very same, but with `null` for why another
 *  set it aside where something is kept from the call. Any other: `null` where
 *  something stands at a place of `whole`; else the same with a text of nothing at each place of `beside`, and with `null`
 *  for why another set it aside. A place that isn't there, or holds `null`, is passed over; one that holds no text is a
 *  defect of the constant, and throws. It judges nothing else: whether the call may see what the proposal names stays the
 *  package's to judge. Of one that a member took up it is given how (`taken`), or it would count as open: what they took
 *  as proposed, and at each place what they left as it was, is theirs and is told as it is held; what they changed is
 *  judged. Why it had been set aside before is judged whichever way it was taken up.
 *
 *  A run that is told the words of another by it has read what those rest on, and what it proposes then rests on that
 *  too: that is kept by the package that keeps the runs, and no package here does anything for it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const proposalsTold: (
  hold: WorkHold,
  ctx: CallContext,
  free: FreeWords,
) => <T extends { readonly proposal: JsonValue; readonly aside?: SetAside | null }>(
  made: MadeBy,
  held: T,
  taken?: Uptake<JsonValue> | null,
) => T | null = proposalsToldImpl;

/** Takes a package's hold and the call's context, and returns what says of a proposal that `proposalsTold` keeps from the
 *  call whether that is only for what its run had read: a machine's, of a run over something that the call sees. It is
 *  for the one thing that may be told of such a proposal though no member took it up, where somebody could be hurt by not
 *  knowing of it: the place of a flag in a document to be covered (`redactionsOf` of `intake/withholding`). */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const keptByReads: (hold: WorkHold, ctx: CallContext) => (made: MadeBy) => boolean = keptByReadsImpl;

/** Takes a proposal as it is held, as `proposalsTold` told it to the member who takes it up, and how they do, and returns
 *  what the package keeps of that: the same; but of one taken as proposed by a member who wasn't told all its words, an
 *  edit whose content is what they were told. Kept as proposed, words that they never saw would count as theirs, be told
 *  to everybody and outlive what they rest on. A package that tells how one was taken up tells such an edit as taken as
 *  proposed, to a call whose telling of the proposal is that content: else the edit would tell that words were hidden. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const uptakeKept: <P extends JsonValue>(held: P, told: P, taken: Uptake<P>) => Uptake<P> = uptakeKeptImpl;

/** Takes where the free words of an op's proposals stand, a proposal, and how a member took it up (`null`, or left out,
 *  while none did), and returns what is left of it once the AI's words are gone: the very same where it says nothing at
 *  those places, or a member made all that it says there their own, as `proposalsTold` has it; with a text of nothing at
 *  each place of `beside`; or `null` where something stands at a place of `whole`. For a package's `WordsForgetter`. */
// canon:2fvj3r — Expunging
export const withoutFreeWords: <P extends JsonValue>(
  free: FreeWords,
  proposal: P,
  taken?: Uptake<P> | null,
) => P | null = withoutFreeWordsImpl;

/** What a package gives to remove for good the free words of what one run proposed: takes by whom it was proposed, as
 *  `MadeBy` has it, and from when on, with the ground and the member of the expunging that this follows, and the document
 *  expunged, whose way the words go; and answers whether anything went, or by what it was kept.
 *
 *  Of each proposal by that name held at that instant or later, by the package's own `expunge`, tombstones in their
 *  place: of one still open, the words beside, or all of it where they are the proposal; of one set aside the same, and
 *  why it was, while by whom and when stay; of one taken up, what is kept of the AI's own text beside what the member
 *  made, which itself stays. It asks the hold of its own rows by `askedToForget`, and tells of what went on
 *  under one as of any expunging of its own. It is asked again after a stop, after a hold and for another document, and
 *  then finds nothing where it was before; and it is asked once for each name by which the run may be kept, so it answers
 *  `false` for one that names nothing here. What goes because the document that a proposal cites is expunged stays the
 *  package's own to find, as before. */
// canon:2fvj3r — Expunging
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type WordsForgetter = (
  of: { readonly by: string; readonly from: Instant },
  on: { readonly ground: ExpungeGround; readonly by: Actor; readonly follows?: Id<string> },
) => Promise<Outcome<boolean, GroundIncomplete | HoldInPlace | HoldUnknown>>;
/** Takes what a `WordsForgetter` is given of an expunging, and what its rows are of, the whole store where that is left
 *  out, and returns what it asks `askHoldOf` of `kernel/store` with: by the document that it `follows` the words go for
 *  good where that did, and else, while a hold stands, into a locked copy that is found by that document. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedToForget: (on: Parameters<WordsForgetter>[1], over?: HoldAsking["over"]) => HoldAsking =
  askedToForgetImpl;
/** That package gave one already. */
export type WordsForgetterRegistered = "words_forgetter_registered";
/** Takes a package's hold and what removes its words, and registers it; there is one for each package, given as it
 *  starts. */
export const registerWordsForgetter: (
  hold: WorkHold,
  forget: WordsForgetter,
) => Outcome<true, WordsForgetterRegistered> = registerWordsForgetterImpl;
/** Takes the work kernel and returns every forgetter with the package it is of, for the package that keeps what runs
 *  read, which alone knows which runs had read a document. */
export const wordsForgetters: (
  work: WorkKernel,
) => readonly { readonly owner: OpDescription["owner"]; readonly forget: WordsForgetter }[] = wordsForgettersImpl;

/** What a package gives to take for good what a hold kept of an AI's words, where a member who isn't told them removed
 *  their own words above them: takes the answer for the whole team, by which no hold stands, and how many to take at
 *  most, and answers how many it took. In one transaction of its own, by its own `expunge`, for confidentiality, in the
 *  name of the member whose act left them where that is known; it tells of it in no history. It awaits nothing, since
 *  the answer is spent as the turn ends, and answers 0 once nothing is left. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type LeftWordsTaker = (hold: HoldAnswer, most: number) => number;
/** That package gave one already. */
export type LeftWordsRegistered = "left_words_registered";
/** Takes a package's hold and what takes such words, and registers it; there is one for each package, given as it starts. */
export const registerLeftWords: (hold: WorkHold, take: LeftWordsTaker) => Outcome<true, LeftWordsRegistered> =
  registerLeftWordsImpl;
/** Takes the work kernel and returns every taker with the package it is of, for the package that keeps the holds, which
 *  alone knows when the last one ended. */
export const leftWordsTakers: (
  work: WorkKernel,
) => readonly { readonly owner: OpDescription["owner"]; readonly take: LeftWordsTaker }[] = leftWordsTakersImpl;

// ---- kinds of work ----

/** A kind of work's name: lower-case words of `[a-z0-9]` joined by underscores, unique among every package's kinds. */
export type WorkKindName = Branded<string, "WorkKindName">;

declare const workTypes: unique symbol;

/** A kind of work a package asks for: its name; the op of the asking package that receives what comes back, which
 *  proposes and never authors; whether accepting its proposal would make a member vouch for a legal or authored
 *  statement; and the types of what is asked (`Q`) and of the proposal (`P`), both JSON, since the proposal crosses
 *  the door. Made only by `declareWorkKind`; the owner declares it once, as an item of its own contract. */
export type WorkKind<Q extends JsonValue, P extends JsonValue> = Branded<
  {
    readonly name: WorkKindName;
    readonly receiver: OpDescription;
    readonly vouches: boolean;
    readonly [workTypes]: { readonly ask: Q; readonly proposal: P };
  },
  "WorkKind"
>;

/** The name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type WorkKindMalformed = "work_kind_malformed";

/** The receiving op does not admit both the member's class and the assistant's, through which the route that did the
 *  work sends the result. */
export type WorkReceiverClosed = "work_receiver_closed";

/** Takes a kind's name, the op that receives its results (an op that proposes, taking `Proposed` and answering
 *  `ProposalHeld`) and whether accepting its proposal vouches, and returns the kind, or refuses it. The declaring
 *  package states both types, as `declareWorkKind<Q, P>(…)`: what is asked appears in no argument. Pure: it registers
 *  nothing. An authored op cannot be named as a receiver, so an authored act is never routed. */
export const declareWorkKind: <Q extends JsonValue, P extends JsonValue>(
  name: string,
  receiver: Op<Proposed<P>, JsonValue & ProposalHeld, string, "propose">,
  vouches: boolean,
) => Outcome<WorkKind<Q, P>, WorkKindMalformed | WorkReceiverClosed> = declareWorkKindImpl;

// ---- an asking package's hold ----

/** A package's hold on the work kernel: through it the package asks for work of its own kinds, and draws the ids of its
 *  requests and of the proposals it receives. Held by that package alone. */
export type WorkHold = Branded<object, "WorkHold">;

/** A package of that name is already bound to the work kernel. */
export type WorkPackageBound = "work_package_bound";
/** A kind's receiving op belongs to another package than the one binding it. */
export type WorkKindNotOwned = "work_kind_not_owned";
/** Another kind already holds the name; the detail names its owner. */
export type WorkKindTaken = "work_kind_taken";

/** Takes the work kernel, the asking package's name and the kinds of work it asks for, and returns its hold, or
 *  refuses. Called once per package by the composition root, at startup, which alone holds the work kernel; the hold
 *  is then the package's alone. */
export const bindWorkPackage: (
  work: WorkKernel,
  owner: OpDescription["owner"],
  kinds: readonly WorkKind<JsonValue, JsonValue>[],
) => Outcome<
  WorkHold,
  WorkPackageBound | WorkKindNotOwned | WorkKindTaken,
  { readonly heldBy?: OpDescription["owner"] }
> = bindWorkPackageImpl;

/** Takes a package's hold and returns a new proposal's id, for the package to hold a proposal it has judged under. */
export const newProposalId: (hold: WorkHold) => WorkProposalId = newProposalIdImpl;

/** Takes a package's hold and returns a new request's id, for a package that keeps something by a request, such as who
 *  asked: it keeps its row by the id in a transaction of its own, and then asks with the id (`askForWork`), so no
 *  request stands without its row. An id is drawn for one request and asked with once: work keeps no request, so it
 *  can't tell a second. Where `askForWork` refuses, no route has kept the request, and the package takes its row back.
 *  Where it throws, the row stays: but for the defects it names, which reach no route, whether a route has the request
 *  isn't known. The row stays too where the program stops before `askForWork` answers, or after it refused and before
 *  the row is taken back. So a row may stand whose request nobody has, and which no proposal ever answers. */
export const newRequestId: (hold: WorkHold) => WorkRequestId = newRequestIdImpl;

// ---- routes ----

/** The route by which a member does the work, through the interface. Always present, and every request goes to it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type MemberRoute = "member";
/** The route by which the assistant does the work, in a run a member's own act started: it takes a request only in that
 *  member's call, in which they hand it over or record a reply to an action, and only while the team has the assistant
 *  enabled, which it reads from the team's durable setting at each request. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type AssistantRoute = "assistant";

/** Who may do the work a request asks for. */
export type RouteKind = MemberRoute | AssistantRoute;

/** A request as a route receives it: its id; its kind; the op its result goes to; what is asked; and the bundle it
 *  concerns, or `null`. Plain data, which the route may keep durably. */
export type WorkRequest = {
  readonly id: WorkRequestId;
  readonly kind: WorkKindName;
  readonly receiver: OpName;
  readonly ask: JsonValue;
  readonly subject: Id<string> | null;
};

/** The call is no member's act: its class is not the interface's, or it was made for a member who is away. Only a
 *  member's act starts a run. */
export type RunNotMembers = "run_not_members";
/** No assistant's route is registered. */
export type AssistantAbsent = "assistant_absent";

/** How a member hands a request the member's route keeps to the assistant: takes the context of the member's call that
 *  starts the run and the request, and gives the request, with that context, to the assistant's route; or refuses with
 *  work's code or the assistant's route's own. The member's route is given it once, when it is registered, so a
 *  request kept durably is handed over after a restart as before it; it is the only way a request reaches the
 *  assistant's route. A request not in the form `askForWork` makes, of a bound kind and for its receiving op, is a
 *  defect. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type HandOver = (
  ctx: CallContext,
  request: WorkRequest,
) => Promise<Outcome<true, RunNotMembers | AssistantAbsent | ForeignCode>>;

/** A route as its package offers it: which route it is, and how it takes a request. `take` is given the context of the
 *  call that hands it the request, valid for that call only, from which the route records whom it works for; it keeps
 *  the request until the work is done, or refuses it with one of its own package's codes, as the assistant's route
 *  does while the team has the assistant disabled. The member's route also takes, in `registered`, the hand-over to the
 *  assistant, called once as the route is registered and before any request; it only keeps the hand-over, for its life,
 *  and starts no work. Later work runs in calls of the route's own. */
export type Route =
  | {
      readonly route: MemberRoute;
      readonly registered: (handOver: HandOver) => void;
      readonly take: (ctx: CallContext, request: WorkRequest) => Promise<Outcome<true, ForeignCode>>;
    }
  | {
      readonly route: AssistantRoute;
      readonly take: (ctx: CallContext, request: WorkRequest) => Promise<Outcome<true, ForeignCode>>;
    };

/** A route of that kind is already registered. */
export type RouteRegistered = "route_registered";

/** Takes the work kernel and a route its package offers, and registers it, giving the member's route its hand-over, or
 *  refuses while one of its kind is registered, giving it nothing. A route missing one of its functions, or whose
 *  `registered` throws or answers a promise, is a defect: it throws, the route is not registered, and a hand-over it
 *  was given hands nothing over. Called by the composition root at startup; a route is never withdrawn, and whether it
 *  takes work is its own, read from durable state. */
export const registerRoute: (work: WorkKernel, route: Route) => Outcome<true, RouteRegistered> = registerRouteImpl;

// ---- asking ----

/** The kind is not one of the asking package's own. */
export type KindNotAsked = "kind_not_asked";
/** No member's route is registered to take the request. */
export type RouteAbsent = "route_absent";

/** Takes a package's hold, the call's context, one of its kinds, what is asked, the bundle it concerns (or `null`)
 *  and, where the package drew it first, the request's id (`newRequestId`; left out, work draws one), and hands the
 *  request, with the call's context, to the member's route, whether or not the assistant's is registered, returning the
 *  request's id; or refuses with work's code or the route's own. The asking package is not told who will do the work,
 *  and receives the result only through its receiving op. A context made for a member who is away only reads, and a
 *  request is kept: asking under one is a defect of the asking package, and throws, reaching no route; so is asking
 *  with an id not in the form `newRequestId` makes. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const askForWork: <Q extends JsonValue, P extends JsonValue>(
  hold: WorkHold,
  ctx: CallContext,
  kind: WorkKind<Q, P>,
  ask: Q,
  subject: Id<string> | null,
  request?: WorkRequestId,
) => Promise<Outcome<{ readonly request: WorkRequestId }, KindNotAsked | RouteAbsent | ForeignCode>> = askForWorkImpl;

// ---- taking a proposal up ----

/** The member took the proposal up as proposed. */
export type AsProposed = { readonly uptake: "as_proposed" };
/** The member took the proposal up with their edits; the content is theirs as edited. */
export type Edited<P extends JsonValue> = { readonly uptake: "edited"; readonly content: P };
/** The member wrote their own in place of the proposal. */
export type OwnWords<P extends JsonValue> = { readonly uptake: "own_words"; readonly content: P };

/** How a member took a proposal up, which the record keeps. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type Uptake<P extends JsonValue> = AsProposed | Edited<P> | OwnWords<P>;

/** The accepting act's arguments, the same for every kind of proposal: the proposal taken up, and how. It is one shape,
 *  not one op: each package that receives a kind of proposal offers its own authored accepting op that takes these
 *  arguments, asks `judgeUptake` for its kind, writes in its own scope and records the uptake. What becomes of a
 *  proposal is told above (rule), and only a member who may see everything it names decides: any other is refused as
 *  one not held. One set aside is taken up by this same act. One that a hidden project took up or set aside stays open
 *  to everybody who may not learn of it, where the receiving package's contract says so, since closing it would tell of
 *  the project: it is then decided once more, by those outside. An op of a project's scope takes the project beside
 *  these, since the proposal's id does not tell it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type Acceptance<P extends JsonValue> = { readonly proposal: WorkProposalId; readonly taken: Uptake<P> };

/** Takes what an accepting op was sent, as its parser, and returns the proposal's id and how it is taken up, or refuses
 *  it. It judges the envelope alone: content written or edited is an object as sent, which the accepting op judges. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const parseAcceptance: <P extends JsonValue>(input: unknown) => Outcome<Acceptance<P>, ArgumentsMalformed> =
  parseAcceptanceImpl;

/** The kind vouches, and the member did not write their own words. */
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
export type OwnWordsRequired = "own_words_required";

/** Takes a kind and how its proposal is being taken up, and returns the uptake, or refuses one that would have a
 *  member vouch for words not their own. Pure. Every accepting act asks it before it writes. Where a proposal may only
 *  be agreed to as it stands, as a proposed determination may, its package refuses the other two itself. */
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
export const judgeUptake: <Q extends JsonValue, P extends JsonValue>(
  kind: WorkKind<Q, P>,
  taken: Uptake<P>,
) => Outcome<Uptake<P>, OwnWordsRequired> = judgeUptakeImpl;

// ---- setting a proposal aside ----

/** The arguments of the act by which a member sets a proposal aside without taking it up, the same for every kind of
 *  proposal: the proposal, and why in the member's own words, `null` stating that they give no reason. It is one shape,
 *  not one op, as the accepting act is: each package that receives a kind of proposal offers its own authored op that
 *  takes these arguments and answers `ProposalSetAside`, admitted to a member's session alone, never to the assistant.
 *  It writes nothing the proposal proposes, asks no `judgeUptake`, since the member vouches for nothing, and refuses a
 *  proposal not held, already taken up or set aside, or naming what the caller may not see, all alike. A proposal set
 *  aside is no longer open. It is kept and still counts among what was proposed; it stands apart in the package's read
 *  (`ProposalsAsked`) for every caller who may see what it names; and it may be taken up later (rule: what becomes of a
 *  proposal). What is proposed again is a new proposal. An op of a project's scope takes the project beside these, as
 *  the accepting act does. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type SettingAside = { readonly proposal: WorkProposalId; readonly reason: string | null };

/** What the record keeps of a proposal set aside, beside the proposal, and what the act answers: the proposal, the
 *  member who set it aside, when, and the reason they gave or `null`. The reason may quote what was proposed, so it is
 *  shown only to a caller who may see everything the proposal names, and all that a machine's words rest on (rule); to
 *  whoever gave it, by the first alone. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export type ProposalSetAside = {
  readonly proposal: WorkProposalId;
  readonly by: CallContext["caller"];
  readonly at: Instant;
  readonly reason: string | null;
};

/** Takes what an op that sets a proposal aside was sent, as its parser, and returns the proposal's id and the reason,
 *  or refuses it. A reason is text of 1 to 2,000 characters (Unicode code points) once the space around it is dropped,
 *  returned without that space and in Unicode's composed form (NFC). One that shows nothing, being only spaces, controls
 *  and invisible marks, is refused, as is one that holds half of a surrogate pair, and one left out is refused, never
 *  read as `null`. */
export const parseSettingAside: (input: unknown) => Outcome<SettingAside, ArgumentsMalformed> = parseSettingAsideImpl;

// ---- text that began as a machine's draft ----

/** A machine draft's id. Made only by `newDraftId` and `parseDraftMark`. */
export type DraftId = Branded<string, "DraftId">;

/** Takes randomness (given, never drawn directly) and returns a new draft's id: called by the package whose machine
 *  writes the draft, which gives the id with the text. */
export const newDraftId: (randomness: { fill(bytes: Uint8Array): void }) => DraftId = newDraftIdImpl;

/** The mark a text carries where it began as a machine's draft: the draft, and whether a member edited it before it was
 *  kept. For a draft placed in a field a member then saves; a held proposal's taking up is its `Uptake`. Every package
 *  that keeps text a machine may have drafted keeps this mark, or `null`, beside the text. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type DraftMark = { readonly draft: DraftId; readonly edited: boolean };

/** A mark is missing, or not a draft's id with whether the text was edited. */
export type DraftMarkMalformed = "draft_mark_malformed";

/** Takes the mark sent beside a text and returns it, `null` stating that the text began as no machine's draft; or
 *  refuses it. A mark left out is refused, never read as `null`. It judges the shape alone: that the draft exists, and
 *  that the text differs from it, is for whoever can read the draft. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const parseDraftMark: (value: unknown) => Outcome<DraftMark | null, DraftMarkMalformed> = parseDraftMarkImpl;

// ---- the grade a machine-proposed connection carries ----

/** The source's own link joins two captured documents. */
export type SourceLink = "source_link";
/** The same identifier is in both captures. */
export type SharedIdentifier = "shared_identifier";
/** Only a name or a date is shared. */
export type SharedNameOrDate = "shared_name_or_date";
/** The record cannot ground the connection. */
export type Ungrounded = "ungrounded";

/** How the link a machine proposes is established. */
export type LinkEstablished = SourceLink | SharedIdentifier | SharedNameOrDate | Ungrounded;

/** The grade a machine-proposed connection carries: A or B; C, plausible and flagged for a member to confirm; or none,
 *  held as a hunch, ungraded and labeled. Never D. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
export type MachineConnectionGrade =
  | { readonly grade: "A" }
  | { readonly grade: "B" }
  | { readonly grade: "C"; readonly confirm: true }
  | { readonly grade: null; readonly hunch: true };

/** Takes how a machine-proposed link is established and whether what is proposed is a reading, and returns the grade
 *  it carries: the grade the record earns, never more, and never A for a reading. Pure. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
export const machineConnectionGrade: (established: LinkEstablished, reading: boolean) => MachineConnectionGrade =
  machineConnectionGradeImpl;
