// A run on one document's work: the ladder driven a step at a time, its state kept in the commit that follows each, so
// that a run cut short at any instant is gone on with where it stood.
import { answerStep, nextStep } from "@civicsmith/found-reading";
import { heldDocuments } from "@civicsmith/intake-review";
import { mayLand } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { begin, besideOf } from "./beginning.ts";
import { end } from "./ending.ts";
import { clearAltered, clearRegister, howHeld, isInUse, isOfOtherBytes } from "./following.ts";
import { land } from "./landing.ts";
import { notePace } from "./pace.ts";
import { readPicturesOf } from "./pictures.ts";
import { type Beside, readSaved, saveLadder, type Transcribed } from "./saved.ts";
import type { HeldFile } from "./source.ts";
import { done, type State } from "./state.ts";
import { type Asking, answerOf, type Given, OpenFile } from "./stepping.ts";
import { stopWork } from "./stopping.ts";
import { givenBy } from "./transcriber.ts";
import { DAY, ENDED, isGivenUp, THREW, waitAfter } from "./trying.ts";
import { after } from "./values.ts";
import { isWaitedOut, over, silentAfter, stand, tryLater } from "./waiting.ts";
import {
  beginAnew,
  type Came,
  comeBack,
  countTurn,
  dropWork,
  goOn,
  inWork,
  othersWait,
  type Run,
  standStill,
  take,
  waitOut,
} from "./work.ts";
import { judge } from "./workers.ts";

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
    if (run.work.what === "pictures")
      return settle(state, ctx, run, await readPicturesOf(state, ctx, run, facts.capture));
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
  // What a model was asked for may have been paid for, and its answer never came, or went with the state. A landing that
  // a copy put back left open has nobody who goes on with it either.
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  const isCut = run.work.what === "transcription" && run.reading !== null && (run.at === null || run.work.isSent);
  const had = isCut ? (run.at?.beside.transcribed ?? null) : null;
  if (had !== null) {
    // What the calls before it gave is kept, and lands; then the reading ends.
    const kept = await keepCut(state, ctx, run, had);
    if (kept !== "goes") return kept;
  } else if (isCut || run.work.what === "left") return endCut(state, ctx, run, facts.capture);
  if (run.at === null) {
    const began = begin(state, ctx, run, facts);
    if (began !== "goes") return began;
  }
  for (;;) {
    const { at, reading } = run;
    if (at === null || reading === null) throw new Error("acquisition: a run goes on with nothing begun");
    const may = mayLand(state.given.landing, ctx, document, reading);
    if (!may.ok) return may.code;
    const step = nextStep(at.ladder);
    if (at.beside.isCut && step.ask !== "land" && step.ask !== "calibration")
      return endCut(state, ctx, run, facts.capture);
    if (step.ask === "nothing") return end(state, ctx, run, at.beside, facts.capture, step.finished);
    if (step.ask === "land") {
      if (isGivenUp(run.tries)) return end(state, ctx, run, at.beside, facts.capture, null);
      const landed = await land(state, ctx, run, at, step, hasTime);
      if (landed === "goes") continue;
      return landed;
    }
    const came = await pass(state, ctx, run, step, file, hasTime);
    if (came !== "goes") return came;
  }
}

