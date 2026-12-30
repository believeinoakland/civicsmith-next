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

/** Whether what takes in so much of a norm reaches a portion of it, or the whole for `null`: it does; it says nothing of it;
 *  or that can't be told. A path that begins with a mark, as "(a)", may be of any section, so what reads as lying in it may
 *  not. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:8ghvb1 — Undetermined is a first-class answer
export function reaches(takes: C.PartTaken, { kind }: Pick<Norm, "kind">, path: PortionPath | null): Says {
  if (takes.whole) return "holds";
  if (takes.path === null || path === null) return "not_known";
  const relation = portionRelation(takes.path, path, isLaw(kind));
  if (relation === "apart") return "gone";
  return relation === "same" || (relation === "within" && !takes.path.startsWith("(")) ? "holds" : "not_known";
}

/** The same of an adoption or an imposition of the norm. An adoption that changes some of its clauses doesn't say here
 *  which: whether one of them holds as it stands can't be told. */
// canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
export function factReaches(state: BindingState, row: Row, norm: Norm, path: PortionPath | null): Says {
  const reach = reaches(takesOf(row), norm, path);
  const isAmended = row.detail !== undefined && state.editions?.isAmended(json(row.detail)) === true;
  return reach === "holds" && isAmended ? "not_known" : reach;
}
/** The same of a relation by which the norm is taken in. */
export const relationReaches = (state: BindingState, relation: Relation, norm: Norm, path: PortionPath | null): Says =>
  reaches(takenBy(state, relation), norm, path);

/** Whether an adoption held, where it can't be told whether it reaches what is asked: no more than a doubt, by its own
 *  reason first. */
export const heldPerhaps = <T extends { readonly started: boolean; readonly unsure: C.BindingUndetermined | null }>(
  held: T,
): T => (held.started ? { ...held, started: false, unsure: "portion_undetermined" } : held);

/** Whether one record stands in for another that went: it takes in the whole, or says the same of how much. */
export const standsInFor = (one: Row, other: Row): boolean => {
  if (one.takes === undefined || other.takes === undefined) return true;
  const its = takesOf(one);
  const went = takesOf(other);
  return its.whole || (!went.whole && its.path === went.path);
};
