// The adoptions and impositions that went with a document, or with the event that one dated, before the feed that tells
// of them says so, if it ever does.
import { heldAndVisible } from "@civicsmith/kernel-record";
import { bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import { aboveOf } from "./above.ts";
import { carried, type Entry, EVER, type Since, since } from "./moves.ts";
import { isOffice, officeNow } from "./spelling.ts";
import { idOf, type State } from "./state.ts";

/** Whether a document was removed from the record for good, or its project was purged. */
export const isGone = (state: State, document: string): boolean =>
  !heldAndVisible(state.given.record, state.given.whole(), idOf(document)).ok;

/** Of each of these norms, every adoption and imposition of it by the office, and all that bears on the parts of a body
 *  above it, that was recorded, that the feed tells nothing more of, and that no read gives: by its id, at the place at which it was recorded. */
// canon:tnxf4b — The removal of cited material is never silent
export function goneFacts(state: State, office: string, norms: readonly string[]): readonly Entry[] {
  const { bindings, whole } = state.given;
  const isOurs = isOffice(state, office);
  const above = aboveOf(state, whole(), office);
  const isAbove = (body: string): boolean => above.some((one) => one.body === officeNow(state, body));
  const feed = since(state, "bindings", EVER);
  const standing = new Set<string>(
    norms.flatMap((norm) => {
      const read = bindingTurnsOn(bindings, whole(), norm as NormId, isOurs, above);
      return read.ok ? read.value.flatMap(({ facts }) => facts.map(({ fact }) => fact)) : [];
    }),
  );
  const told = new Map<string, Entry[]>();
  const ours = feed.of(new Set(norms), isOurs);
  for (const position of new Set([...ours, ...feed.of(new Set(norms.map(carried)), isAbove)]))
    for (const one of feed.at(position).filter(({ thing }) => !thing.includes(" ")))
      told.set(one.thing, [...(told.get(one.thing) ?? []), one]);
  return [...told].flatMap(([fact, [recorded, ...more]]) =>
    recorded === undefined || more.length > 0 || standing.has(fact) ? [] : [recorded],
  );
}
/** Whether what a feed of adoptions and impositions tells at a place came after a look: not what it tells of a fact that
 *  was gone by then. */
export const isNews =
  (feed: Since, gone: readonly string[]) =>
  (position: number): boolean =>
    gone.length === 0 || !feed.at(position).some(({ thing }) => gone.includes(thing));
