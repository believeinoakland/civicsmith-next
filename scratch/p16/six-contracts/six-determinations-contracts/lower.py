from lib import *
titles.update(fresh(['kx7enk','v2vz12','693q64','8vc2p7','cg8p4y','z17m3g','fsz981','21ce86','q97db6','m6s7s4','ktanx7','0ww3af']))
s=Src(S+'/source.ts'); t=open(S+'/source.ts').read()
def one(old,new,where=None):
    global t
    assert t.count(old)==1,(t.count(old),old[:90]); t=t.replace(old,new)
def item(name,new): one(s[name],new)
def sub(name,*pairs):
    x=s[name]
    for a,b in pairs:
        assert x.count(a)==1,(name,a,x.count(a)); x=x.replace(a,b)
    # rewrap the doc
    m=re.match(r'(/\*\*(?:.|\n)*?\*/\n)',x)
    if m and '\n *  - ' not in m.group(1):
        body=re.sub(r'\n \*  ?','\n',re.sub(r'\n \*\n','\n\n',m.group(1).strip()[3:-2]))
        x=doc(body)+x[m.end():]
    item(name,x)
def after(name_text,new): one(name_text,name_text+new)
def gone(*ns):
    for n in ns: item(n,'')

# ---- head ----
i=t.index('import type'); t=head('''
The contract of `slice/determinations`: a member's judgment of one government act against the norms that bind the
office that did it. A determination names the act, the findings it rests on and one or more norms held in the team's
record, and states for each norm that the act complied, did not, or that it is unclear, with the questions still open.
Here too stand what follows from a breach (whom it harmed, by how much, whether that came of the act, and whether it was
put right) and what a later act cured. What changed for the better, and what a case is given of all this to state, are
`slice/success-records`', above.

The machine sets what a norm requires beside what was done, and never says which outcome that is. Nothing here holds
a significance, a severity, a priority or a score, joins the outcomes of several norms into one, or adds amounts that
were computed to amounts that a member assessed. What to do about a breach is `slice/action`'s; how an office is
pressed through stages is `slice/escalation`'s. It lives in the meaning scope. No record is ever edited: a later one
takes its place, with a reason, and the earlier stays readable.

Rule: who sees a record. Each record here names the project it was made in. `gate` of `slice/project-stances` alone says
who reads that project's thinking, how far a published case opened it, and who may act in it.

| `gate` answers | Of a record here |
|---|---|
| `part` or `sees` | every look; and an act, where the gate lets the member act |
| `opened` | looks alone; what would tell of a source is withheld (`tellsOfSource`, asked of each act whose words would be shown, by its id, and of each thing named) |
| a refusal, as for a member invited who has not joined | nothing: it answers exactly as one that does not exist, and no list, total, item or refusal turns on it |

Rule: what is withheld. Whoever sees a record and may not see something it names (`thingsSeen` of
`slice/project-stances`; of another determination, the rule above) is told by `withheld` that something is, and not what
or how many. Where one thing is named it reads `null`; one of a list, and a row or a norm that names it, is left out
whole. Nothing then reads as none, unproven or not established that is only withheld.

Rule: a finding pinned. A determination keeps of each finding it rests on what stood when a member last looked: of an
accepted one, since when its acceptance held and every move of its publisher's until then (`movesOf` of `slice/import`).
So what was put back since is still seen to have moved. Whoever else rests on a finding keeps the same (`FindingPin`).

| Pinned as | It is now | It |
|---|---|---|
| held | held | stands |
| held | void | falls, `check_void`, for good: a new check is another prepared case |
| held | undetermined, or no such prepared case | falls, `check_unread`, while that is so |
| held | published | is from then on published, at that edition, by itself, and keeps when it was checked |
| published | the newest, or a newer one is out | stands; a newer one stirs |
| published | withdrawn, or deleted whole | falls, `edition_withdrawn` or `edition_deleted`, for good |
| accepted | in force since the same instant, its publisher having moved nothing | stands |
| accepted | not in force, suspended, expunged, or in force since another instant | falls, `acceptance_ended`, until a member looks |
| accepted | its publisher withdrew, replaced or deleted the edition since, though they took that back or a member kept the acceptance | falls, `source_moved`, until a member looks |
| published or accepted | a document was deleted from the edition alone | stands, and stirs |

Rule: how a determination stands. It is worked out at each read from what it rests on, asks no caller and waits for
nothing, and is stored nowhere. What the member found stays beside it, and only a member's act changes that.

| It is | When | Moved on by |
|---|---|---|
| `live` | nothing below holds | |
| `undetermined` | a finding pinned fell, or `determine` would now refuse one of its norms with the outcome found (`norm_moved`); with every cause | `reevaluate`, once nothing leaves it so; and by itself, where a check is read again or the norm reads as it did |
| `superseded` | another took its place, whatever else holds | nothing |

Rule: the day of the act. A norm is read as it was in force, and as it bound the office, on the day the event gives
(`dateGiven` of `substrate/time`), in the team's zone. An act dated less exactly is judged at both ends, and where the
two answers differ the answer is undetermined. An act with no date asks the norm nothing, and both are undetermined for
that reason. No other day ever stands in for it.

Rule: where a breach is read. Determinations that took one another's place are one line. A breach is one norm, and one
portion of it or the whole, that a determination finds noncompliant; its harm and its cures are read under the last of
the line that finds so. With `supersede` they thus go on, with their ids and what was said of them, to a new one that
finds the breach too; under one that does not, they stay with the earlier one, where they can still be acted on.

| Of a breach | Moved by | Comes to |
|---|---|---|
| a part of its harm | `reviseConsequence` | replaced, for good; what was said of it stays with it |
| a cure | `endCure` | ended, for good |

Rule: one spelling. A whole norm and a portion of it are two, and a portion is compared by its parsed path; an event
is the one its owner reads for it today, since events are merged; an office is the one the record reads in a corrected
one's place. An id of another team's finding is never compared with one of ours.

Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that writes
reads again, without waiting, all it rests on, and refuses by what it then finds. So of two acts on one thing the second
is refused by what the first left, and none writes back words expunged meanwhile.

Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact (`RefusalFact`
of `kernel/ops`): the `field` at fault, a `size` and its `bound`, a `reason`. What a package beneath told of its own
refusal is passed on whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.
''')+'\n'+t[i:]

