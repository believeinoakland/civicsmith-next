// What of a document's words is kept from a call, by `keptFrom` of `intake/text`, which alone says it. A place is judged
// with the places of the words that stand there: where nothing stands just at one, those around it are given.
import { canonicalExtent, type Extent, readExtent } from "@civicsmith/found-passages";
import { keptFrom } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type StretchKept, type Thing, thingsHeld } from "./found.ts";
import { saidOf } from "./measured.ts";
import { type State, unitsAt, WHOLE } from "./state.ts";

/** Tells of a document whether words at a place in it are kept from the call; `null` for one none of whose are. */
type KeptAt = (document: string) => ((place: Extent) => boolean) | null;
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function keptAt(state: State, ctx: CallContext): KeptAt {
  const keptIn = keptFrom(state.given.text, ctx);
  return (document) => {
    const isKept = keptIn(document);
    if (isKept === null) return null;
    return (place) => {
      if (isKept(place)) return true;
      for (const unit of unitsAt(state, ctx, document, place) ?? []) if (isKept(unit.place)) return true;
      return false;
    };
  };
}

/** The places whose words a reading holds, or was held to; `null` for one that can't be read, which is refused as the
 *  reading is judged. */
export function placesIn(content: C.ReadingProposal["proposes"]): readonly (Extent | null)[] {
  const read = (given: JsonValue): Extent | null => {
    const one = readExtent(given);
    return one.ok ? one.extent : null;
  };
  if (content.of === "names") return content.names.map(({ place }) => read(place));
  if (content.of === "data") return content.data.flatMap((said) => saidOf(said).map(({ place }) => read(place)));
  if (content.of === "parts") return content.parts.map(({ part }) => read(part));
  return [read(content.place)];
}
const asRead = (given: JsonValue): JsonValue => {
  const one = readExtent(given);
  return one.ok ? (one.extent as unknown as JsonValue) : given;
};
const saidRead = <S extends C.SaidAt>(said: S | null): S | null =>
  said === null ? null : { ...said, place: asRead(said.place) };
export const nameRead = (name: C.NameStated): C.NameStated => ({ ...name, place: asRead(name.place) });
export const datumRead = (one: C.DataStated): C.DataStated => ({
  part: one.part === null ? null : asRead(one.part),
  measures: saidRead(one.measures),
  period: saidRead(one.period),
  standing: saidRead(one.standing),
});
/** What a reading holds, each place in it as it was read: the form a person reads is the place's own, never words of
 *  whoever sent it. One that can't be read stays as it is, to be refused as the reading is judged. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function placesRead(content: C.ReadingProposal["proposes"]): C.ReadingProposal["proposes"] {
  if (content.of === "names") return { ...content, names: content.names.map(nameRead) };
  if (content.of === "data") return { ...content, data: content.data.map(datumRead) };
  if (content.of === "parts")
    return { ...content, parts: content.parts.map((one) => ({ ...one, part: asRead(one.part) })) };
  return { ...content, place: asRead(content.place) };
}
/** Whether a reading holds words that a test says are kept. */
export const holdsKept = (
  isKept: ((place: Extent) => boolean) | null,
  content: C.ReadingProposal["proposes"],
): boolean => isKept !== null && placesIn(content).some((place) => place !== null && isKept(place));

/** A unit of the text by its number in the document's order, and how far into it. */
type Spot = readonly [unit: number, offset: number];
/** What of a text is looked at to judge things by: where each number of an agenda stands, and which units are kept. */
type TextKept = {
  readonly spots: readonly Spot[];
  readonly kept: readonly number[];
  readonly spotOf: (stretch: StretchKept) => Spot | null;
};
const isBefore = (a: Spot, b: Spot): boolean => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
/** Tells of a thing that a document's reader found whether words it is told by are kept. Its places are where its number
 *  stands, and what is said of it its reader took from other lines too: of an agenda's item from any between the number
 *  before it and its own. The reader of any other kind doesn't say from where, so what it found is kept wherever any of
 *  the text is. */
export function thingsKept(
  state: State,
  ctx: CallContext,
  document: string,
  isKept: (place: Extent) => boolean,
): (thing: Thing) => boolean {
  const read = (): TextKept => {
    const units = new Map<string, number>();
    const kept: number[] = [];
    for (const { place } of unitsAt(state, ctx, document, WHOLE) ?? []) {
      if (isKept(place)) kept.push(units.size);
      units.set(canonicalExtent(place), units.size);
    }
    const spotOf = ({ keyed: { place, at } }: StretchKept): Spot | null => {
      const unit = units.get(canonicalExtent(place));
      return unit === undefined ? null : [unit, at];
    };
    const stretches = [...thingsHeld(state, document, 0)].flatMap(({ thing }) => thing.stretches ?? []);
    return { spots: stretches.map(spotOf).filter((spot) => spot !== null), kept, spotOf };
  };
  let text: TextKept | null = null;
  return ({ places, stretches: [first] = [] }) => {
    if (first === undefined || places.length === 0 || places.some(isKept)) return true;
    text ??= read();
    const { spots, kept, spotOf } = text;
    const own = spotOf(first);
    if (own === null) return true;
    // Where two numbers stand in one unit, as on a page, the lines between them are of that unit too.
    const from = spots.filter((one) => isBefore(one, own)).reduce((last, [unit]) => Math.max(last, unit), 0);
    return kept.some((unit) => unit >= from && unit <= own[0]);
  };
}
