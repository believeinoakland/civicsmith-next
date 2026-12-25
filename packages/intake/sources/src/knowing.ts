// Which members say they know who a source is.
import type { SourceId } from "@civicsmith/intake-inbox";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { add, idOf, type SourcesState } from "./state.ts";
import { KNOWING } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { bit, isSet } from "./values.ts";

/** The latest word of each member who has said whether they know who a source is. */
export const knowsBy = (state: SourcesState, source: string): ReadonlyMap<Actor, boolean> =>
  new Map(
    state
      .rows(sql`SELECT by_member, knows FROM ${KNOWING} WHERE source = ${source} ORDER BY at, write_order`)
      .map((row) => [String(row.by_member) as Actor, isSet(row.knows)]),
  );

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export function sayKnowsSource(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  knows: boolean,
): { readonly source: SourceId; readonly knows: boolean; readonly at: Instant } {
  const at = state.instant();
  const isNew = knowsBy(state, source).get(ctx.caller) !== knows;
  state.write(ctx.caller, (tx) => {
    add(tx, KNOWING, { statement: state.drawn(), source, by_member: ctx.caller, knows: bit(knows), at });
    if (isNew) tell(tx, documentsOf(state, source), false);
  });
  return { source: idOf<"SRC">(source), knows, at };
}
