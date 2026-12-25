export const file="slice-reevaluation", pkg="slice-reevaluation";
export const head=`// The contract of \`slice/reevaluation\`: what moved under a finding. When something a finding rests on changes, the
// findings it reaches are named, each with why, and a member records that they looked again, which alone closes a cause.
// Whether a cause stands is worked out at each reading; who is told of it, and since when, is kept here.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion, or points a reference
// elsewhere. Each fact is asked of its one holder and judged by nobody again here: what became of a leg and how a
// question reads now, of \`slice/question-reading\`; a conflict and its two sides, of \`slice/contradiction\`; which
// conflicts a published finding doesn't disclose, of \`slice/docket-signing\`. That a cited passage has a newer copy is
// \`slice/citing\`'s to tell, and what a project makes of a moved finding \`slice/projects\`'. It lives in the meaning
// scope.
//
// A question the call may not see answers exactly as one that does not exist, and is in no list and no count. The causes
// on a question are worked out from everything it rests on, whoever asks, and then left out for the call one by one:
// a cause reached only through what the call may not see is not there, standing or closed, and nothing says so. What a
// project concluded is told only to a call that may read that project's thinking, whether it is hidden or not.
//
// Rule: two acts that meet. An act judges all it rests on, and judges it again in the transaction that writes, which
// waits for nothing. So of two members who close one cause the second is refused, and where a thing moves again as its
// cause is closed, the closing stands for the move that was looked at, and the new move is a cause of its own.
//
// Rule: what a refusal tells. What has an id is in the refusal's items; a cause or an act is told as a fact
// (\`RefusalFact\` of \`kernel/ops\`). What a package beneath told of its refusal is passed on whole. Nothing in either
// tells of a thing hidden from the caller.
//
// The bounds of a page and of a text are \`UNDERSTANDING_PAGE_MAX\` and \`TEXT_MAX\` of \`slice/understanding\`.`;

export const comments={"what a finding rests on has moved":`// Every cause: where it is read; what one move of it is, so that a later move is another cause; and which feed has the
// consumer look, "in turn" where none tells. Each ends by itself, unclosed, once what is read no longer says so, but
// \`rests_on_weaker\` and \`weakened\` once the letter is again what it was, or stronger.
//
//   cause                                  read from                               one move is           told by
//   set_aside, reopened, concluded_anew    the leg's conditions (\`chainOf\`)         \`LegMove\`             \`questionsChangedAfter\`
//   out_of_use                             the same                                \`LegMove\`             the same, \`flagged\`
//   gone                                   the same                                \`LegMove\`             the same; \`documentsGone\`;
//                                                                                                        purged: in turn
//   account_withdrawn                      the same                                \`LegMove\`             \`observationsChangedAfter\`
//   norm_superseded                        the same                                \`LegMove\`             \`normsChangedAfter\`
//   obligation_revised, _withdrawn,        the same                                \`LegMove\`             in turn
//     occurrence_moved, underived
//   calculation_stale                      the same, \`stale\`                       \`LegMove\`             \`staleSince\`
//   later_edition, edition_withdrawn,      the same, \`superseded\` for the first    \`LegMove\`             \`movesAfter\`,
//     _withheld, _deleted                                                                                \`importChangesAfter\`
//   acceptance_ended                       the same                                \`LegMove\`             \`importChangesAfter\`
//   document_destroyed                     the edition's stamps, or its            the entry             \`movesAfter\`,
//                                            publisher's moves (\`movesOf\`)                                \`importChangesAfter\`
//   flagged                                the flags on the edition                the flag              \`importChangesAfter\`
//   source_moved, annotated, date_moved,   the events under the record's flag      the event             \`questionsChangedAfter\`,
//     participant_corrected, record_flagged                                                                \`flagged\`
//   rests_on_weaker, weakened              the letters now, against those kept     each fall, counted    whatever moved beneath
//                                            as it was cited, or frozen
//   found_wrong, _unseen                   the marks on the side (\`tensionsOn\`)    candidate, instant    \`contradictionsChangedAfter\`
//   conflict_found, _unseen                \`undisclosedOf\`                         candidate, instant    the same, \`movesAfter\`
//   contested                              the filing (\`readFiling\`)               the filing, each      \`docketMovedAfter\`
//                                                                                    time it contests
//
// The leg's condition \`read_again\` is no cause. All of them are read one step down, over the live basis and every
// accepted version. Of the record's flag, each event is the cause above that tells of the same thing moving in the same
// way, and \`record_flagged\` only where there is none; once every event is a cause that was closed and the flag still
// stands, the newest is \`record_flagged\` again, for else nothing could ever clear it.`};
export const N={}; export const E={};
N.REEVALUATION_PACKAGE={from:"UNDERSTANDING_PACKAGE",why:"each piece declares its own",text:`/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  Everything here is rows and no bundle. The re-evaluations are only ever added to; what the consumer keeps, to find
 *  its way and to say since when, is written over. A purge of a question clears what is kept on it. */
export declare const REEVALUATION_PACKAGE: PackageDeclaration<MeaningScope>;`};
N.REEVALUATION_READINGS={from:"UNDERSTANDING_READINGS",why:"item 556: which tables travel",text:`/** What this package's rows name, for an export. Re-evaluations, the causes they closed, and when each cause was first
 *  met and each fall of a strength counted go with a copy of either kind, so that what was closed stays closed in it.
 *  Which questions rest on what, when each was last looked at, the feeds and how far the consumer has read never leave.
 *  None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export declare const REEVALUATION_READINGS: OwnerReadings;`};
