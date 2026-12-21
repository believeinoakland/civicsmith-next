// The passages a layer's detail names: a validator's answer read as a detail and its parts, the parts checked to lie in
// the detail, held beside the norm or the force, and each part withheld from a read whose call may not see a passage it
// rests on. This is the one place a detail is read into; the layers never withhold a part themselves.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { canonical, isObject, json, passage, within } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { DETAIL_NAMES } from "./tables.ts";

/** A named detail as `namedDetail` makes it; a class, so no JSON value a validator answers can pass for one. */
class Named {
  readonly detail: JsonValue;
  readonly names: readonly C.DetailPart[];
  constructor(detail: JsonValue, names: readonly C.DetailPart[]) {
    this.detail = detail;
    this.names = names;
  }
}

/** The value at a path in a detail, or `undefined` where the path leads to nothing. */
function at(detail: JsonValue, path: C.DetailPath): JsonValue | undefined {
  let here: JsonValue | undefined = detail;
  for (const step of path) {
    if (Array.isArray(here) && typeof step === "number") here = (here as readonly JsonValue[])[step];
    else if (isObject(here) && typeof step === "string" && Object.hasOwn(here, step))
      here = (here as { readonly [key: string]: JsonValue })[step];
    else return undefined;
  }
  return here;
}

/** A part as given, its passages read; a part that names no place in the detail, or a passage that is not one, is the
 *  layer's defect. */
function partOf(detail: JsonValue, part: C.DetailPart): C.DetailPart {
  const path = part.at;
  const formed =
    Array.isArray(path) &&
    path.length > 0 &&
    path.every((step) => typeof step === "string" || (Number.isSafeInteger(step) && step >= 0)) &&
    at(detail, path) !== undefined &&
    Array.isArray(part.rests);
  if (!formed) throw new TypeError("norms: a layer named a part its detail does not hold");
  const rests = part.rests.map((one) => passage(one));
  if (rests.some((one) => one === null)) throw new TypeError("norms: a layer named a passage that is not one");
  return { at: [...path], rests: rests as CitedPassage[] };
}

export function namedDetail(detail: JsonValue, names: readonly C.DetailPart[]): C.NamedDetail {
  return new Named(detail, names) as unknown as C.NamedDetail;
}

/** A validator's answer read as the detail to hold and the parts of it that name passages (none for a bare detail). */
export function answered(value: JsonValue | C.NamedDetail): {
  readonly detail: JsonValue;
  readonly names: readonly C.DetailPart[];
} {
  if (!(value instanceof Named)) return { detail: value as JsonValue, names: [] };
  return { detail: value.detail, names: value.names.map((part) => partOf(value.detail, part)) };
}

/** Every passage the parts rest on. */
export const namedPassages = (names: readonly C.DetailPart[]): readonly CitedPassage[] =>
  names.flatMap((part) => part.rests);

/** Holds the parts a detail names beside the norm or force it belongs to; nothing for a detail naming none. */
export function holdNames(tx: Transaction, subject: string, names: readonly C.DetailPart[]): void {
  if (names.length === 0) return;
  const appended = append(tx, DETAIL_NAMES, { subject, names: canonical(names) });
  if (!appended.ok) throw new TypeError(`norms: a detail's parts were refused (${appended.code})`);
}

/** The parts held for a norm's or a force's detail. */
export function namesOf(state: NormsState, subject: string): readonly C.DetailPart[] {
  const [row] = state.rows(sql`SELECT names FROM ${DETAIL_NAMES} WHERE subject = ${subject}`);
  return row === undefined ? [] : json<readonly C.DetailPart[]>(row.names);
}

/** The detail with each part `hidden` answers true for withheld: left out of a list, `null` as an object's field. A
 *  part inside one already withheld goes with it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function withheld(
  detail: JsonValue,
  names: readonly C.DetailPart[],
  hidden: (one: CitedPassage) => boolean,
): JsonValue {
  const paths = new Set(names.filter((part) => part.rests.some(hidden)).map((part) => JSON.stringify(part.at)));
  if (paths.size === 0) return detail;
  const gone = (path: readonly (string | number)[]) => paths.has(JSON.stringify(path));
  const rebuilt = (value: JsonValue, path: readonly (string | number)[]): JsonValue => {
    if (Array.isArray(value))
      return (value as readonly JsonValue[]).flatMap((one, n) =>
        gone([...path, n]) ? [] : [rebuilt(one, [...path, n])],
      );
    if (isObject(value))
      return Object.fromEntries(
        Object.entries(value as { readonly [key: string]: JsonValue }).map(([key, one]) => [
          key,
          gone([...path, key]) ? null : rebuilt(one, [...path, key]),
        ]),
      );
    return value;
  };
  return rebuilt(detail, []);
}

/** A norm's detail as the call may read it: a part withheld where a passage it rests on lies in a document the call
 *  may not see, or within the norm's held text where that text is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function normDetailSeen(
  state: NormsState,
  ctx: CallContext,
  id: string,
  detail: JsonValue,
  text: readonly CitedPassage[] | null,
  textReadable: boolean,
): JsonValue {
  return withheld(
    detail,
    namesOf(state, id),
    (one) => !state.sees(ctx, one.document) || (!textReadable && text !== null && within(one, text)),
  );
}

/** A force's detail as the call may read it: a part withheld where a passage it rests on lies in a document the call
 *  may not see. */
export const forceDetailSeen = (state: NormsState, ctx: CallContext, id: string, detail: JsonValue): JsonValue =>
  withheld(detail, namesOf(state, id), (one) => !state.sees(ctx, one.document));
