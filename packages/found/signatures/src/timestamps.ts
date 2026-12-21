// RFC 3161 timestamp requests and responses, and the public archive's answer. Only the request is built and the
// response read here; the network is the caller's.
//
// Checking a token's signature means parsing CMS, validating a certificate chain and choosing roots; code that got
// that subtly wrong would be worse than code that does not claim to have done it, so it is left to review with
// `openssl ts -verify`. What reading a response does guarantee is binding: the token holds the digest asked about.

import type {
  EmptyNonce,
  Malformed,
  MalformedDigest,
  NoToken,
  NotBound,
  Rejected,
  TimestampQuery,
  TimestampToken,
} from "../contract.ts";
import { concat, fromHex } from "./bytes.ts";

/** DER length: the short form under 128, else the long form with a count of length bytes. */
function derLength(n: number): Uint8Array {
  if (n < 0x80) return Uint8Array.of(n);
  const bytes: number[] = [];
  for (let v = n; v > 0; v = Math.floor(v / 256)) bytes.unshift(v % 256);
  return Uint8Array.from([0x80 | bytes.length, ...bytes]);
}

const tlv = (tag: number, body: Uint8Array): Uint8Array => concat(Uint8Array.of(tag), derLength(body.length), body);
const sequence = (...items: Uint8Array[]): Uint8Array => tlv(0x30, concat(...items));

/** DER INTEGER, minimal two's complement, with a leading zero where the high bit would make it read as negative. */
function derInteger(bytes: Uint8Array): Uint8Array {
  let i = 0;
  while (i < bytes.length - 1 && bytes[i] === 0 && ((bytes[i + 1] ?? 0) & 0x80) === 0) i++;
  const trimmed = bytes.slice(i);
  return tlv(0x02, ((trimmed[0] ?? 0) & 0x80) !== 0 ? concat(Uint8Array.of(0), trimmed) : trimmed);
}

// id-sha256, 2.16.840.1.101.3.4.2.1, as its DER encoding.
const OID_SHA256 = Uint8Array.from([0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01]);
const DER_NULL = Uint8Array.from([0x05, 0x00]);
const DER_TRUE = Uint8Array.from([0x01, 0x01, 0xff]);

// TimeStampReq ::= SEQUENCE { version INTEGER (1), messageImprint, nonce INTEGER, certReq BOOLEAN }. The authority
// echoes the nonce in its token; this package returns it but never compares it, so a caller who wants a replayed
// answer refused must check it. certReq puts the authority's certificate in the token, without which nobody could
// verify it later.
export function timestampRequest(sha256Hex: string, nonce: Uint8Array): TimestampQuery | MalformedDigest | EmptyNonce {
  const digest = typeof sha256Hex === "string" && sha256Hex.length === 64 ? fromHex(sha256Hex) : null;
  if (digest === null) return { ok: false, code: "malformed-digest" };
  if (!(nonce instanceof Uint8Array) || nonce.length === 0) return { ok: false, code: "empty-nonce" };
  const der = sequence(
    derInteger(Uint8Array.of(1)),
    sequence(sequence(OID_SHA256, DER_NULL), tlv(0x04, digest)),
    derInteger(nonce),
    DER_TRUE,
  );
  return { ok: true, der, nonce };
}

interface Tlv {
  readonly tag: number;
  readonly value: Uint8Array;
  readonly end: number;
}

/** One TLV at `at`, its end relative to the buffer given; null when the bytes cannot hold it. */
function readTlv(bytes: Uint8Array, at: number): Tlv | null {
  if (at + 2 > bytes.length) return null;
  const tag = bytes[at] ?? 0;
  let i = at + 1;
  let length = bytes[i++] ?? 0;
  if (length & 0x80) {
    const count = length & 0x7f;
    if (count === 0 || i + count > bytes.length) return null;
    length = 0;
    for (let k = 0; k < count; k++) length = length * 256 + (bytes[i++] ?? 0);
  }
  if (i + length > bytes.length) return null;
  return { tag, value: bytes.subarray(i, i + length), end: i + length };
}