N.Reevaluating={from:"Understanding",why:"each piece has a handle",text:`/** The handle, given by the composition root to the packages that depend on this one. */
export type Reevaluating = Branded<object, "Reevaluating">;`};
N.ReevaluationStart={from:"UnderstandingStart",why:"what this piece reads; no `serves`, since `servesNow` of `slice/inquiry` gives it",text:`/** What this package is given at startup: its store handle; its holds on ops, the record, for reading, the scheduler,
 *  and items, bound with \`REEVALUATION_ITEMS\`; the handles of the packages that say what moved and what it means; the
 *  public docket, by which an edition says how it stands; authority's readers; the kinds of lawful demand; the clock and
 *  the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ReevaluationStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contradictions: Contradictions;
  readonly steps: Steps;
  readonly publication: Publication;
  readonly published: PublicDocket;
  readonly docket: Docket;
  readonly signing: DocketSigning;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly withholding: WithholdingActs;
  readonly norms: Norms;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`};
E.RegistrationRefused={shared:true};
N.startReevaluation={from:"startUnderstanding",why:"divided; its feeds, and what it comes round to in turn (C10)",text:`/** Takes what this package is given; registers its producer of items and its consumer; provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup. Every op that looks admits a
 *  member's session and the assistant; every authored op a session of a member who holds contribute; none admits a
 *  caller with no credential.
 *
 *  **\`reevaluation-moves\`,** its consumer, keeps which things the legs of each question name (\`basesHeld\` of
 *  \`slice/question-reading\`), reads the feeds that the table of causes names, and looks whole at each finding a change
 *  reaches. What no feed tells of it comes round to: it looks whole at each finding once a day, the one looked at
 *  longest ago first. From each look it keeps when it first met a cause, each fall of a strength, and when it looked,
 *  for the items and for \`reevaluations\`; whether a cause stands is worked out at each reading and never taken from
 *  here, but for how many falls there were. Where something under a published finding moved, it reads that finding's
 *  strength again.
 *
 *  It takes a bounded batch a firing, keeps its own position in each feed, writes what it found before it moves that
 *  position, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then by what
 *  work on the question serves (\`servesNow\` of \`slice/inquiry\`). It asks no outside host and no AI, so it costs a team
 *  no more than the reading of its own rows.
 *
 *  **A document expunged** (\`documentsGone\` of \`intake/withholding\`; this package lives in another scope, and is no
 *  forgetter of a document): the consumer removes, on its ground and in the name of the member who expunged it, the
 *  words of every re-evaluation of a cause that the document or a passage of it was the target of, since any may repeat
 *  it, leaving a tombstone for each, written last. From the moment the document is gone nobody is answered any of those
 *  words, since every read asks the record. Where it was confidential and a litigation hold stands by then, the removal
 *  waits for the hold's release. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export declare const startReevaluation: (
  start: ReevaluationStart,
) => Outcome<
  Reevaluating,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;`};
