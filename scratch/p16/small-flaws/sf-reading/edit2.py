def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('contract.ts',[
(''' *  part a held reading has of a page an engine or a model transcribed; or what tier 1 gave of a page that needed the
 *  PDF worker, which was not given the file (`file-unavailable`). */''',''' *  part a held reading has of a page an engine or a model transcribed; or what tier 1 gave of a page that needed the
 *  PDF worker, which was not given the file (`file-unavailable`) or failed on it (`pdf-worker-failed`). */'''),
('''  /** The OCR worker, or the PDF worker for a page of an encrypted document, could not be reached, failed, or did not
 *  answer for it; a later try may read it. */
  | "worker-failed"
'''.replace('\n *','\n   *') if False else '''  /** The OCR worker, or the PDF worker for a page of an encrypted document, could not be reached, failed, or did not
   *  answer for it; a later try may read it. */
  | "worker-failed"
''','''  /** The OCR worker could not be reached, failed, or did not answer for it; a later try may read it. */
  | "worker-failed"
  /** The PDF worker was asked for it, for all of its text in an encrypted document and else for what tier 1 left
   *  undecoded, and could not be reached, failed or refused the file, by the code in the page's `refusal`, or did not
   *  answer for the page. A later try, or a later worker, may read it, or better what tier 1 gave of it, which stands
   *  meanwhile. A page that alone ends the worker at every try is no such page (`reader-ended`), nor is one too large
   *  for it (`page-over-bound`): both are settled. */
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  | "pdf-worker-failed"
'''),
('''  /** Text is there that no reader decoded. It is settled where the PDF worker did no better or was not needed, and owed
   *  where it was needed and none is installed (`noPdfWorker`). */''','''  /** Text is there that no reader decoded. It is settled where the PDF worker did no better or was not needed, and owed
   *  where it was needed and none is installed (`noPdfWorker`); where that worker failed, the page says so instead
   *  (`pdf-worker-failed`). */'''),
('''/** Ask for the live calibration of an engine, by the name and version its first page was read with: once a reading. */''',
'''/** Ask for the live calibration of the engine or the model that answered, `engine`, by the name and version it gave: once
 *  for each in a reading. A model that names itself another way between two answers is another version, asked about by
 *  itself. */'''),
(''' *  did not give it, which says nothing of the file: each page then left unread for it, or with characters the PDF worker
 *  was asked for still undecoded, is `file-unavailable` and stays owed, and what text it has stands. A document
 *  refused or cut short for it says so by this `code` alone (`StatedWhy`). */''',''' *  did not give it, which says nothing of the file: each page then left unread for it, or with characters the PDF worker
 *  was asked for still undecoded, is `file-unavailable` and stays owed, and what text it has stands. Where the PDF worker
 *  fails otherwise, each such page is `pdf-worker-failed`, and is likewise owed. A document
 *  refused or cut short for it says so by this `code` alone (`StatedWhy`). */'''),
('''/** A model's transcription: its name and version, and the text of each page it read. */''','''/** A model's transcription: the name and version of the one model that read all these pages, and the text of each page
 *  it read. It states no letter: a model has one only by a calibration (`CalibrationStep`). */'''),
('''/** A live calibration of the engine asked about: its id and its letter, which stands in place of the one the worker
 *  states; or `null` for none. */''','''/** A live calibration of the engine or model asked about: its id, who measured it, and its letter, which stands in place
 *  of the one the OCR worker states; or `null` for none, by which a model's text has no letter. */'''),
(''' * asked for again in halves until one page alone is stated unread; a page the OCR worker cannot read is stated; the PDF
 * worker's failure leaves tier 1's text standing, and in an encrypted document, which it alone reads, is a range's
 * failure as any other; a calibration not read is none; a document's piece after the first''',''' * asked for again in halves until one page alone is stated unread; a page the OCR worker cannot read is stated; the PDF
 * worker's failure leaves tier 1's text standing and the pages it was needed for owed, but a range it was ended on is
 * asked for again in halves, and a page that alone ends it is settled; in an encrypted document, which it alone reads,
 * it is a range's failure as any other; a calibration not read is none; a document's piece after the first'''),
(''' *  including) from the first to the last whose text it is, in the first piece with text. A page between them that is
 *  unread or kept gave none of the text, and its record says so, but for a page `file-unavailable` that is no picture:
 *  its own text is there. */''',''' *  including) from the first to the last whose text it is, in the first piece with text. A page between them that is
 *  unread or kept gave none of the text, and its record says so, but for a page `file-unavailable` or
 *  `pdf-worker-failed` that is no picture: its own text is there. */'''),
(''' *  reading of pictures, with its letter and calibration; a model's; or a held reading's pages under the chain they were
 *  read by. */''',''' *  reading of pictures, with its letter, who measured it, and its calibration; a model's, with the same, each `null`
 *  where it has no calibration; or a held reading's pages under the chain they were read by. */'''),
('''  | { readonly by: "model"; readonly model: string; readonly version: string; readonly pages: readonly number[] }
''','''  // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
  | {
      readonly by: "model";
      readonly model: string;
      readonly version: string;
      readonly cap: CapLetter | null;
      readonly measuredBy: string | null;
      readonly calibration: string | null;
      readonly pages: readonly number[];
    }
'''),
(''' * step, unmeasured. A picture's reading is its pixels and then its engine; a model's carries no letter. A part of no
''',''' * step, unmeasured. A picture's reading is its pixels and then its engine or its model; a model's letter is refused with
 * no calibration beside it, and undetermined where it has none. A part of no
'''),
])
sub('CLAUDE.md',[('`pictures.ts`: the OCR worker, its calibration, a model.','`pictures.ts`: the OCR worker, a model, and the calibration of each engine or model that answered.'),
('A range that fails is asked for again by halves, by whichever reader reads it.','A range that fails is asked for again by halves, by whichever reader reads it; one tier 1 read, only where the PDF worker was ended on it.')])
sub('src/machine/pictures.ts',[('''  return { ...way, cap, measuredBy: live.measuredBy, calibration: live.id };''','''  return Object.assign({}, way, { cap, measuredBy: live.measuredBy, calibration: live.id });''')])
sub('test/rules-chain.test.ts',[('''  model: "vision",
''','''  model: "vision",
  cap: null,
  measuredBy: null,
  calibration: null,
''')])
sub('test/rules-completeness.test.ts',[('a page the OCR worker did not reach, refused, or read with another engine is owed, as is one whose file was not given; one it read to nothing is not','a page a worker did not reach, refused, or read with another engine is owed, as is one whose file was not given; one read to nothing is not'),
('["engine-differs", "file-unavailable", ...ocr.slice(1)]','["engine-differs", "file-unavailable", ...ocr.slice(1), "pdf-worker-failed"].sort()')])
s=open('test/machine-pages.test.ts').read()
a='assert.deepEqual(over.finished.owed, [{ page: 149, why: "worker-failed" }]);'
assert a in s
s=s.replace(a,a.replace('"worker','"pdf-worker')).replace('''    { page: 0, why: "worker-failed" },
    { page: 2, why: "worker-failed" },''','''    { page: 0, why: "pdf-worker-failed" },
    { page: 2, why: "pdf-worker-failed" },''')
