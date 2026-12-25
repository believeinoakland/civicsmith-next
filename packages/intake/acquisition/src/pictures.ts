// The pictures beside a document's text that a member asked to have read: one at a time, each asked of the OCR worker
// and landed by itself. No ladder is driven for them, and nothing else of the document changes.
import type { PictureNamed } from "@civicsmith/fleet-ocr-worker";
import type { ImageExtent } from "@civicsmith/found-passages";
import { type PictureGiven, readPicture, type StepFailed } from "@civicsmith/found-reading";
import { followPicture } from "@civicsmith/intake-interpretation";
import { endPictures, landPicture, type PictureGave, picturesStand, textsHeld } from "@civicsmith/intake-text";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { conversionOf } from "./beginning.ts";
import { logReading } from "./log.ts";
import { notePace } from "./pace.ts";
import type { Waited } from "./saved.ts";
import { runIn, type State } from "./state.ts";
import { WORK } from "./tables.ts";
import { tellEnded } from "./telling.ts";
import { accept } from "./values.ts";
import { isWaitedOut, over, silentAfter, stand, tryLater } from "./waiting.ts";
import { type Came, countTurn, dropWork, goOn, inWork, type Run } from "./work.ts";
import { askOcr, judge, type OcrRead } from "./workers.ts";

type Picture = PictureGave["picture"];
type PictureDigest = Extract<PictureNamed, { readonly part: unknown }>["part"];
/** What is kept of a request for pictures, in `wants` of its row: those left to ask for; how many it was for, and how
 *  many gave words; the engine that read its first; whether a step was tried as often as one is; and what was waited for
 *  in vain. */
export type PicturesWanted = {
  readonly left: readonly Picture[];
  readonly total: number;
  readonly gave: number;
  readonly engine: PictureGiven["engine"];
  readonly spent: boolean;
  readonly silent: readonly Waited[];
};
/** A request for these pictures, each by its place, as its row keeps it. */
export const picturesWanted = (left: readonly Picture[]): PicturesWanted => ({
  left,
  total: left.length,
  gave: 0,
  engine: null,
  spent: false,
  silent: [],
});

/** The picture as the worker is asked for it: at its place on the page that paints it, or as the member of the container
 *  whose digest its place has. */
function named(picture: Picture): { readonly page: number; readonly picture: PictureNamed } {
  const { page, part, rect } = picture as ImageExtent;
  if (part !== undefined) return { page: 0, picture: { part: part as string as PictureDigest } };
  if (page === undefined || rect === undefined) throw new Error("acquisition: a picture is asked for by no place");
  return { page, picture: { rect } };
}

/** Reads the next picture of a request, and lets the other requests go before what is left of it; or ends the request
 *  once none is left. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export async function readPicturesOf(state: State, ctx: CallContext, run: Run, capture: Sha256Hex): Promise<Came> {
  const { document, work } = run;
  const wanted = work.wants as unknown as PicturesWanted;
  const [picture] = wanted.left;
  const [held] = textsHeld(state.given.text, ctx, [document]);
  if (typeof held !== "object" || held === null || held.stands !== "read") return "landing_over";
  if (picture === undefined) return move(state, ctx, run, capture, wanted, null);

  const left = { ...wanted, left: wanted.left.slice(1) };
  const place = canonicalJson(picture as unknown as JsonValue);
  const isThere = (one: Picture) => canonicalJson(one as unknown as JsonValue) === place;
  if (![...picturesStand(state.given.landing, document)].some((one) => isThere(one.picture)))
    return move(state, ctx, run, capture, left, null);

  const gave = { picture, reading: held.reading.reading, asked: asked(run) };
  if (state.given.ocr === null) {
    const read = { ok: false, unread: "no-ocr-worker", refusal: null, producer: null } as const;
    return move(state, ctx, run, capture, left, { ...gave, read, digestChecked: false });
  }
  const began = state.given.clock.now();
  const gone = over(run, "ocr-worker", wanted.silent);
  let came: OcrRead | { readonly failed: StepFailed };
  if (gone !== null) came = { failed: gone };
  else {
    const first = run.judged === null ? await askOcr(state, ctx, document, named(picture)) : { judge: run.judged };
    const given = "judge" in first ? await judge(state, ctx, run, first.judge) : first;
    if ("stands" in given) return stand(state, ctx, run, given.stands);
    if ("judge" in given) throw new Error("acquisition: bytes that were judged are to be judged");
    came = given;
  }
  const failed = "failed" in came ? came.failed : null;
  if (failed !== null && isWaitedOut(run, "ocr-worker", failed, wanted.silent))
    return tryLater(state, ctx, run, failed);
  const read = readPicture("read" in came ? came.read : { ...came.failed, again: false }, {
    engine: wanted.engine,
    // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
    confidenceFloor: null,
    conversion: conversionOf(state, ctx, document),
  });
  const engine = "read" in came && came.read.ok ? came.read.engine : null;
  const next = {
    ...left,
    gave: left.gave + (read.ok ? 1 : 0),
    engine: wanted.engine ?? engine,
    spent: wanted.spent || failed?.again === true || gone !== null,
    silent: silentAfter(wanted.silent, "ocr-worker", failed),
  };
  const took = "read" in came ? state.given.clock.now() - began : null;
  return move(state, ctx, run, capture, next, { ...gave, read, digestChecked: "read" in came && came.checked }, took);
}
const asked = ({ work }: Run) => {
  if (work.asked === null) throw new Error("acquisition: nobody asked for pictures");
  return work.asked;
};

/** Lands what a picture gave, `null` for one that the text shows no more, with how long the worker took, and moves the request on, or ends it with its
 *  last, in one commit. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function move(
  state: State,
  ctx: CallContext,
  run: Run,
  capture: Sha256Hex,
  wanted: PicturesWanted,
  gave: PictureGave | null,
  took: number | null = null,
): Came {
  const { document, work } = run;
  const { kinds, landing } = state.given;
  const moved = inWork(state, ctx, run, (tx) => {
    if (gave !== null) {
      const landed = landPicture(landing, tx, ctx, document, gave);
      if (!landed.ok) return landed;
      if (gave.read.ok) followPicture(kinds, tx, document, gave.picture);
    }
    if (took !== null) notePace(tx, "picture", 1, took);
    const { left, total } = wanted;
    if (left.length > 0) {
      runIn(
        tx,
        sql`UPDATE ${WORK} SET wants = ${JSON.stringify(wanted)}, moved = ${state.now()}, progress_of = 'pictures', progress_read = ${total - left.length}, progress_total = ${total} WHERE document = ${document}`,
      );
      countTurn(state, tx, run);
      goOn(state, tx, run, false);
      return accept("stops" as const);
    }
    endPictures(landing, tx, document, asked(run));
    logReading(state, tx, ctx, document, capture, { spent: wanted.spent, took: false, pictures: wanted.gave });
    tellEnded(state, tx, ctx, work, wanted.gave < total);
    dropWork(tx, document);
    return accept("ended" as const);
  });
  if (moved.ok) return moved.value;
  switch (moved.code) {
    case "work_lost":
    case "document_unknown":
    case "document_not_in_use":
      return moved.code;
    // The text was cleared or is another by now.
    default:
      return "landing_over";
  }
}
