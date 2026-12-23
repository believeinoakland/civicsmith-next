// Positions as a caller is given them: sealed under a secret kept in the store, so that one tells nothing of what was
// passed over or of a bound, and good only for the caller and the ask it was made for.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { FindPosition } from "../contract.ts";
import { fromUtf8, utf8 } from "./platform.ts";
import { json } from "./values.ts";

const HEX = /^[0-9a-f]+$/;
/** A sealed value is as long as the next of these many characters holds, so that its length tells little too. */
const STEP = 96;
const MARK = 32;
/** The longest position read, in characters: no value kept in one comes near it. */
const POSITION_CHARS = 4_000_000;

/** So many characters of hexadecimal that only the secret gives. */
function stream(secret: string, mark: string, length: number): string {
  let made = "";
  for (let n = 0; made.length < length; n++) made += sha256(`${secret}\nstream\n${mark}\n${n}`);
  return made.slice(0, length);
}
const crossed = (a: string, b: string): string => {
  let made = "";
  for (let n = 0; n < a.length; n++)
    made += (Number.parseInt(a[n] ?? "0", 16) ^ Number.parseInt(b[n] ?? "0", 16)).toString(16);
  return made;
};
const toHex = (text: string): string => [...utf8(text)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string): string =>
  fromUtf8(Uint8Array.from({ length: hex.length / 2 }, (_, n) => Number.parseInt(hex.slice(2 * n, 2 * n + 2), 16)));

/** A word only the secret gives of a value: what was picked is compared by it, and nobody reads the value off it. */
export const markOf = (secret: string, what: string, value: string): string =>
  sha256(`${secret}\n${what}\n${value}`).slice(0, MARK);

/** What a position is good for: the read, the caller and what was asked. */
export type Made = { readonly read: string; readonly caller: string; readonly ask: JsonValue };
const madeFor = ({ read, caller, ask }: Made): string => sha256(`${read}\n${caller}\n${canonicalJson(ask)}`);

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:ne30sk — Relevance is published as an order, never as a score
export function sealed(secret: string, made: Made, value: JsonValue): FindPosition {
  const text = toHex(JSON.stringify(value));
  const padded = text.padEnd(Math.ceil((text.length + 2) / STEP) * STEP, "20");
  const mark = markOf(secret, madeFor(made), padded);
  return `${mark}${crossed(padded, stream(secret, mark, padded.length))}` as FindPosition;
}

/** What a position made for this holds, or `null` for any other text. */
export function opened<T>(secret: string, made: Made, position: string): T | null {
  if (position.length <= MARK || position.length > POSITION_CHARS || (position.length - MARK) % STEP !== 0) return null;
  if (!HEX.test(position)) return null;
  const mark = position.slice(0, MARK);
  const rest = position.slice(MARK);
  const padded = crossed(rest, stream(secret, mark, rest.length));
  return markOf(secret, madeFor(made), padded) === mark ? json<T>(fromHex(padded)) : null;
}
