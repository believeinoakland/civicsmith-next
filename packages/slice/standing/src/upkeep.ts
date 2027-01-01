// The upkeep of standing questions: settling those whose last day has passed, closing the runs of those that ended, and
// clearing what ended long ago, but for what a litigation hold keeps.
import { askHoldOf, sql } from "@civicsmith/kernel-store";
import { askingOf, endQuestion, isAlone, isKept, keepQuestion, removeQuestion } from "./acts.ts";
import { daysLater } from "./days.ts";
import { endOf, isGone, questionNow, questionOf } from "./question.ts";
import { closeReading } from "./reading.ts";
import type { StandingState } from "./state.ts";
import { CLOSING, QUESTION } from "./tables.ts";
import { DAY, STANDING_KEPT_DAYS, UPKEEP_AT_ONCE } from "./values.ts";

const KEPT = STANDING_KEPT_DAYS * DAY;

/** When there is upkeep to do, or `null` for none: a last day over, a run to close, or something to clear. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
export function nextUpkeep(state: StandingState): number | null {
  const now = state.now();
  const when: number[] = [];
  const first = state.row(sql`SELECT MIN(until) AS until FROM ${QUESTION} WHERE ended IS NULL`)?.until;
  const over = typeof first === "string" ? state.startOf(daysLater(first, 1)) : null;
  if (over !== null) when.push(over);
  const again = state.reader === null ? null : state.row(sql`SELECT MIN(again) AS again FROM ${CLOSING}`)?.again;
  if (typeof again === "number") when.push(again);
  const clear = state.row(
    sql`SELECT MIN(iif(kept > 0, kept, ended + ${KEPT})) AS clear FROM ${QUESTION} WHERE ended IS NOT NULL`,
  );
  if (typeof clear?.clear === "number") when.push(clear.clear);
  return when.length === 0 ? null : Math.max(now, Math.min(...when));
}

/** Writes the end of each question whose last day has passed. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
function settle(state: StandingState): number {
  const over = state.rows(
    sql`SELECT * FROM ${QUESTION} WHERE ended IS NULL AND until < ${state.today()} ORDER BY until LIMIT ${UPKEEP_AT_ONCE}`,
  );
  for (const row of over) {
    const q = questionOf(row);
    const ended = endOf(state, q);
    if (ended !== null) state.write((tx) => endQuestion(state, tx, q, ended));
  }
  return over.length;
}

async function close(state: StandingState): Promise<number> {
  if (state.reader === null) return 0;
  const owed = state.rows(
    sql`SELECT question FROM ${CLOSING} WHERE again <= ${state.now()} ORDER BY again LIMIT ${UPKEEP_AT_ONCE}`,
  );
  for (const { question } of owed) await closeReading(state, String(question) as never);
  return owed.length;
}

/** Clears what ended long ago, or was cleared while a hold kept it. A hold is asked of at each, and what one keeps, or
 *  may, is asked of again a day later. */
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
async function clear(state: StandingState): Promise<number> {
  const now = state.now();
  const old = state.rows(
    sql`SELECT question FROM ${QUESTION} WHERE ended IS NOT NULL AND iif(kept > 0, kept, ended + ${KEPT}) <= ${now} ORDER BY ended LIMIT ${UPKEEP_AT_ONCE}`,
  );
  for (const { question } of old) {
    const id = String(question);
    const asked = questionNow(state, id);
    if (asked === null) continue;
    const clears = (own: boolean) =>
      askHoldOf(
        state.given.store,
        () => askingOf(questionNow(state, id) ?? asked, own),
        (hold, isJudged) =>
          state.write((tx) => {
            const q = questionNow(state, id);
            if (q === null || !isGone(state, q)) return true;
            if (!isKept(hold)) removeQuestion(state, tx, q);
            else if (own && isJudged && isAlone(q)) return false;
            else keepQuestion(tx, q, now + DAY);
            return true;
          }),
      );
    // Its member was told of a dispute, and nobody is there to say whether it bears on that: it goes on its day all the
    // same, and leaves a locked copy. Where the holds can't be read, it is kept unsaid.
    if (!(await clears(true))) await clears(false);
  }
  return old.length;
}

export async function upkeep(state: StandingState): Promise<boolean> {
  const settled = settle(state);
  return settled + (await close(state)) + (await clear(state)) > 0;
}
