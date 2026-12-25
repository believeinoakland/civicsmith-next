// The opaque positions of lists whose every row their reader may see: a place in the list's order, marked with which list
// it is of, so that one given to another is told.
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { PositionMalformed } from "@civicsmith/slice-case-drafts";
import { accept, refuse } from "./outcome.ts";

const markOf = (list: JsonValue): string => sha256(canonicalJson(list)).slice(0, 8);

export const positionIn = (list: JsonValue, order: number): string => `${markOf(list)}-${order.toString(36)}`;

/** The place a position of the list named stands for, `null` where none is given; or a refusal of text that is none. */
export function afterIn(list: JsonValue, position: string | null): Outcome<number | null, PositionMalformed> {
  if (position === null) return accept(null);
  const [mark, order = "", ...more] = position.split("-");
  if (more.length > 0 || mark !== markOf(list) || !/^[1-9a-z][0-9a-z]{0,9}$/.test(order))
    return refuse("position_malformed");
  return accept(Number.parseInt(order, 36));
}
