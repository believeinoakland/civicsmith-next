// A timestamp's token against the bytes and the instant, or the day, it is said to give.

import { parseTimestampResponse, timestampInstant } from "@civicsmith/found-signatures";
import { compareInstants, type Instant, parseInstant, type Sha256Hex } from "@civicsmith/kernel-grammar";

/** A DER SEQUENCE's tag and length. */
function sequenceHeader(length: number): readonly number[] {
  if (length < 0x80) return [0x30, length];
  const bytes: number[] = [];
  for (let left = length; left > 0; left = Math.floor(left / 256)) bytes.unshift(left % 256);
  return [0x30, 0x80 | bytes.length, ...bytes];
}

// A PKIStatusInfo with status 0, granted.
const GRANTED = [0x30, 0x03, 0x02, 0x01, 0x00];

/** The granted response a token came in: a case carries the token alone, and what a token is over is read from a whole
 *  response. */
function responseHolding(token: Uint8Array): Uint8Array {
  const header = [...sequenceHeader(GRANTED.length + token.length), ...GRANTED];
  const response = new Uint8Array(header.length + token.length);
  response.set(header);
  response.set(token, header.length);
  return response;
}

/** An instant as a case may state it, to the second. */
const toTheSecond = (instant: string): string => instant.replace(/\.\d+Z$/, "Z");

/** `at` is the instant the case states, or the day alone, by UTC, where the document's source is withheld. */
// canon:bas156 — Published case
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
export function judgeToken(
  token: Uint8Array,
  over: Sha256Hex,
  at: Instant | { readonly day: string },
): "malformed" | "other_bytes" | "other_time" | null {
  const stated = timestampInstant(token);
  if (!stated.ok) return "malformed";
  const bound = parseTimestampResponse(responseHolding(token), over);
  if (!bound.ok) return bound.code === "not-bound" ? "other_bytes" : "malformed";
  if (typeof at === "object") return stated.states.slice(0, 10) === at.day ? null : "other_time";
  const gives = parseInstant(at.includes(".") ? stated.states : toTheSecond(stated.states));
  return gives.ok && compareInstants(gives.value, at) === 0 ? null : "other_time";
}
