// What the program itself looks by, for a question asked as a job (`searching.ts`): each look goes to the door under the run's own
// bearer, is counted to the run's bounds and kept with what it is of, as one that an AI asked for is. So whatever takes away what a
// run read takes this away too.
// canon:hjk254 — The assistant never reads material under a keep-away limit
import type { Held } from "@civicsmith/fleet-agent";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Within } from "@civicsmith/slice-find";
import { sentByRun } from "@civicsmith/slice-run-web";
import { noting } from "./carried.ts";
import type { AtWork } from "./composed.ts";
import type { Looks } from "./searching.ts";
import { leftOf } from "./spent.ts";
import type { State } from "./state.ts";
import { USED } from "./tables.ts";
import { DRIVEN, driverLooks, toolNamed } from "./tools.ts";
import { counts, kept, reads } from "./using.ts";
import { asText, refuse, written } from "./values.ts";
import { allWordsOf } from "./words.ts";

/** The run is at that step no more, so whoever was looking stops and writes nothing. */
export class Moved extends Error {}

const nameIn = (op: string, takes: unknown): string => written([op, takes]);

/** How much a run may still look at. */
export type LooksLeft = { readonly looks: number; readonly pages: number };
/** The three ops as the run has them. What was answered in this answer already is taken from what is held, so that a search that
 *  was cut short goes on where it was, and costs no look twice; and `left` counts what of that is still to come as not taken, so that it
 *  shares out its looks as it did before. */
export function recordLooks(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
): Looks<Within> & { readonly left: () => LooksLeft } {
  const { answer } = run.work;
  const step = run.work.step ?? "";
  const ofUse = new Map(
    state
      .rows(sql`SELECT id, op, pages FROM ${USED} WHERE n = ${run.n} AND answer = ${answer} AND state = 'answered'`)
      .map((row) => [asText(row.id), { op: asText(row.op), pages: Number(row.pages) }]),
  );
  const known = new Map<string, JsonValue>();
  const toCome = new Map<string, number>();
  for (const { id, value } of allWordsOf(state, run, answer, "used")) {
    const { op = "", pages = 0 } = ofUse.get(id) ?? {};
    if (value.takes === null) continue;
    known.set(nameIn(op, value.takes), value.answer as JsonValue);
    toCome.set(nameIn(op, value.takes), pages);
  }
  const look = async (op: string, takes: JsonValue) => {
    const before = known.get(nameIn(op, takes));
    if (before !== undefined) {
      toCome.delete(nameIn(op, takes));
      return { ok: true, value: before } as const;
    }
    const tool = toolNamed(driverLooks(state, run), op);
    if (tool === null) return refuse("op_not_for_part");
    // One that a stop cut off was counted, and is asked again.
    const [cut] = state.rows(
      sql`SELECT id FROM ${USED} WHERE n = ${run.n} AND step = ${step} AND op = ${op} AND state = 'asked' LIMIT 1`,
    );
    const call = { id: cut === undefined ? `look/${state.drawn()}` : asText(cut.id), tool: op, takes };
    if (cut === undefined) {
      const counted = counts(state, ctx, held, run, tool, call, "compose");
      if (!counted.ok) throw new Moved();
      if (!counted.value) return refuse("bound_spent");
    }
    sentByRun(state.given.web, run.run, written(takes));
    return noting(state, run.run, async (told) => {
      const brought = await reads(state, ctx, held, run, tool, takes, told);
      if ((await kept(state, ctx, held, run, tool, call, brought, told)) === null) throw new Moved();
      return brought.answered;
    });
  };
  // Each op answers in the shape of its contract, to which `test/searching-types.ts` holds `Looks`.
  const by = (op: string) => (asked: object) => look(op, asked as JsonValue);
  return {
    search: by(DRIVEN.search),
    browse: by(DRIVEN.browse),
    readText: by(DRIVEN.readText),
    left: (): LooksLeft => {
      const { looks, pages } = leftOf(state, run);
      const read = [...toCome.values()].reduce((sum, many) => sum + many, 0);
      return { looks: looks + toCome.size, pages: pages + read };
    },
  } as unknown as Looks<Within> & { readonly left: () => LooksLeft };
}
