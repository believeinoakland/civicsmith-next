import re,sys
S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts/'
OUT='/home/user/six-case-signing-contracts/docs/engineering/slices/splits/contracts/slice-case-signing.ts'
src=open(S+'source.ts').read()
head=open(S+'head.txt').read()
i=src.index('import type {')
t=head+'\n'+src[i:]
def r(a,b,n=1):
    global t
    c=t.count(a)
    if c!=n: sys.exit(f'{c} times, not {n}: {a[:110]!r}')
    t=t.replace(a,b)
def cut(a,b,new=''):
    """from the text a up to, not including, the text b"""
    global t
    if t.count(a)!=1: sys.exit(f'cut start {t.count(a)}: {a[:90]!r}')
    s=t.index(a); e=t.index(b,s)
    t=t[:s]+new+t[e:]
# ---- imports ----
r('import type { AwayCredentials, SigningKey } from','import type { SigningKey } from')
r('import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";','import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";')
r('import type { SchedulerHold } from','import type { RecordHold } from "@civicsmith/kernel-record";\nimport type { SchedulerHold } from')
r('  HoldInPlace,\n  HoldUnknown,\n  OwnerReadings,\n','  OwnerReadings,\n  OwnerRebuild,\n')
cut('import type { CaseFormatUnknown, CaseMethodUnknown }','// ---- binding ----','''import type { OpenRequest } from "@civicsmith/slice-action-dates";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-checks";
import type {
  CaseFormatUnknown,
  CaseMalformed,
  CaseMethodUnknown,
  CasePageDiffers,
  CaseTooLarge,
} from "@civicsmith/slice-case-document";
import type { CaseDraftId, CaseDrafts, DraftAside, DraftPublished, DraftUnknown } from "@civicsmith/slice-case-drafts";
import type { ProjectUnknown } from "@civicsmith/slice-case-evidence";
import type {
  CaseNotReady,
  NotHeld,
  PreparationId,
  PreparationUnknown,
  PreparedByAnother,
  Preparing,
  VoidCause,
} from "@civicsmith/slice-case-preparation";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { Projects } from "@civicsmith/slice-projects";
import type {
  EditionRef,
  FileBeingDestroyed,
  KeyNotAccepted,
  SignatureRefused,
  SignerNotOwner,
  TeamDiffers,
} from "@civicsmith/slice-public-docket";
import type {
  CaseChecksFailed,
  EditionRefusal,
  EvidenceUnsigned,
  FindingUnsigned,
  Publication,
} from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";

''')
# ---- binding ----
r(''' *  judged of a project's thinking are exported, the session for administrators only. A signature over an edition that
 *  is not public never travels, and is cleared once its signing was stopped or canceled, or its edition is published.
 *  */''',''' *  judged of a project's thinking are exported; the session, what is withheld by its digests, and what was judged, for
 *  administrators only. A signature over an edition that is not public never travels, nor does how far its files were
 *  carried. None of its tables is a source's: which documents a case withholds the source of says nothing of who gave
 *  them. */''')
