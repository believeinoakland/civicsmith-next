// One page read: its image made, the engine's reading of it judged, and the page turned where that reads better.

import type {
  DroppedBoxes,
  FailedStage,
  Legibility,
  OcrLine,
  PageImage,
  PageReading,
  PageRefusal,
  PictureNamed,
  ReadingNote,
} from "../contract.ts";
import { type Capture, DigestMismatched } from "./capture.ts";
import type { EngineReading, EngineSession, OcrEngine } from "./engine.ts";
import { CAP, MEASURED_BY } from "./identity.ts";
import { namedPicture } from "./named-picture.ts";
import { type Bare, kindOf, type Rendered, renderPage, renderPicture } from "./page-image.ts";

/** A word the engine rated at or over this counts as read. Over the photographed pages the tests hold, the share of
 *  words so rated comes within a tenth of the share truly read, which is what makes it a statement and not a guess. */
const READ_CONFIDENCE = 0.6;

const QUARTER_TURNS = [90, 180, 270];

/** The refusal of a page for an error nothing foresaw. */
export const failed = (stage: FailedStage, e: unknown): Bare<PageRefusal> => ({
  ok: false,
  code: "reading-failed",
  stage,
  error: e instanceof Error ? e.name : typeof e,
  detail: String(e instanceof Error ? e.message : e).slice(0, 200),
});

/** A page read at one turn: what the engine gave, judged, and what the choice between two turns rests on. */
interface Attempt {
  readonly image: PageImage;
  readonly lines: readonly OcrLine[];
  readonly dropped: DroppedBoxes;
  readonly legibility: Legibility | null;
  /** The mean of the engine's ratings of the words, which parts two readings with one share of words read. */
  readonly rating: number;
  /** How far clockwise the engine found this image turned from upright, null when it could not tell. */
  readonly turned: number | null;
}

function judge(image: PageImage, page: number, reading: EngineReading): Attempt {
  const lines: OcrLine[] = [];
  let blank = 0;
  let unanchored = 0;
  for (const { text, rect, confidence } of reading.lines) {
    if (text.trim() === "") blank++;
    else if (!rect.every(Number.isFinite)) unanchored++;
    else
      lines.push({
        text,
        // canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
        confidence: confidence >= 0 && confidence <= 1 ? { basis: "engine", value: confidence } : "none",
        source: { kind: "pdf-page", page, rect, space: "image-px" },
      });
  }
  const words = reading.words.length;
  const read = reading.words.filter((c) => c >= READ_CONFIDENCE).length;
  const rated = reading.words.filter(Number.isFinite);
  return {
    image,
    lines,
    dropped: { blank, unanchored },
    legibility: lines.length > 0 && words > 0 ? { words, read } : null,
    rating: rated.length === 0 ? 0 : rated.reduce((sum, c) => sum + c, 0) / rated.length,
    turned: reading.turned,
  };
}

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
const underAFifth = (l: Legibility | null): boolean => l !== null && l.read * 5 < l.words;
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
const underFourFifths = (l: Legibility | null): boolean => l !== null && l.read * 5 < l.words * 4;

const yieldsNoText = (a: Attempt): boolean => a.lines.length === 0 || underAFifth(a.legibility);

/** How many words an attempt read, 0 where the engine rated none. */
const readOf = (a: Attempt): number => a.legibility?.read ?? 0;

const shareOf = (a: Attempt): number => (a.legibility === null ? 0 : a.legibility.read / a.legibility.words);

/** Whether the lines run up the image, as on a page turned a quarter turn: the median of their widths over their
 *  heights, for the lines long enough to have a direction, is under one. */
function linesRunUp(lines: readonly OcrLine[]): boolean {
  const aspects = lines
    .filter((l) => l.text.trim().length >= 3)
    .map(({ source: { rect } }) => (rect[2] - rect[0]) / (rect[3] - rect[1]))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const median = aspects[aspects.length >> 1];
  return median !== undefined && median < 1;
}

/** Whether the page is upright as far as its lines show: it holds text, and the lines run across the image. */
const liesUpright = (a: Attempt): boolean => !yieldsNoText(a) && !linesRunUp(a.lines);

