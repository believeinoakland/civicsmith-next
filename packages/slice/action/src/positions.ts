// The opaque positions of lists some reader may not see all of. A position holds the order of the last thing answered,
// sealed under this copy's own secret, so that it tells nothing of what was passed over, and is good still once that
// thing is gone.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { ActionPage, PositionMalformed } from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ActionState } from "./state.ts";

/** Where a thing stands in a list: by a figure, and by its row among those alike. */
export type Order = readonly [figure: number, row: number];
/** Any instant's milliseconds, before 1970 too, stand below 2 to the power of 48 once moved by this. */
const MIDDLE = 2 ** 47;
const HALF = 12;

const crossed = (key: string, half: number, value: number): number =>
  Number(BigInt(value) ^ BigInt(`0x${sha256(`${key}\n${half}`).slice(0, HALF)}`));

/** The position of the thing of that order in the list named, no other list's. */
// canon:m3nb22 — A count is a disclosure
export function positionAt(state: ActionState, list: JsonValue, [figure, row]: Order): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${canonicalJson(list)}\n${figure}\n${row}`).slice(0, 16);
  const halves = [figure + MIDDLE, row].map((value, half) => crossed(`${secret}\n${mark}`, half, value));
  return mark + halves.map((value) => value.toString(16).padStart(HALF, "0")).join("");
}

/** The order a list is read on from: the one its position holds, `null` where none is given, or a refusal of a text that
 *  is no position of the list. */
export function orderAfter(
  state: ActionState,
  list: JsonValue,
  position: string | null,
): Judged<Order | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{40}$/.test(position)) return refuse("position_malformed");
  const key = `${state.secret()}\n${position.slice(0, 16)}`;
  const [figure = 0, row = 0] = [0, 1].map((half) =>
    crossed(key, half, Number.parseInt(position.slice(16 + half * HALF, 16 + (half + 1) * HALF), 16)),
  );
  const order: Order = [figure - MIDDLE, row];
  return positionAt(state, list, order) === position ? accept(order) : refuse("position_malformed");
}

export type Placed<R> = { readonly row: R; readonly order: Order };
const compared = ([a, b]: Order, [c, d]: Order): number => a - c || b - d;

/** A page of a list's rows, in the order given, that `one` answers, `null` for one the call may not see, which is
 *  passed over unsaid. */
// canon:m3nb22 — A count is a disclosure
export async function pageOf<R, T>(
  state: ActionState,
  list: JsonValue,
  asked: { readonly after: string | null; readonly most: number; readonly newestFirst: boolean },
  rows: readonly Placed<R>[],
  one: (row: R) => T | null | Promise<T | null>,
): Promise<Judged<ActionPage<T>, PositionMalformed>> {
  const after = orderAfter(state, list, asked.after);
  if (!after.ok) return after;
  const turn = asked.newestFirst ? -1 : 1;
  const from = after.value;
  const items: T[] = [];
  let last: Order | null = null;
  for (const { row, order } of [...rows].sort((a, b) => turn * compared(a.order, b.order))) {
    if (from !== null && turn * compared(order, from) <= 0) continue;
    const made = await one(row);
    if (made === null) continue;
    if (items.length === asked.most) return accept({ items, next: last && positionAt(state, list, last) });
    items.push(made);
    last = order;
  }
  return accept({ items, next: null });
}