r('''export declare const CASE_SIGNING_READINGS: OwnerReadings;
''','''export declare const CASE_SIGNING_READINGS: OwnerReadings;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back. Each signing that was
 *  live is stopped, as `not_held` with the cause `put_back`, unless the published record has its edition: its
 *  signatures, its files and its prepared text never left. Each signing whose edition is there is gone on with (rule:
 *  what follows publishing). Whatever was judged to tell of no source is `not_judged` again, since an edition published
 *  after the copy was made may withhold another source and is not known here; what tells still tells. The composition
 *  root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const caseSigningRebuild: (signing: CaseSigning) => OwnerRebuild;
''')
cut('/** Answers the name of the time zone','/** What this package is given at startup')
cut('/** What this package is given at startup','// canon:kr2j97','''/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, by which it
 *  also reads the caller's keys (`keyRoster` of `kernel/credentials`) and has a prepared case settled
 *  (`settlePrepared` of `slice/case-preparation`), on the scheduler, on items, bound with `CASE_SIGNING_ITEMS`, and on
 *  the record, asked for the version a thing stands at alone; the handles of the packages it joins; authority's
 *  readers; `whole`, the scheduler's own context, which sees the whole record, under which nothing is written and
 *  nothing read is shown; the clock and the randomness. */
''')
r('  readonly inquiries: Inquiries;\n','  readonly reading: QuestionReading;\n')
r('  readonly items: ItemHold;\n  readonly preparing','  readonly items: ItemHold;\n  readonly record: RecordHold;\n  readonly preparing')
r('  readonly projects: Projects;\n','  readonly stances: ProjectStances;\n  readonly projects: Projects;\n')
r('  readonly away: AwayCredentials;\n  readonly zone: ZoneReader;\n','  readonly whole: CallContext;\n')
r('''/** Takes what this package is given; tells `slice/projects` how far''','''/** Takes what this package is given; tells `slice/project-stances` how far''')
r(''' *  would tell of a source (`registerOpened`, by `opens` of the case as prepared and by `judgeThinking`); registers its
 *  producer of items and its consumers; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup.
''',''' *  would tell of a source (`registerOpened` there, by `opens` of the case as prepared and by `judgeThinking`);
 *  registers its producer of items and its consumers; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, after `startCasePreparation`. Nobody else tells what a published
 *  case opened: every package that shows a project's thinking asks `slice/project-stances`.
''')
r(''' *  keeps the rest closed takes nothing back from whoever was let in. Something of its thinking tells of a source unless
 *  an owner judged that it doesn't, for every material whose source is withheld by any published edition of the project
 *  or by the case being composed, whose text carries the thinking; what was last judged to tell of one always does. What
 *  the case being composed withholds is given to the reader with each thing asked of it, since that text can't be taken
 *  back.
''',''' *  keeps the rest closed takes nothing back from whoever was let in, and one withdrawn or deleted since still counts.
 *  It is written with the signing, and read once the edition is public (rule: where a signing stands). Something of the
 *  thinking tells of a source unless it stands as `tells_of_none` (rule: what was judged of a thing). What the case
 *  being composed withholds is given to the reader with each thing asked of it, since that text can't be taken back.
 *  Where any of this can't be read it answers `null`, which is taken as closed.
''')
cut(' *  - `case-publishing` takes each edition',' *  - `held-references` reads',''' *  - `case-publishing` publishes nothing: what may be told of a source or an archive is told to a member's own session
 *    alone, so a case goes on only while its signer has Civicsmith open (`goOnPublishing`). It does what follows for
 *    each edition that is in the published record (rule: what follows publishing), and shows again the stake that
 *    `showStake` could not read, which takes nothing back, since the signed text states it. It stops each signing whose
 *    check is void (`heldStateOf` of `slice/case-preparation`) or whose hours are over (`GaveUp`), and drops the files
 *    of one that was stopped (rule: a file carried). *Cost:* a read of the signings that aren't done, and one request to
 *    the file store for each file to drop. What must be tried again is tried at growing intervals, at most an hour
 *    apart; and a signing that waits for its signer costs one firing, as its hours end.
''')
r(''' *    once. The reference held longest goes first. What it holds until then is told to nobody, in no read, count or
 *    item.''',''' *    once. Which question that is was taken as the case was signed, in the signer's own call (`chainOf` of
 *    `slice/question-reading`), since it has nobody's sight itself. The reference held longest goes first; it is held
 *    until the other is in a published edition that isn't deleted, and ends if its signing stops or its own edition is
 *    deleted. What it holds until then is told to nobody, in no read, count or item.''')
r('''// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:f354y7 — An edition whose publishing time passed while no alarm fired is taken at the next firing, never early
// canon:eehfxf''','// canon:eehfxf')
# ---- before signing ----
cut('/** One request for comment still open on the case','/** What the owner\'s key will sign')
cut('/** No time zone is held for the team','/** What an owner is told before they sign:')
r(''' *  - `setTime`: the zone a set time is read in, or why none can be set now. Publishing at once stays open;
''','')
r(''' *    or one that has passed. Published before it, at once or at a set time, the case shows by its own publishing time
 *    that the material was in by then. Where the team is, that can be well into the next day. It refuses nothing;
 *  - `requests`: the requests for comment still open, `null` where they can't be read, which holds nothing back;
''',''' *    or one that has passed. Published before it, the case shows by its own publishing time that the material was in by
 *    then, so an owner who would not show that signs on a later day. Where the team is, that can be well into the next
 *    day. It refuses nothing;
 *  - `requests`: the requests for comment still open on any finding of the case, each as one line of fact, `null`
 *    where they can't be read. They hold nothing back;
''')
r(''' *  - and either that the case stands, with what the key signs, or what fails and is wanted, and then nothing to sign. A
 *    contribution''',''' *  - and either that the case stands, with what the key signs, or what fails and is wanted, each as
 *    `slice/case-checks` gives it, and then nothing to sign. What the published record would refuse is among the faults
 *    (`not_publishable`, with its reason), as is a case whose numbers an owner must settle first in a copy put back
 *    (`numbers_unsure`; `settleCaseNumbers` and `settleFindingNumbers` of `slice/docket-signing`). A contribution''')
