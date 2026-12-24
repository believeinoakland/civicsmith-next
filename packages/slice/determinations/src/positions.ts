// The opaque positions of lists some reader may not see all of. A position holds the order of the last thing answered,
// sealed under this copy's own secret, so that it tells nothing of what was passed over, and is good still once that
// thing is gone.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { PositionMalformed } from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { DeterminationsState } from "./state.ts";

/** An order below 2 to the power of 48, hidden or shown again under a mark that no other order of the list has. */
const crossed = (secret: string, mark: string, order: number): number =>
  Number(BigInt(order) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));

/** The position of the row of that order in the list named, no other list's. */
// canon:m3nb22 — A count is a disclosure
export function positionAt(state: DeterminationsState, list: JsonValue, order: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${canonicalJson(list)}\n${order}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, order).toString(16).padStart(12, "0")}`;
}

/** The order a list is read on from: the one its position holds, the start where none is given, or a refusal of a text
 *  that is no position of the list. */
export function orderAfter(
  state: DeterminationsState,
  list: JsonValue,
  position: string | null,
  start: number,
): Judged<number, PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const order = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, order) === position ? accept(order) : refuse("position_malformed");
}
