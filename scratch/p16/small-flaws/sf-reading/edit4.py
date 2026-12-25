exec(open('/tmp/claude-0/s/952222146101/scratchpad/small-flaws/sf-reading/edit3.py').read().split("sub('packages")[0])
sub('packages/intake/acquisition/src/pictures.ts',[("notGiven, ocrRefused }","notGiven, ocrRefused, wasEnded }")])
sub('packages/found/reading/contract.ts',[
("""settled where the PDF worker did no better or was not needed, and owed""","""settled where the PDF worker did no better, refused the file or was not needed, and owed"""),
("""but a range it was ended on is asked for again in halves, of it too wherever a
 * character is undecoded, and a page that alone ends it is settled, as are the pages of a file it refuses; a calibration""","""but a range it was ended on is asked for again in halves, each half of
 * it that has an undecoded character too, a page that alone ends it is settled, and so are the pages of a file it
 * refuses; a calibration"""),
("""can be read alone before any other for more than a worker's
 * failure that may pass, or""","""can be read alone before any other, the PDF worker having
 * ended on both, or"""),
])
sub('packages/found/reading/test/machine-pages.test.ts',[
("""  const by = async (answer: NonNullable<Readers["pdf-worker"]>) => {
    const { asks, pieces, finished } = await drive(told(), { ...pdf(pages), "pdf-worker": answer });""","""  const by = async (answer: NonNullable<Readers["pdf-worker"]>, readers = pdf(pages)) => {
    const { asks, pieces, finished } = await drive(told(), { ...readers, "pdf-worker": answer });"""),
("""    return { asks: asks.slice(2), text: textOf(heldUnits(pieces)), records, finished };""","""    return { asks: asks.slice(2), pieces, text: textOf(heldUnits(pieces)), records, finished };"""),
("""  // Page 1 ends it, so page 0 is read without it.
  const ended = await by((step) =>
    step.from + step.count > 1 ? failed({ ended: true, code: "ended" }) : workerRead(step),
  );
""","""  // A file it refused it would refuse again, so nothing is owed.
  const refused = await by(() => failed({ code: "over-worker-bound" }));
  assert.deepEqual(refused.records, [
    [null, "over-worker-bound"],
    ["undecoded", "over-worker-bound"],
  ]);
  assert.deepEqual(refused.finished.owed, []);
  // Page 1 ends it, so page 0 is read without it, though alone it would not have needed the worker.
  const notes = [{ code: "xref-reconstructed", textLost: false }] as const;
  const few: MadePage[] = [{ text: "abcdefghi", marks: missing(0, 3) }, { text: "", marks: missing(1, 9) }];
  const ended = await by(
    (step) => (step.from + step.count > 1 ? failed({ ended: true, code: "ended" }) : workerRead(step)),
    { ...pdf(few), pages: (step) => ({ ok: true, range: rangeOf(few, step, { notes }) }) },
  );
  assert.deepEqual(ended.pieces[0]?.first?.notes, notes);
  assert.deepEqual(
    ended.pieces.flatMap((piece) => piece.notes),
    [],
    "what was noted with the document's facts is not told again with a half of that range",
  );
"""),
("""  for (const code of ["worker-unreachable", "digest-mismatch"])
    for (const pages of [1, 300]) {
      const { finished, asks } = await drive(told(), { ...locked(pages), "pdf-worker": () => failed({ code }) });
      assert.deepEqual(finished.stated, { why: "reader-failed", code });
      assert.ok(asks.length <= 10, `${asks.length} steps`);
    }
});
""","""  for (const pages of [1, 300]) {
    const by = (code: string) => drive(told(), { ...locked(pages), "pdf-worker": () => failed({ code }) });
    const refused = await by("document-unreadable");
    assert.deepEqual(refused.finished.stated, { why: "reader-failed", code: "document-unreadable" });
    assert.ok(refused.asks.length <= 10, `${refused.asks.length} steps`);
    // One that a later try may find well has not found that the document can't be read.
    const { finished, asks, pieces } = await by("worker-unreachable");
    assert.equal(finished.stated, null);
    assert.deepEqual([finished.counters.owed, finished.owed.length, finished.completeness], [pages, pages, "partial"]);
    assert.deepEqual(new Set(finished.owed.map(({ why }) => why)), new Set(["pdf-worker-failed"]));
    assert.equal(heldRecords(pieces)[0]?.refusal, "worker-unreachable");
    assert.ok(asks.length <= 10, `${asks.length} steps`);
  }
});
"""),
("""  assert.deepEqual(over.finished.owed, [{ page: 149, why: "pdf-worker-failed" }]);
  assert.equal(heldRecords(over.pieces)[149]?.refusal, "over-worker-bound");""","""  assert.deepEqual(over.finished.owed, []);
  const { unread, refusal } = heldRecords(over.pieces)[149] ?? {};
  assert.deepEqual([unread, refusal], ["page-unreadable", "over-worker-bound"]);"""),
])
