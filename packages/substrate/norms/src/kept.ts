// Which text lies in a document. The one answer to whether a place in it lies in a text kept inside the team: read at
// once from the norms held, whoever asks. Whoever gives a document's words asks it, and keeps them from a caller that is
// no member. And whose texts a document holds, by which a case knows what of it may be published, wherever the text came
// from again (`marks.ts`).
import { type Extent, extentRelation, type Rect } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { marksOf, tieOf } from "./marks.ts";
import { heldText, holdsKept, kindOf, textKept, textKnown } from "./norms.ts";
import { canonical, json, text, within } from "./shapes.ts";
import { NO_SIGHT, NormsState } from "./state.ts";
import { NORM, PLACE_UNDETERMINED } from "./tables.ts";

/** A passage as it keeps its document: at its place, or the document whole where that place isn't known. */
type Kept = CitedPassage | { readonly whole: string };

/** Of a document since expunged a passage's text holds the id alone (`src/expunged.ts`), and no place in it. */
const isPlaced = (one: CitedPassage): boolean => (one as Partial<CitedPassage>).extent !== undefined;

/** The norm that corrects one, or `null`. One with a passage since expunged, or whose declaration was purged, no longer
 *  tells all that it names, so it isn't taken for a correction. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
function correctionOf(state: NormsState, norm: Row): Row | null {
  const [next] = state.rows(
    sql`SELECT id, kind, held_state, held, detail, corrects FROM ${NORM} WHERE supersedes = ${text(norm.id)}`,
  );
  if (next === undefined || Number(next.corrects) !== 1 || !bundleHeld(state.record, text(next.id) as Id<string>))
    return null;
  return (heldText(next) ?? []).every(isPlaced) ? next : null;
}

/** The passages of a norm's text, each as it keeps its document. */
function passagesOf(state: NormsState, norm: Row): readonly Kept[] {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${text(norm.id)}`);
  const unplaced = new Set(
    row === undefined
      ? []
      : json<C.PlaceUndetermined>(row.passages).map(({ document, extent }) => canonical({ document, extent })),
  );
  return (heldText(norm) ?? []).map((one) =>
    isPlaced(one) && !unplaced.has(canonical(one)) ? one : { whole: one.document },
  );
}

const documentOf = (one: Kept): string => ("whole" in one ? one.whole : one.document);

/** Whether two passages may share something. */
const touch = (one: Kept, other: Kept): boolean =>
  documentOf(one) === documentOf(other) &&
  ("whole" in one ||
    "whole" in other ||
    !standApart(one.extent as unknown as Extent, other.extent as unknown as Extent));

/** What a norm whose text is kept keeps. One that is corrected keeps nothing, since the correction and every other norm
 *  answer for what they keep themselves; but where nobody knows whether the correction's text is to be kept, what it
 *  still names stays. A correction of a norm that only came after this one says nothing of this one. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function passagesKept(state: NormsState, norm: Row): readonly Kept[] {
  const passages = passagesOf(state, norm);
  const correction = correctionOf(state, norm);
  if (correction === null) return passages;
  const named = textKept(state, correction) === null ? passagesOf(state, correction) : [];
  return passages.filter((one) => named.some((other) => touch(one, other)));
}

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const keptTexts: typeof C.keptTexts = (norms) => {
  const state = NormsState.of(norms).serve();
  const kinds = [...state.kinds].flatMap(([kind, { registration }]) => (registration.textKeptInTeam ? [kind] : []));
  const rows = state.rows(
    sql`SELECT id, kind, held_state, held, detail FROM ${NORM} WHERE kind IN (SELECT value FROM json_each(${JSON.stringify(kinds)})) AND held_state = 'text'`,
  );
  const places = new Map<string, Extent[] | "whole">();
  for (const row of rows) {
    if (!holdsKept(state, row)) continue;
    for (const one of passagesKept(state, row)) {
      const document = documentOf(one);
      const held = places.get(document) ?? [];
      if ("whole" in one || held === "whole") places.set(document, "whole");
      else places.set(document, [...held, one.extent as unknown as Extent]);
    }
  }
  if (places.size === 0) return null;
  return (document) => {
    const kept = places.get(document);
    if (kept === undefined) return null;
    return (place) => kept === "whole" || kept.some((one) => !standApart(one, place));
  };
};

/** What the norms that supersede one, the next first, hold as their text. */
function* after(
  state: NormsState,
  norm: Row,
): Generator<{ readonly id: string; readonly text: readonly CitedPassage[] }> {
  for (let id: unknown = norm.id; ; ) {
    const [next] = state.rows(sql`SELECT id, held FROM ${NORM} WHERE supersedes = ${text(id)}`);
    if (next === undefined) return;
    yield { id: text(next.id), text: (heldText(next) ?? []).filter(isPlaced) };
    id = next.id;
  }
}

// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const normsByDocument: typeof C.normsByDocument = (norms, ctx, asked) => {
  const state = NormsState.of(norms).serve();
  const rows = state.rows(
    sql`SELECT id, kind, held_state, held, detail FROM ${NORM} WHERE held_state = 'text' ORDER BY coalesce(place, write_order)`,
  );
  // canon:8ghvb1 — Undetermined is a first-class answer
  const isTold = (document: string) =>
    state.sees(ctx, document) || (ctx.class === "scheduler" && !state.sees(NO_SIGHT, document));
  const lies = new Map<string, Omit<C.TextIn, "by">[]>();
  for (const row of rows) {
    const id = text(row.id) as C.NormId;
    if (!state.sees(ctx, id) || !textKnown(state, ctx, row)) continue;
    // Of a text that is kept a correction alone answers, and of any other whichever later norm of its line holds it.
    // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
    // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
    const isKept = holdsKept(state, row);
    const correction = isKept ? correctionOf(state, row) : null;
    const isCorrected = correction !== null && state.sees(ctx, text(correction.id));
    const later = isKept ? [] : [...after(state, row)].filter((one) => state.sees(ctx, one.id));
    const passages = heldText(row) ?? [];
    const own = passages.filter((one) => !isPlaced(one) || !later.some((next) => within(one, next.text)));
    for (const document of new Set(passages.map((one) => one.document))) {
      const stands = !isCorrected && own.some((one) => one.document === document);
      if (isTold(document)) lies.set(document, [...(lies.get(document) ?? []), { id, kind: kindOf(row), stands }]);
    }
  }
  const sources = [...lies].map(([document, held]) => ({ document, held, marks: marksOf(state, ctx, document, true) }));
  const withText = sources.some(({ marks }) => marks.text.size > 0);
  const told = new Map<string, readonly C.TextIn[]>();
  for (const one of sources.length === 0 ? [] : new Set(asked)) {
    const marks = marksOf(state, ctx, one, withText);
    const all = sources.flatMap(({ document, held, marks: other }): readonly C.TextIn[] => {
      const by = document === one ? "document" : tieOf(marks, other);
      return by === null ? [] : held.map((norm) => ({ ...norm, by }));
    });
    if (all.length > 0) told.set(one, all);
  }
  return told;
};

// ---- whether two places stand apart ----

/** What of a document a place is on, and what part of that: of a picture on a page, that page and its rectangle there; of
 *  an item beside the text, the place it hangs at. `null` where nothing says what else of the document it is near. */
type Spot = { readonly on: string; readonly of: string; readonly area: Rect | null };
function spotOf(place: Extent): Spot | null {
  switch (place.kind) {
    case "pdf-page":
      return { on: "page", of: String(place.page), area: place.rect ?? null };
    case "image":
      return place.page === undefined ? null : { on: "page", of: String(place.page), area: place.rect ?? null };
    case "sheet-cell":
      return { on: "sheet", of: place.sheet.trim(), area: cellsOf(place.cell) };
    case "sheet-range":
      return { on: "sheet", of: place.sheet.trim(), area: cellsOf(place.range) };
    case "slide-shape":
      return { on: "slide", of: String(place.slide), area: null };
    case "doc-para":
      return { on: "paragraph", of: String(place.para), area: null };
    case "doc-table":
      return { on: "table", of: String(place.table), area: null };
    case "envelope":
      return place.at === null ? null : spotOf(place.at);
    default:
      return null;
  }
}

/** Whether two places of one document are known to share nothing. `extentRelation` tells of one inside another alone, and
 *  says of two that overlap what it says of two apart. */
function standApart(one: Extent, other: Extent): boolean {
  if (extentRelation(one, other) !== "disjoint") return false;
  const [a, b] = [spotOf(one), spotOf(other)];
  // Nothing says which paragraphs a table holds, or where a part beside the text hangs.
  if (a === null || b === null || a.on !== b.on) return false;
  if (a.of !== b.of) return true;
  // A part of a page by its rectangle and a run of it can't be told apart; two runs, two shapes or two cells can.
  if (a.area === null && b.area === null) return one.kind === other.kind;
  return a.area !== null && b.area !== null && !overlap(a.area, b.area);
}

/** The cells a range names as a rectangle, whose far edges are past the last. */
function cellsOf(range: string): Rect {
  const at = range
    .replaceAll("$", "")
    .toUpperCase()
    .split(":")
    .map((cell) => {
      const [, letters = "", row = ""] = /^([A-Z]+)(\d+)$/.exec(cell.trim()) ?? [];
      return { column: [...letters].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0), row: Number(row) };
    });
  const [columns, rows] = [at.map(({ column }) => column), at.map(({ row }) => row)];
  return [Math.min(...columns), Math.min(...rows), Math.max(...columns) + 1, Math.max(...rows) + 1];
}

/** Whether two rectangles, each by any two opposite corners, share more than an edge. */
const overlap = (a: Rect, b: Rect): boolean =>
  ([0, 1] as const).every((axis) => {
    const [from, to] = [axis, (axis + 2) as 2 | 3];
    return (
      Math.max(Math.min(a[from], a[to]), Math.min(b[from], b[to])) <
      Math.min(Math.max(a[from], a[to]), Math.max(b[from], b[to]))
    );
  });
