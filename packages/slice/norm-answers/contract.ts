// The contract of `slice/norm-answers`: what the evidence shows of one act of an office and one norm, in one project. It
// holds what members lay before the questions of the norm's one published list (`found/jurisdictions`), what they leave
// out and why, and works out from that, by the fixed steps of `found/rule-questions`, what Civicsmith states; and it
// answers what the norm said on the day of the act. Which act is set beside which norms, on what findings, and what
// follows, are `slice/determinations`'.
//
// The evidence decides whether a norm was followed, and Civicsmith states what the evidence shows. No member and no
// assistant gives, words or changes an outcome or a yes or no, and no act here takes one. Nothing here ranks, scores or
// joins the outcomes of several norms.
//
// Rule: what an answer is held by. Project, event, office, norm and portion (`ActAndNorm`). So one answer is one for
// every determination of that act made in the project, one that takes another's place among them, and nothing is laid
// twice. An event is as its owner reads it today, an office the one read in a corrected one's place (`officeReadAs` of
// `substrate/organisations`), and a portion its parsed path. It needs no determination, and is read on the page of one.
//
// Rule: how a norm reads. Worked out anew at each read, from what counts then; no member need look first, and what is
// noted is only compared with and never answered from.
//
// | What changed | The norm | Told |
// |---|---|---|
// | something was laid, left out or removed; a document that bears on it came, or was tied to the act | is worked out anew | the outcome it had goes to its history, with its days and what changed; `restated` |
// | what puts it in force, makes it bind the office or overrides it, on the act's day | the same: shown not in force, or not to bind, it reads `asked_nothing`; not known, `undetermined` | the same |
// | a release corrects its list | the same, by the new version, in every copy alike | the same |
// | a list ships for a norm that had none | reads by it for the first time, every question not known until something is laid | the same |
// | any of these, and the outcome is the one it had | no history | `answered`, of the first alone |
//
// An outcome is noted by each act here and at the consumer's next firing. One that came and went between two of these was
// never stated by an act, and isn't in the history.
//
// Rule: for whom an answer counts. The outcome is worked out in the eyes of the project: a document counts that is
// limited to no projects (`wholeRestriction` of `kernel/record`), or to some of which this is one; one purged, or
// recorded under another project, doesn't. So it is one outcome, whoever reads, and nobody's joining or leaving moves
// it. A call that may not see a document that counts is told `withheld`, and neither how that question reads, nor the
// outcome of that norm, nor one it had, nor the document's id. What is limited to other projects, or was laid in a
// hidden project, counts for nothing here, and nothing says so. This rule alone says what of one project counts in
// another and what is told of it. One function holds it, and every read, list, refusal, history, feed and statement
// asks that one.
//
// Rule: what was laid.
//
// | A thing laid | Counts | Moved on by | Comes to |
// |---|---|---|---|
// | stands | yes | `leaveOut` | left out, for good, readable with who, when and why; the same may be laid again, as another |
// | its document is held out of use, no longer counts here, or gave way to a copy without the passage | no | the document's release, or its counting here again | stands |
// | its document was expunged or purged, or the act's own words were | no, for good | nothing | its id, its day and that it was removed |
//
// Rule: a removal gives no outcome. While something laid before a question doesn't count by one of the last two rows, the
// question is worked out from what is left and compared with how it read before. Where that is the same, nothing changed.
// Else it is not known (`evidence_removed`): for the second row until the thing counts again, and for the third until a
// document of a kind that counts no less is laid, its copy had after that day. How it read before is kept as a digest under
// a secret of this copy, noted while all that was laid counts and never while something doesn't, so that several
// documents that go together are told as one that goes. Where it can't be compared, as before the first noting or under
// another copy's secret, the question is not known.
//
// Rule: what nobody laid. A document tied to the act that nobody here laid or left out is `unread`, for each question
// whose list names a kind of document it may be, until one or the other is done: it attests the event, or a passage of it
// was laid before the same question, for the same act and norm, in another project of the team, and it counts here.
//
// Rule: how a document is searched. Each unit of its current reading is asked by itself, in the text's order, and an item
// of a record is one unit; then the units are asked joined, each by one line break. A place that is found only so, as an
// amount in a table's cell beside its label, makes the document read in `part`, unless something laid holds it whole; of
// a term, each unit it runs over is an item that names the act. What is found is kept by its place in that reading and
// never in words, so that a read doesn't search again; another reading is searched anew, and until it was, the read
// that meets it searches. A checker cuts a text alike, and finds the same.
//
// Rule: the day of the act. For the outcome, the first and the last day that the event's attestations by documents give, of
// those that count here: every one of them and not the one that governs, since which governs is a member's choice. One
// that rests on no document gives none. Each is a day of the zone of the list's place. The norm is then read on both, and is
// not known where the two differ. What the norm said on the day of the act as it is shown (`NormThen`) is read on the day
// the event gives (`dateGiven` of `substrate/time`), in the team's zone, at both ends where that is less exact, and
// undetermined where they differ or there is none.
//
// Rule: whether it binds, for the outcome. By `binds` of `substrate/norm-binding`: `binds` is a yes; a benchmark is a no
// only by a record which shows that the norm doesn't reach the office; one by a member's declaration alone, and
// undetermined, are not known, with that reason. How the act compares is stated beside it (`compares`).
//
// Rule: asked once. In one call each of these is worked out once and handed on, and again only if anything was written
// since: how the norm stood; what counts; how each question reads; the outcome. What this call may see and what is so are
// two answers, kept apart. What turns on the time of day is not kept, and nothing is kept past its call.
//
// Rule: acts that meet. An act judges first, and in the transaction that writes reads all it rests on again, refusing by
// what it finds.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (`RefusalFact`
// of `kernel/ops`): the `field` at fault, a `size` and its `bound`, a `reason`. A thing hidden from the caller is refused as
// one not held. In what is withheld inside a record, `tellsOfSource`, `thingsSeen` and `gate` of `slice/project-stances` go
// here as in `slice/determinations`.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
import type { PortionPath } from "@civicsmith/found-passages";
import type {
  Asked,
  Needed,
  NotReadCode,
  OutcomeKind,
  QuestionRead,
  Saying,
  ValueRead,
  WordsRead,
  Worked,
} from "@civicsmith/found-rule-questions";
import type { Capturing } from "@civicsmith/intake-capture";
import type { TextKeeping } from "@civicsmith/intake-text";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
  NotASession,
  PositionCode,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { QuestionOpener } from "@civicsmith/slice-citing";
