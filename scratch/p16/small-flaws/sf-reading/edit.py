import sys
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)

sub('src/rules/completeness.ts',[('  "worker-failed": "owed",\n','  "worker-failed": "owed",\n  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read\n  "pdf-worker-failed": "owed",\n')])
sub('src/rules/tiers.ts',[
('''/** Whether what a page holds is the document's own text: that of a page read, and of one told as unread because the
 *  file was not given for the rest of it, but no page number beside a picture still unread. */''',
'''/** Whether what a page holds is the document's own text: that of a page read, and of one told as unread because the
 *  file was not given for the rest of it or the PDF worker failed on it, but no page number beside a picture still
 *  unread. */'''),
('''  (unread === "file-unavailable" &&''','''  ((unread === "file-unavailable" || unread === "pdf-worker-failed") &&'''),
])
sub('src/rules/chain.ts',[
('''    case "model":
      // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
      // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
      return [
        { step: "pixels", cap: null },
        { step: "ai_transcription", engine: part.model, version: part.version, cap: null },
      ];
''','''    case "model": {
      // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
      // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
      // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
      const measured = { cap: part.cap, measured_by: part.measuredBy, calibration: part.calibration };
      return [
        { step: "pixels", ...measured },
        { step: "ai_transcription", engine: part.model, version: part.version, ...measured },
      ];
    }
''')])
sub('src/machine/pages.ts',[
('''/** Why a page is unread, or `null` where it is read or has nothing on it. `given` is why the PDF worker, where it was
 *  asked, gave no text of it. */
function unreadOf(
  page: LadderPage,
  ocr: boolean,
  given: PdfWorkerAnswer["pages"][number]["unread"] = null,
): PageUnread | null {''','''/** Why the PDF worker, where it was asked, gave no text of a page: what it said of the page, or how it failed on it. */
type NotGiven = PdfWorkerAnswer["pages"][number]["unread"] | ReturnType<typeof unreadBy<"pdf-worker-failed">>;

/** Whether characters are on a page of text that nobody decoded, for which the PDF worker is asked. */
const lacksText = (page: LadderPage): boolean =>
  page.undetermined.some(isUndecoded) && picturePages([page]).length === 0;

/** Why a page is unread, or `null` where it is read or has nothing on it. One that the PDF worker failed on, or was not
 *  given the file for, is unread whatever text it has: the worker has not found that it can't read the rest. */
function unreadOf(page: LadderPage, ocr: boolean, given: NotGiven = null): PageUnread | null {
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  if ((given === "file-unavailable" || given === "pdf-worker-failed") && lacksText(page)) return given;'''),
('''  if (given === "page-over-bound") return given;
''','''  if (given === "page-over-bound" || (given === "reader-ended" && lacksText(page))) return given;
'''),
('unreadBy(answer, encrypted ? "worker-failed" : "page-unreadable")','unreadBy(answer, encrypted ? "pdf-worker-failed" : "page-unreadable")'),
('''  const refused = new Map(given.map(({ page, unread }) => [page, unread]));
  // A worker that was not given the file has not found that it can't read what tier 1 left, and a later one may.
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  const isOwed = (page: LadderPage): boolean =>
    answer?.ok === false &&
    answer.unavailable === true &&
    page.undetermined.some(isUndecoded) &&
    picturePages([page]).length === 0;
''','''  const said = new Map(given.map(({ page, unread }) => [page, unread]));
  const notGiven = (page: number): NotGiven => {
    if (answer === null) return null;
    if (!answer.ok) return unreadBy(answer, "pdf-worker-failed");
    const why = said.get(page);
    return why === undefined ? "pdf-worker-failed" : why;
  };
'''),
('''      unread: (page) =>
        isOwed(page) ? "file-unavailable" : unreadOf(page, reading.told.workers.ocr, refused.get(page.page)),
''','''      unread: (page) => unreadOf(page, reading.told.workers.ocr, notGiven(page.page)),
'''),
('''        answer === null || won.has(page) || (refused.get(page) !== "page-over-bound" && !undetermined.some(isUndecoded))
          ? null
          : answer.ok
            ? (refused.get(page) ?? null)
            : answer.code,
''','''        answer === null || won.has(page) || (said.get(page) !== "page-over-bound" && !undetermined.some(isUndecoded))
          ? null
          : answer.ok
            ? codeSaid(said, page)
            : answer.code,
'''),
('''/** Lands the range in hand, with''','''/** The PDF worker's code for a page it gave no text of, or that it left the page out of its answer. */
const codeSaid = (said: ReadonlyMap<number, string | null>, page: number): string | null =>
  said.has(page) ? (said.get(page) ?? null) : "page-not-answered";

/** Lands the range in hand, with'''),
('''  if (at.hand !== null) return landHand(reading, at, at.hand, answer);
''','''  if (at.hand !== null)
    // Which of several pages ended the worker nobody can tell, and the others may be read without it.
    return !answer.ok && answer.ended && !answer.unavailable && at.count > 1
      ? halved(reading, at, answer)
      : landHand(reading, at, at.hand, answer);
'''),
('''        if (!whys.has(page)) return "worker-failed";
''','''        if (!whys.has(page)) return "pdf-worker-failed";
'''),
('''      refusal: ({ page }) => (whys.has(page) ? (whys.get(page) ?? null) : "page-not-answered"),
''','''      refusal: ({ page }) => codeSaid(whys, page),
'''),
])
sub('src/machine/settle.ts',[('''export const unreadBy = ({ ended, unavailable }: StepFailed, failed: PageUnread): PageUnread => {
''','''export const unreadBy = <F extends PageUnread>(
  { ended, unavailable }: StepFailed,
  failed: F,
): F | "file-unavailable" | "reader-ended" => {
''')])
sub('src/machine/state.ts',[
('''/** A page an engine read, waiting for its engine's calibration. */''','''/** What a model gave of the pages asked of it, waiting for the model's calibration: each page's text, a blank one left
 *  out. */
export interface ReadTranscript {
  readonly pages: readonly { readonly page: number; readonly text: string }[];
  readonly way: Extract<Way, { readonly by: "model" }>;
}

/** A page an engine read, waiting for its engine's calibration. */'''),
('''  | { readonly at: "calibration"; readonly read: ReadPicture }''','''  | { readonly at: "calibration"; readonly read: ReadPicture | ReadTranscript }'''),
('''  /** The engine's calibration, `null` until it is asked for. */
  readonly calibration: { readonly answer: CalibrationAnswer["calibration"] } | null;''','''  /** The calibration of each engine or model asked about so far, by its name and version; `null` for one with none. */
  readonly calibrations: readonly {
    readonly engine: string;
    readonly version: string;
    readonly live: CalibrationAnswer["calibration"];
  }[];'''),
('"reading-state/6"','"reading-state/7"'),
])
sub('src/machine/begin.ts',[('    calibration: null,\n','    calibrations: [],\n')])
sub('src/machine/step.ts',[('''      const { engine, version } = at.read.way;
      return { ask: "calibration", engine, version };''','''      return { ask: "calibration", ...namedBy(at.read.way) };''')
,('''function askAt(''','''/** The engine or the model, as its calibration is asked for. */
export const namedBy = (way: ReadPicture["way"] | ReadTranscript["way"]) => ({
  engine: way.by === "ocr" ? way.engine : way.model,
  version: way.version,
});

function askAt('''),
('''  readingOf,
''','''  type ReadPicture,
  type ReadTranscript,
  readingOf,
''')])
p='src/machine/pictures.ts'
s=open(p).read()
i=s.index('  return told.calibration === null ?')
j=s.index('// ---- a model ----')
s=s[:i]+'''  return calibrated(told, read) ?? landPicture(told, picture, read);
}

/** The reading with the calibration of what read this still to be asked for, or `null` where it was asked for before. */
const calibrated = (reading: Reading, read: ReadPicture | ReadTranscript): Reading | null =>
  calibrationIn(reading, read.way) === undefined ? { ...reading, at: { at: "calibration", read } } : null;

/** The live calibration of the engine or model of this name and version: `null` for none, `undefined` until asked. */
const calibrationIn = (
  { calibrations }: Reading,
  way: ReadPicture["way"] | ReadTranscript["way"],
): CalibrationAnswer["calibration"] | undefined => {
  const { engine, version } = namedBy(way);
  return calibrations.find((of) => of.engine === engine && of.version === version)?.live;
};

/** The way with its live calibration's letter, who measured it and its id; as it states itself where it has none. */
// canon:8yraw6 — Calibration
// canon:153d8a — The recalibration consumer never manufactures a measurement
function measured<W extends ReadPicture["way"] | ReadTranscript["way"]>(reading: Reading, way: W): W {
  const live = calibrationIn(reading, way) ?? null;
  if (live === null) return way;
  // canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
  const cap = weaker(live.letter, conversionOf(reading)?.cap ?? null);
  return { ...way, cap, measuredBy: live.measuredBy, calibration: live.id };
}

/** The page as its engine read it, under the engine's calibration where it has one. */
async function landPicture(reading: Reading, picture: OpenPicture, read: ReadPicture): Promise<Reading> {
  const got = await filled(reading, picture, { ...read, way: measured(reading, read.way) });
  if (got === null) return notRead(reading, picture, "nothing-read", null, { legibility: read.legibility });
  const left = without({ ...got.reading, at: { at: "pictures" } }, new Set([picture.page]));
  return landed(left, {
    units: got.read.units,
    pages: [got.read.record],
    lines: read.lines,
  });
}

export async function takeCalibration(
  reading: Reading,
  read: ReadPicture | ReadTranscript,
  answer: CalibrationAnswer | StepFailed,
): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  const calibration = answer.ok ? answer.calibration : null;
  // One that cannot stand in a chain, naming no id or a letter that is none, is none.
  const given = calibration && {
    cap: calibration.letter,
    measuredBy: calibration.measuredBy,
    calibration: calibration.id,
  };
  const stands = given !== null && composeChain([{ ...read.way, ...given, pages: [0] }], null).ok;
  const live = { ...namedBy(read.way), live: stands ? calibration : null };
  const known: Reading = { ...reading, calibrations: [...reading.calibrations, live] };
  return "page" in read ? landPicture(known, current(known), read) : landTranscript(known, read);
}

// ---- a model ----

export async function takeTranscript(reading: Reading, answer: TranscriberAnswer | StepFailed): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  if (!answer.ok) return landTranscript(reading, null);
  const { model, version } = answer;
  const way = { by: "model", model, version, cap: null, measuredBy: null, calibration: null } as const;
  // A model that does not say which it is is not believed, whatever it read.
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  if (!composeChain([{ ...way, pages: [0] }], null).ok) return landTranscript(reading, null);
  const asked = new Set(nextPictures(reading).map(({ page }) => page));
  const pages = answer.pages.flatMap(({ page, text }) =>
    asked.has(page) && glyphs(text) > 0 ? [{ page, text }] : [],
  );
  if (pages.length === 0) return landTranscript(reading, null);
  const read: ReadTranscript = { pages, way };
  return calibrated(reading, read) ?? landTranscript(reading, read);
}

/** The pages asked of a model: those it gave text of, under the model's calibration where it has one, and the others
 *  standing as they were. `read` is `null` where it gave none. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
async function landTranscript(reading: Reading, read: ReadTranscript | null): Promise<Reading> {
  const asked = nextPictures(reading);
  let next = without({ ...reading, at: { at: "transcriber" } }, new Set(asked.map((picture) => picture.page)));
  const reads: PageRead[] = [];
  const kept: number[] = [];
  const way = read && measured(reading, read.way);
  const texts = new Map(read?.pages.map(({ page, text }) => [page, text]));
  for (const picture of asked) {
    const text = texts.get(picture.page);
    const got =
      text === undefined || way === null
        ? null
        : await filled(next, picture, {
            text,
            way,
            producer: {
              tier: 4,
              program: "transcriber",
              build: null,
              engine: way.model,
              version: way.version,
            },
            discarded: 0,
            gap: false,
            legibility: null,
          });
    if (got === null) kept.push(picture.page);
    else {
      next = got.reading;
      reads.push(got.read);
    }
  }
  return landed(next, {
    units: reads.flatMap((read) => read.units),
    pages: reads.map((read) => read.record),
    kept,
  });
}
'''
open(p,'w').write(s)
sub(p,[('import { nextPicture, nextPictures } from "./step.ts";','import { namedBy, nextPicture, nextPictures } from "./step.ts";'),
('  type ReadPicture,\n','  type ReadPicture,\n  type ReadTranscript,\n'),
('import { readBounds } from "@civicsmith/found-runtime-limits";','import { glyphs } from "@civicsmith/found-recognisers";\nimport { readBounds } from "@civicsmith/found-runtime-limits";')])