N.reevaluationRebuild={why:"what is done once a team's copy is put back",text:`/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: every finding
 *  is to be looked at whole, and until each was, \`reevaluations\` says so (\`asOf\`); both feeds below go on past the last
 *  position given; and the consumer reads the others from the start. A cause closed before the copy was taken is closed
 *  in it. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export declare const reevaluationRebuild: (reevaluating: Reevaluating) => OwnerRebuild;`};
E.CauseId={why:"C3: a fall is counted, since a reading can't tell it from one before",doc:[["and a later move has another.","and a later move has another. It is made of the question, the code, the thing and the move, never of a leg, a version or a role, so that one move reached by three legs is one cause. For a strength, each fall is counted as `reevaluation-moves` meets it; one that came and went between two of its looks isn't known."]]};
E.Cause={why:"C2, C8, item 606 (`mtb4xp`, `nczwdz661`), what `slice/import` leaves to this package of a document deleted (`document_destroyed`), and conflicts by their one holder (C9)",
 doc:[["What a newer copy of a cited document, or a new reading of it, changes is no cause here: `slice/inquiry` tells whoever cited it, and says it of the leg.","What a newer copy of a cited document, or a new reading of it, changes is no cause here: `slice/citing` tells whoever cited it, and `slice/question-reading` says it of the leg."]],
 raw:[
 [`  /** The question it rests on reads weaker on an axis than when the leg was cited, and a member has acted on that
   *  question since: changed its basis, concluded it again, or recorded a re-evaluation of it. Until one has, what moved
   *  beneath that question is its own to look at first. */`,
  `  /** The question it rests on reads weaker on an axis than when the leg was cited, and no cause by which it may read so
   *  stands on that question which is newer than the last act of a member there on its basis, its conclusion or a
   *  cause. Until then what moved beneath that question is its own to look at first. A cause whose date isn't known
   *  counts as newer until it is closed. Causes that lower no strength, a conflict, a side found wrong, a flag or a
   *  filing, don't count, and the others do whether or not the call may see them, so that this is told to all alike. */`],
 [`  /** The edition cited was withdrawn, an order withholds it or what it says of that finding, or it was deleted for
   *  cause. */`,`  /** The edition cited was withdrawn; an order withholds it, or what it says of that finding; or it was deleted whole,
   *  for a court's order that names it. */`],
 [`  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  | { readonly why: "edition_withdrawn" | "edition_withheld" | "edition_deleted"; readonly cited: number }
`,`  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  | { readonly why: "edition_withdrawn" | "edition_withheld" | "edition_deleted"; readonly cited: number }
  /** A document of the edition cited was destroyed since the leg was written, the team's own edition or another's. The
   *  edition stands, its conclusions unchanged, and the leg counts as before; but that document can no longer be
   *  checked by anybody. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | { readonly why: "document_destroyed"; readonly cited: number }
`],
 [`  /** The finding is published, and its strength on an axis now reads weaker than the edition froze it. Both are
   *  named, and neither is altered. */`,`  /** The finding is published, and its strength on an axis now reads weaker than the edition froze it. Both are
   *  named, and neither is altered. This and the conflicts below are told of the newest edition of each case that has the
   *  finding, unless it was withdrawn or deleted, or an order withholds it or what it says of the finding. */`],
 [`  /** The finding is published, and a conflict it does not disclose was found since: which, where the call may see both
   *  sides;`,`  /** The finding is published, and a conflict was found since that neither the edition nor an entry of its case's docket
   *  discloses (\`undisclosedOf\` of \`slice/docket-signing\`): which, where the call may see both sides;`]]};