r('''last edition published (`CreditShown` of `slice/case-preparation`)''','''last edition published (`CreditShown` of `slice/case-evidence`)''')
r('''// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:pgs9qk''','''// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:pgs9qk''')
r('''  readonly setTime: { readonly zone: string } | { readonly not: NoZone | HoldInPlace | HoldUnknown };
''','')
r('''/** The prepared case is signed already, and waits for its time or is being published (`signings`). */
export type AlreadySigned = "already_signed";
''','''/** The prepared case is signed already, and is being published (`signings`). */
export type AlreadySigned = "already_signed";

/** The text can't be published as it was written: this version of Civicsmith reads its form no longer, or it names
 *  another team than this one. A case may be held without limit, and so outlive the program that wrote it. It is
 *  prepared again. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export type TextOutlived =
  CaseFormatUnknown | CaseTooLarge | CaseMethodUnknown | CaseMalformed | CasePageDiffers | TeamDiffers;
/** The case opens the rest of its project's thinking to the public, and what may be shown of that has moved since it
 *  was prepared: a thing was judged to tell of a source, or an edition of the project was published that withholds a
 *  source which this case does not. Its text can't be taken back, so it is prepared again, which leaves out what is
 *  to be left out now. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
export type ThinkingJudgedSince = "thinking_judged_since";
''')
r(''' *  of it, are read beside it (`readPrepared`), since a signature is over that text. Admitted to a session of the owner
 *  who prepared it: another prepares it again. */''',''' *  of it, are read beside it (`readPrepared`), since a signature is over that text. Whatever would refuse `signCase`
 *  as things stand is told here, but for the signatures themselves. One whose check can't be told is refused
 *  `not_held`, and that is said (rule: what a refusal tells): its preparer settles it first (`settlePrepared` of
 *  `slice/case-preparation`). Admitted to a session of the owner who prepared it: another prepares it again. */''')
r('''  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld | AlreadySigned,
  "look"''','''  | ArgumentsMalformed
  | NotASession
  | PreparationUnknown
  | NotAnOwner
  | PreparedByAnother
  | NotHeld
  | AlreadySigned
  | TextOutlived
  | CaseChecksFailed
  | ThinkingJudgedSince,
  "look"''')
# ---- signing ----
r('one that arrives after its signing was canceled brings nothing back.','one that arrives after its signing was stopped brings nothing back.')
r(''' *  its text of `after`; so one confirmation is enough for either kind, and each stays checkable by itself. */''',''' *  its text of `after`; so one confirmation is enough for either kind, and each stays checkable by itself. Each is
 *  passed on whole, as it is given, with whatever follows its armored block. */''')
