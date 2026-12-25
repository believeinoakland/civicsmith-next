from lib import *
titles.update(fresh(['kx7enk','21ce86','q97db6','m6s7s4','0ww3af','98qhc1','fsz981']))
s=Src(S+'/source.ts')
def H(n): return re.sub(r'\bdeterminations: Determinations,','successes: Successes,',s[n]).replace('DeterminationActId','SuccessActId')
def body(n):  # the declaration without its comment and canon lines
    x=H(n); return re.sub(r'^/\*\*(?:.|\n)*?\*/\n','',x)
def lines(n): return ''.join(l+'\n' for l in H(n).split('\n') if l.startswith('// canon:'))
def decl(n):
    x=H(n); m=re.search(r'^export ',x,re.M); return x[m.start():]
o=head('''
The contract of `slice/success-records`: what changed for the better, and what goes from a team's determinations into a
case. A success record says of one matter what changed and when, on evidence, and what brought it about only on evidence
other than the team's own act. A member may carry a success, a harm that was put right or a cure into a case's next
edition, where it waits until an edition states it. And here a case is given what the team determined, and what came of
it, in the case's own form.

It judges no act of an office: determinations, the harm of a breach and its cures are `slice/determinations`', read
through its contract. A success record is no consequence, needs no determination and rates nothing. A case is composed
and checked by `slice/case-checks`, prepared by `slice/case-preparation` and signed by `slice/case-signing`. It lives in
the meaning scope. No record is ever edited: a later one takes its place, with a reason, and the earlier stays readable.

Rule: who sees a record. Each record here names the project it was made in. `gate` of `slice/project-stances` alone says
who reads that project's thinking, how far a published case opened it, and who may act in it. To a call it lets in as
`part` or `sees`, every look is open, and an act where the gate lets the member act; to one let in as `opened`, looks
alone, and what would tell of a source is withheld (`tellsOfSource`). To any other a record answers exactly as one that
does not exist, and no list, refusal or case turns on it.

Rule: what is withheld. Whoever sees a record and may not see something it names (`thingsSeen` of
`slice/project-stances`) is told by `withheld` that something is, and not what or how many. Where one thing is named it
reads `null`, and one of a list is left out.

Rule: an outcome carried. It waits for the case's next edition, and is not lost while no edition states it.

| It | Moved by | Comes to |
|---|---|---|
| waits | `withdrawCarried` | withdrawn |
| waits, or was withdrawn | an edition that states it (`outcomesPublished`) | published, at that edition |
| is published | the same edition told again | no change |

Whether one that waits holds is worked out at each read by the one function by which `carryOutcome` refuses, and is kept
nowhere. A harm put right keeps which statement it was carried on, and holds while that is the latest on the part. Once
published, the same outcome may be carried again.

Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that writes
reads again, without waiting, all it rests on, and refuses by what it then finds. None writes back words expunged
meanwhile.

Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (`RefusalFact`
of `kernel/ops`): the `field` at fault, a `size` and its `bound`. What a package beneath told of its own refusal is
passed on whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.
''')
o+='''
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { ArgumentsMalformed, CapabilityMissing, ContributeReader, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps, StandingCheckMismatch } from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { Actor, Clock, ExpungeGround, GroundIncomplete, HoldInPlace, HoldUnknown, MeaningScope, OwnerReadings, OwnerRebuild, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { DeterminationsForCases } from "@civicsmith/slice-case-checks";
import type { Contents } from "@civicsmith/slice-content";
import type {
  AlreadyRevised, ConsequenceId, ConsequenceUnknown, CureUnknown, DayMalformed, DemandKindUnlisted,
  DeterminationActId, DeterminationId, Determinations, DeterminationsPage, DeterminationUnknown,
  Evidence, EvidenceAsked, EvidenceRefused, FigureFrom, FigureRead, NothingThere, PositionMalformed, Stirred, TextMalformed, TooMany, Wording,
} from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { CaseUnknown, EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Analysis, CalculationUnknown } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { FactUnknown, Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { EventId, EventUnknown, Time } from "@civicsmith/substrate-time";

// ---- binding ----

'''
o+=doc('''What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
dependencies. Every success record and every outcome carried, with what became of it, leaves with a copy of either kind,
marked with its project; the feeds' positions never do. No table says who gave the team something, so none is a
source's. A purge of a project's records clears them with what was done on each.''')+c('j69h1r','p61btm')+'export declare const SUCCESS_RECORDS_PACKAGE: PackageDeclaration<MeaningScope>;\n'
o+=doc('What its rows name, for an export.')+c('j69h1r')+'export declare const SUCCESS_RECORDS_READINGS: OwnerReadings;\n\n'
o+=H('SUCCESS_ID')+H('SuccessId')
o+=doc('''The type of its one bundle, a success record, with one state. An action cites one by an edge, so that whatever moves
it reaches the action.''')+'export declare const SUCCESS_RECORDS_TYPES: readonly BundleType[];\n'
o+=doc('''What of these a search of the team's texts may find (`registerTeamText`): a success record's statement.''')+c('5besgf')+'export declare const SUCCESS_RECORDS_TEAM_TEXTS: readonly TeamText[];\n\n'
o+=doc('This package\'s handle, given by the composition root to the packages that depend on it.')+'export type Successes = Branded<object, "Successes">;\n'
o+=doc('''What this package is given at startup: its store handle; its holds on ops and on the record; the handles it reads by;
authority's reader; the kinds of lawful demand the active profiles list; the team's jurisdiction, in whose zone a day is
read; the context of the scheduler's own calls, which sees the whole record, for what is so and is shown to nobody; the
clock and the randomness.''')+c('kr2j97')+'''export type SuccessRecordsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly determinations: Determinations;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly publication: Publication;
  readonly contents: Contents;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly time: Time;
  readonly entities: Entities;
  readonly analysis: Analysis;
  readonly money: Money;
  readonly contribute: ContributeReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
'''+H('RegistrationRefused')
o+=doc('''Takes what this package is given; registers with the record its type, the check that only its own acts write its
bundles, and the project each names as the reader of its focus; provides every op below; and returns the handle, or
refuses. Called once by the composition root, at startup, after `slice/determinations` and `slice/case-checks`.

Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member who
holds contribute and has joined the record's project. None admits a caller with no credential.''')+c('6yerxn','zvg7vw')+'''export declare const startSuccessRecords: (
  start: SuccessRecordsStart,
) => Outcome<
  Successes,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;
'''
o+=doc('''Takes the handle, and returns what this package does over its own tables once a team's copy is put back: its feeds go
on past the last position given. Every record and every outcome carried is as it was.''')+c('j69h1r')+'export declare const successRecordsRebuild: (successes: Successes) => OwnerRebuild;\n\n'
o+=doc('''The most one success record holds: pieces or questions given as evidence for one statement, and figures. A text is
bounded as in `slice/determinations` (`DETERMINATIONS_TEXT_MAX`), and a page as there.''')+'export declare const SUCCESS_RECORDS_MAX: { readonly evidence: 50; readonly figures: 20 };\n'
o+=doc('''The id of one act here, opaque. Everything a member wrote was written by an act, and is named by it.''')+'export type SuccessActId = Branded<string, "SuccessActId">;\n'
o+=doc('''Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from
a call that a published case alone let in, since they would tell of a source; and the draft's mark.''')+c('98qhc1')+'''export type Written = {
  readonly act: SuccessActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};

'''+H('ActRefused')
o+='\n// ---- what changed for the better ----\n\n'
o+=H('SuccessAsked')+H('SuccessUnshown')
o+=doc('''What is given to show what brought the change about is the team's own act alone, or nothing is given; or, of a
success to be carried into a case, everything that shows it is. A question is judged by what its standing answer rests
on, through every question under it (`chainOf` of `slice/question-reading`), the project's own answer where it has one
and else the team's: one that rests on the team's own acts alone, or has no answer standing, shows nothing. The refusal
names which of the questions and pieces given fell short, and nothing of what lies under them. The order of events may
still be told, as `sequence`.''')+lines('CauseOwnActOnly')+decl('CauseOwnActOnly')
o+=H('OwnActsUnreadable')+H('SuccessUnknown')
o+=doc('''A success record as it is read. A sequence says that it is no cause. The matter is `null` where the call may not see
it. `stirred` says what moved since the record was made: a question it is shown by was reopened or has another answer, a
calculation has a changed input, or the record flagged something it cites, which another in its place clears. Whether a
piece still stands in a newer copy is asked where the piece is read.''')+lines('SuccessShown')+c('z5zsfd')+decl('SuccessShown').replace('  readonly withheld: boolean;\n','  readonly stirred: readonly Extract<Stirred, "finding_reopened" | "figure_moved" | "flagged">[];\n  readonly withheld: boolean;\n')
o+=H('recordSuccess')+H('successRecords')+H('readSuccess')
o+=doc('''Takes the handle, the call's context and a success record's id from outside, and returns the record, or refuses. It
answers at once, so that it may be asked within a transaction.''')+'''export declare const successOf: (
  successes: Successes,
  ctx: CallContext,
  id: unknown,
) => Outcome<SuccessShown, SuccessUnknown>;

'''
o+=H('OwnActsReader').replace('determinations asks of what it\n *  rests on','this package asks of what it\n *  rests on')+H('SlotFilled')
o+=doc('''Takes the handle and the reader `slice/action-keeping` offers, and registers it; there is one. Until it is, a
success record that states a cause is refused, and no success is carried into a case.''')+lines('registerOwnActs')+decl('registerOwnActs')
o+='\n// ---- what goes with a case\'s next edition ----\n\n'
o+=H('OutcomeCarriedAsked').replace('{ readonly success: string } | { readonly addressed: string } | { readonly cure: string }','{ readonly success: string } | { readonly addressed: string } | { readonly cure: string }')
x=H('OutcomeCarried')
o+=doc('''An outcome waiting for a case's next edition: the act that carried it; the case; what it is, with its day, its words
for a reader and what shows it; who carried it and when; and whether it still holds: `false` once it is one that
`carryOutcome` would refuse, or its words were expunged, when it is shown as that and no edition may state it. The day is
a success's own; of a harm put right, that of the statement; and of a cure, that on which it was linked, since the day
of the act behind it may not be known.''')+lines('OutcomeCarried')+decl('OutcomeCarried').replace('readonly cure: SuccessActId','readonly cure: DeterminationActId')
o+=H('AlreadyCarried')
o+=doc('''It is no outcome to publish: it is replaced; its cure does not stand; the harm's latest statement says that it is not
addressed; or the determination of the breach, or the one that cures it, is not live, or does not find the breach any
more.''')+lines('NothingToCarry')+decl('NothingToCarry')
o+=doc('''Takes an outcome, a published case of the same project, and the words a reader is to have, and carries it: it waits
for the next edition, where `slice/case-preparation` puts it before the owner. Words that name a person are judged there,
with the case's. A success that nothing but the team's own acts shows is refused, since no case may state it. Nothing is
published by it. Rung: reversible.''')+lines('carryOutcome')+c('6zes3v')+decl('carryOutcome').replace('NothingToCarry | AlreadyCarried','NothingToCarry | CauseOwnActOnly | OwnActsUnreadable | AlreadyCarried')
o+=H('CarriedUnknown')+H('withdrawCarried')+H('outcomesCarried')
o+=doc('''Takes the handle, a project, outcomes it carried and the edition that states them, and records that they wait no more
(rule: an outcome carried), one withdrawn among them. Called through `published` of `determinationsForCases` once the
closing of the case is committed, by `tellOutcomes` of `slice/case-checks`, and again until it returned: a second call
changes nothing. It refuses an edition not published, or an outcome not carried to that case.''')+lines('outcomesPublished')+decl('outcomesPublished')
o+=doc('''Takes the handle, and returns what `slice/case-checks` is given (`registerDeterminations`) to state what the team
determined and what came of it, as `DeterminationsForCases` promises. The words it gives are held to the case's own checks, as every
sentence of it is, and what a determination names is stated as the case says it may be.

`movedAfter` goes by what happened here and in `slice/determinations`, and by how each determination on the case's
findings, and each outcome carried to the case, stands at that moment, so that one which fell is told though nobody
noted it yet. A question by which a success is shown counts as a change whenever anything under it moved. One that rests
on a held finding is not told, nor an outcome of one, until its case is known here to be published.''')+c('c4q48b','pqeqn9','4v8k5m','q97db6')+'''export declare const determinationsForCases: (successes: Successes) => DeterminationsForCases;

// ---- removing what may not be held ----

'''
o+=doc('''Takes the acts that wrote what is to go, the ground and why, and removes those words for good wherever they show,
leaving a tombstone. Who did what and when stays. The words of a determination, of harm or of a cure go by
`expungeFromDeterminations` of `slice/determinations`.

While a litigation hold covers the record or its project the confidential ground waits, and the other three go on. What
is named of several records goes record by record, each in one commit, and every hold is asked before anything goes. What
is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung:
terminal, and never undone.''')+lines('expungeFromDeterminations')+c('21ce86','0ww3af')+'''export declare const expungeFromSuccessRecords: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
>;
'''+doc('''A position in the feed below. Positions only increase.''')+'''export type SuccessPosition = Branded<number, "SuccessPosition">;
'''+doc('''Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
went on while a litigation hold covered the record, or could not be asked, in order, each act once for each record, for
the package that keeps the holds: on what ground, by whom and when, what the hold was asked of (`over`: the success
record, or the project of an outcome carried), by which whoever placed it is found, and never which words. Internal: it
applies no sight.''')+c('5qbxm3')+'''export declare const successesExpungedUnderHold: (
  successes: Successes,
  after: SuccessPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SuccessPosition;
    readonly project: Id<string>;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SuccessPosition | null;
};
'''
open(S+'/upper.ts','w').write(re.sub('\n\n\n+','\n\n',o))