E.CauseClosed={why:"F9: a closed cause passes the filter a standing one does",doc:[["It stays closed until what it is about moves again.","It stays closed until what it is about moves again. It is told only to a call that would be told of it standing, and words of a member's in it, as why a side was found wrong, are read where they are kept at each reading, so that once expunged they are here no more."]]};
E.Unread={why:"what can't be read of a published finding is no leg's (C9's `whole`)",docAll:"Something that could not be read, so that whether it moved is undetermined: what a leg names, with the leg; or, of a published finding, what was found or answered since its edition, with the edition.",
 codeAll:`export type Unread =
  | { readonly leg: LegKey; readonly target: AsData<LegTarget> }
  | { readonly edition: EditionRef };`};
E.Reevaluation={why:"the package that tells of newer copies",doc:[["`slice/inquiry` tells of those, and whoever says from this that a finding is unaffected asks it too.","`slice/citing` tells of those, and whoever says from this that a finding is unaffected asks it too."]]};
E.reevaluationOf={why:"what the reading rests on is the head's",doc:[]};
E.reevaluations={why:"C10, `ndbpzm81t`: as of when the list is whole; C12: what a project concluded is read only by whoever may read its thinking",doc:[
 ["A finding here is a question concluded on its own, one published, or one that a project the call may learn of has concluded on. A project it may not learn of is refused as one that names nothing, never answered as one where nothing moved.","A finding here is a question concluded on its own, one published, or one that a project whose thinking the call may read has concluded on. A project named whose thinking it may not read is refused, never answered as one where nothing moved.\n\n`asOf` is as of when the answer is whole: the earliest time at which any finding the call may see was last looked at whole, now where it may see none, and `null` while one was not looked at yet. What a feed tells of (the table of causes) is here sooner. So an empty answer says that nothing had moved then, and no more."]],
 canonAdd:["f0w48t","rmtb4v"],
 codeRep:[["  UnderstandingPage<Reevaluation>,","  UnderstandingPage<Reevaluation> & { readonly asOf: Instant | null },"],["  ArgumentsMalformed | ProjectAbsent | PositionMalformed,","  ArgumentsMalformed | ProjectAbsent | NotAParticipant | NotJoined | PositionMalformed,"]]};
