// A timestamp's token against the bytes and the instant, or the day, it is said to give.

import { parseTimestampResponse, timestampInstant } from "@civicsmith/found-signatures";
import { compareInstants, type Instant, parseInstant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseMoment, Material } from "@civicsmith/slice-case-document";
import type { TimestampFault } from "../contract.ts";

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

/** The first day the case gives on which an unnamed source's material came in: by the source's receipts, the project's
 *  record of it or its author's own word; or, with none of these, by the hops of its custody whose maker is withheld.
 *  `null` for any other material, and where the case gives none. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export function firstDayOf(material: Material): string | null {
  if (!("earlierTimestamp" in material)) return null;
  const { is, source, custody, attestations } = material;
  const days = [
    ...("receipts" in source ? source.receipts.map(({ day }) => day) : []),
    ...attestations.flatMap((one) => (one.by === "project" ? [one.day] : [])),
    // An account's author vouches for it as they write it.
    ...(is === "observation" ? [attestations[0].day] : []),
  ];
  const handed = custody.flatMap(({ who, day }) =>
    day !== null && typeof who === "object" && "withheld" in who ? [day] : [],
  );
  return (days.length > 0 ? days : handed).sort()[0] ?? null;
}

/** `at` is what the case states: the instant, or the day alone, by UTC. `came` is the day the material came in where its
 *  source is not named. A later day proves nothing of which timestamp it is. */
// canon:bas156 — Published case
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
export function judgeToken(
  token: Uint8Array,
  over: Sha256Hex,
  at: CaseMoment,
  came: string | null,
): TimestampFault | null {
  const stated = timestampInstant(token);
  if (!stated.ok) return "malformed";
  const bound = parseTimestampResponse(responseHolding(token), over);
  if (!bound.ok) return bound.code === "not-bound" ? "other_bytes" : "malformed";
  const day = stated.states.slice(0, 10);
  if (came !== null && day <= came) return "tells_hour";
  if (at.length === 10) return day === at ? null : "other_time";
  const gives = parseInstant(at.includes(".") ? stated.states : toTheSecond(stated.states));
  return gives.ok && compareInstants(gives.value, at as Instant) === 0 ? null : "other_time";
}
