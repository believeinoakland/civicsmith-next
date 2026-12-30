// What rests on documents about to be restricted to named projects, and how anything the record can name stands with
// whoever sees none of those projects.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { bundleHeld, citedOutside, seenOutside } from "@civicsmith/kernel-record";
import { type RecordHold, rowKinds } from "@civicsmith/kernel-record-declared";
import type { KeptOnDocuments, LimitAsked, OutsideReader, StandsOutside } from "../contract.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const documentOutside =
  (given: RecordHold, { documents, within }: LimitAsked) =>
  (bundle: Id<string>): StandsOutside => {
    if (documents.includes(bundle)) return "goes";
    return seenOutside(given, bundle, within) ? "apart" : "hidden";
  };

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const goneOutside =
  (given: RecordHold, { documents, within }: LimitAsked) =>
  (went: readonly string[]): StandsOutside => {
    const isUnrestricted = within.length === 0;
    if (documents.some((one) => went.includes(one) && (isUnrestricted || !bundleHeld(given, one)))) return "goes";
    return isUnrestricted && documents.length > 0 ? "apart" : "hidden";
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const standsOutside =
  (given: RecordHold, rows: Readonly<Record<string, OutsideReader>>): OutsideReader =>
  (asked) => {
    const kinds = rowKinds(given);
    const unknown = Object.keys(rows).find((prefix) => !kinds.some((kind) => kind.prefix === prefix));
    if (unknown !== undefined) throw new TypeError(`passages: ${unknown} is the prefix of no registered row kind`);
    const bundle = documentOutside(given, asked);
    // Each reader begins as it is first asked, since one may itself ask this one of what its rows rest on.
    const begun = new Map<string, ReturnType<OutsideReader>>();
    return (id) => {
      const prefix = kinds.find((kind) => parseId(kind, id).ok)?.prefix;
      if (prefix === undefined) return bundle(id);
      const reader = begun.get(prefix) ?? rows[prefix]?.(asked);
      if (reader === undefined) return null;
      begun.set(prefix, reader);
      return reader(id);
    };
  };

/** Whether something that stands so rests on one of the documents. */
const rests = (stands: StandsOutside): boolean => stands === "goes" || stands === "loses";

/** Whether who sees none of the projects named sees it still. */
const seenStill = (stands: StandsOutside): boolean => stands === "apart" || stands === "loses";

export function outsideTogether(on: readonly StandsOutside[]): StandsOutside {
  if (on.every(seenStill)) return on.some(rests) ? "loses" : "apart";
  return on.some(rests) ? "goes" : "hidden";
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function restingOutside(
  given: RecordHold,
  asked: LimitAsked,
  kept: readonly KeptOnDocuments[],
): readonly Id<string>[] {
  const resting = kept.filter(({ on }) => on.some(rests));
  const stays = resting.filter(({ on }) => on.some(seenStill)).map(({ id }) => id);
  const goes = resting.filter(({ on }) => !on.some(seenStill)).map(({ id }) => id);
  const { documents: bundles, within: restrictedTo, projects } = asked;
  const citers = citedOutside(given, goes, { bundles, restrictedTo, projects });
  return Object.freeze([...new Set([...stays, ...citers])].sort());
}
