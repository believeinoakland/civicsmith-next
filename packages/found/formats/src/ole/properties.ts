// What a legacy office file states of itself: the property set in its `\u0005SummaryInformation` stream.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentProperties, DocumentRefusal, Unread } from "../../contract.ts";
import { unread } from "../units.ts";
import type { Ole } from "./index.ts";
import { codePageDecoder, encodingOfCodePage } from "./text.ts";

/** The stream that holds them, in the root of the file. */
export const SUMMARY_STREAM = "\u0005SummaryInformation";

// The properties read, by their numbers in the set.
const CODE_PAGE = 1;
const TITLE = 2;
const AUTHOR = 4;
const LAST_AUTHOR = 8;
const REVISION = 9;
const CREATED = 12;
const SAVED = 13;

// The types of their values.
const SHORT = 2;
const BYTES_TEXT = 0x1e;
const WIDE_TEXT = 0x1f;
const FILE_TIME = 0x40;

// A file's times count tenths of a microsecond from the year 1601.
const EPOCH_MS = 11_644_473_600_000;

/** A time as a file's property states it, or null for none: a set that was never written holds zero, and a length of
 * time (the minutes spent editing) is a small number. */
function timeOf(ticks: bigint): string | null {
  const ms = Number(ticks / 10_000n) - EPOCH_MS;
  if (ticks <= 0n || !(ms > -EPOCH_MS + 86_400_000 && ms < 253_402_300_800_000)) return null;
  return new Date(ms).toISOString().replace(/\.000Z$/, "Z");
}

/** Reads a set's values, and whether each of its texts is in a code page that is read; null where the bytes are no
 * property set. */
function setOf(b: Uint8Array): { readonly properties: DocumentProperties; readonly told: boolean } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length < 56 || v.getUint16(0, true) !== 0xfffe || v.getUint32(24, true) < 1) return null;
  const start = v.getUint32(44, true);
  if (start + 8 > b.length) return null;
  const count = v.getUint32(start + 4, true);
  if (start + 8 + 8 * count > b.length) return null;
  const at = new Map<number, number>();
  for (let i = 0; i < count; i++) {
    const entry = start + 8 + 8 * i;
    const offset = start + v.getUint32(entry + 4, true);
    if (offset + 8 > b.length) return null;
    at.set(v.getUint32(entry, true), offset);
  }
  const page = at.get(CODE_PAGE);
  // The number is signed: 65001 is written as a negative.
  const codePage = page !== undefined && v.getUint16(page, true) === SHORT ? v.getUint16(page + 4, true) : 1252;
  let broken = false;
  let told = true;
  const text = (id: number): string | null => {
    const from = at.get(id);
    if (from === undefined) return null;
    const type = v.getUint16(from, true);
    if (type !== BYTES_TEXT && type !== WIDE_TEXT) return null;
    const length = v.getUint32(from + 4, true) * (type === WIDE_TEXT ? 2 : 1);
    if (from + 8 + length > b.length) {
      broken = true;
      return null;
    }
    const decoder = codePageDecoder(type === WIDE_TEXT ? 1200 : codePage);
    const read = decoder.decode(b.subarray(from + 8, from + 8 + length));
    const end = read.indexOf("\0");
    const words = end < 0 ? read : read.slice(0, end);
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (type === BYTES_TEXT && encodingOfCodePage(codePage) === null && words.includes("\ufffd")) {
      told = false;
      return null;
    }
    return words || null;
  };
  const time = (id: number): string | null => {
    const from = at.get(id);
    if (from === undefined || v.getUint16(from, true) !== FILE_TIME || from + 12 > b.length) return null;
    return timeOf(v.getBigUint64(from + 4, true));
  };
  const read = {
    creator: text(AUTHOR),
    lastModifiedBy: text(LAST_AUTHOR),
    created: time(CREATED),
    modified: time(SAVED),
    title: text(TITLE),
    revision: text(REVISION),
  };
  return broken ? null : { properties: read, told };
}

/** A legacy office file's own properties: `null` with nothing unread where it states none, `null` with why where they
 * could not be read, and those read with why where a text among them is in a code page that is not. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
export async function readSummary(
  ole: Ole,
): Promise<
  | { readonly ok: true; readonly properties: DocumentProperties | null; readonly unread: Unread | null }
  | DocumentRefusal
> {
  const stream = ole.find(SUMMARY_STREAM);
  if (stream === null || stream.kind !== "stream") return { ok: true, properties: null, unread: null };
  const lost = (detail: Unread["detail"]) =>
    ({
      ok: true,
      properties: null,
      unread: unread("properties-unread", false, { part: SUMMARY_STREAM, detail }),
    }) as const;
  if (stream.size > readBounds.office.structural_part_bytes.standard) return lost("over-limit");
  const bytes = await ole.read(stream, 0, stream.size);
  if (!(bytes instanceof Uint8Array)) return bytes.code === "source-unreadable" ? bytes : lost(detailOf(bytes));
  const set = setOf(bytes);
  if (set === null) return lost(null);
  const { properties, told } = set;
  return { ok: true, properties, unread: told ? null : lost("encoding-undetermined").unread };
}

const detailOf = (refusal: { readonly detail: unknown }): Unread["detail"] =>
  refusal.detail === "member-truncated" ? "member-truncated" : null;
