// The positions that a page of a read ends with: opaque, telling nothing of what was passed over, and read back only by
// the list that gave them.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const MARK = 32;
const markOf = (secret: string, list: string, place: string): string =>
  sha256(`${secret}\nmark\n${list}\n${place}`).slice(0, MARK);
/** A place's bytes under a stream that only the secret and the mark give; doing it again undoes it. */
function crossed(secret: string, mark: string, bytes: Uint8Array): Uint8Array {
  let stream = "";
  return bytes.map((byte, i) => {
    const at = (i % 32) * 2;
    if (at === 0) stream = sha256(`${secret}\nstream\n${mark}\n${i / 32}`);
    return byte ^ Number.parseInt(stream.slice(at, at + 2), 16);
  });
}
const hexOf = (bytes: Uint8Array): string => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
/** A place's characters as bytes: what a list goes by, ids and numbers, is all of one byte each. */
const bytesOf = (place: string): Uint8Array => Uint8Array.from(place, (one) => one.charCodeAt(0));

/** The position after a place in a list, which `list` names with whatever its order rests on. */
export function positionAt(state: State, list: string, place: string): string {
  const secret = state.secret();
  const mark = markOf(secret, list, place);
  return `${mark}${hexOf(crossed(secret, mark, bytesOf(place)))}`;
}
/** The place a position of that list stands for, `null` for its start. */
export function placeAfter(
  state: State,
  list: string,
  position: string | null,
): Outcome<string | null, "position_malformed"> {
  if (position === null) return accept(null);
  if (!/^(?:[0-9a-f]{2}){17,500}$/.test(position)) return refuse("position_malformed");
  const secret = state.secret();
  const mark = position.slice(0, MARK);
  const bytes = Uint8Array.from(position.slice(MARK).match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  const place = String.fromCharCode(...crossed(secret, mark, bytes));
  return markOf(secret, list, place) === mark ? accept(place) : refuse("position_malformed");
}
