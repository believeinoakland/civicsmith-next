// The opaque positions of lists some reader may not see all of, and the keys of what was noticed. Each is a value
// sealed under this copy's own secret, so that it tells nothing of what was passed over or of which project it is for,
// and is good still once the thing it was made from is gone.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { PositionMalformed, UnderstandingPage } from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { UnderstandingState } from "./state.ts";

const MARK = 16;
/** A value as text in which every character is one byte. */
const written = (value: JsonValue): string =>
  canonicalJson(value).replace(/[\u0080-\uffff]/g, (one) => `\\u${one.charCodeAt(0).toString(16).padStart(4, "0")}`);
/** A text's bytes hidden, or shown again, under a mark that no other value of the list has. */
function crossed(secret: string, mark: string, bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  let stream = "";
  for (let i = 0; i < bytes.length; i++) {
    if (i % 32 === 0) stream = sha256(`${secret}\n${mark}\n${i / 32}`);
    const at = (i % 32) * 2;
    out[i] = (bytes[i] ?? 0) ^ Number.parseInt(stream.slice(at, at + 2), 16);
  }
  return out;
}
const hex = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** A value sealed for one list, no other list's. */
// canon:m3nb22 — A count is a disclosure
export function sealed(state: UnderstandingState, list: JsonValue, value: JsonValue): string {
  const secret = state.secret();
  const text = written(value);
  const mark = sha256(`${secret}\n${canonicalJson(list)}\n${text}`).slice(0, MARK);
  return `${mark}${hex(
    crossed(
      secret,
      mark,
      Uint8Array.from(text, (one) => one.charCodeAt(0)),
    ),
  )}`;
}

/** The value a text was sealed from for that list, `undefined` for a text that was never made so. */
export function opened<T extends JsonValue>(state: UnderstandingState, list: JsonValue, text: string): T | undefined {
  if (!/^[0-9a-f]{18,4096}$/.test(text) || text.length % 2 !== 0) return undefined;
  const hidden = Uint8Array.from(text.slice(MARK).match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  try {
    const shown = crossed(state.secret(), text.slice(0, MARK), hidden);
    const value = JSON.parse(String.fromCharCode(...shown)) as T;
    return sealed(state, list, value) === text ? value : undefined;
  } catch {
    // It is no JSON: the text was made by nobody here.
    return undefined;
  }
}

/** Where a list is read on from: the value its position holds, `null` for its start, or a refusal. */
export function readAfter<T extends JsonValue>(
  state: UnderstandingState,
  list: JsonValue,
  position: string | null,
): Judged<T | null, PositionMalformed> {
  if (position === null) return accept(null);
  const value = opened<T>(state, list, position);
  return value === undefined ? refuse("position_malformed") : accept(value);
}

/** A page of what a list's things give, each with its order, `null` for one the call may not see, which is passed over
 *  unsaid. */
// canon:m3nb22 — A count is a disclosure
export async function pageOf<S, T>(
  state: UnderstandingState,
  list: JsonValue,
  things: Iterable<S>,
  most: number,
  order: (thing: S) => JsonValue,
  one: (thing: S) => T | null | Promise<T | null>,
): Promise<UnderstandingPage<T>> {
  const items: T[] = [];
  let last: JsonValue = null;
  for (const thing of things) {
    const made = await one(thing);
    if (made === null) continue;
    if (items.length === most) return { items, next: sealed(state, list, last) };
    items.push(made);
    last = order(thing);
  }
  return { items, next: null };
}
