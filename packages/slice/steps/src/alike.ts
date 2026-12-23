// Steps that do the same work or work like it, told by the words they are described in.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ALIKE_MAX } from "./limits.ts";
import { type Answer, accept } from "./outcome.ts";
import { listed } from "./shown.ts";
import { Eyes } from "./sight.ts";
import type { StepsState } from "./state.ts";
import { type Step, stepRead } from "./step.ts";
import { STEP, WORDS } from "./tables.ts";

/** The different words of a text, with case, accents and punctuation dropped. */
export const wordsIn = (text: string): ReadonlySet<string> =>
  new Set(
    text
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  );

/** How much of the different words of two texts is common to both: 1 for the same words, 0 where either has none. */
function likeness(one: ReadonlySet<string>, other: ReadonlySet<string>): number {
  const common = [...one].filter((word) => other.has(word)).length;
  return common === 0 ? 0 : common / (one.size + other.size - common);
}
export const areSame = (one: string, other: string): boolean => likeness(wordsIn(one), wordsIn(other)) === 1;

type Alike = { readonly step: Step; readonly like: number };

/** The steps the call may see whose work is like the words given, the likest first and of those alike the newest; one
 *  more than are answered, where there are more. */
// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
export function alikeTo(eyes: Eyes, work: string): readonly Alike[] {
  const words = wordsIn(work);
  const found: { readonly row: Row; readonly like: number }[] = [];
  for (let before = Number.MAX_SAFE_INTEGER; ; ) {
    const rows = eyes.state.rows(
      sql`SELECT s.*, w.words FROM ${STEP} s JOIN ${WORDS} w ON w.act = s.work_act WHERE s.n < ${before} ORDER BY s.n DESC LIMIT 500`,
    );
    for (const row of rows) {
      const like = likeness(words, wordsIn(String(row.words)));
      if (like >= 0.5) found.push({ row, like });
    }
    const last = rows.at(-1);
    if (last === undefined) break;
    before = Number(last.n);
  }
  found.sort((one, other) => other.like - one.like || Number(other.row.n) - Number(one.row.n));
  const seen: Alike[] = [];
  for (const { row, like } of found) {
    const step = stepRead(row);
    if (eyes.sees(step)) seen.push({ step, like });
    if (seen.length > ALIKE_MAX) break;
  }
  return seen;
}

export async function alikeRun(
  state: StepsState,
  ctx: CallContext,
  { work }: { readonly work: string },
): Answer<{ readonly steps: readonly C.AlikeStep[]; readonly more: boolean }, never> {
  const eyes = new Eyes(state, ctx);
  const found = alikeTo(eyes, work);
  const steps: C.AlikeStep[] = [];
  for (const { step, like } of found.slice(0, ALIKE_MAX))
    steps.push({ step: await listed(eyes, step), same: like === 1 });
  return accept({ steps, more: found.length > ALIKE_MAX });
}