# ---- imports ----
one('import type { PortionPath } from','import type { Jurisdiction } from "@civicsmith/found-civil-time";\nimport type { PortionPath } from')
one('  PositionReader,\n  ProjectReader,\n} from','  ProjectReader,\n} from')
one('  ForeignCode,\n  Op,\n','  ForeignCode,\n  OffendingItems,\n  Op,\n')
one('  OwnerReadings,\n','  OwnerReadings,\n  OwnerRebuild,\n')
one('import type { DemandKindReader, OpenedReader } from "@civicsmith/slice-projects";','import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";')
one('import type { CaseUnknown, EditionRef, EditionUnknown } from','import type { EditionRef, EditionUnknown } from')
one('import type { FindingUnknown, Publication } from "@civicsmith/slice-publication";\n','import type { FindingUnknown, Publication } from "@civicsmith/slice-publication";\nimport type { Reevaluating } from "@civicsmith/slice-reevaluation";\n')
one('import type { EventId, EventUnknown, Participant, Time }','import type { Organisations } from "@civicsmith/substrate-organisations";\nimport type { EventId, EventUnknown, Participant, Time }')

# ---- binding ----
item('DETERMINATIONS_PACKAGE',doc('''What determinations declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
dependencies. Every record a member made here, with what stood at each look and the comparison it drew on, leaves with a
copy of either kind, marked with its project; comparisons not yet used, what the consumer noted, the feeds' positions
and the secret behind `DeterminationSeen` never do. No table says who gave the team something, so none is a source's. A
purge of a project's records clears them with what was done on each.''')+c('j69h1r','p61btm')+'export declare const DETERMINATIONS_PACKAGE: PackageDeclaration<MeaningScope>;\n')
gone('SUCCESS_ID','SuccessId')
sub('DETERMINATIONS_TYPES',('its three bundles','its two bundles'))
sub('DETERMINATIONS_TEAM_TEXTS',("a determination's cause and notes, whom a consequence reached in words, and a success record's statement.","a determination's cause and notes, and whom a consequence reached in words.") if False else ('notes, whom a\n *  consequence reached in words, and a success record\'s statement.','notes, and whom a\n *  consequence reached in words.'))
sub('DeterminationsStart',('the reader of held cases; authority\'s readers; the kinds of lawful demand the active profiles list; the\n *  clock','the reader of held cases; authority\'s readers; the kinds of lawful demand the active profiles list; the\n *  team\'s jurisdiction, in whose zone a day is read; the context of the scheduler\'s own calls, which sees the whole record, for what is so and is shown to nobody; the clock'),
 ('  readonly publication: Publication;\n','  readonly publication: Publication;\n  readonly reevaluating: Reevaluating;\n  readonly stances: ProjectStances;\n'),
 ('  readonly entities: Entities;\n','  readonly entities: Entities;\n  readonly organisations: Organisations;\n'),
 ('  readonly position: PositionReader;\n',''),
 ('  readonly clock: Clock;\n','  readonly jurisdiction: () => Jurisdiction;\n  readonly whole: () => CallContext;\n  readonly clock: Clock;\n'))
