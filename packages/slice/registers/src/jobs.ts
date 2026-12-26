// What is left to do to the rows of a part, done a step at a time.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { barStep } from "./barring.ts";
import { givenStep } from "./given.ts";
import { filesStep, jobOf, rekeyStep } from "./moving.ts";
import { isBeingKept, type State } from "./state.ts";
import { JOB, KEPT_FILE, MEANT } from "./tables.ts";
import { keptOfRow } from "./texts.ts";

/** Why file safety holds a file for good, unless members release it; for any other cause it is asked again. */
const HELD_FOR_GOOD: readonly string[] = ["scan_hold", "file_altered", "encrypted", "unscannable", "too_large"];
/** Whether a kept file of a part is still to be judged, or its index to be made: either ends by itself, and no cell is
 *  read before, so that rows to be known by another key wait for it. For one held for good nobody waits: no key is told
 *  of its rows. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
const isUnready = (state: State, register: string, part: string): boolean =>
  state
    .rows(
      sql`SELECT * FROM ${KEPT_FILE} WHERE register = ${register} AND part = ${part} AND stands IN ('waits', 'taking')`,
    )
    .map(keptOfRow)
    .some(({ document, sha256 }) => {
      if (document === null || sha256 === null) return true;
      const code = state.heldFrom(document, sha256);
      return code === null || !HELD_FOR_GOOD.includes(code);
    });
/** The parts whose rows can be moved now. Marks wait while a file of the part is being kept, whose rows are to have
 *  theirs too. */
export const partsLeft = (state: State, most: number) =>
  state
    .rows(
      sql`SELECT j.register, j.part, min(j.kind) AS kind FROM ${JOB} j GROUP BY j.register, j.part HAVING min(j.kind) <> 'bar' OR NOT EXISTS (SELECT 1 FROM ${MEANT} m WHERE m.register = j.register AND m.part = j.part)`,
    )
    .map(({ register, part, kind }) => ({ register: String(register), part: String(part), kind: String(kind) }))
    .filter(({ register, part, kind }) => kind !== "key" || !isUnready(state, register, part))
    .slice(0, most);

/** Does one part of what is left to do to a part's rows; whether there was any that could be done. */
export async function jobStep(state: State, ctx: CallContext, register: string, part: string): Promise<boolean> {
  const standing = jobOf(state, register, part);
  if (standing === null) return false;
  const { job } = standing;
  if (job.job === "bar") {
    if (isBeingKept(state, register, part)) return false;
    await barStep(state, ctx, standing, job.of);
    return true;
  }
  if (job.job === "key") return !isUnready(state, register, part) && (await rekeyStep(state, ctx, standing, job));
  await (job.job === "given" ? givenStep(state, ctx, standing, job.of) : filesStep(state, ctx, standing, job));
  return true;
}
