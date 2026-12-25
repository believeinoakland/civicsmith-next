import re
R='/home/user/sf-reading/'
def sub(f,prs):
    s=open(R+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('packages/found/reading/src/machine/state.ts',[("""/** Where a range of pages stands: its first page, how many are asked for, and the end of a range that failed, inside
 *  which the asking goes by halves. */
export interface RangeAt {
  readonly from: number;
  readonly count: number;
  readonly failing: number | null;
}
""","""/** Where a range of pages stands: its first page, how many are asked for, and the end of a range that failed, inside
 *  which the asking goes by halves; whether the PDF worker was needed for that range and ended on it, so that it is asked
 *  for each page of it with characters nobody decoded; and whether the range's notes were given with the document's
 *  facts. */
export interface RangeAt {
  readonly from: number;
  readonly count: number;
  readonly failing: number | null;
  readonly needed: boolean;
  readonly noted: boolean;
}
""")])
P='packages/found/reading/src/machine/pages.ts'
sub(P,[
("""function onwards(reading: Reading, from: number, failing: number | null, encrypted: boolean): Reading {
  const total = reading.pageCount ?? Number.POSITIVE_INFINITY;
  if (from >= total) return { ...reading, at: { at: "pictures" } };
  const inside = failing !== null && from < failing;
  const range: RangeAt = {
    from,
    count: Math.min(inside ? Math.ceil((failing - from) / 2) : RANGE, total - from),
    failing: inside ? failing : null,
  };
""","""function onwards(reading: Reading, from: number, before: RangeAt | null, encrypted: boolean): Reading {
  const total = reading.pageCount ?? Number.POSITIVE_INFINITY;
  if (from >= total) return { ...reading, at: { at: "pictures" } };
  const failing = before?.failing ?? null;
  const range: RangeAt =
    before !== null && failing !== null && from < failing
      ? { ...before, from, count: Math.min(Math.ceil((failing - from) / 2), total - from) }
      : wholly(from, Math.min(RANGE, total - from));
"""),
("""/** The step that reads a range:""","""/** A range that is no part of one that failed. */
const wholly = (from: number, count: number): RangeAt => ({ from, count, failing: null, needed: false, noted: false });

/** The step that reads a range:"""),
("""/** The reading at the pages from `from`: inside a range that failed the asking goes on by halves of what is left of it,
 *  past it by whole ranges again;""","""/** The reading at the pages from `from`, after the range `before`: inside a range that failed the asking goes on by
 *  halves of what is left of it, past it by whole ranges again;"""),
("""  at: { at: "pages", from: 0, count: RANGE, failing: null },
""","""  at: { at: "pages", ...wholly(0, RANGE) },
"""),
("""/** A range that was not read and will not be: asked for again by halves, until one page alone is given up. Where nothing
 *  of the document was read before it, the page after the first is tried once before the document is given up. */""",
"""/** The PDF worker's code for a document that opens only with a password: no smaller range of it would open either. */
const PASSWORD_REQUIRED = "password-required";

/** The PDF worker's codes for a file it reached and does not read, which the same build would give of it again. */
const FILE_REFUSED: ReadonlySet<string> = new Set([PASSWORD_REQUIRED, "document-unreadable", "over-worker-bound"]);

/** Whether the PDF worker's failure is no finding about the pages asked for: it was not ended on them, was given the
 *  file, and did not refuse it. */
const mayPass = ({ ended, unavailable, code }: StepFailed): boolean =>
  !ended && unavailable !== true && !FILE_REFUSED.has(code);

/** A range that was not read and will not be: asked for again by halves, until one page alone is given up. Where nothing
 *  of the document was read before it, the page after the first is tried once before the document is given up. `needed`
 *  says that the PDF worker ended on it. */"""),
("""  { encrypted = false, notes = [] }: { readonly encrypted?: boolean; readonly notes?: readonly Note[] } = {},
): Promise<Reading> | Reading {
  if (at.count > 1)
    return {
      ...reading,
      at: rangeStep({ from: at.from, count: Math.floor(at.count / 2), failing: at.from + at.count }, encrypted),
    };
  // The PDF worker is a program apart, which a later try may find well; this program would fail again.
  const unread = unreadBy(answer, encrypted ? "pdf-worker-failed" : "page-unreadable");
""","""  {
    encrypted = false,
    needed = at.needed,
    notes = [],
  }: { readonly encrypted?: boolean; readonly needed?: boolean; readonly notes?: readonly Note[] } = {},
): Promise<Reading> | Reading {
  if (at.count > 1) {
    // The notes of the range that gave the document's facts went with them, those of its halves included.
    const noted = at.noted || (at.from === 0 && reading.pageCount !== null);
    const half: RangeAt = {
      from: at.from,
      count: Math.floor(at.count / 2),
      failing: at.from + at.count,
      needed,
      noted,
    };
    return { ...reading, at: rangeStep(half, encrypted) };
  }
  const unread = unreadBy(answer, "page-unreadable");
"""),
("""rangeStep({ from: at.from + 1, count: 1, failing: null }, encrypted)""","""rangeStep(wholly(at.from + 1, 1), encrypted)"""),
("""    onwards(reading, at.from + 1, at.failing, encrypted),""","""    onwards(reading, at.from + 1, at, encrypted),"""),
("""  const notes = reading.pageCount === null ? [] : range.notes;""","""  const notes = reading.pageCount === null || at.noted ? [] : range.notes;"""),
("""  const needed = needsPdfWorker(pages);
  if (workers.pdf && needed)
    return { ...known, at: { at: "pdf-worker", hand, from: at.from, count: pages.length, failing: at.failing } };
""","""  // A half of a range the worker was needed for has what it would have had, had no page of the range ended the worker.
  const needed = needsPdfWorker(pages) || (at.needed && pages.some((page) => page.undetermined.some(isUndecoded)));
  if (workers.pdf && needed) return { ...known, at: { ...at, at: "pdf-worker", hand, count: pages.length } };
"""),
("""    if (!answer.ok) return unreadBy(answer, "pdf-worker-failed");
""","""    // A file it refused it would refuse again: it has done no better than tier 1.
    if (!answer.ok) return FILE_REFUSED.has(answer.code) ? null : unreadBy(answer, "pdf-worker-failed");
"""),
("""    onwards(reading, at.from + hand.pages.length, at.failing, false),""","""    onwards(reading, at.from + hand.pages.length, at, false),"""),
("""      ? halved(reading, at, answer)
      : landHand""","""      ? halved(reading, at, answer, { needed: true })
      : landHand"""),
("""/** The PDF worker's code for a document that opens only with a password: no smaller range of it would open either. */
const PASSWORD_REQUIRED = "password-required";

/** A page that was read, with""","""/** A page that was read, with"""),
("""  if (!answer.ok)
    return reading.n === 0 && !answer.ended && answer.code === PASSWORD_REQUIRED
      ? refusedWhole(reading, { why: "encrypted" })
      : halved(reading, at, answer, { encrypted: true });
  if (reading.lost !== null) return landLost(reading, reading.lost, true);
""","""  if (!answer.ok && !mayPass(answer))
    return reading.n === 0 && !answer.ended && answer.code === PASSWORD_REQUIRED
      ? refusedWhole(reading, { why: "encrypted" })
      : halved(reading, at, answer, { encrypted: true });
  if (reading.lost !== null) return landLost(reading, reading.lost, true);
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  if (!answer.ok)
    return landUnread(
      reading,
      at,
      { unread: "pdf-worker-failed", refusal: answer.code },
      onwards(reading, at.from + at.count, at, true),
    );
"""),
("""    onwards(reading, at.from + at.count, at.failing, true),""","""    onwards(reading, at.from + at.count, at, true),"""),
])
C='packages/found/reading/contract.ts'
sub(C,[
("""  /** The PDF worker was asked for it, for all of its text in an encrypted document and else for what tier 1 left
   *  undecoded, and could not be reached, failed or refused the file, by the code in the page's `refusal`, or did not
   *  answer for the page. A later try, or a later worker, may read it, or better what tier 1 gave of it, which stands
   *  meanwhile. A page that alone ends the worker at every try is no such page (`reader-ended`), nor is one too large
   *  for it (`page-over-bound`): both are settled. */
""","""  /** The PDF worker was asked for it, for all of its text in an encrypted document and else for what tier 1 left
   *  undecoded, and could not be reached or failed, by the code in the page's `refusal`, or did not answer for the page.
   *  A later try may read it, or better what tier 1 gave of it, which stands meanwhile. No such page is one that alone
   *  ends the worker at every try, one too large for it, or one of a file it refused as larger than it reads
   *  (`over-worker-bound`), as unreadable (`document-unreadable`) or for its password (`password-required`): the same
   *  build would do the same again, so each is settled. What text tier 1 gave of it then stands as the page's, which
   *  counts as read, its undecoded marks kept and the worker's code in its `refusal`; one with no text is
   *  `reader-ended`, `page-over-bound`, or, of a file refused, `undecoded`, or `page-unreadable` in an encrypted one. */
"""),
("""  /** The page could not be reached in the file. */
""","""  /** The page could not be reached in the file, or is of an encrypted file that the PDF worker refused. */
"""),
("""  /** Its reader was ended by the platform each time it was tried, and the caller gave the page up. */
""","""  /** Its reader, or its worker, was ended by the platform each time it was tried, and the caller gave the page up. No
   *  other reader gave text of it. */
"""),
(""" *  `ended` says the platform ended the program that did it. `unavailable`""",""" *  `ended` says the platform ended the program that did it on what was asked, so that what was asked is given up: it is
 *  said of a worker only where the worker still answers for its version, since one that answers nothing could not be
 *  reached, which says nothing of a page. `unavailable`"""),
("""Where the PDF worker
 *  fails otherwise, each such page is `pdf-worker-failed`, and is likewise owed. A document
""","""Where the PDF worker
 *  fails otherwise, each such page is `pdf-worker-failed`, and is likewise owed, but where it was ended or refused the
 *  file, as `PageUnread` says. A document
"""),
("""the PDF
 * worker's failure leaves tier 1's text standing and the pages it was needed for owed, but a range it was ended on is
 * asked for again in halves, and a page that alone ends it is settled; in an encrypted document, which it alone reads,
 * it is a range's failure as any other; a calibration""","""the PDF
 * worker's failure leaves tier 1's text standing and the pages it was needed for owed, those of an encrypted document,
 * which it alone reads, included; but a range it was ended on is asked for again in halves, of it too wherever a
 * character is undecoded, and a page that alone ends it is settled, as are the pages of a file it refuses; a calibration"""),
("""Only a document that cannot be opened,
 * as it is not where neither its first page nor its second can be read alone before any other, or""","""Only a document that cannot be opened,
 * as it is not where neither its first page nor its second can be read alone before any other for more than a worker's
 * failure that may pass, or"""),
])
T='packages/found/reading/src/rules/completeness.ts'
# acquisition
D='packages/intake/acquisition/src/drive.ts'
sub(D,[
("""export function ocrAnswer(
  answer: PageReading | PageRefusal | OcrUnanswered,
)""","""/** Whether a worker that gave no answer was ended by the platform on what it was asked: an HTTP status alone does not
 *  tell that from a worker that answers nothing, but one that still says its version is there. */
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
export const wasEnded = async (
  worker: { version(): Promise<{ readonly ok: boolean }> },
  answer: { readonly ok: boolean; readonly code?: string; readonly status?: number | null },
): Promise<boolean> =>
  answer.code === "worker-unreachable" && typeof answer.status === "number" && (await worker.version()).ok;

export function ocrAnswer(
  answer: PageReading | PageRefusal | OcrUnanswered,
  ended: boolean,
)"""),
("""  return ocrRefused(answer);
}

export function ocrRefused(answer: PageRefusal | OcrUnanswered)""","""  return ocrRefused(answer, ended);
}

/** The OCR worker's refusal or failure, `ended` where the platform ended it on what it was asked. */
export function ocrRefused(answer: PageRefusal | OcrUnanswered, ended: boolean)"""),
("""      return failed(answer.code, true, answer.status !== null);
""","""      return failed(answer.code, true, ended);
"""),
("""            ? failed(read.code, true, read.status !== null)
""","""            ? failed(read.code, true, await wasEnded(pdf, read))
"""),
("""ocrAnswer(read) }""","""ocrAnswer(read, await wasEnded(ocr, read)) }"""),
("""      if (passing.code === "worker-unreachable" && (step""","""      if (passing.code === "worker-unreachable" && !passing.ended && (step"""),
])
sub('packages/intake/acquisition/src/pictures.ts',[
("""  return { answer: read.ok ? read : ocrRefused(read), digest""","""  const answer = read.ok ? read : ocrRefused(read, await wasEnded(ocr, read));
  return { answer, digest"""),
("""  const isGone = !answer.ok && answer.code === "worker-unreachable";""","""  const isGone = !answer.ok && answer.code === "worker-unreachable" && !("ended" in answer && answer.ended);"""),
])
sub('packages/intake/acquisition/src/finish.ts',[
("""/** Why a whole reading made again has less of the document than the one held, the file not given for all of it or the
 *  PDF worker having failed: a page with less text than it had, or the rest of a document that was read to its end.
 *  `null` where it has no less. */""","""/** Why a whole reading made again has less of the document than the one held: a page with less text than it had, whose
 *  reader or worker failed, was ended, refused it or was not given the file; or the rest of a document that was read to
 *  its end. `null` where it has no less. */"""),
("""): "file-unavailable" | "pdf-worker-failed" | null {""","""): "file-unavailable" | "pdf-worker-failed" | "reader-ended" | null {"""),
("""    const { unread, glyphs } = json<PageRecord>(row.now);
    if ((unread === "file-unavailable" || unread === "pdf-worker-failed") && json<PageRecord>(row.held).glyphs > glyphs)
      return unread;
""","""    const { unread, refusal, glyphs } = json<PageRecord>(row.now);
    if (refusal === null || json<PageRecord>(row.held).glyphs <= glyphs) continue;
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    return unread === "file-unavailable" || unread === "reader-ended" ? unread : "pdf-worker-failed";
"""),
])
sub('docs/engineering/slices/splits/contracts/intake-acquisition.ts',[
("""A PDF worker
 *  that the platform ended on a range of pages, and that still says its version, does answer: the ladder asks for the
 *  range by halves (`answerStep` of `found/reading`), so that a page which ends it alone is settled as that and costs no
 *  other its text.""","""One that
 *  the platform ended on what it was asked, and that still says its version, does answer, and only of such a one is the
 *  ladder told `ended` (`StepFailed` of `found/reading`), never by an HTTP status alone: it asks the PDF worker for the
 *  range by halves, so that a page which ends a worker alone is settled as that and costs no other its text."""),
])