x=s['DeterminationsConsumer']; k=x.index('// canon'); item('DeterminationsConsumer',doc('''What determinations registers with the scheduler. It reads what moved in the published record, in imported
cases, in each project's held cases, among the norms and whom they bind, among the questions (`reevaluationChangedAfter`
of `slice/reevaluation`) and the record's flags, and what stands no longer in a newer copy, once for each pairing. Of
each determination that so came to read undetermined, or came back by itself, it writes a note, the feed's entry
(`determinationsChangedAfter`) and the To-do together, having worked out in that transaction how it stands, so a look
recorded meanwhile wins; a further cause is added to the note and raises nothing. As it runs it also goes through the
determinations that stand, a batch at a time, so what a lost signal hid is found.

It takes a bounded batch a firing, writes what it found before it moves its positions, wants no wake with nothing to
read, and asks no AI and no outside host. A read never waits for it, but for a newer copy. What has waited longest goes
first.''')+x[k:])
after(s['startDeterminations'],doc('''Takes the handle, and returns what determinations does over its own tables once a team's copy is put back: the
feeds go on past the last position given, and what reads undetermined is noted anew, telling nobody again of what a look
settled. Every record and look is as it was; a comparison not yet used is gone.''')+c('j69h1r')+'export declare const determinationsRebuild: (determinations: Determinations) => OwnerRebuild;\n')

# ---- shared ----
item('DETERMINATIONS_MAX',doc('''The most one record holds: findings; norms; rows, over all its norms; questions for one norm; pieces or findings
given as evidence for one statement; and the parts of the harm of one determination, those replaced not counted.''')+'''export declare const DETERMINATIONS_MAX: {
  readonly findings: 50;
  readonly norms: 50;
  readonly rows: 200;
  readonly questions: 20;
  readonly evidence: 50;
  readonly parts: 200;
};
''')
sub('TooMany',('the detail names which','the refusal tells which (`field`), with the `size` given and the `bound`'))
item('Written',doc('''Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept
from a call that a published case alone let in, since they would tell of a source; and the draft's mark.''')+c('98qhc1')+'''export type Written = {
  readonly act: DeterminationActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};
''')
sub('ActShown',('Nothing here judges any of them.','Nothing here judges any of them. The event is `null` where the call may not see it (rule: what is withheld).'),('  readonly event: EventId;','  readonly event: EventId | null;'))

