// How much of a norm was taken in: whether what a law imposes, a body adopted or a norm takes in reaches the portion asked
// about. The one place where that is judged, for all three.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
import type { Row } from "@civicsmith/kernel-store";
import type { Norm, Relation } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { isLaw, type Says } from "./provisions.ts";
import { json, textOrNull } from "./shapes.ts";
import type { BindingState } from "./state.ts";

/** What a fact or a relation says that doesn't tell how much was taken in: never the whole. */
const UNTOLD: C.PartTaken = { whole: false, path: null };

/** How much an adoption or an imposition takes in, as its row has it. */
export const takesOf = (row: Row): C.PartTaken => {
  const held = textOrNull(row.takes);
  return held === null ? UNTOLD : json(held);
};
/** The same of a relation by which a norm is taken in: the portion that it runs to; and where it names none, the whole
 *  only as the layer that holds it says. */
const takenBy = (state: BindingState, relation: Relation): C.PartTaken =>
  relation.to.path !== null
    ? { whole: false, path: relation.to.path }
    : state.editions?.takesWhole(relation) === true
      ? { whole: true }
      : UNTOLD;

/** What more than one section may have: a mark with no number before it, "(a)" or "subdivision (a)", or a piece of a section,
 *  "paragraph 2"; or a letter alone, "B", as an outline has under each of its heads. What reads as lying in it, or as the
 *  same written otherwise, may be of another section. */
const OF_ANY_SECTION = /^(?:(?:section|division|part)s?\s*)?\(|^(?:¶|para|clause|item|sub(?:d|s|i|par|cl))/i;
const LETTER = /^[A-Z](?![A-Za-z\d-])/;
const isOfAnySection = (path: PortionPath): boolean => OF_ANY_SECTION.test(path) || LETTER.test(path);

/** Whether what takes in so much of a norm reaches a portion of it, or the whole for `null`: it does; it says nothing of it;
 *  or that can't be told. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:8ghvb1 — Undetermined is a first-class answer
export function reaches(takes: C.PartTaken, { kind }: Pick<Norm, "kind">, path: PortionPath | null): Says {
  if (takes.whole) return "holds";
  if (takes.path === null || path === null) return "not_known";
  const relation = portionRelation(takes.path, path, isLaw(kind));
  if (relation === "apart") return "gone";
  const isIn = (relation === "same" || relation === "within") && !isOfAnySection(takes.path);
  return isIn || takes.path === path ? "holds" : "not_known";
}

/** The same of an adoption or an imposition of the norm. An adoption that changes some of its clauses doesn't say here
 *  which: whether one of them holds as it stands can't be told. */
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
export function factReaches(state: BindingState, row: Row, norm: Norm, path: PortionPath | null): Says {
  const reach = reaches(takesOf(row), norm, path);
  return reach === "holds" && isAmended(state, row) ? "not_known" : reach;
}
const isAmended = (state: BindingState, row: Row): boolean =>
  row.detail !== undefined && state.editions?.isAmended(json(row.detail)) === true;
/** The same of a relation by which the norm is taken in. */
export const relationReaches = (state: BindingState, relation: Relation, norm: Norm, path: PortionPath | null): Says =>
  reaches(takenBy(state, relation), norm, path);

/** Whether an adoption held, where it can't be told whether it reaches what is asked: no more than a doubt, by its own
 *  reason first. */
export const heldPerhaps = <T extends { readonly started: boolean; readonly unsure: C.BindingUndetermined | null }>(
  held: T,
): T => (held.started ? { ...held, started: false, unsure: "portion_undetermined" } : held);

/** Whether one record stands in for another that went: it takes in the whole, or the same part, as it stands. One that
 *  leaves open how much it takes in answers nothing that the other did. What isn't asked how much is of the whole: a
 *  reliance, and a record of an office as outside. */
export const standsInFor = (state: BindingState, one: Row, other: Row): boolean => {
  if (one === other) return true;
  const saidBy = (row: Row): C.PartTaken => (row.takes === undefined ? { whole: true } : takesOf(row));
  const [its, went] = [saidBy(one), saidBy(other)];
  return !isAmended(state, one) && (its.whole || (!went.whole && its.path !== null && its.path === went.path));
};
