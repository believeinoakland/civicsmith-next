// The text a case carries with a covered copy, and whether other words tell what one covers.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { Stretch } from "@civicsmith/found-redaction";
import { type PassagePart, passageParts } from "@civicsmith/intake-text";
import type { RemovalPlace } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { COVERED_MARK, type ExtractedUnit } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { copyOf } from "./copies.ts";
import { type Letters, mayHold, mayHoldPart, placesOf } from "./letters.ts";
import { accept, refuse } from "./outcome.ts";
import { RenditionsState } from "./state.ts";
import { COVERED } from "./tables.ts";
import { json } from "./values.ts";
import { inUse } from "./viewer.ts";

const WHOLE: Extent = { kind: "document", ref: "document" };

/** A text with a mark in the place of each stretch. */
function marked(text: string, stretches: readonly Stretch[]): string {
  let out = "";
  let at = 0;
  for (const { from, to } of [...stretches].sort((a, b) => a.from - b.from)) {
    if (from < at) {
      at = Math.max(at, to);
      continue;
    }
    out += text.slice(at, from) + COVERED_MARK;
    at = to;
  }
  return out + text.slice(at);
}

/** Where in each unit the letters covered stand; and the units that may hold one of them that is not found there: of
 *  those that may hold the same places together, all, where it is found in them less often than it stood there when the
 *  copy was made. What stands within a longer one is that one's. */
function soughtIn(
  units: readonly PassagePart[],
  covered: readonly Letters[],
): { readonly found: readonly (readonly Stretch[])[]; readonly short: ReadonlySet<number> } {
  const longestFirst = [...covered].sort((a, b) => b.letters.length - a.letters.length);
  /** By unit, where each of the letters stands in it. */
  const each = units.map(({ text }) => {
    const longer: Stretch[] = [];
    return longestFirst.map(({ letters }) => {
      const own = placesOf(text, [letters]).filter(
        ({ from, to }) => !longer.some((one) => one.from <= from && to <= one.to),
      );
      longer.push(...own);
      return own;
    });
  });
  const short = new Set<number>();
  for (const [nth, { at }] of longestFirst.entries()) {
    const holding = at
      .map((part) => units.flatMap(({ place }, unit) => (mayHoldPart(place as Extent, part) ? [unit] : [])))
      .filter((of) => of.length > 0);
    for (const group of joined(holding)) {
      const stood = holding.filter((of) => of.some((unit) => group.has(unit))).length;
      const stands = [...group].reduce((sum, unit) => sum + (each[unit]?.[nth]?.length ?? 0), 0);
      if (stands < stood) for (const unit of group) short.add(unit);
    }
  }
  return { found: each.map((of) => of.flat()), short };
}

/** The sets given, those that share a member made one. */
function joined(sets: readonly (readonly number[])[]): readonly ReadonlySet<number>[] {
  return sets.reduce<readonly ReadonlySet<number>[]>((groups, set) => {
    const touching = groups.filter((group) => set.some((one) => group.has(one)));
    return [
      ...groups.filter((group) => !touching.includes(group)),
      new Set([...set, ...touching.flatMap((group) => [...group])]),
    ];
  }, []);
}

/** More characters than an address or a number takes, however it is spaced. */
const LONGEST = 200;

/** The units into which an address runs on from the one before, or out of which into the next, where the reader cut a
 *  long one: neither is given. */
function runningOn(units: readonly PassagePart[], letters: readonly string[]): ReadonlySet<number> {
  const runs = new Set<number>();
  for (let i = 0; i + 1 < units.length; i++) {
    const [one, other] = [units[i]?.text ?? "", units[i + 1]?.text ?? ""];
    const seam = Math.min(one.length, LONGEST);
    const joint = one.slice(-LONGEST) + other.slice(0, LONGEST);
    if (placesOf(joint, letters).some(({ from, to }) => from < seam && to > seam)) runs.add(i).add(i + 1);
  }
  return runs;
}

/** The units in which something marked by hand may stand, and those that may repeat it. */
function withheldIn(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  byHand: readonly RemovalPlace[],
): (unit: PassagePart) => boolean {
  const marked = byHand.flatMap((one) => (one.at === "extent" ? [one.extent as unknown as Extent] : []));
  // Of a cell of a document's table, and of a note that is read in several runs, only the text knows the units.
  const within = new Set(
    marked
      .filter(({ kind }) => kind === "doc-table" || kind === "doc-part")
      .flatMap((extent) => {
        const there = passageParts(state.given.text, ctx, document, extent);
        return there.ok ? [...there.value].map(({ place }) => canonicalExtent(place as Extent)) : [];
      }),
  );
  // A chart keeps the values of the cells it is drawn of, which go from it with them; which those are no reading says.
  const graphics = marked.some(({ kind }) => kind !== "image");
  return ({ kind, place }) =>
    (graphics && kind === "graphic-text") ||
    byHand.some((one) => mayHold(place as Extent, one)) ||
    (within.size > 0 && within.has(canonicalExtent(place as Extent)));
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const coveredText: typeof C.coveredText = (renditions, ctx, document, copy) => {
  const state = RenditionsState.of(renditions);
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return refuse(usable.code === "nothing_captured" ? "copy_unknown" : usable.code);
  // Found by its places: another copy may be the same file, though less was covered by hand in it.
  const stands = copyOf(state, document, { covering: copy.of });
  if (stands === null || stands.copy.digest !== copy.digest) return refuse("copy_unknown");
  const read = passageParts(state.given.text, ctx, document, WHOLE);
  if (!read.ok) return refuse(read.code === "document_unknown" ? read.code : "text_waiting");
  // What the file says beside the document's own text is no part of the text a case carries: its comments, its notes, and
  // what was struck out with changes tracked, which a covered copy may leave out without telling where it stood.
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  const parts = [...read.value].filter(({ says }) => says === "document");
  const covered = json<readonly Letters[]>(stands.row.letters);
  const byHand = json<readonly RemovalPlace[]>(stands.row.by_hand);
  const runs = runningOn(
    parts,
    covered.map(({ letters }) => letters),
  );
  const { found, short } = soughtIn(parts, covered);
  const isWithheld = withheldIn(state, ctx, document, byHand);
  const units: ExtractedUnit[] = [];
  const leftOut: Extent[] = [];
  for (const [i, part] of parts.entries()) {
    const place = part.place as Extent;
    if (runs.has(i) || short.has(i) || isWithheld(part)) leftOut.push(place);
    else units.push({ extent: place, text: marked(part.text, found[i] ?? []) });
  }
  return accept({ units, leftOut });
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const tellsCovered: typeof C.tellsCovered = (renditions, stated, texts) => {
  const state = RenditionsState.of(renditions);
  // What was covered is known by its row, also where the copy stands no more, or another was made in its place.
  const letters = stated.flatMap(({ document, copy }) =>
    state
      .rows(sql`SELECT letters FROM ${COVERED} WHERE document = ${document} AND digest = ${copy}`)
      .flatMap((row) => json<readonly Letters[]>(row.letters).map((one) => one.letters)),
  );
  return texts.map((text) => placesOf(text, letters).length > 0);
};