# ---- findings ----
item('EditionNotStanding',doc('''The edition is withdrawn or deleted, or the case has a newer one; the refusal tells which (`reason`: `withdrawn`,
`deleted` or `newer_edition`). A determination is not begun on it.''')+'export type EditionNotStanding = "edition_not_standing";\n')
one('Why a finding is not one to rest on; the detail names it.','Why a finding is not one to rest on; the refusal names it.')
after(s['RestsOn'],doc('''The same without what is said of another team's work, which has to be waited for (`acceptedWork` of
`slice/import`).''')+c('zx7qjw','pqeqn9')+'''export type RestsOnHeld =
  | Exclude<RestsOn, { readonly from: "accepted" }>
  | { readonly from: "accepted"; readonly finding: ImportedFindingRef };
/** A finding with what stood when a member last looked at it (rule: a finding pinned), opaque. Whoever rests on a
 *  finding keeps it, and learns by it what became of that finding since. */
'''+c('e2accy')+'''export type FindingPin = Branded<string, "FindingPin">;
''')
sub('Row',('and\n *  never as a breach.','and\n *  never as a breach. One that names a thing the call may not see is left out whole.'))
sub('NormShown',('read anew: an undetermined one is stated with its reason.','read anew (rule: the day of the act): an undetermined one is stated with its reason.'),('`disagrees` says\n *  that the rows','`disagrees` says\n *  that the rows the call sees'))
after(s['CauseOfNoBreach'],doc('''A norm has no row; or its outcome is not unclear, and no row says what was done. The page says what was required
and what was done of every norm judged, and a case that stated the determination without could not be prepared
(`determination_unsupported` and `determination_overstated` of `slice/case-judging`).''')+c('nh6ewp','rq3rct')+'export type RowsMissing = "rows_missing";\n')

# ---- determining ----
sub('DeterminationRefused',('  | DenominatorMissing\n','  | DenominatorMissing\n  | RowsMissing\n'))
sub('determine',('and is kept','and is kept') if False else ('It waits for no other member.','The same finding named twice is one. A\n *  finding that falls as this is written refuses it, or leaves it undetermined at once. It waits for no other member.'))
item('DeterminationSuperseded',doc('''Another determination has taken this one's place, and for an act on a breach finds that breach itself (rule: where a
breach is read); the refusal names the newest.''')+'export type DeterminationSuperseded = "determination_superseded";\n')
x=s['supersede']; k=x.index('// canon'); item('supersede',doc('''Takes a determination, what a new one of the same act in the same project states, and why, and records the new one
in its place, whatever the earlier reads. The earlier one stays readable, and what rests on it learns of it from
`determinationsChangedAfter`. The comparison the earlier drew on may be named again.

The harm of a breach, what was said of it and its cures go on to the new one where it finds the breach too, and stay
with the earlier where it does not (rule: where a breach is read). A new one that finds the norm complied with doesn't
say whether it is kept now or never was broken: whoever ends an escalation says that. Rung: reasoned.''')+x[k:])
x=s['reevaluate']; k=x.index('// canon'); item('reevaluate',doc('''Takes a determination that something moved under, how it read, the findings it is to rest on from now or `null` for
the same as they stand, and why, and records that the member looked again and that every outcome stands. Each finding is
pinned anew, and what stirred begins anew from this look. It changes no outcome, and clears the record's flag on it and
on the harm read under it. To change an outcome, it is superseded.

A finding kept is refused only for what leaves a determination undetermined, so a newer edition refuses none; one newly
named, as in `determine`. So is a norm that leaves it undetermined: a member then supersedes it. Rung: reasoned.''')+x[k:])

