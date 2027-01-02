// What published editions state that something of the record bears on, which whoever takes that back reads first. The
// editions are public; of a determination that the member can't see the op says nothing, and so nothing is hinted here.

import type { RulePublished } from "@civicsmith/slice-success-records";
import {
  type Ask,
  called,
  each,
  fold,
  layout,
  linkBeside,
  loading,
  look,
  paragraph,
  type Reading,
  said,
  taken,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { note } from "./parts.ts";

export type Stated = readonly RulePublished[];
/** The most things the op takes at once. */
const AT_ONCE = 50;
/** How many are told of before the rest folds. */
const FIRST = 3;

/** What is stated that one of these bears on: events, rules, offices or determinations, 50 at most. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export const askStated = (things: readonly string[]): Ask<Stated> =>
  taken(look(OPS.rulesPublished, { things }), ({ stated }) => stated);

/** The same of however many an answer names, asked in as many calls as that takes. */
export type StatedOfAll = { readonly each: readonly Reading<Stated>[] };
export const askStatedOfAll = <T>(ask: Ask<T>, things: (given: T) => readonly string[]): Ask<StatedOfAll> =>
  each(ask, (given) => {
    const all = [...new Set(things(given))];
    const calls = Array.from({ length: Math.ceil(all.length / AT_ONCE) }, (_, nth) => nth * AT_ONCE);
    return calls.map((from) => askStated(all.slice(from, from + AT_ONCE)));
  });
/** Of these what one thing bears on, or why that isn't known. */
export function statedBy(reading: Reading<StatedOfAll> | undefined, thing: string): Reading<Stated> | undefined {
  if (reading?.is !== "read") return reading;
  const all: RulePublished[] = [];
  for (const one of reading.value.each) {
    if (one.is !== "read") return one;
    all.push(...one.value.filter((each) => each.thing === thing));
  }
  return { is: "read", value: all };
}

const saysOf = ({ case: id, edition, title, says }: RulePublished): View =>
  paragraph(
    said({ key: "screen.matter.edition-says", values: { edition, title, says } }),
    called(" "),
    linkBeside(`/public/cases/${encodeURIComponent(id)}/editions/${edition}`, said("screen.matter.edition-says-open")),
  );
/** What is stated, and what becomes of it once something it rests on counts no more; nothing where nothing is stated, or
 *  where it wasn't asked. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function editionSays(reading: Reading<Stated> | undefined, key: string): ViewPart {
  if (reading === undefined) return null;
  if (reading.is === "waiting") return loading;
  if (reading.is !== "read") return note("screen.matter.edition-says-unread");
  const all = reading.value;
  const rest = all.slice(FIRST);
  return all.length === 0
    ? null
    : layout(
        "note",
        ...all.slice(0, FIRST).map(saysOf),
        rest.length === 0
          ? null
          : fold(
              `edition-says ${key}`,
              { key: "screen.matter.edition-says-rest", values: { count: rest.length } },
              layout("stack", ...rest.map(saysOf)),
            ),
        paragraph(said("screen.matter.edition-says-then")),
      );
}