cut('/** A day, `YYYY-MM-DD`','/** What was given is out of date.')
cut('/** What was given is out of date.','// canon:343836','''/** What was given is out of date. Of a `SigningRef`: another signing has been made since, or that one was made with
 *  other signatures, and `whatToSign` is read again. Of a `SigningStamp`: the case was signed again since, or it is the
 *  stamp of none of its signings, and `signings` is. */
''')
cut('/** Why a signed case is not published. */','/** Where a signing stands:','''/** Why a signed case is not published. That the published record no longer finds the signer an owner is told as
 *  `not_an_owner`. */
export type PublishRefused =
  | NotHeld
  | CaseNotReady
  | TextOutlived
  | CaseChecksFailed
  | ThinkingJudgedSince
  | FindingUnsigned
  | EvidenceUnsigned
  | SignatureRefused
  | KeyNotAccepted
  | Exclude<EditionRefusal, SignerNotOwner>;

''')
cut('/** Where a signing stands:','export type SigningStands =','''/** Where a signing stands (rule: where a signing stands):
 *  - `publishing`: its files are being carried, and nothing of it is public. It goes on while its signer has Civicsmith
 *    open, by `goOnPublishing`; the published record alone says when it is out. `until` is when it is given up. What
 *    voids the prepared case stops it, so an owner who would stop it ends the hold (`endHold`);
 *  - `published`: since when;
 *  - `stopped`: it was not published, and won't be: publishing it takes a new signing. With why; what had changed,
 *    where the check no longer held; and, for an owner alone, which checks failed or what was wanted, with the published
 *    record's own reason in the place of `not_publishable`, and `null` to anyone else. A reason that would tell of a
 *    court order, of something deleted or of what was judged of the project's thinking is told as `case_not_ready` to
 *    whoever is no owner, and the last also to an owner who may not see all of the case. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
''')
cut('  | { readonly is: "publishing" }','  | { readonly is: "published"','  | { readonly is: "publishing"; readonly until: Instant }\n')
r('''      readonly failed: readonly (CaseFault["check"] | CaseWant["want"])[] | null;
    }
  | { readonly is: "canceled"; readonly by: Actor; readonly at: Instant };
''','''      readonly failed:
        | readonly (Exclude<CaseFault["check"], "not_publishable"> | CaseWant["want"] | EditionRefusal)[]
        | null;
    };
''')
cut('/** One signing as it stands now, opaque','export type SigningStamp','''/** One signing of a prepared case, opaque, and another of each signing of it. It is given back to go on with exactly
 *  the one that was shown. */
// canon:343836 — A write over a stale base is never silently applied
''')
cut('/** Takes a prepared case, the signing `whatToSign` gave','// canon:17htym','''/** Takes a prepared case, the signing `whatToSign` gave and its signatures; and publishes the case, answering where it
 *  stands. The owner confirms the signing by the device that holds their key, by a security key, or by the passphrase
 *  of a key their browser holds. The door asks the member's password at every call (`kernel/ops`' `asksPassword`), and
 *  none of it comes here. Every signature is verified, and every check of the case made again, before anything is
 *  recorded or carried: a call refused has published nothing and left nothing. One stopped after that is answered as
 *  `stopped`. What is asked, in what order, and what comes of two acts that meet, is in the rule: from the signature
 *  to the public edition.
 *
 *  The files are carried, as many as one call may, and where more are left the case stands as `publishing`, for
 *  `goOnPublishing`. Once all are held, whether a source withdrew is asked last and, in the same turn, the edition is
 *  published whole, or not at all. From then it is public for good: a correction is a new edition. What the publisher
 *  chose of the project's thinking opens with it.
 *
 *  The time it was signed is public with the edition, and is told by its day alone, by UTC (`dayOf` of
 *  `slice/case-facts`), where it falls on or before the last day on which an unnamed source's material came in, the day
 *  that `ToSign.hourToldUntil` ends. The same call sent again is answered as the signing stands, once the edition is
 *  out too. Admitted to a session of the owner who prepared the case, and to no administrator in their place. Rung:
 *  irreversible; it can never be undone, and its effect is outside the team. */
''')
r('''// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:f354y7 — An edition whose publishing time passed while no alarm fired is taken at the next firing, never early
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:wbh9js''','''// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:wbh9js''')
r('''    readonly signatures: Signatures;
    readonly at: LocalTime | null;
  },''','''    readonly signatures: Signatures;
  },''')
r('''  | SigningMoved
  | TimeRefused
  | PublishRefused
  | ForeignCode,
  "authored"
>;
''','''  | SigningMoved
  | PublishRefused
  | ForeignCode,
  "authored"
>;

/** Takes a signed case and the stamp of its signing, and goes on with publishing it: carries as many more of its files
 *  as one call may, and publishes it once all are held, by the same last road as `signCase`; and answers where it
 *  stands. A prepared case that reads `undetermined` is settled first, in the same call (`settlePrepared` of
 *  `slice/case-preparation`). A signing that is published or was stopped is answered so, and one that another call
 *  goes on with at that moment is answered as it stands. What can't be asked or read now leaves it `publishing`. It
 *  signs nothing: the signatures are those of `signCase`.
 *
 *  Admitted to a session of the owner who signed it, since nobody else is told all that must be asked again of its
 *  sources. The door asks the member's password at every call, as publishing always does. Rung: irreversible; it can
 *  never be undone, and its effect is outside the team. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:17htym — Publication is one-way
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export declare const goOnPublishing: Op<
  PreparationNamed & { readonly stamp: string },
  SigningShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother | SigningMoved,
  "authored"
>;
''')
cut('/** How long an edition is tried for','// canon:8ghvb1 — Undetermined is a first-class answer\nexport declare const PUBLISHING_TRIED_HOURS','''/** How long an edition is tried for, from when it was signed: while its files are carried and its signer comes back to
 *  go on; while something it needs can't be asked or read, as a file store, whether its check is held, or a part of
 *  the record; or while a file it carries is being destroyed with something deleted, or was destroyed after it was
 *  carried, which is then carried anew. What is found to have changed stops it at once. */
''')
r('''/** Something needed could not be asked or read for as long as `PUBLISHING_TRIED_HOURS`. */''','''/** It was not published within `PUBLISHING_TRIED_HOURS`: something needed could not be asked or read for that long, or
 *  its signer didn't come back in that time to go on. */''')