# ---- standing ----
item('Unsettled',doc('''Something that leaves a determination undetermined (rule: how a determination stands): the check behind a held finding
is void, or can't be read; the source team withdrew, deleted or replaced the edition accepted; the team's acceptance of
it ended or began anew; the team's own edition was withdrawn or deleted; or a norm was found not to have been in force on
the act's day, or, of an act found noncompliant with it, not to bind the office or not to be told to.''')+c('e2accy','pqeqn9','k1g17w','fn3v54')+'''export type Unsettled =
  | "check_void"
  | "check_unread"
  | "source_moved"
  | "acceptance_ended"
  | "edition_withdrawn"
  | "edition_deleted"
  | "norm_moved";
''')
item('Stirred',doc('''Something that moved under a determination since a member last looked, and changes no outcome: a finding was reopened,
or something under it moved; a newer edition of its case was published; a document was deleted from its edition; a norm's
force or binding on the act's date reads otherwise; the event was placed at another date, or its participants changed; a
piece stands no longer in the newest copy; a calculation has a changed input; or the record flagged something it cites.
It is told only where the call sees the thing that moved, and `withheld` says that another may have.''')+c('z5zsfd','693q64')+'''export type Stirred =
  | "finding_reopened"
  | "newer_edition"
  | "material_deleted"
  | "norm_reads_otherwise"
  | "event_moved"
  | "piece_moved"
  | "figure_moved"
  | "flagged";
''')
item('Standing',doc('''How a determination stands (rule: how a determination stands): `live`; `undetermined`, with every cause, but for
one about a thing the call may not see; or `superseded`, by which.''')+c('e2accy','8ghvb1')+'''export type Standing =
  | { readonly is: "live" }
  | { readonly is: "undetermined"; readonly because: readonly Unsettled[] }
  | { readonly is: "superseded"; readonly by: DeterminationId };
''')
sub('DeterminationListed',('how it stands; whether','how it stands; what stirred since the last look at it; whether'),('readonly event: EventId;','readonly event: EventId | null;'),('  readonly standing: Standing;\n','  readonly standing: Standing;\n  readonly stirred: readonly Stirred[];\n'))
item('DeterminationShown',doc('''A determination as it is held: what a list shows; the act with those who acted; what it rests on; each norm whole;
the cause, `null` where none is established; the comparison it drew on, and whether the machine prepared it; the one it
took the place of, with why; each time a member looked again, with why, the oldest first; and what cured it and what it
cures. Nothing in it has to be waited for.''')+c('cyhzyr','0xnnfv')+'''export type DeterminationHeld = Omit<DeterminationListed, "act" | "norms" | "stirred"> & {
  readonly act: ActShown;
  readonly rests: readonly RestsOnHeld[];
  readonly norms: readonly NormShown[];
  readonly cause: { readonly says: Written; readonly shownBy: readonly Evidence[] } | null;
  readonly comparison: { readonly proposal: WorkProposalId; readonly machine: boolean } | null;
  readonly supersedes: { readonly determination: DeterminationId; readonly why: Written } | null;
  readonly lookedAgain: readonly { readonly by: Actor; readonly at: Instant; readonly why: Written }[];
  readonly curedBy: readonly CureShown[];
  readonly cures: readonly CureShown[];
};
/** A determination as its page reads it: as it is held, with what is said of another team's work it rests on, what
 *  stirred since the last look at it, and how it read. */
'''+c('cyhzyr','hy2tqr')+'''export type DeterminationShown = Omit<DeterminationHeld, "rests"> & {
  readonly rests: readonly RestsOn[];
  readonly stirred: readonly Stirred[];
  readonly seen: DeterminationSeen;
};
''')
sub('DeterminationSeen',('opaque; given back with an act that judges it again.','opaque; given back with an act that judges it again. What was\n *  recorded of its harm or its cures moves it never; what the call may not see does, and nothing says so.'))
sub('determinations',('a norm, a finding, an outcome; whether','a norm, a finding, an outcome as the member found it, though it\n *  reads undetermined now; whether'))

# ---- comparisons ----
item('ComparisonUnknown',doc('''The comparison is not held, was set aside or drawn on already, is of another project, event or office than the
determination, or names something the call may not see; all alike.''')+'export type ComparisonUnknown = "comparison_unknown";\n')
sub('setComparisonAside',('  ArgumentsMalformed | NotASession | CapabilityMissing | ComparisonUnknown,','  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ComparisonUnknown,'))

# ---- harm ----
item('Affected',doc('''The same as it is read. A person is shown to members as the record holds them; whether anything published may name one
is judged where it is published. Whom it names is `null` where the call may not see that, or, of a person, with `gone`
saying why, once they were expunged.''')+c('34yx72','yvg4gd')+'''export type Affected =
  | {
      readonly is: "class" | "fund" | "program" | "service";
      readonly says: Written;
      readonly entity: EntityId | null;
    }
  | { readonly is: "body"; readonly entity: EntityId | null }
  | {
      readonly is: "person";
      readonly entity: EntityId | null;
      readonly namedIn: PieceNamed | null;
      readonly gone: Written["gone"];
    };
''')
sub('PersonNotNamed',('The piece given does not name that person.','The piece given does not name that person: no reference read within its place, as the document reads now, resolves\n *  to them undisputed.'))
sub('FigureRead',('both `null` where the\n *  call may not see what it comes from.','both `null` where the\n *  call may not see what it comes from, or that can no longer be read. A calculation that nobody accepted may be one,\n *  and its grade says what it earns.'))
sub('ConsequenceAsked',('and the\n *  question whose answer is that the harm came of the act, or `null` for none.','and the\n *  question by which the harm came of the act, or `null` for none. Naming one is the member\'s statement that the answer\n *  they name, by its version, says so; `null` is for a question with no answer yet, which proves nothing until the part is revised.'),
 ('  readonly followsBy: string | null;','  readonly followsBy: { readonly question: string; readonly answer: string | null } | null;'))
