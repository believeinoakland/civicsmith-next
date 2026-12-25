import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:70])
        s=s.replace(a,b)
    open(f,'w').write(s)
I='packages/slice/inquiry/'
sub(I+'src/consumers.ts',[
('import { type AcquisitionFeedPosition, readingsAfter } from "@civicsmith/intake-text";','import { type AcquisitionFeedPosition, type ReadingId, readingsAfter } from "@civicsmith/intake-text";'),
('''    for (const { document, address, position } of stale.stale)
      pair(state, tx, document, document, String(position), address);
''','''    for (const { document, address, position } of stale.stale)
      pair(state, tx, document, document, String(position), address);
    pairReadAnew(state, tx, ctx, read.readings);
'''),
('''const isCited = (tx: Transaction, document: string)''','''/** Has each piece cited of a document set against a reading that had none before it, as the first after the text was
 *  cleared, where the piece is not of its chain. The piece was stale since the clearing, so content tells of it no more,
 *  and what its holder was told then is not what the new reading says. */
export function pairReadAnew(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  readings: readonly {
    readonly document: Id<string>;
    readonly reading: ReadingId | null;
    readonly before: ReadingId | null;
  }[],
): void {
  for (const { document, reading, before } of readings) {
    if (reading === null || before !== null) continue;
    const cited = runIn(
      tx,
      sql`SELECT DISTINCT address FROM ${LEG} WHERE kind = 'content' AND target = ${document} AND stands <> 'withdrawn'`,
    );
    for (const row of cited) {
      const address = String(row.address);
      const [piece = null] = contentNamed(state.given.contents, ctx, [{ document, address: address as never }]);
      if (piece?.stale && !piece.current) pair(state, tx, document, document, reading, address);
    }
  }
}
const isCited = (tx: Transaction, document: string)'''),
])
sub(I+'src/earned.ts',[
('''      const reading = citedFacts(text, document);
      conditions.push(condition("read_again", null, [document, reading.ok ? reading.value.reading : null]));
''','''      const read = citedFacts(text, document);
      conditions.push(
        read.ok
          ? condition("read_again", null, [document, read.value.reading])
          : condition("text_cleared", null, [document]),
      );
''')])
sub(I+'src/items.ts',[
('''/** Whether a pairing is told to a caller by another row of it already: the leg is one leg in the live basis and in every
 *  version, and what is told of it is told once. */''','''/** Whether a pairing is told to a caller by another row already: the leg is one leg in the live basis and in every
 *  version, and what is told of it is told once. Of a passage whose own document changed only the latest is told, since
 *  each is worked out against the text there is now. */'''),
('import { affectedBy } from "@civicsmith/slice-content";','import { citedFacts } from "@civicsmith/intake-text";\nimport { affectedBy } from "@civicsmith/slice-content";'),
('"newer_copy", "read_again", "by_comparison"]','"newer_copy", "read_again", "text_cleared", "by_comparison"]'),
('function isToldAlready(state: InquiryState, ctx: CallContext, question: Question, pairing: Pairing): boolean {','''function isToldAlready(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  pairing: Pairing,
  isOwn: boolean,
): boolean {'''),
('AND document = ${document} AND reading = ${reading} AND told = 1 AND closed IS NULL AND n < ${n}`','AND document = ${document} AND told = 1 AND closed IS NULL AND CASE WHEN ${isOwn ? 1 : 0} THEN n > ${n} ELSE reading = ${reading} AND n < ${n} END`'),
('  if (isToldAlready(state, ctx, question, pairing)) return null;','  const isOwn = document === leg.target.document;\n  if (isToldAlready(state, ctx, question, pairing, isOwn)) return null;'),
('''  const isOwn = document === leg.target.document;
  const values = { words: question.words, version, document };''','''  // With no text there is nothing to compare the passage with, and no reading to take.
  const isCleared = isOwn && !citedFacts(state.given.text, document).ok;
  const values = { words: question.words, version, document };'''),
('isOwn ? "read_again" : "newer_copy"','isCleared ? "text_cleared" : isOwn ? "read_again" : "newer_copy"'),
('derivation: { shown: true, how: { code: "by_comparison", values } },','derivation: isCleared ? null : { shown: true, how: { code: "by_comparison", values } },'),
('door: [onQuestion(D.adoptNewerCopy, question.id), onQuestion(D.keepCited, question.id)],','door: [...(isCleared ? [] : [onQuestion(D.adoptNewerCopy, question.id)]), onQuestion(D.keepCited, question.id)],'),
])
sub(I+'src/tables.ts',[('/** The parts newly cited that acquisition has still to be asked to interpret. */','/** The parts newly cited that `intake/interpretation` has still to be asked to interpret. */')])
sub(I+'src/citing.ts',[('until acquisition answers. */','until\n *  `intake/interpretation` answers. */')])
sub(I+'contract.ts',[
('''  | "read_again"
  /** Its author''','''  | "read_again"
  /** The text of its document was cleared and none is held now, as where its file was found altered: it counts as
   *  cited. */
  | "text_cleared"
  /** Its author'''),
('''that a newer copy of its document, or a new reading of it, no longer holds
 *  it, holds it changed, or cannot be told to hold it; and how that was worked out. */''','''that a newer copy of its document, or a new reading of it, no longer holds
 *  it, holds it changed, or cannot be told to hold it, as where its document's text was cleared (`text_cleared`); and
 *  how that was worked out. */'''),
('  "changed" | "not_found" | "undetermined" | "newer_copy" | "read_again" | "by_comparison";','  "changed" | "not_found" | "undetermined" | "newer_copy" | "read_again" | "text_cleared" | "by_comparison";'),
('''While the passage stands, nothing is said. Its doors
 *  are `adoptNewerCopy` and `keepCited`.''','''While the passage stands, nothing is said. Its doors
 *  are `adoptNewerCopy` and `keepCited`. Where its own document's text was cleared the passage is undetermined, and only
 *  `keepCited` is offered; the first reading after is a new pairing, and takes the place of that notice.'''),
])
W='packages/edge/words/src/words/'
sub(W+'items.ts',[('''      read_again: "Its document was read again. Take the new reading, or keep the one cited.",
''','''      read_again: "Its document was read again. Take the new reading, or keep the one cited.",
      text_cleared: "Its document's text can't be read any more. You are told again if that changes.",
''')])
sub(W+'codes/slice-inquiry.ts',[('''    read_again: "Its document has been read again.",
''','''    read_again: "Its document has been read again.",
    text_cleared: "Its document's text can't be read any more.",
''')])
C='packages/slice/content/'
sub(C+'contract.ts',[
('''whether the document has been read otherwise since it was made (`stale`);''','''whether the text it rests on was read otherwise, or cleared, since it was made, which is never undone (`stale`);'''),
('''whether it is stale, the document having been read otherwise since;''','''whether it is stale, the text it was of having been read otherwise, or cleared, since, which is never undone;'''),
])
sub(C+'src/start.ts',[
('''  const session = (ctx: CallContext) =>''','''  // An op of a copy asks for what makes copies before any other guard, which could answer as if the act could be done.
  const copying = () => {
    state.copies();
    return null;
  };
  const session = (ctx: CallContext) =>'''),
('op(D.photoMarks, [session]','op(D.photoMarks, [copying, session]'),
('op(D.markPhoto, [session, seen]','op(D.markPhoto, [copying, session, seen]'),
('    [session, (ctx, one) => marks.whyNotUnmarked','    [copying, session, (ctx, one) => marks.whyNotUnmarked'),
('op(D.howItTravels, [session]','op(D.howItTravels, [copying, session]'),
])
sub(C+'test/workers/passages.cases.ts',[('''    await assert.rejects(w.ask("ann", markPhoto, { document, areas: [] }), TypeError);
''','''    await assert.rejects(w.ask("ann", markPhoto, { document, areas: [] }), TypeError);
    await assert.rejects(w.ask("ann", withdrawMark, { mark: "mark-none", reason: "Not a plate" }), TypeError);
''')])
D='packages/slice/contradiction/'
sub(D+'src/deciding.ts',[
('''  return refuse(code, {
    items: [document as Id<string>],
''','''  const heldFor = code === "document_not_in_use" ? eyes.heldFor(document) : null;
  return refuse(code, {
    items: [document as Id<string>],
    ...(heldFor === null ? {} : { heldFor }),
''')])
sub(D+'src/sight.ts',[('''  /** Whether a document is held that the call may see and that is in use. */''','''  /** Why a document the call may see is out of use, or `null`. */
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  heldFor(document: string): string | null {
    const held = this.#held(document);
    return held?.held === "bundle" ? held.heldFor : null;
  }
  /** Whether a document is held that the call may see and that is in use. */''')])
sub(D+'test/workers/deciding.cases.ts',[('''    assert.equal(await refused("ann", shown(await w.read(threat), null)), "document_not_in_use");
''','''    const held = await w.read(threat);
    assert.deepEqual(await w.ask("ann", C.sayHowTheyDiffer, { ...say, ...shown(held, null) }), {
      ok: false,
      code: "document_not_in_use",
      items: [held],
      heldFor: "threat",
    });
''')])
