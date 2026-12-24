// A document's text, a unit at a time: read on from anywhere in it, or by the numbers a search holds.

import type { Extent } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";
import { pageOf } from "../pages.ts";
import { pictureAt } from "../pictures.ts";
import { factsHeld, placeIn, unitsAt } from "../places.ts";
import { type List, positionAt } from "../positions.ts";
import { blockOf, regionOf } from "../regions.ts";
import { firstEnded, type HeldText, textInUse } from "../standing.ts";
import { State } from "../state.ts";
import { pageOf as pageOn, type UnitOrder, unitHeld, unitShown, unitsAfter, unitsWalked } from "../units.ts";
import { ACQUISITION_PAGE_MAX, accept } from "../values.ts";

/** Where to read on from so that a place comes first: before the first unit there; and where no text stands there, before
 *  the words of a picture shown there, or the first text that follows it in the document. `null`, the document's start, where nothing tells what follows it, as of a
 *  comment, so that no text is passed over unsaid. */
function before(state: State, held: HeldText, place: Extent): UnitOrder | null {
  const [first] = unitsAt(state, held, place);
  if (first !== undefined) return justBefore(first.order);
  const picture = place.kind === "image" ? pictureAt(state, held, place) : null;
  if (picture !== null) return justBefore([picture.order[0], 1, picture.order[1]]);
  const page = pageOn(place);
  if (page !== null) return justBefore([page, 0, 0]);
  const follows = followerOf(state, held, place);
  if (follows === null) return null;
  let last: UnitOrder | null = null;
  for (const one of unitsWalked(state, held)) {
    const isThere = one.order[1] === 1 && one.anchor !== null && regionOf(one.anchor) === regionOf(place);
    if (isThere || follows(one.place)) return justBefore(one.order);
    last = one.order;
  }
  return last;
}
const justBefore = ([seq, beside, at]: UnitOrder): UnitOrder => [seq, beside, at - 1];
/** Whether a unit's place follows the one given in the order of its kind; `null` for a kind that has none. */
function followerOf(state: State, held: HeldText, place: Extent): ((unit: Extent) => boolean) | null {
  if (place.kind === "doc-para") return (unit) => unit.kind === "doc-para" && unit.para > place.para;
  if (place.kind === "slide-shape") return (unit) => unit.kind === "slide-shape" && unit.slide > place.slide;
  if (place.kind !== "sheet-cell" && place.kind !== "sheet-range") return null;
  const sheets = [...(factsHeld(state, held, -1).sheets?.keys() ?? [])];
  const { bottom } = blockOf(place.kind === "sheet-cell" ? place.cell : place.range);
  return (unit) => {
    if (unit.kind !== "sheet-range") return false;
    if (unit.sheet === place.sheet) return blockOf(unit.range).top > bottom;
    return sheets.indexOf(unit.sheet) > sheets.indexOf(place.sheet);
  };
}

/** Where a read begins, as the position to read on after. */
function positionOf(
  state: State,
  held: HeldText,
  list: List,
  from: Parameters<Handlers<typeof SHOWING_OPS>["readText"]>[2]["from"],
): Outcome<string | null, C.PlaceRefused, object> {
  if (from === null) return accept(null);
  if ("after" in from) return accept(from.after);
  const place = placeIn(state, held, from.place);
  if (!place.ok) return place;
  const order = before(state, held, place.value);
  return accept(order === null ? null : positionAt(state, list, order));
}

export const readText: Handlers<typeof SHOWING_OPS>["readText"] = async (state, ctx, { document, from, limit }) => {
  const held = textInUse(state, ctx, document);
  if (!held.ok) return held;
  const list = ["read_text", held.value.document];
  const after = positionOf(state, held.value, list, from);
  if (!after.ok) return after;
  const page = pageOf(
    state,
    ctx,
    {
      list,
      after: after.value,
      limit,
      says: ({ text, lead, numbers = [] }: C.UnitShown) =>
        [lead, ...numbers.map(({ number }) => number), text].join(""),
      // A unit on no page counts to no page's bound, and `limit` is never more than the units an answer holds.
      onPage: ({ place }: C.UnitShown) => pageOn(place as Extent),
      atOnce: 8,
    },
    (order, most) => unitsAfter(state, held.value, order as UnitOrder | null, most),
    (one) => ({ order: one.order, item: unitShown(one) }),
  );
  if (!page.ok) return page;
  const stillReading = !firstEnded(state, held.value.document);
  return accept({ ...page.value, stillReading, releases: held.value.releases });
};

export const unitsNamed: typeof C.unitsNamed = (acquiring, ctx, units) => {
  if (units.length > ACQUISITION_PAGE_MAX) throw new TypeError("acquisition: too many units were asked for at once");
  const state = State.of(acquiring);
  const texts = new Map<string, HeldText | null>();
  return units.map(({ document, unit }) => {
    let held = texts.get(document);
    if (held === undefined) {
      const text = textInUse(state, ctx, document);
      held = text.ok ? text.value : null;
      texts.set(document, held);
    }
    const one = held === null ? null : unitHeld(state, held, unit);
    return one === null ? null : unitShown(one);
  });
};
