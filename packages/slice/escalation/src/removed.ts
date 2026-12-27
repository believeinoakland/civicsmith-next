// What a member is told went of what a breach rests on, before they press an office over it: a passage of a letter having
// been removed, the act's day, "in force" or "binds" may be what is left. It is that call's alone: nothing here keeps it,
// and nothing sent or published has it.
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import { keyOf } from "./line.ts";
import { oneEach } from "./offices.ts";

/** What went of when the act of the last determination was and of what each norm pursued rests on, by the last that judges
 *  that norm. They are given as the call has them, so whom a published case alone let in is told of no letter that the
 *  case withholds: `slice/determinations` left it out. */
// canon:tnxf4b — The removal of cited material is never silent
export function breachRemoved(
  shown: readonly DeterminationHeld[],
  pursued: ReadonlyMap<string, unknown>,
): readonly RemovedNote[] {
  const left = new Set(pursued.keys());
  return oneEach(
    shown.toReversed().flatMap(({ act, norms }, before) => {
      const judged = norms.filter((one) => left.delete(keyOf(one)));
      return [
        ...(before === 0 || judged.length > 0 ? act.removed : []),
        ...judged.flatMap(({ inForce, binds, rows }) => [
          ...(inForce?.removed ?? []),
          ...(binds?.removed ?? []),
          ...rows.flatMap(({ removed }) => removed),
        ]),
      ];
    }),
  );
}