sub('recordConsequence',('It lands with its cause unproven, which\n *  it says.','Unless a question says that the harm came of the act, it lands with its cause\n *  unproven, which it says.'))
x=s['reviseConsequence']; k=x.index('// canon'); item('reviseConsequence',doc('''Takes a part, what is stated in its place and why, and records the new one. The earlier stays readable, what was said
of whether it was put right stays with that one, and the record's flag on it is cleared. Rung: reasoned.''')+x[k:])
item('Follows',doc('''Whether the harm came of the act: `established`, by a question whose answer, as the member who named it read it, says
so and still stands, the project's own answer where it has one and else the team's; `unproven`, where none is named, or
the one named had no such answer when it was named, or has another now, or none; `not_applicable`, for a part that
measures zero; or `withheld`, where the call may not see the question. It is never worked out from the order in which
things happened, no answer is read for whether it says yes, and that another project has an answer is never told.''')+c('gaggfp','28jaft','cg8p4y')+'''export type Follows =
  | { readonly is: "established"; readonly question: QuestionId; readonly answered: "project" | "team" }
  | { readonly is: "unproven"; readonly question: QuestionId | null }
  | { readonly is: "not_applicable" }
  | { readonly is: "withheld" };
''')
sub('stateAddressed',('and records the\n *  member\'s statement after any before it.','and records the\n *  member\'s statement after any before it, wherever the part is read by then.'))
x=s['AllAddressed']
item('AllAddressed',x.replace("or its cause is unproven, whatever was said.","or its cause is unproven or withheld, whatever\n *    was said."))
assert 'unproven or withheld' in t
sub('consequencesOf',('and answers what its breaches did: each part','and answers what the breaches read under it did (rule: where a breach is read): each part'),('how many parts are undetermined and how many unproven, which no total counts\n *  as zero','how many parts are undetermined and how many unproven, which no total counts\n *  as zero, one whose cause is withheld being in neither'))

# ---- cures ----
item('CureShown',doc('''A cure as it is read: the breach, by its determination and norm; the determination that a later act complied; who
linked them, when and why; when it was ended, with why, or `null`; whether it stands; and whether something of it is
withheld, as where the breach or the curing act lies in a project the call may not see, `null` standing in its place. It
stands while it was not ended, the curing determination, or the newest that took its place, is live and finds that its
act complied with the norm, and the dates of the two acts don't say that it came before the breach.''')+c('gvzb94')+'''export type CureShown = {
  readonly cure: DeterminationActId;
  readonly breach: DeterminationId | null;
  readonly norm: NormId | null;
  readonly portion: PortionPath | null;
  readonly by: DeterminationId | null;
  readonly linkedBy: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly ended: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly stands: boolean;
  readonly withheld: boolean;
};
''')
sub('NotACure',("its date or the breach's being\n *  uncertain; the detail says which.","its date or the breach's being\n *  uncertain; the refusal tells which (`reason`: `not_compliant`, `another_office`, `not_after` or `order_untold`)."))
sub('CureUnknown',('No such cure stands that the call may see.','No such cure is held that the call may see; or, to end it, it was ended already.'))
# ---- up ----
a=t.index('// ---- what changed for the better ----'); b=t.index('// ---- removing what may not be held ----'); t=t[:a]+t[b:]
# ---- removal ----
sub('NothingThere',('Something named holds no words any more, or never did, or the caller may not see it; the items name each.','Something named never held words here, or the caller may not see it; the refusal names each.'))
x=s['expungeFromDeterminations']; k=x.index('// canon'); item('expungeFromDeterminations',doc('''Takes the acts that wrote what is to go, or a comparison held apart, the ground and why, and removes for good those
words, and whom a consequence names as harmed with the piece that names them, wherever they show, leaving a tombstone.
Who did what and when stays, and so does every outcome.

While a litigation hold covers the record or its project the confidential ground waits, and the other three go on. What
is named of several records goes record by record, each in one commit, and every hold is asked before anything goes. What
is gone already is passed over, so the act is repeated after an interruption. It asks for the member's password. Rung:
terminal, and never undone.''')+x[k:].replace('export declare',c('21ce86','0ww3af')+'export declare',1))
# ---- items ----
sub('DETERMINATIONS_ITEMS',("and to the project's owners once that member has left the project.","and, once that member has left the project, to its active owners, or\n *  unassigned where it has none, as things stand at each reading."),('and leaves by `reevaluate` or `supersede`.','and leaves by `reevaluate` or `supersede`,\n *  or once it reads live again by itself.'))

