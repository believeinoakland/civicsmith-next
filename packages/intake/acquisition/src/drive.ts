// A run on one document's work: the ladder driven a step at a time, its state kept in the commit that follows each, so
// that a run cut short at any instant is gone on with where it stood.
import { answerStep, beginReading, nextStep, type ReadingPurpose, type StepFailed } from "@civicsmith/found-reading";
import { transportOf } from "@civicsmith/intake-capture";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import { beginBody, heldForReading, mayLand } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { end } from "./ending.ts";
import { clearAltered, clearRegister, howHeld, isInUse, isOfOtherBytes } from "./following.ts";
import { land } from "./landing.ts";
import { type Beside, readSaved, saveLadder } from "./saved.ts";
import { done, runIn, type State } from "./state.ts";
import { type Asking, answerOf, OpenFile } from "./stepping.ts";
import { WORK } from "./tables.ts";
import { tellStopped } from "./telling.ts";
import { DAY, givenUp, isGivenUp, mayTryAgain, THREW, waitAfter } from "./trying.ts";
import { accept, after } from "./values.ts";
import {
  beginAnew,
  comeBack,
  dropWork,
  goOn,
  inWork,
  type Run,
  standStill,
  take,
  type WorkLost,
  waitOut,
} from "./work.ts";
import { workersOf } from "./workers.ts";

type HeldFile = HeldDocument & { readonly capture: NonNullable<HeldDocument["capture"]>; readonly bytes: number };
/** Why a run goes no further with a document: its time is over or the work stands still (`stops`), the work ended
 *  (`ended`), or what is beneath says that nothing of it may land. */
type Came = "stops" | "ended" | WorkLost | "document_not_in_use" | "document_unknown" | "landing_over";

/** Goes on with one document's work until it ends, stands still, or the run's time is over; and answers whether it
 *  ended. A run that throws has had a try of the step it was at: nothing it did in that step was kept. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function turn(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  hasTime: () => boolean,
): Promise<boolean> {
  const run = take(state, ctx, document);
  if (run === null) return false;
  let file: OpenFile | null = null;
  try {
    const [facts] = heldDocuments(state.given.reviewing, ctx, [document]);
    if (facts === undefined || facts === null || facts.capture === null || facts.bytes === null)
      return settle(state, ctx, run, "document_unknown");
    if (!isInUse(state, ctx, document)) return settle(state, ctx, run, "document_not_in_use");
    file = new OpenFile(state, ctx, document, facts.bytes);
    return settle(state, ctx, run, await drive(state, ctx, run, facts as HeldFile, file, hasTime));
  } catch {
    inWork(state, ctx, run, (tx) => {
      const wait = isGivenUp(run.tries) ? DAY : waitAfter(run.tries);
      standStill(tx, run, run.tries, THREW, after(state.now(), wait));
      return done;
    });
    return false;
  } finally {
    file?.release();
  }
}

async function drive(
  state: State,
  ctx: CallContext,
  run: Run,
  facts: HeldFile,
  file: OpenFile,
  hasTime: () => boolean,
): Promise<Came> {
  const { document } = run;
  run.at = run.reading === null ? null : readSaved(state, document, facts.capture);
  if (run.at === null) {
    // What a model was asked for may have been paid for, and its answer went with the state.
    if (run.reading !== null && run.work.what === "transcription")
      return end(state, ctx, run, besideOf("pages"), facts.capture, null);
    const began = begin(state, ctx, run, facts);
    if (began !== "goes") return began;
  }
  for (;;) {
    const { at, reading } = run;
    if (at === null || reading === null) throw new Error("acquisition: a run goes on with nothing begun");
    const may = mayLand(state.given.landing, ctx, document, reading);
    if (!may.ok) return may.code;
    const step = nextStep(at.ladder);
    if (step.ask === "nothing") return end(state, ctx, run, at.beside, facts.capture, step.finished);
    if (step.ask === "land") {
      if (isGivenUp(run.tries)) return end(state, ctx, run, at.beside, facts.capture, null);
      const landed = await land(state, ctx, run, at, step, hasTime);
      if (landed === "goes") continue;
      return landed;
    }
    const came = await pass(state, ctx, run, at, step, file, hasTime);
    if (came !== "goes") return came;
  }
}

/** Has one step answered, and the ladder moved on by the answer; or the work stands still until it is tried again. */
async function pass(
  state: State,
  ctx: CallContext,
  run: Run,
  at: NonNullable<Run["at"]>,
  step: Asking,
  file: OpenFile,
  hasTime: () => boolean,
): Promise<Came | "goes"> {
  const given = isGivenUp(run.tries)
    ? { failed: givenUp(run.work.stalled) }
    : await answerOf(state, ctx, run, file, step);
  if ("stands" in given) return given.stands === "out" ? "document_not_in_use" : "document_unknown";
  if ("judge" in given) throw new Error("acquisition: nothing asks yet whether a file's bytes are those captured");
  const failed: StepFailed | null = "failed" in given ? given.failed : null;
  if (failed?.again === true && mayTryAgain(run.tries)) {
    const next = after(state.now(), waitAfter(run.tries));
    const stood = inWork(state, ctx, run, (tx) => {
      standStill(tx, run, run.tries, failed.code, next);
      return done;
    });
    return stood.ok ? "stops" : stood.code;
  }
  const answer =
    "gave" in given
      ? given.gave
      : ({ to: step.ask, answer: { ...failed, again: false } } as Parameters<typeof answerStep>[1]);
  const moved = await answerStep(at.ladder, answer);
  if (!moved.ok) throw new Error(`acquisition: the ladder did not take the answer to its own step (${moved.code})`);
  const beside: Beside = {
    ...at.beside,
    detected: answer.to === "format" && !("again" in answer.answer) ? answer.answer : at.beside.detected,
    spent: at.beside.spent || failed?.again === true || isGivenUp(run.tries),
  };
  const isOn = hasTime();
  const kept = inWork(state, ctx, run, (tx) => {
    saveLadder(tx, run.document, moved.state, beside);
    goOn(state, tx, run, isOn);
    return done;
  });
  if (!kept.ok) return kept.code;
  run.at = { ladder: moved.state, beside };
  run.tries = 1;
  return isOn ? "goes" : "stops";
}

