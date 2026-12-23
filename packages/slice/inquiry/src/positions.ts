// The opaque positions of lists some reader may not see all of, and the digests only this copy can make.
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { positionRead, positionShown } from "@civicsmith/kernel-record";
import type { InquiryPage, PositionMalformed, Seen } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { InquiryState } from "./state.ts";

/** Which list a position is of, so that one given to another is told. It is no secret. */
const markOf = (list: JsonValue): string => sha256(canonicalJson(list)).slice(0, 8);

const shown = (state: InquiryState, order: number): number => {
  const position = positionShown(state.given.record, order);
  if (position === null) throw new TypeError("inquiry: a row stands with no question ever made");
  return position;
};

/** The position of the row of that order in the list named. */
// canon:m3nb22 — A count is a disclosure
export const positionAt = (state: InquiryState, list: JsonValue, order: number): string =>
  `${markOf(list)}-${shown(state, order).toString(36)}`;

/** The order a position of the list named stands for, `null` where none is given; or a refusal of text that is none. */
export function orderAt(
  state: InquiryState,
  list: JsonValue,
  position: string | null,
): Outcome<number | null, PositionMalformed> {
  if (position === null) return accept(null);
  const [mark, written = ""] = position.split("-");
  const order =
    mark === markOf(list) && /^[0-9a-z]{1,11}$/.test(written)
      ? positionRead(state.given.record, Number.parseInt(written, 36))
      : null;
  return order === null ? refuse("position_malformed") : accept(order);
}

/** A page of what rows give, one a time, `null` for a row the call may not see, which is passed over unsaid. */
export function pageOf<R, T>(
  state: InquiryState,
  list: JsonValue,
  rows: Iterable<R>,
  most: number,
  one: (row: R) => { readonly order: number; readonly item: T } | null,
): InquiryPage<T> {
  const items: T[] = [];
  let last = 0;
  for (const row of rows) {
    const made = one(row);
    if (made === null) continue;
    if (items.length === most) return { items, next: positionAt(state, list, last) };
    items.push(made.item);
    last = made.order;
  }
  return { items, next: null };
}

/** Rows read a batch at a time, each batch after the last row of the one before. */
export function* batches<R>(from: number, orderOf: (row: R) => number, read: (after: number) => readonly R[]) {
  for (let after = from; ; ) {
    const rows = read(after);
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined) return;
    after = orderOf(last);
  }
}

/** Orders no row has, whose positions, made under the record's own key, are this package's secret. */
const SECRET = [2 ** 44, 2 ** 44 + 1, 2 ** 44 + 2, 2 ** 44 + 3] as const;

/** A digest of a value under that secret, so that it confirms no guess at what the value holds. */
export const sealed = (state: InquiryState, value: JsonValue): Sha256Hex =>
  sha256(canonicalJson([SECRET.map((order) => shown(state, order)), value]));

export const seenOf = (state: InquiryState, value: JsonValue): Seen => sealed(state, value).slice(0, 32) as Seen;
