// The opaque position a page is read on after: the order of the last thing answered, sealed, so that whoever holds it
// learns no number of what was passed over, and can make none.
// canon:m3nb22 — A count is a disclosure
import type { PositionMalformed } from "@civicsmith/intake-capture";
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { State } from "./state.ts";
import { accept, digestOf, refuse } from "./values.ts";

/** Where a thing stands in a list: what its rows are ordered by, first to last. */
export type Order = readonly (number | string)[];
/** Which of two places in a list comes first. */
export function compareOrders(one: Order, other: Order): number {
  for (const [i, own] of one.entries()) {
    const against = other[i];
    if (against === undefined || own === against) continue;
    return own < against ? -1 : 1;
  }
  return 0;
}
/** Which list a position is of: the op, and whatever the list was asked by, so that one is good in no other. */
export type List = readonly (string | number | null)[];

const MARK = 32;
const hexOf = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const bytesOf = (hex: string): Uint8Array =>
  Uint8Array.from({ length: hex.length / 2 }, (_, i) => Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16));

const markOf = (secret: string, list: List, order: string): string =>
  digestOf(`${secret}\nmark\n${JSON.stringify(list)}\n${order}`).slice(0, MARK);
/** Crosses bytes with a stream that only the secret gives. Doing it twice gives them back. */
function crossed(secret: string, mark: string, bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  for (let from = 0; from < bytes.length; from += 32) {
    const stream = bytesOf(sha256(`${secret}\nstream\n${mark}\n${from}`));
    for (let i = from; i < Math.min(from + 32, bytes.length); i += 1)
      out[i] = (bytes[i] ?? 0) ^ (stream[i - from] ?? 0);
  }
  return out;
}

export function positionAt(state: State, list: List, order: Order): string {
  const secret = state.secret();
  const written = JSON.stringify(order).replace(
    /[^ -~]/g,
    (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
  // Of one length as a rule, since how long a number is tells how large it is.
  const json = written.padEnd(Math.ceil(written.length / 64) * 64);
  const mark = markOf(secret, list, json);
  return `${mark}${hexOf(
    crossed(
      secret,
      mark,
      Uint8Array.from(json, (unit) => unit.charCodeAt(0)),
    ),
  )}`;
}
/** The order a position names in this list, `null` for the start; or `position_malformed` for whatever this read did
 *  not give. */
export function orderAfter(
  state: State,
  list: List,
  position: string | null,
): Outcome<Order | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (position.length > 4_096 || position.length <= MARK || !/^(?:[0-9a-f]{2})+$/.test(position))
    return refuse("position_malformed");
  const secret = state.secret();
  const mark = position.slice(0, MARK);
  const json = String.fromCharCode(...crossed(secret, mark, bytesOf(position.slice(MARK))));
  if (markOf(secret, list, json) !== mark) return refuse("position_malformed");
  const order: unknown = JSON.parse(json);
  return Array.isArray(order) ? accept(order as Order) : refuse("position_malformed");
}