const besideOf = (reads: Beside["reads"]): Beside => ({
  reads,
  detected: null,
  judged: null,
  checked: false,
  spent: false,
});

/** Begins the reading that the work is for, in one commit with its row and the ladder's first state. One whose saved
 *  state no longer reads is begun again in its own place. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
function begin(state: State, ctx: CallContext, run: Run, facts: HeldFile): Came | "goes" {
  const { document, work } = run;
  const { build, landing } = state.given;
  const held = howHeld(state, ctx, document);
  if (held === "register_rows") return "landing_over";
  const pages = work.what === "pages" || work.what === "transcription" ? (work.wants as readonly number[]) : null;
  const reads = pages !== null ? "pages" : held === "read" ? "whole" : "first";
  const before = heldForReading(landing, document, pages ?? []);
  const purpose: ReadingPurpose =
    pages === null || before === null
      ? { read: "whole", held: before }
      : { read: work.what === "pages" ? "ocr-pages" : "transcribe-pages", pages, held: before };
  const [type, charset] = typeOf(facts.mediaType);
  const input = {
    capture: facts.capture as never,
    size: facts.bytes,
    declaredType: type,
    charset,
    conversion: conversionOf(state, ctx, document),
    build,
    workers: workersOf(state),
    // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
    confidenceFloor: null,
    purpose,
  };
  const began = beginReading(input);
  if (!began.ok) {
    if (work.asked !== null) return stopShort(state, ctx, run);
    throw new Error(`acquisition: a first reading does not begin (${began.code})`);
  }
  const beside = besideOf(reads);
  const kept = inWork(state, ctx, run, (tx) => {
    const begun = { reads, capture: facts.capture, build, asked: work.asked, again: run.reading } as const;
    const body = beginBody(landing, tx, ctx, document, begun);
    if (!body.ok) return body;
    const now = state.now();
    runIn(
      tx,
      sql`UPDATE ${WORK} SET reading = ${body.value}, began = COALESCE(began, ${now}), paced_at = ${now}, paced_read = 0, progress_of = NULL, progress_read = 0, progress_total = NULL WHERE document = ${document}`,
    );
    saveLadder(tx, document, began.state, beside);
    return accept(body.value);
  });
  if (!kept.ok) {
    const { code } = kept;
    if (code === "work_lost" || code === "document_unknown" || code === "document_not_in_use") return code;
    throw new Error(`acquisition: a reading does not begin (${code})`);
  }
  run.reading = kept.value;
  run.at = { ladder: began.state, beside };
  return "goes";
}

/** The type a file came with, and the encoding stated beside it, each `null` where none is. */
function typeOf(stated: string | null): readonly [string | null, string | null] {
  const [type = "", ...more] = (stated ?? "").split(";");
  const [, charset] = /^\s*charset\s*=\s*"?([^"\s]+)"?\s*$/i.exec(more.find((one) => /charset/i.test(one)) ?? "") ?? [];
  return [type.trim() === "" ? null : type.trim(), charset ?? null];
}
/** The conversion a capture is the result of: what Google Drive made of the document as it was asked. */
// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
function conversionOf(state: State, ctx: CallContext, document: Id<string>) {
  const fetched = transportOf(state.given.capturing, ctx, document);
  const through = fetched.ok ? fetched.value.at(0)?.through : undefined;
  return through?.route === "drive" && through.format !== null
    ? ({ step: "convert", engine: "google-drive", format: through.format } as const)
    : null;
}

/** Ends what a member asked for with less than it was for, and tells them. */
function stopShort(state: State, ctx: CallContext, run: Run): Came {
  const stopped = inWork(state, ctx, run, (tx) => {
    tellStopped(state, tx, run.document);
    dropWork(tx, run.document);
    return done;
  });
  return stopped.ok ? "ended" : stopped.code;
}

/** Writes what a run's going no further means for the work, and answers whether it ended. */
function settle(state: State, ctx: CallContext, run: Run, came: Came): boolean {
  const { document } = run;
  if (came === "stops" || came === "work_lost") return false;
  if (came === "ended") return true;
  const settled = inWork(state, ctx, run, (tx) => {
    if (came === "document_unknown") dropWork(tx, document);
    else if (came === "document_not_in_use") {
      waitOut(tx, document);
      // Back by now, it has no change to come that would say so.
      if (isInUse(state, ctx, document)) comeBack(state, tx, document);
    } else if (howHeld(state, ctx, document) === "register_rows") clearRegister(state, tx, document);
    else if (isOfOtherBytes(state, document)) clearAltered(state, tx, ctx, document);
    else if (run.work.what === "transcription") {
      tellStopped(state, tx, document);
      dropWork(tx, document);
    } else beginAnew(state, tx, document, run.work.what);
    return done;
  });
  return settled.ok && came === "document_unknown";
}