/** Ends a reading that nobody goes on with, as one that was cut off. */
const endCut = (state: State, ctx: CallContext, run: Run, capture: HeldFile["capture"]): Promise<Came> => {
  const cut = { ...run, work: { ...run.work, stalled: ENDED } };
  return end(state, ctx, cut, run.at?.beside ?? besideOf("pages", state), capture, null);
};
/** Moves the ladder on by what a model gave before a call of it was cut off, and has it asked for nothing more. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
async function keepCut(state: State, ctx: CallContext, run: Run, had: Transcribed): Promise<Came | "goes"> {
  const moved = await answerStep(ladderIn(run), givenBy(had));
  if (!moved.ok) throw new Error(`acquisition: the ladder did not take what a model gave (${moved.code})`);
  const beside = { ...besideIn(run), transcribed: null, isCut: true };
  return keepOn(state, ctx, run, { ladder: moved.state, beside }, true);
}

/** Has one step answered, and the ladder moved on by the answer; or the work stands still until it is tried again. */
async function pass(
  state: State,
  ctx: CallContext,
  run: Run,
  step: Asking,
  file: OpenFile,
  hasTime: () => boolean,
): Promise<Came | "goes"> {
  const { ask } = step;
  const gone = over(run, ask, besideIn(run).silent);
  if (gone?.ended === true && ask === "pages" && besideIn(run).pdf === "unopened") return byPage(state, ctx, run);
  const began = state.given.clock.now();
  const given =
    gone === null ? await sound(state, ctx, run, () => answerOf(state, ctx, run, file, step)) : { failed: gone };
  if ("stands" in given) return stand(state, ctx, run, given.stands);
  const before = besideIn(run);
  const failed = "failed" in given ? given.failed : null;
  const took = state.given.clock.now() - began;
  const isPicture = ask === "ocr-worker" || ask === "transcriber";
  if (failed !== null && isWaitedOut(run, ask, failed, before.silent)) return tryLater(state, ctx, run, failed);
  // What a model gave of a step before it failed for good was paid for, and stands.
  const had = ask === "transcriber" ? before.transcribed : null;
  const answer =
    "gave" in given
      ? given.gave
      : had !== null
        ? givenBy(had)
        : ({ to: ask, answer: { ...failed, again: false } } as Parameters<typeof answerStep>[1]);
  const moved = await answerStep(ladderIn(run), answer);
  if (!moved.ok) throw new Error(`acquisition: the ladder did not take the answer to its own step (${moved.code})`);
  const beside: Beside = {
    ...before,
    detected: answer.to === "format" && !("again" in answer.answer) ? answer.answer : before.detected,
    checked: ("gave" in given ? given.checked : undefined) ?? before.checked,
    spent: before.spent || failed?.again === true || gone !== null,
    silent: silentAfter(before.silent, ask, failed),
    took: before.took + (isPicture ? 0 : took),
    transcribed: null,
  };
  // Of what a member asked for one page is read, and then the others go first.
  const isOn = hasTime() && !(isPicture && run.work.asked !== null && othersWait(state, run.document));
  return keepOn(state, ctx, run, { ladder: moved.state, beside }, isOn, (tx) => {
    if (isPicture) countTurn(state, tx, run);
    if (ask === "ocr-worker" && gone === null && failed === null) notePace(tx, "ocr_page", 1, took);
  });
}
/** What a step gives, once no worker's word stands against the file's bytes. */
async function sound(state: State, ctx: CallContext, run: Run, ask: () => Promise<Given>) {
  const given = run.judged === null ? await ask() : { judge: run.judged };
  return "judge" in given ? judge(state, ctx, run, given.judge) : given;
}
/** Has the pages of a PDF whose opening ended the program at every try read one by one from here on. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const byPage = (state: State, ctx: CallContext, run: Run): Came | "goes" =>
  keepOn(state, ctx, run, { ladder: ladderIn(run), beside: { ...besideIn(run), pdf: "by-page" } }, true);

/** Keeps where the ladder stands now, and has the run go on with its next step, or stop. */
function keepOn(
  state: State,
  ctx: CallContext,
  run: Run,
  at: NonNullable<Run["at"]>,
  isOn: boolean,
  also: (tx: Transaction) => void = () => undefined,
): Came | "goes" {
  const kept = inWork(state, ctx, run, (tx) => {
    also(tx);
    saveLadder(tx, run.document, at.ladder, at.beside);
    goOn(state, tx, run, isOn);
    return done;
  });
  if (!kept.ok) return kept.code;
  run.at = at;
  run.judged = null;
  run.tries = 1;
  return isOn ? "goes" : "stops";
}
const at = (run: Run): NonNullable<Run["at"]> => {
  if (run.at === null) throw new Error("acquisition: a run goes on with nothing begun");
  return run.at;
};
const besideIn = (run: Run): Beside => at(run).beside;
const ladderIn = (run: Run) => at(run).ladder;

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
    } else if (came === "altered") clearAltered(state, tx, ctx, document);
    else settleOver(state, tx, ctx, run);
    return done;
  });
  return settled.ok && came === "document_unknown";
}
/** What becomes of work whose reading may land no more, by what is held of the document now. */
function settleOver(state: State, tx: Transaction, ctx: CallContext, { document, work }: Run): void {
  const held = howHeld(state, ctx, document);
  if (held === "register_rows") clearRegister(state, tx, ctx, document);
  else if (held === "waiting" && isOfOtherBytes(state, document)) clearAltered(state, tx, ctx, document);
  else if (work.what === "transcription" || work.what === "pictures") stopWork(state, tx, ctx, document);
  else if (work.what === "left" && held !== "waiting") dropWork(tx, document);
  else if (work.what === "left") beginAnew(state, tx, document, "first");
  // Some pages alone are read only of a text that is held.
  else beginAnew(state, tx, document, work.what === "pages" && held === "waiting" ? "whole" : work.what);
}