cut('/** Why an edition already signed was not published','export type StoppedBy','''/** Why an edition already signed was not published: what would have refused its signing, but for a file being
 *  destroyed, which it waits for; its signer is no owner any more; a file it carries is gone from the team's store, or
 *  its bytes are no longer those the text states; or it was given up. It is `not_held` only where the check is void. A
 *  check that can't be told, with whatever else can't be asked or read, stops nothing and is tried again. */
// canon:8ghvb1 — Undetermined is a first-class answer
''')
r('''export type StoppedBy = Exclude<PublishRefused, FileBeingDestroyed> | NotAnOwner | HoldInPlace | FileAbsent | GaveUp;''','''export type StoppedBy = Exclude<PublishRefused, FileBeingDestroyed> | NotAnOwner | FileAbsent | GaveUp;''')
cut('/** The prepared case waits for no time','/** The most items one page holds.')
r('''/** Takes a project, a position (or `null`) and a limit, and answers its signings, newest first, those stopped and
 *  canceled included,''','''/** Takes a project, a position (or `null`) and a limit, and answers its signings, newest first, those stopped
 *  included,''')
# ---- asking ----
r('''one asked for
 *  already is not asked again; any member who may ask may take it back.''','''one asked for
 *  already is not asked again; any member who may ask may take it back. An asking ends as well once a signing of the
 *  draft's case is recorded, or the draft is published or set aside, and one that ended doesn't come back: a signing
 *  that stops has a To-do of its own.''')
# ---- judging ----
r('''/** The most things one act judges, or one read answers for. */''','''/** The most things one act judges, or one read answers for; more are refused as `arguments_malformed`. */''')
r(''' *  source withheld; that it does tell; or it is `not_judged`, for want of a judgment or because this case or a
 *  published edition withholds another source, and is kept back as one that tells. With who judged it last and when. */''',''' *  source withheld; that it does tell; or it is `not_judged`, and is kept back as one that tells (rule: what was judged
 *  of a thing). With who judged it last and when; and its stamp, by which it is judged. Of a thing the caller may not
 *  see, nothing says whether it is there or has a newer version. */''')
r('''  readonly last: { readonly by: Actor; readonly at: Instant } | null;
};
''','''  readonly last: { readonly by: Actor; readonly at: Instant } | null;
  readonly stamp: ThinkingStamp;
};
/** How a thing stood when it was read for judging, opaque: another once it was judged again, or the record holds a newer
 *  version of it. It is read before the thing's words are, so that nobody's judgment passes to words they did not read,
 *  or takes another's place unseen. */
// canon:343836 — A write over a stale base is never silently applied
export type ThinkingStamp = Branded<string, "ThinkingStamp">;
/** A thing was judged again, or its words changed, since its stamp was read; the refusal names each by its place. Nothing
 *  is recorded, and they are read again. */
// canon:343836 — A write over a stale base is never silently applied
export type ThinkingMoved = "thinking_moved";
''')
r(''' *  with whether it would tell a reader of a source that this case withholds; and records it, all or none, answering how
 *  each stands.''',''' *  with whether it would tell a reader of a source that this case withholds, and its stamp; and records it, all or none,
 *  answering how each stands.''')
r(''' *  what `slice/projects` shows of a project opened, and on what a case opened to the public carries, which is prepared
 *  after. It takes nothing out of an edition published. A later judgment takes the place of an earlier one. An id that''',''' *  what every package shows of a project opened (`tellsOfSource` of `slice/project-stances`), and on what a case opened
 *  to the public carries: one prepared before a thing was judged to tell is not published (`ThinkingJudgedSince`), and
 *  is prepared again. It takes nothing out of an edition published. A later judgment takes the place of an earlier one.
 *  Which sources the case withholds is `preparedWithheld` of `slice/case-preparation`'s to say. An id that''')
