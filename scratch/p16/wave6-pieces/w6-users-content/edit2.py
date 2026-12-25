import sys
R='/home/user/w6-users-content/'
def sub(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        n=s.count(a)
        if n!=1: sys.exit(f'{f}: {n} x {a[:80]!r}')
        s=s.replace(a,b)
    open(p,'w').write(s)
C='packages/slice/content/src/'
import subprocess
for f in ['kinds.ts','copies.ts','start.ts']:
    p=R+C+f; s=open(p).read(); s=s.replace('state.copying.','state.copies().'); open(p,'w').write(s)
sub(C+'state.ts',
 ('''  /** What makes the copies. An item of a copy asks for it first, so that one asked where none is made writes nothing. */
  get copying():''','''  /** What makes the copies. Every item of a copy asks for it first, so that one asked for where none is made throws
   *  before it writes or tells anything. */
  copies():'''),
 ('arm(this.copying.scheduler)','arm(this.copies().scheduler)'))
G='  const state = ContentState.of(contents);\n'
sub(C+'copies.ts',('''async (contents: Contents, ctx, document, copy, range) => {
'''+G,'''async (contents: Contents, ctx, document, copy, range) => {
'''+G+'  state.copies();\n'))
sub(C+'covering.ts',
 ('''coverDocument = async (contents, ctx, document, cover) => {
'''.replace('coverDocument =','coverDocument: typeof C.coverDocument =')+G,'''coverDocument: typeof C.coverDocument = async (contents, ctx, document, cover) => {
'''+G+'  state.copies();\n'),
 ('''typeof C.coveredText = (contents, ctx, document, copy) => {
'''+G,'''typeof C.coveredText = (contents, ctx, document, copy) => {
'''+G+'  state.copies();\n'),
 ('''typeof C.tellsCovered = (contents, stated, texts) => {
'''+G,'''typeof C.tellsCovered = (contents, stated, texts) => {
'''+G+'  state.copies();\n'))
sub(C+'carrying.ts',
 ('''): Promise<Outcome<Carried, DocumentUnknown | NothingCaptured>> {
''','''): Promise<Outcome<Carried, DocumentUnknown | NothingCaptured>> {
  state.copies();
'''),
 ('''  const viewer = new Viewer(ContentState.of(contents), ctx);
''',G+'''  state.copies();
  const viewer = new Viewer(state, ctx);
'''),
 ('''  const state = ContentState.of(contents);
  return stated.filter(''','''  const state = ContentState.of(contents);
  state.copies();
  return stated.filter('''))
sub(C+'marks.ts',
 ('''): Promise<Outcome<PhotoShown, DocumentUnknown | NotAPhoto>> {
''','''): Promise<Outcome<PhotoShown, DocumentUnknown | NotAPhoto>> {
  state.copies();
'''),
 ('''): Promise<Outcome<PhotoShown, MarkingRefused>> {
''','''): Promise<Outcome<PhotoShown, MarkingRefused>> {
  state.copies();
'''),
 ('''): Promise<Outcome<PhotoShown, MarkUnknown | MarkWithdrawn | DocumentNotInUse | WordsMalformed>> {
''','''): Promise<Outcome<PhotoShown, MarkUnknown | MarkWithdrawn | DocumentNotInUse | WordsMalformed>> {
  state.copies();
'''))
sub(C+'listening.ts',
 ('''/** Marks what rested on another chain than the one there is now, at one place or, with `null`, in the whole document's
 *  text. What was stale already is marked anew where it was the reading before's again. */''','''/** Marks what rested on another chain than the one there is now, at one place or, with `null`, in the whole document's
 *  text. What was stale already is marked anew where it was the reading before's again, which nothing is where there was
 *  none (`before` is `null`), as after a text was cleared. */'''),
 ('''  before: CanonicalChain | null,
  now: CanonicalChain | null,
''','''  before: { readonly chain: CanonicalChain | null } | null,
  now: CanonicalChain | null,
'''),
 ('(s.at IS NULL OR p.chain IS ${before})','(s.at IS NULL OR (${bit(before !== null)} AND p.chain IS ${before?.chain ?? null}))'),
 ('''  const chain = canonicalOf(now?.chain ?? null);
  if (now === null || chain !== null)
    markStale(state, tx, document, { rests: "reading", canon: null }, canonicalOf(before?.chain ?? null), chain);
''','''  const chain = canonicalOf(now?.chain ?? null);
  if (now === null || chain !== null) {
    const was = before === null ? null : { chain: canonicalOf(before.chain) };
    markStale(state, tx, document, { rests: "reading", canon: null }, was, chain);
  }
'''),
 ('''    const [was, is] = [read.before, read.now].map((one) => (one === null ? null : canonicalChain(one)));
    markStale(state, tx, document, { rests: "picture", canon }, was ?? null, is ?? null);
''','''    markStale(
      state,
      tx,
      document,
      { rests: "picture", canon },
      { chain: canonicalOf(read.before) },
      canonicalOf(read.now),
    );
'''),
 ('import { type CanonicalChain, canonicalChain } from','import type { CanonicalChain } from'),
 ('import { FEED_MOST, idOf, limitOf } from','import { bit, FEED_MOST, idOf, limitOf } from'),
)
sub(C+'making.ts',('than the one asked for: acquisition gives a page','than the one asked for: `intake/text` gives a page'),('/** The pieces as acquisition gives them','/** The pieces as `intake/text` gives them'))
K='packages/slice/content/contract.ts'
sub(K,
 ('''/** What content is given at startup: its store handle; its own space of the files the system derives (`kernel/store`'s
 *  `derived`), where the copies are kept; the handles of capture, review (the documents held, and which are newer),
 *  withholding (by which it forgets a document expunged), file safety, acquisition, provenance and ties; its holds on
 *  ops, on the record, bound with `OBSERVATION`, and on the scheduler; the readers of the contribute capability, of a
 *  member's place in a project, of active members and of a project's owners; the team's jurisdiction, in whose zone a
 *  member's dates are read; whether an active profile lists a kind of lawful demand; the clock and the randomness. */''',
'''/** What content is given at startup: its store handle; the handles of review (the documents held, and which are newer),
 *  withholding (by which it forgets a document expunged), file safety, text, acquisition, provenance and ties; its holds
 *  on ops and on the record, bound with `OBSERVATION`; the readers of the contribute capability, of a member's place in
 *  a project, of active members and of a project's owners; the team's jurisdiction, in whose zone a member's dates are
 *  read; whether an active profile lists a kind of lawful demand; the clock and the randomness.
 *
 *  And what makes copies, which are given all three or left out all three: `derived`, its own space of the files the
 *  system derives (`kernel/store`'s `derived`), where the copies are kept; `capturing`, capture's handle, which tells
 *  where a document came from; and `scheduler`, its hold there. Without them no copy is made, and each item of a copy is
 *  a defect and throws: `photoMarks`, `markPhoto`, `withdrawMark`, `readCopy`, `howItTravels`, `carry`,
 *  `carriageLapsed`, `coverDocument`, `coveredText` and `tellsCovered`. */'''),
 ('''  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly acquiring''','''  readonly store: PackageStore;
  readonly derived?: FileStore;
  readonly capturing?: Capturing;
  readonly scheduler?: SchedulerHold;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly acquiring'''),
 ('''  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly contribute''','''  readonly record: RecordHold;
  readonly contribute'''),
 ('''export type RegistrationRefused = "registration_refused";

/** Takes what content is given; gives acquisition its reading listener (`registerReadingListener`), so that in the
 *  transaction that changes a document's reading every piece whose text rested on the earlier chain is marked stale;
 *  gives withholding `forgetContent` (`registerDocumentForgetter`); registers with the record who may open an
 *  observation to the team; registers its consumer; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root,''','''export type RegistrationRefused = "registration_refused";
/** One or two of the three that make copies were given (`ContentStart`), and not all. */
export type CopiesGivenInPart = "copies_given_in_part";

/** Takes what content is given; gives `intake/text` its reading listener (`registerReadingListener`), so that in the
 *  transaction that changes a document's reading, or clears its text, every piece whose text rested on the earlier
 *  chain is marked stale; gives withholding `forgetContent` (`registerDocumentForgetter`); registers with the record who
 *  may open an observation to the team; registers its consumer, where it is given what makes copies; provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root,'''),
 (''' *  A new reading marks a piece stale, and the attestations of its text with it, only where its own chain is another
 *  now, so a reading that gave the same chain marks none, and one that gave none, having failed, marks none either;
 *  stale is never undone. Where a document comes back to a chain it had before, its pieces of that chain are again
 *  those of its current reading (`current`), though they stay marked stale. A typing, an image cited as itself and an
 *  observation rest on no reading and are never stale.
''',''' *  It goes by the chains told (`ReadingChanged`), never by which reading it is, since one reading may be told of again
 *  as more of its pages land. The pages told spare no piece: every address is of the document's whole chain. A new
 *  reading marks a piece stale, and the attestations of its text with it, only where its own chain is another now, so a
 *  reading that gave the same chain marks none, and one that gave none, having failed, marks none either. Where a text
 *  is cleared, or the words of a picture, every piece that rested on them is marked then. Stale is never undone. Where a
 *  document comes back to a chain it had before, once cleared too, its pieces of that chain are again those of its
 *  current reading (`current`), though they stay marked stale. A typing, an image cited as itself and an observation
 *  rest on no reading and are never stale.
'''),
 ('''  Contents,
  RegistrationRefused | OpNotOwned''','''  Contents,
  CopiesGivenInPart | RegistrationRefused | OpNotOwned'''),
 ('''/** The place given is none that `found/passages` can read; the detail names the fault. */''','''/** The place given is none that `found/passages` can read, or it is longer than a place is. The refusal tells as facts
 *  the field that cannot be read (`field`) and why (`reason`), or the place's length (`size`) and the most there may be
 *  (`bound`); of a value that is no place at all, such as one of an unknown kind, it tells nothing more. */'''),
 ('''/** The place lies outside the document, or is of a kind this document does not have; the detail carries the figure it
 *  lies outside (`OutsideBound`). */''','''/** The place lies outside the document, or is of a kind this document does not have; the refusal carries what it lies
 *  outside, with the figure where there is one (`outside`). */'''),
 ('''/** What a typed refusal of a place carries: `found/passages`' finding. */''','''/** What a refusal of a place tells beyond its code, in the form in which an op's refusal does (`RefusedWhy` of
 *  `kernel/ops`), so that whoever asks passes it on as it is. It is told only of a document the call may see. */'''),
 ('''export type PlaceFinding = {
  readonly bounds?: AsData<ExtentUnreadable | Exclude<ExtentBounds, { readonly ok: true }>>;
};
''','''export type PlaceFinding = Pick<RefusedWhy, "outside" | "facts">;
'''),
)