export type TimestampAnswer = TimestampToken | Malformed | Rejected | NoToken | NotBound;

export function parseTimestampResponse(bytes: Uint8Array, expectDigestHex: string): TimestampAnswer {
  try {
    return parseResponse(bytes, expectDigestHex);
  } catch {
    return { ok: false, code: "malformed" };
  }
}

// TimeStampResp ::= SEQUENCE { status PKIStatusInfo, timeStampToken OPTIONAL }. Status 0 is granted and 1 granted
// with modifications, both carrying a token; any other is a refusal, returned so it is recorded and never retried
// unseen.
function parseResponse(bytes: unknown, expectDigestHex: unknown): TimestampAnswer {
  if (!(bytes instanceof Uint8Array)) return { ok: false, code: "malformed" };
  const outer = readTlv(bytes, 0);
  if (outer === null || outer.tag !== 0x30) return { ok: false, code: "malformed" };
  const info = readTlv(outer.value, 0);
  if (info === null || info.tag !== 0x30) return { ok: false, code: "malformed" };
  const statusTlv = readTlv(info.value, 0);
  if (statusTlv === null || statusTlv.tag !== 0x02) return { ok: false, code: "malformed" };
  let status = 0;
  for (const b of statusTlv.value) status = status * 256 + b;
  if (status !== 0 && status !== 1) return { ok: false, code: "rejected", status };
  const token = readTlv(outer.value, info.end);
  if (token === null || token.tag !== 0x30) return { ok: false, code: "no-token", status };
  const tokenBytes = outer.value.subarray(info.end, token.end);
  // The token's TSTInfo carries the imprint the authority signed, so the digest must appear in it. This stops a
  // token for some other document being filed as this one's; it is not a check of the signature.
  const want = typeof expectDigestHex === "string" && expectDigestHex !== "" ? fromHex(expectDigestHex) : null;
  if (want === null || !contains(tokenBytes, want)) return { ok: false, code: "not-bound", status };
  return { ok: true, status, token: tokenBytes };
}

function contains(haystack: Uint8Array, needle: Uint8Array): boolean {
  outer: for (let i = 0; i + needle.length <= haystack.length; i++) {
    for (let k = 0; k < needle.length; k++) if (haystack[i + k] !== needle[k]) continue outer;
    return true;
  }
  return false;
}

// A compiled constant, never a caller's list: a list a caller could supply would turn every instance into a probe of
// whatever it named. Several, so one authority is not a single point of failure. The protocol signs its own tokens,
// so plain http is what the RFC's own examples use.
export const TSA_ENDPOINTS: readonly string[] = Object.freeze([
  "http://timestamp.digicert.com",
  "http://timestamp.sectigo.com",
  "http://rfc3161.ai.moda",
]);

export const TSA_CONTENT_TYPE = "application/timestamp-query";
export const TSA_ACCEPT = "application/timestamp-reply";

// Anonymous, so there is no credential to hold and nothing ties a request to an account; the host is compiled.
export const ARCHIVE_SAVE_BASE = "https://web.archive.org/save/";
export const ARCHIVE_SERVICE = "web.archive.org/save (anonymous)";

export function archiveLocatorFrom(answer: unknown): string | null {
  const header = (name: string): unknown => {
    try {
      return (answer as { headers: { get(n: string): unknown } }).headers.get(name) || "";
    } catch {
      return "";
    }
  };
  let url: unknown = "";
  try {
    url = (answer as { url?: unknown }).url;
  } catch {
    url = "";
  }
  for (const loc of [header("content-location"), header("location"), typeof url === "string" ? url : ""]) {
    if (typeof loc !== "string") continue;
    if (/^\/web\/\d+/.test(loc)) return `https://web.archive.org${loc}`;
    if (/^https?:\/\/web\.archive\.org\/web\/\d+/.test(loc)) return loc;
  }
  return null;
}
