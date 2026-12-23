// The bytes of a document in use, read for what they say. Every range asks anew whether the file is still released.

import type { HeldWhy } from "@civicsmith/intake-file-safety";
import { readForUse, useOf } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Found, FoundWaiting } from "@civicsmith/slice-operations";
import type { ReadPart } from "./rows/source.ts";
import type { FollowingState } from "./state.ts";
import { decoderOf } from "./text.ts";

/** The causes for which a file is asked about again by itself, so that a look waits on it. For any other it stays held
 *  until a member acts, and the look could not tell. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
const STILL_CHECKED: ReadonlySet<HeldWhy> = new Set<HeldWhy>([
  "awaiting_scan",
  "scanner_absent",
  "scanner_unreachable",
  "signatures_absent",
  "signatures_stale",
  "scan_undecided",
  "file_unreadable",
]);

export const waiting = (on: FoundWaiting["for"], since: Instant): Found => ({ found: "waiting", for: on, since });

/** Whether a document may be read, or what a look that met it says until it may. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export function readable(state: FollowingState, ctx: CallContext, document: string): Found | null {
  const use = useOf(state.given.safety, ctx, document as Id<string>, null);
  // A file that nobody has looked at yet, as a large one is for a moment after its capture, waits like any other.
  if (!use.ok)
    return use.code === "file_unknown"
      ? waiting("safety_check", state.instant())
      : { found: "indeterminate", why: "version_removed" };
  if (use.value.use === "released") return null;
  return STILL_CHECKED.has(use.value.why)
    ? waiting("safety_check", use.value.since)
    : { found: "indeterminate", why: "held_from_use" };
}

/** Reads parts of a document's file. */
export const partsOf =
  (state: FollowingState, ctx: CallContext, document: string): ReadPart =>
  async (offset, length) => {
    const read = await readForUse(state.given.safety, ctx, document as Id<string>, null, { offset, length });
    return read.ok ? read.value : null;
  };

const WINDOW = 4 * 1024 * 1024;

/** A document's file whole, or why there is none to read: it holds more than so many bytes, or cannot be had now. */
export async function bytesOf(
  state: FollowingState,
  ctx: CallContext,
  document: string,
  most: number,
): Promise<Uint8Array | "over_limit" | "not_readable"> {
  const read = partsOf(state, ctx, document);
  const first = await read(0, Math.min(WINDOW, most + 1));
  if (first === null) return "not_readable";
  if (first.size > most) return "over_limit";
  const whole = new Uint8Array(first.size);
  whole.set(first.bytes);
  for (let at = first.bytes.length; at < first.size; ) {
    const part = await read(at, WINDOW);
    if (part === null || part.bytes.length === 0) return "not_readable";
    whole.set(part.bytes, at);
    at += part.bytes.length;
  }
  return whole;
}

const CHARSET = /^[\s\S]{0,2048}?(?:charset|encoding)\s*=\s*["']?\s*([a-z0-9_-]{2,40})/i;

/** A page's bytes as text, in the encoding its beginning states, else in UTF-8. */
export function pageText(bytes: Uint8Array): string {
  const head = decoderOf("windows-1252").decode(bytes.subarray(0, 2048));
  const stated = CHARSET.exec(head)?.[1];
  try {
    return decoderOf(stated ?? "utf-8").decode(bytes);
  } catch {
    return decoderOf().decode(bytes);
  }
}
