// A piece of a reading, landed batch by batch, each in a commit of its own with the row it is the work of.
import { answerStep, type LandStep } from "@civicsmith/found-reading";
import { followWords, judgeKind } from "@civicsmith/intake-interpretation";
import { landPiece, textsHeld } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { carryRests, restPages } from "./calibrations.ts";
import { giveWay } from "./platform.ts";
import { type Beside, saveBeside, saveLadder } from "./saved.ts";
import { runIn, type State } from "./state.ts";
import { WORK } from "./tables.ts";
import { accept } from "./values.ts";
import { countTurn, goOn, inWork, othersWait, type Run } from "./work.ts";

/** What the document is judged to be by a piece, whole, `null` where the piece changes nothing of that. It is judged
 *  once for each piece, and kept with it, however often the piece is given. */
async function judged(state: State, ctx: CallContext, run: Run, beside: Beside, step: LandStep): Promise<Beside> {
  const { classify, first, n } = step.piece;
  if (beside.judged?.n === n) return beside;
  const [held] = beside.reads === "pages" ? textsHeld(state.given.text, ctx, [run.document]) : [];
  const before = beside.judged?.profile ?? (typeof held === "object" ? held?.reading.profile : null) ?? null;
  // A reading of some pages alone leaves what the document is as it was, but where it gave the first text to judge by.
  if (first === null && classify === null)
    return n === 0 && before !== null ? { ...beside, judged: { n, profile: before } } : beside;
  const known = { detected: first?.detection ?? beside.detected, classify };
  return { ...beside, judged: { n, profile: await judgeKind(state.given.kinds, ctx, run.document, known, before) } };
}

/** Lands the piece in hand, and moves the ladder and the row on with its last batch; or answers why it landed no
 *  further. `goes` is whether the run goes on to the next step then. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export async function land(
  state: State,
  ctx: CallContext,
  run: Run,
  at: NonNullable<Run["at"]>,
  step: LandStep,
  goes: () => boolean,
) {
  const { piece } = step;
  const { document, reading } = run;
  if (reading === null) throw new Error("acquisition: a piece is landed of a reading that has not begun");
  const began = state.given.clock.now();
  const next = await answerStep(at.ladder, { to: "land", n: piece.n });
  if (!next.ok) throw new Error(`acquisition: the ladder does not know the piece it gave (${next.code})`);
  const beside = await judged(state, ctx, run, at.beside, step);
  const profile = beside.judged?.n === piece.n ? beside.judged.profile : null;
  // Pages read again in place had their turn as each was read.
  const isTurn = run.work.asked !== null && beside.reads !== "pages";
  for (;;) {
    const isOn = goes() && !(isTurn && othersWait(state, document));
    const left = { ...beside, checked: false, took: beside.took + state.given.clock.now() - began };
    const landed = inWork(state, ctx, run, (tx) => {
      const given = { piece, profile, digestChecked: beside.checked };
      const batch = landPiece(state.given.landing, tx, ctx, document, reading, given);
      if (!batch.ok) return batch;
      const isRetold = beside.reads === "pages" && isReadingTold(state, ctx, run);
      if (isRetold) followWords(state.given.kinds, tx, document, pagesOf(step));
      else if (beside.reads === "first" && piece.n === 0) followWords(state.given.kinds, tx, document, null);
      if (!batch.value.whole) {
        if (beside !== at.beside) saveBeside(tx, document, beside);
        goOn(state, tx, run, true);
        return accept(false);
      }
      restPages(tx, document, reading, piece);
      if (isRetold) carryRests(tx, document, reading, piece);
      const { of, read, total } = piece.progress;
      const now = state.now();
      runIn(
        tx,
        sql`UPDATE ${WORK} SET progress_of = ${of}, progress_read = ${read}, progress_total = ${total}, moved = ${now} WHERE document = ${document}`,
      );
      saveLadder(tx, document, next.state, left);
      if (isTurn) countTurn(state, tx, run);
      goOn(state, tx, run, isOn);
      return accept(true);
    });
    if (!landed.ok) return landed.code;
    if (landed.value) {
      run.at = { ladder: next.state, beside: left };
      run.tries = 1;
      return isOn ? "goes" : "stops";
    }
    run.tries = 1;
    await giveWay();
  }
}
/** Whether the reading in hand is the one told, as one of pages read again in place is from their first words on. */
function isReadingTold(state: State, ctx: CallContext, run: Run): boolean {
  const [held] = textsHeld(state.given.text, ctx, [run.document]);
  return typeof held === "object" && held !== null && held.reading.reading === run.reading;
}
/** The pages a piece has words of. */
const pagesOf = ({ piece }: LandStep): readonly number[] => [
  ...new Set(piece.units.flatMap(({ place }) => (place.kind === "pdf-page" ? [place.page] : []))),
];