import type { Contents, ContentUnknown, NotCitableNow, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { TeamText } from "@civicsmith/slice-find";
import type { ImportedFindingRef, Importing } from "@civicsmith/slice-import";
import type { Inquiries, PersonUnacknowledged, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { ProjectStances, TextMalformed, TooMany, Wording, WordsGone } from "@civicsmith/slice-project-stances";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { BindingRead, NormBindings } from "@civicsmith/substrate-norm-binding";
import type { InForceAnswer, NormId, Norms, NormUnknown, PortionUnknown } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { EventId, EventUnknown, Time } from "@civicsmith/substrate-time";

// ---- binding ----

/** What norm-answers declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. What
 *  members laid, left out and asked for, what was removed, and each outcome that a norm had, leave with a copy of either
 *  kind, marked with their project; what was noted, the places found in texts, the feed's position and the secret never
 *  do. A purge of a project's records clears them. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export declare const NORM_ANSWERS_PACKAGE: PackageDeclaration<MeaningScope>;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const NORM_ANSWERS_READINGS: OwnerReadings;
/** What of these a search of the team's texts may find (`registerTeamText`): why something was left out. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export declare const NORM_ANSWERS_TEAM_TEXTS: readonly TeamText[];

/** The place a list names, by its profile's id: `shipped`, that profile alone, never the team's active ones joined, with
 *  its calendar, zone and language, and the digest of its canonical JSON as a case carries it, `null` for one not held;
 *  and `corrected`, the days between two for which the team holds a correction of the calendar, over which no outcome is
 *  counted. */
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
export type PlaceGiven = {
  readonly shipped: (place: string) => { readonly place: Jurisdiction; readonly sha256: Sha256Hex } | null;
  readonly corrected: (place: string, from: string, to: string) => readonly string[];
};

/** What norm-answers is given: `view` of the active profiles, by which a norm's list is found; and `whole`, the scheduler's
 *  own call, which sees all, for what is shown to nobody. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type NormAnswersStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly text: TextKeeping;
  readonly capturing: Capturing;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly contribute: ContributeReader;
  readonly joined: JoinedReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly view: () => View;
  readonly place: PlaceGiven;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Norm-answers' handle, for the packages that depend on it. */
export type NormAnswers = Branded<object, "NormAnswers">;
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What norm-answers registers with the scheduler. It reads what moved of the norms, whom they bind, the events, the
 *  documents and their limits, which lists a release shipped or corrected, and which documents went or came to be tied to
 *  an act; works out anew each norm that this may move; and writes the history, the noting and the feed's entry together,
 *  by how things stand in that transaction. It takes a bounded batch a firing, the longest waiting first, writes what it
 *  found before it moves its positions, and asks no AI and no outside host. No read waits for it. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export type NormAnswersConsumer = "norm-answers";

/** Takes what norm-answers is given; registers its consumer; provides every op below; and returns the handle, or refuses.
 *  Called once, at startup. Every op that looks admits a member's session and the assistant. Every authored op admits the
 *  session of a member who holds contribute and has joined the project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
export declare const startNormAnswers: (
  start: NormAnswersStart,
) => Outcome<
  NormAnswers,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;
/** Takes the handle, and returns what norm-answers does over its own tables once a team's copy is put back: the feed goes
 *  on past the last position given, and how each question reads is noted anew. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const normAnswersRebuild: (answers: NormAnswers) => OwnerRebuild;

/** The most of each: things laid before one question, standing; things left out of one; questions asked for one norm; and
 *  the characters of a reason. */
export declare const NORM_ANSWERS_MAX: {
  readonly laid: 40;
  readonly leftOut: 200;
  readonly asked: 20;
  readonly reason: 2000;
};

// ---- the act and the norm ----

/** An act and a norm set beside it, in a project, unchecked: `portion` is `null` for the whole norm. */
// canon:ca7gvc — The act a determination judges is an event
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type ActAndNorm = {
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly norm: string;
  readonly portion: string | null;
};
/** The same as it is read. */
export type ActAndNormRead = {
  readonly project: Id<string>;
  readonly event: EventId;
  readonly office: EntityId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
};
/** What is named as the office is no office: a person, or a body of another kind. */
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type NotAnOffice = "not_an_office";
/** Why an act and a norm are refused: one isn't held, for the call; or the call may not read the project's thinking, which
 *  answers as an event that isn't held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type PairRefused = EventUnknown | EntityUnknown | NotAnOffice | NormUnknown | PortionUnknown;

/** What a norm said on the day of the act (rule: the day of the act): the norm's own answers, an undetermined one with its
 *  reason. Each is `null` where what it turns on is withheld from the call, and nothing else tells of that. `removed` of
 *  either names each letter from which something read that bore on it was removed, on any day the act may have been. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:tnxf4b — The removal of cited material is never silent
export type NormThen = {
  readonly inForce: AsJson<InForceAnswer> | null;
  readonly binds: AsJson<BindingRead> | null;
};
/** The norm was not in force on the act's date, or another overrode the portion then. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export type NormNotInForce = "norm_not_in_force";

// ---- what is stated ----

/** The list a norm is read by: its id, version and digest. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export type ListRef = { readonly list: string; readonly version: number; readonly sha256: Sha256Hex };
/** Why Civicsmith states no outcome of a norm: it has no list (`no_list`); it has one for that citation, tied to
 *  `other_wording` than the text held; the norm's own words are not held, or can't be read now (`words_unread`); another
 *  norm overrode it that day and the list doesn't name that one (`overridden`); or something that counts is `withheld` from
 *  the call. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export type NotStated = "no_list" | "other_wording" | "words_unread" | "overridden" | "withheld";
/** What Civicsmith states of one norm: what was worked out, by which list, the sentences that say why, and the last day that
 *  each record it rests on reaches; or why it states none. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type Shows =
  | {
      readonly by: ListRef;
      readonly worked: AsJson<Worked>;
      readonly sayings: readonly AsJson<Saying>[];
      readonly reaches: readonly { readonly record: string; readonly to: string }[];
    }
  | { readonly none: NotStated };
/** An outcome that a norm had: which, by which version of its list, from when until when, and what then changed: an
 *  `answer`, the `norm`, whom it binds or the act's day, or its `list`. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export type OutcomeHad = {
  readonly outcome: OutcomeKind | null;
  readonly list: Pick<ListRef, "list" | "version"> | null;
  readonly from: Instant;
  readonly until: Instant;
  readonly moved: "answer" | "norm" | "list";
};

/** One norm and one act as they are read. `reads` is the outcome now, `null` where none is stated; `had` are the outcomes
 *  before, the newest first, and none while what counts is withheld; `answers` holds an entry for each question of the list,
 *  in its order; and `asked`, the team's questions that members opened for what is missing. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type NormRead = NormThen & {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly reads: OutcomeKind | null;
  readonly shows: Shows;
  readonly had: readonly OutcomeHad[];
  readonly answers: readonly QuestionShown[];
  readonly asked: readonly { readonly needs: AsJson<Needed>; readonly question: QuestionId }[];
};
/** Takes an act and a norm, and answers what the evidence shows of them, as far as the call may see. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
export declare const readNormAnswers: Op<
  ActAndNorm,
  { readonly norm: NormRead },
  ArgumentsMalformed | PairRefused,
  "look"
>;

// ---- the answers ----

/** The id of one thing laid before a question, opaque. */
export type LaidId = Branded<string, "LaidId">;
/** The id of one act here, opaque. */
export type AnswerActId = Branded<string, "AnswerActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from a
 *  call that a published case alone let in, since they would tell of a source; and the draft's mark. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type AnswerWritten = {
  readonly act: AnswerActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};
/** A question of a norm's list, for one act, unchecked. */
export type QuestionOfNorm = ActAndNorm & { readonly question: string };
/** A document as a member lays it, unchecked: `as`, the kind of the list's that they say it is; `marks`, the pieces that
 *  hold the words such a document must hold; and `dated`, the piece that gives its own day, or `null`. What its copy is
 *  worth is read from the record; and so is whether it was had from the body itself, by the address or the system it was
 *  fetched from and never by what a member said of it. */
export type DocumentAsLaid = {
  readonly document: string;
  readonly as: string;
  readonly marks: readonly PieceAsked[];
  readonly dated: PieceAsked | null;
};
/** What is laid before a question, unchecked: a `passage`, with the piece that gives the day a thing was done, and those
 *  that give a vote's counts, `null` where the list asks for none; a `look` through a record, with the documents that list
 *  its days, the document held for each, and the pieces of the act's own documents that give its terms; or what the
 *  record's `keeper` wrote. For a look the copy itself finds each item in which a term stands (`termStands`), the days
 *  listed, how far each document was read and from which day to which its list reaches; and for a passage, every other
 *  place in a document of one act alone (`standsIn`), and how far it was read. A record that is one file is named in
 *  `listed` and in `held` both. The member names documents and pieces, and is told what was found. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type LaidAsked =
  | {
      readonly lays: "passage" | "keeper";
      readonly of: DocumentAsLaid;
      readonly shows: PieceAsked;
      readonly day: PieceAsked | null;
      readonly votes: {
        readonly inFavor: PieceAsked;
        readonly against: PieceAsked;
        readonly present: PieceAsked | null;
      } | null;
    }
  | {
      readonly lays: "look";
      readonly listed: readonly DocumentAsLaid[];
      readonly held: readonly { readonly day: string; readonly of: DocumentAsLaid }[];
      readonly terms: readonly { readonly term: string; readonly piece: PieceAsked }[];
    };
/** What the program reads in something laid, or why nothing. */
export type ReadsAs =
  { readonly value: AsJson<ValueRead>; readonly day: string | null } | { readonly why: NotReadCode };
/** Something laid as it is read: with it who laid it and when; the mark of the assistant's finding it began as; whose case
 *  brought its document, where another team's did; and what it reads as, `null` for a look, which its question tells of,
 *  and where a document of it is withheld or gone. */
export type LaidShown = {
  readonly laid: LaidId;
  readonly lays: LaidAsked["lays"];
  readonly documents: readonly { readonly document: Id<string> | null; readonly as: string }[];
  readonly pieces: readonly PieceNamed[];
  readonly reads: ReadsAs | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly drafted: DraftMark | null;
  readonly brought: ImportedFindingRef["imported"] | null;
};
/** Why something is left out of a question: it is about `another_act`, which is the member's word; it is no document of the
 *  kind it was laid as, or of any that the question names (`other_kind`); or it `says_nothing` of what is asked. That it is
 *  wrong, or speaks against what the team thinks, is none of them: the list alone says which document counts. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export type LeftOutWhy = "another_act" | "other_kind" | "says_nothing";
/** Something left out of a question, as it is read: what was laid, or the document that nobody laid; why, in the code and
 *  the member's words; what shows it; and `checked`, whether the copy itself found it so. It can't of `another_act`; nor of
 *  the others where the list asks for no words that such a kind holds, or where not every page was read, in words of the
 *  file's own or that a member checked: there it is the member's word alone. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type LeftOut = {
  readonly what: { readonly laid: LaidShown } | { readonly document: Id<string> };
  readonly why: LeftOutWhy;
  readonly checked: boolean;
  readonly says: AnswerWritten;
  readonly shownBy: readonly PieceNamed[];
  readonly by: Actor;
  readonly at: Instant;
};
/** One question of a norm's list as it is read: its key and what it asks; how it reads, `null` where something that counts
 *  is withheld; what was laid, and what was left out; the documents that bear on it by the record and that nobody laid or
 *  left out; and the last day on which something laid was removed for good. A document that the call may not see is no entry
 *  in any of the three, and sets `withheld`. */
export type QuestionShown = {
  readonly question: string;
  readonly asks: string;
  readonly reads: AsJson<QuestionRead> | null;
  readonly laid: readonly LaidShown[];
  readonly leftOut: readonly LeftOut[];
  readonly unread: readonly Id<string>[];
  readonly removed: string | null;
  readonly withheld: boolean;
};

/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | PairRefused;
/** The norm has no list by which it could be read now, or the list has no such question, or one that no document
 *  answers. */
export type NothingAsked = "nothing_asked";
/** What is laid isn't of the form the question takes: a kind of document that the list doesn't name, or a look, a day or a
 *  count where it asks for none, or lacks one. */
export type LaidMalformed = "laid_malformed";
/** The same is laid there already, and stands. */
export type LaidAlready = "laid_already";
/** Why a piece is not taken. */
export type PieceRefused = ContentUnknown | NotCitableNow;

/** Takes a question of a norm and what would be laid before it, and answers what would be read there and what the norm would
 *  then read. `outcome` is `null` where none would be stated, and where something that counts is withheld from the call, so
 *  that nobody learns by trying what such a document says. It writes nothing. */
export declare const readBeforeLaying: Op<
  QuestionOfNorm & { readonly lays: LaidAsked },
  {
    readonly question: AsJson<QuestionRead> | null;
    readonly reads: ReadsAs | null;
    readonly outcome: OutcomeKind | null;
  },
  ArgumentsMalformed | PairRefused | NothingAsked | PieceRefused | LaidMalformed,
  "look"
>;
/** Takes a question of a norm, what is laid before it, and the mark of the assistant's finding it began as or `null`, and
 *  records it as the member's: that it is about this act, and of the kind they say. It says nothing of yes or no. Rung:
 *  reversible. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
// canon:6yerxn — A member takes every act that commits the team
export declare const lay: Op<
  QuestionOfNorm & { readonly lays: LaidAsked; readonly drafted: DraftMark | null },
  { readonly norm: NormRead; readonly laid: LaidId },
  ActRefused | NothingAsked | PieceRefused | LaidMalformed | LaidAlready | TooMany,
  "authored"
>;
/** Nothing of that id stands before the question, or no such document bears on it, for the call; or it was left out
 *  already. */
export type NothingToLeaveOut = "nothing_to_leave_out";
/** It is left out as `other_kind` or `says_nothing`, and the copy finds otherwise: the document holds the words that one of
 *  a kind the question names must hold, or what the question asks stands in it (`readLaid`, `standsIn`). It is laid. */
export type ReadsThere = "reads_there";
/** Words of a member's own say that an office or an official violated, broke or failed to follow a rule (`accusingWords` of
 *  `found/rule-questions`); the refusal names them. They state what happened, or place Civicsmith's own statement. */
// canon:c02xkd — A member's own words never say that an office or an official broke a rule
export type WordsAccuse = "words_accuse";
/** Takes a question of a norm, something laid before it or a document that bears on it, why, and the pieces that show it,
 *  none where nothing does, and leaves it out: it counts no more there, and stays readable with this. Rung: reasoned. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export declare const leaveOut: Op<
  QuestionOfNorm & {
    readonly what: { readonly laid: string } | { readonly document: string };
    readonly why: LeftOutWhy;
    readonly says: Wording;
    readonly shownBy: readonly PieceAsked[];
  },
  { readonly norm: NormRead },
  ActRefused | NothingAsked | NothingToLeaveOut | ReadsThere | WordsAccuse | PieceRefused | TooMany,
  "authored"
>;
/** Nothing is missing there now. */
export type NothingMissing = "nothing_missing";
/** The question named is answered, set aside or divided. It is reopened first, or another is asked. */
export type QuestionNotOpen = "question_not_open";
/** Takes an act and a norm, one thing that the outcome misses, and a question held and open or new words with the persons
 *  in no public role that the member means to name; and ties the question to it, asked in the project in the same commit
 *  where it is new. What it later finds is laid like anything else. Rung: reversible. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export declare const askForMissing: Op<
  ActAndNorm & {
    readonly needs: Needed;
    readonly by: { readonly question: string } | { readonly ask: Wording; readonly acknowledged: readonly string[] };
  },
  { readonly norm: NormRead; readonly question: QuestionId },
  ActRefused | NothingMissing | QuestionUnknown | QuestionNotOpen | PersonUnacknowledged | TooMany,
  "authored"
>;

// ---- for the packages above ----

/** Takes the handle, the call's context, and acts with norms from outside, and returns each as `readNormAnswers` does, or
 *  why it is refused, at once, so that it may be asked within a transaction. What several share, as an act, its day, an
 *  office or a norm, is worked out once. */
export declare const normsRead: (
  answers: NormAnswers,
  ctx: CallContext,
  of: readonly ActAndNorm[],
) => readonly Outcome<NormRead, PairRefused>[];
/** Takes the same of one, and returns what the norm said on the day of the act; or refuses one that is not held or was not
 *  in force then, which a determination can't name. One that doesn't bind the office, or of which that isn't known, is
 *  taken: its outcome says so. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export declare const normNamed: (
  answers: NormAnswers,
  ctx: CallContext,
  of: ActAndNorm,
) => Outcome<NormThen, PairRefused | NormNotInForce>;
/** Takes the handle and an event, and returns the first and the last day on which it may have been, by what the event gives
 *  to the whole record, in the team's zone (rule: the day of the act); or `null` for none. Internal: it applies no sight. */
export declare const daysOfAct: (
  answers: NormAnswers,
  event: Id<string>,
) => { readonly first: string; readonly last: string } | null;

/** What a norm and an act come to, for the project: how it `reads` now, `null` where none is stated; `wasBroken`, whether
 *  it reads or ever read, by its history, that the norm was not followed; and `mark`, opaque and shown to nobody, which in
 *  one copy changes when anything does by which it was worked out, though it is put back. */
export type NormHeld = {
  readonly reads: OutcomeKind | null;
  readonly wasBroken: boolean;
  readonly mark: AnswersMark;
};
/** What stood behind an outcome, opaque. */
export type AnswersMark = Branded<string, "AnswersMark">;
/** Takes the handle, acts with norms, and the context of the call in which it is asked, `null` for none; and returns each
 *  as it stands for the project, or `null` for none held. The context serves only to find again what the call worked out
 *  (rule: asked once). Internal: it applies no sight. */
export declare const normsHeld: (
  answers: NormAnswers,
  of: readonly ActAndNorm[],
  within: CallContext | null,
) => readonly (NormHeld | null)[];

/** Civicsmith's statement of one norm and one act, with all it was worked out from, by the record's own ids: its list; the
 *  place it was read by, with the digest of its profile; the passages that give the act's days (`actShownBy`), and for each
 *  document laid that gives its own day the words that do (`datedBy`), so that a reader can hold both to them (`daysIn` of
 *  `found/rule-questions`); what was worked out; what was left out, of which question; and the last day of each record. No
 *  member's words are in it but those on what was left out, marked as theirs. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing or a case only as Civicsmith's own statement, taken whole from a live determination
// canon:2gfktb — The same recipe over the same inputs gives the same result
export type NormStatement = {
  readonly event: EventId;
  readonly office: EntityId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly by: ListRef;
  readonly place: { readonly profile: string; readonly sha256: Sha256Hex };
  readonly from: Asked<Id<string>>;
  readonly actShownBy: readonly WordsRead<Id<string>>[];
  readonly datedBy: readonly { readonly document: Id<string>; readonly read: WordsRead<Id<string>> }[];
  readonly worked: Worked;
  readonly leftOut: readonly {
    readonly question: string;
    readonly document: Id<string>;
    readonly why: LeftOutWhy;
    readonly checked: boolean;
    readonly says: AnswerWritten;
  }[];
  readonly reaches: readonly { readonly record: string; readonly to: string }[];
};
/** Why there is no statement: no outcome is stated of the norm (`not_stated`); something that counts is `withheld` from the
 *  call; or it can't be published (`not_publishable`). The last is told to a call that may see all that stands in the way,
 *  and any other is told `withheld`. */
export type NoNormStatement = "not_stated" | "withheld" | "not_publishable";
/** Takes the handle, the call's context, an act and a norm, and which documents may go where the statement is to stand,
 *  `null` for a place inside the team; and returns the statement, or why there is none. It answers at once.
 *
 *  With such a reader it is worked out from the documents that may go alone, and is `not_publishable` unless all of this
 *  holds:
 *
 *  - every question of the list reads as it does from all that counts: the same answer, by the same amounts and days and
 *    for the same reasons, though other documents show it;
 *  - the act's first and last day are the same;
 *  - whether the norm was in force, whether it bound the office, what overrode it, and whether each other law of the list was
 *    in force, each read the same by what is stated in documents that may go: an adoption, an imposition, a bound or
 *    a known-through day that stands in one that may not go counts for nothing;
 *  - nothing before a question is unread, or was removed for good;
 *  - each document left out on the member's word alone (`LeftOut.checked`) may go.
 *
 *  So nothing that speaks otherwise is passed over in silence, and no published answer tells that something was removed or
 *  is held back. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export declare const normStatement: (
  answers: NormAnswers,
  ctx: CallContext,
  of: ActAndNorm,
  mayGo: ((document: Id<string>) => boolean) | null,
) => Outcome<{ readonly states: NormStatement; readonly mark: AnswersMark }, PairRefused | NoNormStatement>;

/** Takes the handle, the call's context, a question of a norm and what is proposed to be laid before it, and returns whether
 *  it could be: for a comparison that whoever does the work sends. It is a promise, and writes nothing. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export declare const mayBeLaid: (
  answers: NormAnswers,
  ctx: CallContext,
  of: QuestionOfNorm,
  lays: LaidAsked,
) => Promise<Outcome<true, PairRefused | NothingAsked | PieceRefused | LaidMalformed | LaidAlready>>;

/** A position in the feed of what happened here. Positions only increase. */
export type NormAnswersPosition = Branded<number, "NormAnswersPosition">;
/** Something that happened to an act and a norm: its outcome came to be another (`restated`), with the one it had, or
 *  something was laid, left out, asked for, removed or came to bear on it, and no outcome changed (`answered`). `by` is the
 *  member whose act it was, `null` for none. */
export type NormAnswersChanged = {
  readonly position: NormAnswersPosition;
  readonly of: ActAndNormRead;
  readonly did: "restated" | "answered";
  readonly had: OutcomeKind | null;
  readonly by: Actor | null;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order. Internal: it applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const normAnswersChangedAfter: (
  answers: NormAnswers,
  after: NormAnswersPosition | null,
  limit: number,
) => { readonly changes: readonly NormAnswersChanged[]; readonly next: NormAnswersPosition | null };

// ---- removing what may not be held ----

/** Takes the handle, the call's context and an act's id from outside, and returns what it wrote here on, or `null` for none
 *  such that the call sees; and whether its words are there still. */
export declare const answersWrote: (
  answers: NormAnswers,
  ctx: CallContext,
  act: string,
) => { readonly of: ActAndNormRead; readonly stands: boolean } | null;
/** Takes the handle, a transaction, the call's context, acts and the ground, and removes for good the words that these acts
 *  wrote, on why something was left out, leaving a tombstone; or answers why the store refused. What was left out stays so. It
 *  joins the transaction. `slice/determinations` alone asks it, within its own expunging, which judged the caller and asked
 *  the holds. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const removeAnswers: (
  answers: NormAnswers,
  tx: Transaction,
  ctx: CallContext,
  acts: readonly string[],
  on: { readonly ground: ExpungeGround; readonly hold: HoldAnswer; readonly reason: string },
) => GroundIncomplete | HoldInPlace | HoldUnknown | null;