# ---- for the packages above ----
item('determinationOf',doc('''Takes the handle, the call's context and an id from outside, and returns the determination as it is held, or refuses.
It answers at once, so that it may be asked within a transaction.''')+'''export declare const determinationOf: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Outcome<DeterminationHeld, DeterminationUnknown>;
'''+doc('''Takes the same, and answers it whole, as `readDetermination` does: a promise, since what is said of another team's
work is one.''')+'''export declare const determinationWhole: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Promise<Outcome<DeterminationShown, DeterminationUnknown>>;
'''+doc('''Takes the handle, the call's context and a part's id from outside, and returns the part as `consequencesOf` answers
it, a replaced one too, or refuses. It answers at once.''')+'''export declare const consequenceOf: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Outcome<ConsequenceShown, ConsequenceUnknown>;
'''+doc('''Takes the handle, the call's context and a cure's id from outside, and returns the cure, one that was ended too, or
refuses. It is seen by who sees the breach or the curing determination. It answers at once.''')+'''export declare const cureOf: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Outcome<CureShown, CureUnknown>;

'''+doc('''Takes the handle, the call's context, a project from outside, or `null` for work of none, and a finding as given, and
judges whether it is one to rest on: what it is, and the pin to keep of it; or refuses, as `determine` does. With
`null`, and for a project whose thinking the caller may not read, a published or an accepted finding is judged alike and
a held one is `not_held`. Whoever rests on a finding asks this and judges none of it again: `slice/filings` for a text.
It is a promise, so whoever writes asks `findingStands` of the pin once more in the transaction.''')+c('zx7qjw','pqeqn9','baeeyv')+'''export declare const judgeFinding: (
  determinations: Determinations,
  ctx: CallContext,
  project: unknown,
  asked: FindingAsked,
) => Promise<Outcome<{ readonly rests: RestsOn; readonly pin: FindingPin }, FindingRefused, OffendingItems>>;
'''+doc('''Takes the handle and a pin, and returns the finding as it is now, a held one at the edition it was published in, and
why it is none to rest on any more, nothing while it stands (rule: a finding pinned). It answers at once. Internal: it
applies no sight.''')+c('e2accy','t1ys5v')+'''export declare const findingStands: (
  determinations: Determinations,
  pin: FindingPin,
) => { readonly rests: RestsOnHeld; readonly because: readonly Unsettled[] };
'''+doc('''Takes the handle, a project and questions, and returns the determinations made there that rest on a finding on one
of them, whichever case published it, and whose place none took, with how each stands; `null` for one that rests on a
held finding not yet known to be published, of which nothing is asked, since that case may ask this in turn. For what a
case states. It answers at once. Internal: it applies no sight.''')+c('m6s7s4','pqeqn9')+'''export declare const determinationsOnFindings: (
  determinations: Determinations,
  project: Id<string>,
  findings: readonly QuestionId[],
) => readonly { readonly determination: DeterminationId; readonly standing: Standing | null }[];
''')
x=doc('''What shows that a norm once found broken is complied with again: `determination`, that the newest determination of the
line is live and finds the act compliant with it; `cure`, that a cure of the breach stands, whenever it was linked; or
`null`, that nothing does. A promise to do better is neither.''')+c('v2vz12')+'''export type BreachRestored = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly by: "determination" | "cure" | null;
};
'''+doc('''Takes the handle and a determination, and returns, for each norm that it, or one that took its place since, found
broken, what shows it restored; and whether what those breaches did was all put right, over the parts of each wherever
in the line it is read (rule: where a breach is read), so that the harm is still asked for where a new determination
finds the norm complied with. That one never says whether it means that the norm is kept now or that there was no breach:
the member who ends the escalation says it, and for "no breach" asks nothing of what this returns. `null` for no such
determination. It answers at once. Internal: it applies no sight.''')+c('v2vz12','kx7enk','gvzb94','esbb23')+'''export declare const breachEnded: (
  determinations: Determinations,
  determination: Id<string>,
) => { readonly restored: readonly BreachRestored[]; readonly addressed: AllAddressed } | null;
'''
item('breachEnded',x)
item('DeterminationsChanged',doc('''Something that happened to a determination: what, which, its project and when. `superseded` names the earlier one, and
`made` the new. `unsettled` is that it came to read undetermined; `settled`, that it was looked at again, or came back by
itself; `republished`, that a held case it rests on was published; `cured`, `cure_ended` and `cure_moved`, each told of
the breach, that a cure was linked, was ended, or came to stand or no longer to; `consequence`, that a part was recorded,
revised or said to be addressed.''')+c('e2accy')+'''export type DeterminationsChanged = {
  readonly position: DeterminationsPosition;
  readonly determination: DeterminationId;
  readonly project: Id<string>;
  readonly did:
    | "made"
    | "superseded"
    | "unsettled"
    | "settled"
    | "republished"
    | "cured"
    | "cure_ended"
    | "cure_moved"
    | "consequence"
    | "expunged";
  readonly at: Instant;
};
''')
sub('determinationsChangedAfter',('for `slice/action`, `slice/escalation` and `slice/plans`.','for `slice/success-records`, `slice/action-keeping`, `slice/escalation` and `slice/plans`. What\n *  rests on a determination is marked by this alone: neither its falling nor its being superseded sets the record\'s flag.'))
sub('determinationsExpungedUnderHold',('in order, for the package that keeps the\n *  holds.','in order, each act once for each record, for the package that keeps\n *  the holds: on what ground, by whom and when, what the hold was asked of (`over`: the determination, or a comparison\'s project), by which whoever placed it is found, and never which words.'),
 ('    readonly project: Id<string>;\n','    readonly project: Id<string>;\n    readonly over: Id<string>;\n'))