i=s.index('test("a PDF worker that fails for good leaves'); j=s.index('  // One that was not given the file has not found',i)
s=s[:i]+'''// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
test("a page the PDF worker failed on is owed, its text standing, until it alone ends the worker at every try", async () => {
  const pages: MadePage[] = [
    { text: "ab", marks: missing(0, 9) },
    { text: "", marks: missing(1, 1) },
  ];
  const by = async (answer: NonNullable<Readers["pdf-worker"]>) => {
    const { asks, pieces, finished } = await drive(told(), { ...pdf(pages), "pdf-worker": answer });
    const records = heldRecords(pieces).map(({ unread, refusal }) => [unread, refusal]);
    return { asks: asks.slice(2), text: textOf(heldUnits(pieces)), records, finished };
  };
  const lost = await by(() => failed());
  assert.deepEqual(lost.text, [[0, "ab"]]);
  assert.deepEqual(lost.records, [
    ["pdf-worker-failed", "lost"],
    ["pdf-worker-failed", "lost"],
  ]);
  assert.deepEqual(
    lost.finished.owed,
    [0, 1].map((page) => ({ page, why: "pdf-worker-failed" })),
  );
  assert.deepEqual(lost.finished.counters, { written: 1, skipped: 0, owed: 2, failed: 0 });
  assert.deepEqual(lost.finished.words, { read: 1, total: null });
  const silent = await by((step) => workerRead(step, { 1: null }));
  assert.deepEqual(silent.records, [
    [null, null],
    ["pdf-worker-failed", "page-not-answered"],
  ]);
  // Page 1 ends it, so page 0 is read without it.
  const ended = await by((step) =>
    step.from + step.count > 1 ? failed({ ended: true, code: "ended" }) : workerRead(step),
  );
  assert.deepEqual(ended.asks, ["pdf-worker 0+2", "pages 0+1", "pdf-worker 0+1", "pages 1+1", "pdf-worker 1+1"]);
  assert.deepEqual(ended.text, [[0, "worker 0"]]);
  assert.deepEqual(ended.records, [
    [null, null],
    ["reader-ended", "ended"],
  ]);
  assert.deepEqual(ended.finished.owed, []);
'''+s[j:]
open('test/machine-pages.test.ts','w').write(s)
s=open('test/machine-reread.test.ts').read()
a='// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription\ntest("a model that fails'
assert s.count(a)==1
s=s.replace(a,'''// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
test("a model's text carries the letter of its version's live calibration, asked for once for each version, and none without one", async () => {
  const most = readBounds.reading.ocr_pages.standard;
  const scans = Array.from({ length: 3 * most }, (_, page) => scan(page));
  const before = await drive(told({ workers: { pdf: true, ocr: false } }), pdf(scans));
  const purpose = purposeOf("transcribe-pages", scans.map((_, page) => page), heldOf(before));
  const live = { id: "cal-1", letter: "B", measuredBy: "team pages" } as const;
  const asked: string[] = [];
  const { finished } = await drive(told({ purpose }), {
    transcriber: ({ pages: of }) => ({
      ok: true,
      model: "vision",
      version: of.includes(most) ? "4" : "3",
      pages: of.map((page) => ({ page, text: "seen" })),
    }),
    calibration: ({ engine, version }) => {
      asked.push(`${engine} ${version}`);
      return { ok: true, calibration: version === "3" ? live : null };
    },
  });
  assert.deepEqual(asked, ["vision 3", "vision 4"]);
  assert.deepEqual(
    finished.chain
      ?.filter(({ step }) => step === "ai_transcription")
      .map(({ version, cap, measuredBy, calibration }) => [version, cap, measuredBy, calibration]),
    [
      ["3", "B", "team pages", "cal-1"],
      ["4", null, null, null],
    ],
  );
  assert.ok(finished.chain);
  assert.deepEqual(derivationCap(finished.chain, 0), { letter: "B" });
});

'''+a)
open('test/machine-reread.test.ts','w').write(s)
