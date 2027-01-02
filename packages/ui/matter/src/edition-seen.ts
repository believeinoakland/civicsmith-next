// What is read of the published editions that state something of a determination here.

import { type Ask, each, look, type Reading, taken } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { type Rule, ruleKey } from "./rule-seen.ts";
import { partKey } from "./things.ts";

export type Stated = Answer<"rulesPublished">["stated"][number];
type Judged = Answer<"readDetermination">["determination"];
/** What editions state of a determination; and the same of the one it took the place of, since an edition names the one
 *  that stood when it was signed, and both go by the same answers. */
export type StatedRead = { readonly given: Answer<"readDetermination">; readonly each: readonly Reading<OfStated>[] };
type OfStated =
  { readonly of: "stated"; readonly is: Answer<"rulesPublished"> } | { readonly of: "before"; readonly is: StatedRead };
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export const askStated = (determination: string): Ask<StatedRead> =>
  each(look(OPS.readDetermination, { determination }), ({ determination: { supersedes } }) => [
    taken(look(OPS.rulesPublished, { things: [determination] }), (is): OfStated => ({ of: "stated", is })),
    ...(supersedes === null
      ? []
      : [taken(askStated(String(supersedes.determination)), (is): OfStated => ({ of: "before", is }))]),
  ]);

const addressed = ({ act: { event, office } }: Judged): string => `${event} ${office}`;
/** What editions state of one rule of the act, or why that isn't known: of an earlier determination that is of another act
 *  it is none of this. */
export function statedOf(
  reading: Reading<StatedRead>,
  rule: Rule,
  act: string | null = null,
): Reading<readonly Stated[]> {
  if (reading.is !== "read") return reading;
  const { given, each: all } = reading.value;
  const own = addressed(given.determination);
  const found: Stated[] = [];
  for (const one of all) {
    if (one.is !== "read") return one;
    if (one.value.of === "stated") {
      if (act === null || act === own)
        found.push(
          ...one.value.is.stated.filter(
            ({ norm, portion }) => partKey({ norm: String(norm), portion }) === ruleKey(rule),
          ),
        );
      continue;
    }
    const before = statedOf({ is: "read", value: one.value.is }, rule, act ?? own);
    if (before.is !== "read") return before;
    found.push(...before.value);
  }
  return { is: "read", value: found };
}
