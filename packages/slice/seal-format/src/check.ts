// What in an opening does not agree: each line with the project's root, the project with the week's, and the token with
// the week's statement and the instant given.
import { parseTimestampResponse, timestampInstant } from "@civicsmith/found-signatures";
import { compareInstants, parseInstant, sha256 } from "@civicsmith/kernel-grammar";
import type { Opening, OpeningFault, TimestampDiffers, TimestampUnreadable } from "../contract.ts";
import { fromBase64 } from "./base64.ts";
import { projectDigest, rootAt, weekStatement, workDigest } from "./digests.ts";
import { weekSpan } from "./week.ts";

/** A DER SEQUENCE's tag and length. */
function sequenceHeader(length: number): number[] {
  if (length < 0x80) return [0x30, length];
  const bytes: number[] = [];
  for (let left = length; left > 0; left = Math.floor(left / 256)) bytes.unshift(left % 256);
  return [0x30, 0x80 | bytes.length, ...bytes];
}

// A PKIStatusInfo with status 0, granted.
const GRANTED = [0x30, 0x03, 0x02, 0x01, 0x00];

/** The granted response a token came in. An opening holds the token alone, and what a token is over is read from a
 *  whole response. */
const responseHolding = (token: Uint8Array): Uint8Array =>
  Uint8Array.from([...sequenceHeader(GRANTED.length + token.length), ...GRANTED, ...token]);

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
function timestampFault(opening: Opening): TimestampDiffers | TimestampUnreadable | null {
  const token = fromBase64(opening.timestamp.token);
  if (token === null) return "timestamp_unreadable";
  const stated = timestampInstant(token);
  const states = stated.ok ? parseInstant(stated.states) : null;
  if (!states?.ok) return "timestamp_unreadable";
  const over = parseTimestampResponse(
    responseHolding(token),
    sha256(weekStatement(opening.team, opening.week, opening.root)),
  );
  if (!over.ok) return over.code === "malformed" ? "timestamp_unreadable" : "timestamp_differs";
  return compareInstants(states.value, opening.timestamp.states) === 0 ? null : "timestamp_differs";
}

// canon:wznj1g — Every number recomputes without Civicsmith
export function checkOpening(opening: Opening): readonly OpeningFault[] {
  const faults: OpeningFault[] = [];
  for (const [line, work] of opening.work.entries()) {
    if (rootAt(workDigest(work), work.place) !== opening.project.root) faults.push({ fault: "work_not_in_seal", line });
  }
  if (rootAt(projectDigest(opening.project), opening.project.place) !== opening.root) {
    faults.push({ fault: "project_not_in_week" });
  }
  const timestamp = timestampFault(opening);
  if (timestamp !== null) faults.push({ fault: timestamp });
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  if (compareInstants(opening.timestamp.states, weekSpan(opening.week).until) < 0) {
    faults.push({ fault: "timestamp_before_week_ended" });
  }
  return faults;
}
