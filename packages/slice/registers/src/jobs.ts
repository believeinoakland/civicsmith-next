// What is left to do to the rows of a part, done a step at a time.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { barStep } from "./barring.ts";
import { filesStep, jobOf, rekeyStep } from "./moving.ts";
import { isBeingKept, type State } from "./state.ts";
import { JOB, MEANT } from "./tables.ts";

/** The parts whose rows can be moved now. Marks wait while a file of the part is being kept, whose rows are to have
 *  theirs too. */
export const partsLeft = (state: State, most: number) =>
  state
    .rows(
      sql`SELECT j.register, j.part, min(j.kind) AS kind FROM ${JOB} j GROUP BY j.register, j.part HAVING min(j.kind) <> 'bar' OR NOT EXISTS (SELECT 1 FROM ${MEANT} m WHERE m.register = j.register AND m.part = j.part) LIMIT ${most}`,
    )
    .map(({ register, part }) => ({ register: String(register), part: String(part) }));

/** Does one part of what is left to do to a part's rows; whether there was any that could be done. */
export async function jobStep(state: State, ctx: CallContext, register: string, part: string): Promise<boolean> {
  const standing = jobOf(state, register, part);
  if (standing === null) return false;
  const { job } = standing;
  if (job.job === "bar") {
    if (isBeingKept(state, register, part)) return false;
    await barStep(state, ctx, standing, job.of);
  } else await (job.job === "key" ? rekeyStep(state, standing, job) : filesStep(state, ctx, standing, job));
  return true;
}
