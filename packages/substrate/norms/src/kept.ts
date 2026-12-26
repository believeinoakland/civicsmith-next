// The one answer to whether a place in a document lies in a text kept inside the team: read at once from the norms
// held, whoever asks. Whoever gives a document's words asks it, and keeps them from a caller that is no member.
import { type Extent, extentRelation, type Rect } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { heldText, holdsKept } from "./norms.ts";
import { canonical, json, text, within } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { NORM, PLACE_UNDETERMINED } from "./tables.ts";

/** A norm in the line after another: what it holds as its text, whether that is kept, and whether it corrects the norm
 *  it supersedes. */
type Later = { readonly text: readonly CitedPassage[]; readonly isKept: boolean; readonly corrects: boolean };

/** The norms that supersede one, the next first. A correction with a passage since expunged, or whose declaration was
 *  purged, no longer tells all that it names, so it isn't taken for one. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
function* after(state: NormsState, norm: Row): Generator<Later> {
  for (let id: unknown = norm.id; ; ) {
    const [next] = state.rows(
      sql`SELECT id, kind, held_state, held, detail, corrects FROM ${NORM} WHERE supersedes = ${text(id)}`,
    );
    if (next === undefined) return;
    const passages = heldText(next) ?? [];
    const isWhole = passages.every(({ extent }) => extent !== undefined);
    const corrects = Number(next.corrects) === 1 && isWhole && bundleHeld(state.record, text(next.id) as Id<string>);
    yield { text: passages, isKept: holdsKept(state, next), corrects };
    id = next.id;
  }
}

/** Whether a passage of a kept text is opened by the norms after its own: by a correction of a norm that holds it, which
 *  names it no more, or names it as a text that isn't kept; until a later one keeps it again. */
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function isOpened(one: CitedPassage, later: readonly Later[]): boolean {
  let [isOpen, isHeld] = [false, true];
  for (const next of later) {
    const isCorrected = isHeld && next.corrects;
    isHeld = within(one, next.text);
    isOpen = (isOpen || isCorrected) && !(isHeld && next.isKept);
  }
  return isOpen;
}

/** The passages of a norm's kept text whose places are known, and of the others the documents; but none that a
 *  correction opened. */
function* passagesKept(state: NormsState, norm: Row): Generator<CitedPassage | { readonly whole: string }> {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${text(norm.id)}`);
  const unplaced = new Set(
    row === undefined
      ? []
      : json<C.PlaceUndetermined>(row.passages).map(({ document, extent }) => canonical({ document, extent })),
  );
  const later = [...after(state, norm)];
  for (const one of heldText(norm) ?? []) {
    if (isOpened(one, later)) continue;
    yield unplaced.has(canonical(one)) ? { whole: one.document } : one;
  }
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
      const document = "whole" in one ? one.whole : one.document;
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