gone('registerOpened')

# ---- held cases by their owner's types ----
gone('HeldFinding','HeldStands')
one('import type { FindingRole } from "@civicsmith/slice-case-document";\n','import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";\n')
sub('HeldCases',('Id<string>) => HeldStands | null','Id<string>) => HeldState | null'))
# ---- a key cited again beside the item that cites it already ----
def less(name,*ks):
    global t
    m=re.search(r'((?:// canon:.*\n)+)export (?:declare )?(?:type|const) '+name+r'\b',t); b=m.group(1); n=b
    for k in ks:
        l=[x for x in n.split('\n') if x.startswith('// canon:'+k)]; assert len(l)==1,(name,k); n=n.replace(l[0]+'\n','')
    t=t[:m.start(1)]+n+t[m.end(1):]
less('Did','rq3rct'); less('Row','rq3rct'); less('Measure','34yx72'); less('FigureRead','5f7ksw'); less('Extent','5f7ksw','zxxqde')
less('ConsequenceShown','34yx72'); less('UnitDiffers','34yx72'); less('QuestionNotOpen','yh2xs7'); less('consequencesOf','zxxqde','esbb23')
less('RestsOnHeld','zx7qjw','pqeqn9'); less('BreachStands','7tkt9r')
t=t.replace('\n\n\n','\n\n').rstrip()+'\n'
open(S+'/lower.ts','w').write(t)