E.CauseUnknown={why:"a cause's id is no record id",doc:[["The items name each.","A fact names each `cause`."]]};
E.recordReevaluation={why:"what becomes of the record's flag (the design's T5)",doc:[["The record's own flag on the question is cleared with the last cause that set it.","The record's own flag on the question is cleared with it once every event under the flag is a cause that was closed, those the member may not see among them; while one is not, theirs are closed and the flag stands for whoever sees that one, as it does where another event came meanwhile."]]};
// ---- told
E.FindingMovedCode={why:"",doc:[]};
E.UNJUDGED_DAYS={why:"what the days run from",doc:[["After how many days a cause nobody closed says that nobody has looked.","After how many days a cause nobody closed says that nobody has looked: from when it moved, or, where that isn't known, from when the consumer first met it."]]};
N.REEVALUATION_ITEMS={from:"UNDERSTANDING_ITEMS",why:"the two kinds of a finding to be looked at again, divided from the other two",text:`/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names only
 *  what whoever reads it may see.
 *
 *  *A finding to be looked at again*, a Noticed item, one for each finding with every cause as an instance, so that
 *  ten moves are one item: to whoever is told of finds on the question (\`slice/steps\`' \`toldOfFinds\`), and to the
 *  member who concluded it on its own, or, where nobody has, asked it; to every member who sees it once that one has
 *  left. Its door is \`recordReevaluation\`. No project sets it aside, since only a recorded re-evaluation clears it;
 *  each member may mute it.
 *
 *  *A published finding to be looked at again*, a Noticed item to the owners of the project that published it, and
 *  to nobody else: it now reads weaker, a conflict was found since, or something it rests on moved. The edition
 *  stays as it was signed. The same door. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:92rbqw — A flag older than the policy age is a surfaced finding
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export declare const REEVALUATION_ITEMS: readonly [
  findingMoved: ItemKind<FindingMovedCode>,
  publishedMoved: ItemKind<FindingMovedCode>,
];`};
// ---- words
N.ReevaluationWordsKept={from:"WordsKept",why:"divided: the texts of this package",text:`/** What a member wrote as they recorded a re-evaluation: the words, with the act that wrote them; by whom and when. */
export type ReevaluationWordsKept = { readonly written: Written; readonly by: Actor; readonly at: Instant };`};
N.reevaluationWords={from:"wordsKept",why:"divided, by the design's name",text:`/** Takes a question, a position (or \`null\`) and a limit, and answers the note of every re-evaluation recorded on it,
 *  newest first, that of a cause the call may not be told of left out, unsaid. By it whoever finds words that may not be
 *  held names the act to expunge. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export declare const reevaluationWords: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<ReevaluationWordsKept>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
>;`};
N.expungeFromReevaluations={from:"expungeWords",why:"divided, by the design's name; the password",text:`/** Takes the acts whose notes are to go, the ground and why; and removes those words for good wherever they show, leaving
 *  that the act was done, by whom and when, and a tombstone. The causes it closed stay closed. While any litigation hold
 *  stands in the team the confidential ground waits, since a question belongs to no project, and the other three go on.
 *  It asks for the password. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export declare const expungeFromReevaluations: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
>;`};
E.causesOn={why:"the handle",codeRep:[["  understanding: Understanding,","  reevaluating: Reevaluating,"]]};
N.ReevaluationPosition={from:"UnderstandingPosition",why:"a feed of its own",text:`/** A position in the feeds below. Positions only increase. */
export type ReevaluationPosition = Branded<number, "ReevaluationPosition">;`};
N.ReevaluationChanged={from:"UnderstandingChanged",why:"divided; what happens here is done on a question and in no project",text:`/** Something that happened here on a question: something under it moved, as the consumer met it;
 *  or a member looked at it again. With by whom, \`null\` for the system, and when. */
export type ReevaluationChanged = {
  readonly position: ReevaluationPosition;
  readonly did: "finding_moved" | "reevaluated";
  readonly question: QuestionId;
  readonly by: Actor | null;
  readonly at: Instant;
};`};
N.reevaluationChangedAfter={from:"understandingChangedAfter",why:"divided",text:`/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns what happened since, in
 *  order: for \`slice/projects\`, whose stance may rest on what moved; for a check held over a finding; and for whoever
 *  counts the weeks in which a member worked on a question. Internal: it applies no sight, and says of no change what
 *  moved, so whoever tells of one asks \`causesOn\` in the reader's own call. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare const reevaluationChangedAfter: (
  reevaluating: Reevaluating,
  after: ReevaluationPosition | null,
  limit: number,
) => { readonly changes: readonly ReevaluationChanged[]; readonly next: ReevaluationPosition | null };`};
N.reevaluationExpungedUnderHold={from:"understandingExpungedUnderHold",why:"divided, with `over`",text:`/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which
 *  tells the hold's placer and the administrators: what an expunged document left among them. \`over\` is what the hold
 *  was asked of, by which its placers are found: \`null\`, any hold in the team. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const reevaluationExpungedUnderHold: (
  reevaluating: Reevaluating,
  after: ReevaluationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ReevaluationPosition;
    readonly over: null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ReevaluationPosition | null;
};`};
const sec=(name,...items)=>({name,items});
export const sections=[
 sec("binding","REEVALUATION_PACKAGE","REEVALUATION_READINGS","Reevaluating","ReevaluationStart","RegistrationRefused","startReevaluation","reevaluationRebuild","ActRefused"),
 sec("what a finding rests on has moved","*what a finding rests on has moved"),
 sec("what members are told","FindingMovedCode","UNJUDGED_DAYS","REEVALUATION_ITEMS"),
 sec("every note kept, and removing what may not be held","ReevaluationWordsKept","reevaluationWords","expungeFromReevaluations"),
 sec("for the packages above","causesOn","ReevaluationPosition","ReevaluationChanged","reevaluationChangedAfter","reevaluationExpungedUnderHold"),
];