/** Whether the page reads better in `a` than in `b`: lines before none; lines across the image before lines up it, since
 *  the engine reads a page on its side as well as an upright one (426 words of the tests' scan against 405 upright),
 *  unless they read under half as many words, as a stray mark across a page does; then more words read, never a larger
 *  share of fewer, for one mark taken for a word is all of its reading; then the share, then the words' mean rating. */
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
function readsBetter(a: Attempt, b: Attempt): boolean {
  if (a.lines.length === 0 || b.lines.length === 0) return a.lines.length > 0;
  const across = !linesRunUp(a.lines);
  if (across === linesRunUp(b.lines)) return across ? readOf(a) * 2 >= readOf(b) : readOf(b) * 2 < readOf(a);
  if (readOf(a) !== readOf(b)) return readOf(a) > readOf(b);
  return shareOf(a) > shareOf(b) || (shareOf(a) === shareOf(b) && a.rating > b.rating);
}

/** Reads the page at `page` of the capture, or the picture named in its place. */
// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
export async function readPage(
  engine: OcrEngine,
  capture: Capture,
  page: number,
  picture?: PictureNamed,
): Promise<Bare<PageReading | PageRefusal>> {
  const session = engine.open();
  try {
    return await readTurning(session, capture, page, picture);
  } finally {
    session.close();
  }
}

async function readTurning(
  engine: EngineSession,
  capture: Capture,
  page: number,
  picture: PictureNamed | undefined,
): Promise<Bare<PageReading | PageRefusal>> {
  const kind = picture === undefined ? kindOf(capture) : "picture";
  const file = picture === undefined ? null : namedPicture(capture, page, picture);
  const render = (turn: number): Promise<Rendered> =>
    file === null ? renderPage(capture, page, turn) : renderPicture(file, turn);

  const attempt = async (turn: number): Promise<Attempt | Bare<PageRefusal>> => {
    let stage: FailedStage = "image";
    capture.failure = null;
    try {
      const rendered = await render(turn);
      if (!rendered.ok) return rendered;
      if (rendered.frame === null) return judge(rendered.image, page, { lines: [], words: [], turned: 0 });
      stage = "engine";
      return judge(rendered.image, page, await engine.read(rendered.frame));
    } catch (e) {
      if (capture.failure instanceof DigestMismatched) return { ok: false, code: "digest-mismatch" };
      return capture.failure === null ? failed(stage, e) : failed("capture", capture.failure);
    }
  };

  const first = await attempt(0);
  if ("ok" in first) return first;
  let chosen = first;
  let failure: Bare<PageRefusal> | null = null;
  const notes: ReadingNote[] = [];

  // The engine's word on which way up a page is can be trusted on a full-resolution scan and is often wrong on a
  // smaller image, and a page read upside down can pass for one that is a third legible. So the word only says which
  // turn to try first, and what each turn reads decides: a page is read at every way up until one is upright and
  // clearly legible, which a good scan is as it lies.
  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  const asked = first.turned === null ? -1 : (360 - first.turned) % 360;
  let undetermined = asked !== 0 && !QUARTER_TURNS.includes(asked);
  for (const turn of [...QUARTER_TURNS].sort((a, b) => Number(b === asked) - Number(a === asked))) {
    if (liesUpright(chosen) && !underFourFifths(chosen.legibility)) break;
    const turned = await attempt(turn);
    if ("ok" in turned) {
      undetermined = true;
      if (turned.code === "reading-failed" || turned.code === "digest-mismatch") failure ??= turned;
    } else if (readsBetter(turned, chosen)) chosen = turned;
  }
  // A page may hold text at the way up that failed, so finding none at the others says nothing of the page.
  if (failure !== null && yieldsNoText(chosen)) return failure;
  if (undetermined) notes.push("orientation-undetermined");

  const { lines, dropped, image, legibility } = chosen;
  const { digestChecked } = capture;
  if (legibility !== null && underAFifth(legibility))
    return { ok: false, code: "not-legible", kind, digestChecked, legibility, notes };
  if (lines.length === 0) return { ok: false, code: "nothing-read", kind, digestChecked, dropped, notes };
  if (underFourFifths(legibility)) notes.push("partly-legible");
  return {
    ok: true,
    page,
    kind,
    digestChecked,
    lines,
    dropped,
    image,
    legibility,
    notes,
    // The measurement is of pages: of a picture beside a document's text it says nothing.
    // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
    cap: picture === undefined ? CAP : null,
    measuredBy: picture === undefined ? MEASURED_BY : null,
  };
}
