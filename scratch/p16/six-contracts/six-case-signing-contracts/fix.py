import sys
W='/home/user/six-case-signing-contracts/docs/engineering/slices/splits/contracts/'
S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts/'
bad=0
def edit(name,pairs):
    global bad
    t=open(W+name).read()
    for a,b in pairs:
        if t.count(a)!=1: print(name,t.count(a),repr(a[:100])); bad=1; continue
        t=t.replace(a,b)
    return t
sig=edit('slice-case-signing.ts',[
# V4
("""// What moves it to `stopped` is in `StoppedBy`. With the stop, in one transaction: why; the signatures cleared, with
// what the case withholds and what is held to be linked; its files marked to be dropped; its To-do.
""","""// What moves it to `stopped` is in `StoppedBy`. With the stop, in one transaction: why; the signatures cleared, with
// what the case withholds and what is held to be linked; its files marked to be dropped; its To-do. Once its hours are
// over nothing of it is carried or published, though it reads `publishing` still: whoever comes to it first, an act or
// `case-publishing`, writes the stop.
"""),
# V5, V9
("""//      it is answered as it stands, `published` included, and nothing is asked of the prepared case, whose check has
//      ended by then; with others, `signing_moved`.
""","""//      it is answered as it stands, published or stopped included and whether or not the case was signed again since,
//      and nothing is asked of the prepared case, whose check has ended by then; with others, `signing_moved`. They
//      are told apart by a digest over the canonical JSON of the signatures sent, which is kept with the signing for
//      good, also once they are cleared. It is given to nobody and never travels: after a copy is put back, any
//      signatures sent for a signing made before are others.
"""),
("""//      present; `recheck`; and `readyEdition`, the last thing waited for. Then in one turn, waiting for nothing: the
//      signing is still live, what was judged since,""","""//      present; `recheck`; and `readyEdition`, the last thing waited for. Then in one turn, waiting for nothing: the
//      signing is still live and its hours aren't over, what was judged since,"""),
# V10
("""the signing is recorded. A call carries at most 2 GiB, a part in memory at a time, and keeps its place after each.
""","""the signing is recorded. A call carries at most 2 GiB and at most 5,000 files, whichever comes first, a part in memory
// at a time, and keeps its place after each. The first bounds the time it computes. The second bounds its requests to
// the stores, up to four for a small file: with the one for each of a case's 20,000 files that `readyEdition` makes,
// they stay under the 50,000 that `app/plane` allows a call.
"""),
# V3
("""//   | being put, held | the signing stopped | to be dropped |
//   | to be dropped | its upload abandoned, then `dropCarried` of `slice/publication` accepts, asked again until it does; or another live signing of the project carries the file, which it is then left to | gone |
""","""//   | owed, and never yet being put | the signing stopped | gone: it brought nothing |
//   | being put, held, or owed again after either | the signing stopped | to be dropped |
//   | to be dropped | its upload abandoned, then `dropCarried` of `slice/publication` accepts, asked again until it does. It isn't asked while another live signing of the project has the file among its own: it waits until that one is published or stopped, so that the file is named here for as long as the store may hold it | gone |
"""),
# V7 head
("""//   - `not_judged`: for want of a judgment, or by one of these. It is kept back as one that tells.
""","""//   - `not_judged`: for want of a judgment, or by one of these. It is kept back as one that tells.
//   - Nobody judges a record they aren't given. Of an id of a kind that the record holds, for which it gives this
//     caller nothing, whether it is hidden from them or not there, a judgment is not recorded, and it is answered as
//     `not_judged`, by nobody, whatever stands of it.
"""),
# CASE_SIGNING_PACKAGE
("""A signature over an edition that is not public never travels, nor does how far its files were
 *  carried.""","""A signature over an edition that is not public never travels, nor does how far its files were
 *  carried, nor the digest by which the same signatures are known again."""),
# V11
("""/** The handle of this package, given by the composition root to the packages that fill its slots. */""","""/** The handle of this package, by which the composition root fills its slot and has its rows rebuilt. */"""),
("// ---- the slot a higher package fills ----","// ---- the slot the composition root fills ----"),
("""/** Takes the handle and the reader `slice/action-dates` offers (`openRequestsFor`), and registers it; there is one.
 *  Until it is, `ToSign` says that they can't be read. */""","""/** Takes the handle and the reader made of `openRequestsFor` of `slice/action-dates`, and registers it; there is one.
 *  The composition root gives it, since that package is beneath this one and yet starts after it. Until it is given,
 *  `ToSign` says that they can't be read. */"""),
# V2
("""readers; `whole`, the scheduler's own context, which sees the whole record, under which nothing is written and
 *  nothing read is shown; the clock and the randomness. */""","""readers; `whole`, which gives the scheduler's own context, admitted by the composition root once the whole Durable
 *  Object is started: it sees the whole record, is asked for anew by each run that needs it, and under it nothing is
 *  written and nothing read is shown; the clock and the randomness. */"""),
("  readonly whole: CallContext;","  readonly whole: () => CallContext;"),
# V8
("""It stops each signing whose
 *    check is void (`heldStateOf` of `slice/case-preparation`) or whose hours are over (`GaveUp`), and drops the files
 *    of one that was stopped (rule: a file carried). *Cost:* a read of the signings that aren't done, and one request
 *    to the file store for each file to drop. What must be tried again is tried at growing intervals, at most an hour
 *    apart; and a signing that waits for its signer costs one firing, as its hours end.
""","""It stops each signing whose
 *    check is void or whose hours are over (`GaveUp`), and drops the files of one that was stopped (rule: a file
 *    carried). Its wake asks of each live signing whether its check is void (`heldStateOf` of `slice/case-preparation`),
 *    and is at once where it is: so an end to the hold, after which that package's own consumer has a text to clear and
 *    the alarm is armed, stops it at the next firing, and any other cause within the hour. From the instant the check
 *    is void nothing of the case is carried or published, whether or not the stop is written yet. *Cost:* a read of the
 *    signings that aren't done, and one request to the file store for each file to drop. What must be tried again is
 *    tried at growing intervals, at most an hour apart; and a signing that waits for its signer costs one firing an
 *    hour, so 24 at most, each a read of where its check stands.
"""),
# V7
("""/** The case opens the rest of its project's thinking to the public, and what may be shown of that has moved since it
 *  was prepared: a thing was judged to tell of a source, or an edition of the project was published that withholds a
 *  source which this case does not. Its text can't be taken back, so it is prepared again, which leaves out what is
 *  to be left out now. */""","""/** The case opens the rest of its project's thinking to the public, and what may be shown of that has moved since it
 *  was prepared: a thing was judged to tell of a source, or an edition of the project was published that withholds a
 *  source which this case does not. Since then is in or after the instant that `PreparedShown.at` of
 *  `slice/case-preparation` gives, which is read before anything of the text is, so that nothing slips between. Its
 *  text can't be taken back, so it is prepared again, which leaves out what is to be left out now. It is asked after
 *  every check of the case, so it is told only to one who may see all of it. */"""),
# V9
("""/** What was given is out of date. Of a `SigningRef`: another signing has been made since, or that one was made with
 *  other signatures, and `whatToSign` is read again.""","""/** What was given is out of date. Of a `SigningRef`: it was made into a signing with other signatures, or into none
 *  while another signing has been made since it was given; and `whatToSign` is read again."""),
# V8 / V6
("""What
 *    voids the prepared case stops it, so an owner who would stop it ends the hold (`endHold`);
""","""What
 *    voids the prepared case stops it, so an owner who would stop it ends the hold (`endHold`): from then on nothing
 *    more of it is carried and it can't be published;
"""),
(""" *  - `stopped`: it was not published, and won't be: publishing it takes a new signing. With why; what had changed,
 *    where the check no longer held; and, for an owner alone, which checks failed or what was wanted, with the
 *    published record's own reason in the place of `not_publishable`, and `null` to anyone else. A reason that would
 *    tell of a court order, of something deleted or of what was judged of the project's thinking is told as
 *    `case_not_ready` to whoever is no owner, and the last also to an owner who may not see all of the case. */
""",""" *  - `stopped`: it was not published, and won't be: publishing it takes a new signing. With why; `changed`, what had
 *    changed, where the check no longer held (`not_held`), and nothing for any other reason; and `failed`, which checks
 *    failed or what was wanted, with the published record's own reason in the place of `not_publishable`. All of that
 *    is told to an owner who may see all of the case. Anyone else is told one of three: `not_held`, with what had
 *    changed, as the prepared case tells them itself; `gave_up`; or `case_not_ready`, for every other reason alike, a
 *    key no longer accepted or a file gone among them. For them `failed` is always `null`. So nothing they read says
 *    that something of the project's thinking was judged to tell of a source, or what a court order or a deletion
 *    reached. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
"""),
# signCase again
("""The same call sent again is answered as the signing stands, once the edition is
 *  out too.""","""The same call sent again is answered as the signing stands, once the edition is
 *  out or the signing was stopped too."""),
# V12, A1
("""destroyed, which it waits for; its signer is no owner any more; a file it carries is gone from the team's store, or
 *  its bytes are no longer those the text states; or it was given up. It is `not_held` only where the check is void. A
 *  check that can't be told, with whatever else can't be asked or read, stops nothing and is tried again. */""","""destroyed, which it waits for; its signer is no owner any more, or no active member, either of which is
 *  `not_an_owner`; a file it carries is gone from the team's store, or its bytes are no longer those the text states;
 *  or it was given up. It is `not_held` only where the check is void. A check that can't be told or made, which
 *  `RecheckDetail` of `slice/case-preparation` tells by the state `undetermined`, with whatever else can't be asked or
 *  read, stops nothing and is tried again. */"""),
# V4
("""the record; or while a file it carries is being destroyed with something deleted, or was destroyed after it was
 *  carried, which is then carried anew. What is found to have changed stops it at once. */""","""the record; or while a file it carries is being destroyed with something deleted, or was destroyed after it was
 *  carried, which is then carried anew. Once they are over it is never published, by whatever call (rule: where a
 *  signing stands). What is found to have changed stops it at once. */"""),
("""A signing that is published or was stopped is answered so, and one that another call
 *  goes on with""","""A signing that is published or was stopped is answered so, one whose hours are
 *  over is stopped and answered so, and one that another call goes on with"""),
# A2
("""say. An id that names nothing the project has is taken like any other, so an answer never says what is there.
""","""say. An id that names nothing the project has is taken like any other, and a record that is hidden from the caller
 *  is answered as one that isn't there, by `not_judged` and with nothing recorded; so an answer never says what is
 *  there, and nobody clears words they can't read.
"""),
("Of a thing the caller may not\n *  see, nothing says whether it is there or has a newer version. */","Of a record the caller\n *  may not see, nothing says whether it is there, was judged or has a newer version. */"),
])
prep=edit('slice-case-preparation.ts',[
("""draft are exported. The text of a case not signed never is, nor how far what moved was dealt with. None of its
 *  tables is a source's: a pin names none (`CasePins` of `slice/case-checks`). */""","""draft are exported; which materials' sources each withholds, by digest, for administrators only. The text of a case
 *  not signed never is, nor how far what moved was dealt with. None of its tables is a source's: a pin names none
 *  (`CasePins` of `slice/case-checks`), and a digest withheld says nothing of who gave it. */"""),
("""/** A prepared case as it is listed: its id; the draft; the case and the edition it would be; who prepared it and when;
""","""/** A prepared case as it is listed: its id; the draft; the case and the edition it would be; who prepared it and when,
 *  by the instant read before anything of its text was, so that whatever moved while it was composed moved since;
"""),
("""// Each of these is given to the owner who prepared the case and to no other, in their own session. Nothing here is
""","""// Each of these is given to the owner who prepared the case and to no other, in their own session, but for
// `preparedWithheld`, which any owner's session is given. Nothing here is
"""),
("""/** Why a prepared case may not be signed or published now: its check is void or cannot be told, with where it stands;
 *  and what fails or is wanted, where the checks were run again. */""","""/** What a prepared case withholds, for the package that signs to compare what may be shown of a project's thinking:
 *  where the case stands; whether it rests on anything the caller may not see; and, by the record's own digest, every
 *  document and observation whose source its text withholds, each once, or `null` where that can't be read. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type PreparedWithheld = {
  readonly stands: HeldState;
  readonly unseen: boolean;
  readonly withheld: readonly Sha256Hex[] | null;
};
/** Takes the handle, the call's context, and a project and a prepared case from outside, and returns what it withholds,
 *  to a session of any owner of the project, whoever prepared it. It was kept as the case was prepared
 *  (`CaseComposed.withheld` of `slice/case-checks`), and stays once the case is published or void. The digests are
 *  shown to nobody and stated in no text. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export declare const preparedWithheld: (
  preparing: Preparing,
  ctx: CallContext,
  project: unknown,
  preparation: unknown,
) => Outcome<PreparedWithheld, PreparationUnknown | NotAnOwner>;

/** Why a prepared case may not be signed or published now: its check is void or cannot be told, with where it stands;
 *  and what fails or is wanted, where the checks were run again. `state` reads `undetermined` where all that stands
 *  against the case is that something could not be read or told, a check that could not be made and a part wanted as
 *  `readable` among it, and then it is always given; where anything was found to fail or lack, it never reads so,
 *  whatever else could not be read. So whoever goes on with a signed case tells what to try again from what changed. */
// canon:8ghvb1 — Undetermined is a first-class answer"""),
])
chk=edit('slice-case-checks.ts',[
(" *  (`attestTies` of `substrate/organisations`), `null` for not yet; and the instant it is prepared. */"," *  (`attestTies` of `substrate/organisations`), `null` for not yet; and the instant it is prepared, which its caller\n *  reads before it is composed. */"),
("""a part that can't be stated; the evidence in the form a review copy takes, what is not yet said left open; the
""","""a part that can't be stated; the evidence in the form a review copy takes, what is not yet said left open; what it
 *  gives `thinkingOf`, by the record's own digest: every document and observation whose source it withholds, each once,
 *  however far the project's thinking would be opened; the
"""),
("  readonly files: readonly FileBehind[];\n  readonly notes:","  readonly withheld: readonly Sha256Hex[];\n  readonly files: readonly FileBehind[];\n  readonly notes:"),
])
if bad: sys.exit(1)
# reflow with build.py's flow
src=open(S+'build.py').read(); i=src.index('import textwrap') if 'import textwrap' in src else src.index('def flow'); j=src.index('t=flow(t)')
ns={'re':__import__('re'),'textwrap':__import__('textwrap')}; exec(src[i:j],ns)
open(W+'slice-case-signing.ts','w').write(ns['flow'](sig))
open(W+'slice-case-preparation.ts','w').write(prep); open(W+'slice-case-checks.ts','w').write(chk)