r('''readonly things: readonly { readonly thing: string; readonly tells: boolean }[] },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld,''','''readonly things: readonly { readonly thing: string; readonly tells: boolean; readonly stamp: string }[] },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld | ThinkingMoved,''')
# ---- slots ----
r('// ---- the slots higher packages fill ----','// ---- the slot a higher package fills ----')
cut('/** Answers at once, waiting for nothing, whether a litigation hold covers','/** Answers the requests for comment still open')
cut('/** Answers the requests for comment still open','// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate\nexport type OpenRequestsReader','''/** Answers at once the requests for comment still open on any of the questions a case being signed states as findings,
 *  that the call may see, or `null` where they can't be read. */
''')
r('''export type OpenRequestsReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> },
) => readonly OpenRequest[] | null;
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, `ToSign` says
 *  that they can't be read. */''','''export type OpenRequestsReader = (
  ctx: CallContext,
  findings: readonly Id<string>[],
) => readonly OpenRequest[] | null;
/** Takes the handle and the reader `slice/action-dates` offers (`openRequestsFor`), and registers it; there is one.
 *  Until it is, `ToSign` says that they can't be read. */''')
# ---- items ----
r('''/** What an item about a signed case that was not published says: that its set time came, or that it was being
 *  published; and why. */
export type NotPublishedCode = "set_time_stopped" | "publishing_stopped" | StoppedBy;''','''/** What an item about a signed case that was not published says: that it was being published; and why. */
export type NotPublishedCode = "publishing_stopped" | StoppedBy;''')
r(''' *  to do nothing more.
 *
 *  A To-do for each signing that was stopped, once: the case is to be prepared or signed again. It says why by the code
 *  alone, never which source, person or check. It offers''',''' *  to do nothing more. It leaves by itself where that is said below, since an item is answered only while it stands. Each
 *  signing and each asking has a key of its own, so one put away hides none that comes after.
 *
 *  A To-do for each signing that was stopped, once: the case is to be prepared or signed again. It says why by the code
 *  alone, as `signings` gives it to whoever reads the item, never which source, person or check. It offers''')
cut('// canon:e4yyk8 — The ceremony\'s last step offers publishing now or at a set local date and time\n// canon:rab5ae','// canon:cg6zej — Publication ceremony\n// canon:t404bk','')
for k in ('rab5ae','e4yyk8','f354y7','rtryvj','zvg7vw'):
    assert 'canon:'+k not in t,k
import textwrap
def flow(t):
    L=t.split('\n'); out=[]; i=0
    pre=re.compile(r'^(// {0,6}| \*  (?: {2}| {4})?|/\*\* )(\S.*)$')
    def split(l):
        m=re.match(r'^(//|/\*\*| \*)( *)(.*)$',l)
        return m.groups() if m else None
    while i<len(L):
        l=L[i]; g=split(l)
        if not g or not g[2] or g[2].startswith(('|','canon:','----')) : out.append(l); i+=1; continue
        # paragraph: this line and the following of the continuing indent
        k,sp,tx=g; tagw=len(k)+len(sp)
        bullet=re.match(r'^(- |\d\. )',tx); base=tagw+(len(bullet.group(1)) if bullet else 0)
        if k=='/**': base=4
        j=i+1
        while j<len(L):
            n=split(L[j])
            if not n or not n[2] or n[2]=='/' or n[0]=='/**' or (k=='//')!=(n[0]=='//'): break
            if n[2].startswith(('|','canon:','----')) or re.match(r'^(- |\d\. )',n[2]) or re.match(r'^Rule: ',n[2]): break
            if len(n[0])+len(n[1])!=base: break
            j+=1
        para=L[i:j]
        bad=any(len(x)>120 for x in para) or any(len(x)<85 and len(x)+1+len(split(y)[2].split(' ')[0])<=118 for x,y in zip(para,para[1:]))
        if bad:
            words=' '.join([tx]+[split(x)[2] for x in para[1:]])
            cont=('//' if k=='//' else ' *'); cont=cont+' '*(base-len(cont))
            w=textwrap.wrap(words,width=120,initial_indent=k+sp,subsequent_indent=cont,break_long_words=False,break_on_hyphens=False)
            if len(w)>1 and w[-1].strip() =='*  */': w[-1]=' */'
            out+=w
        else: out+=para
        i=j
    return '\n'.join(out)
t=flow(t)
open(S+'paper.raw.ts','w').write(t)
