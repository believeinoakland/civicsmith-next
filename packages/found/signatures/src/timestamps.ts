// RFC 3161 timestamp requests and responses, and the public archive's answer. Only the request is built and the
// response read here; the network is the caller's.
//
// Checking a token's signature means parsing CMS, validating a certificate chain and choosing roots; code that got
// that subtly wrong would be worse than code that does not claim to have done it, so it is left to review with
// `openssl ts -verify`. What reading a response does guarantee is binding: the token's imprint is the digest asked
// about, and, where the caller checks it, its nonce is the request's.

import type {
  EmptyNonce,
  ImprintMatched,
  Malformed,
  MalformedDigest,
  NonceEchoed,
  NoToken,
  NotBound,
  Rejected,
  TimestampInstant,
  TimestampQuery,
  TimestampToken,
  WrongImprint,
  WrongNonce,
} from "../contract.ts";
import { concat, fromHex, latin1 } from "./bytes.ts";
import { dateExists } from "./calendar.ts";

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

/** The 32 bytes a SHA-256 digest in hexadecimal names, or null when it is none. */
const digestOf = (sha256Hex: unknown): Uint8Array | null =>
  typeof sha256Hex === "string" && sha256Hex.length === 64 ? fromHex(sha256Hex) : null;

// TimeStampReq ::= SEQUENCE { version INTEGER (1), messageImprint, nonce INTEGER, certReq BOOLEAN }. The authority
// echoes the nonce in its token, and the caller, who keeps the nonce, asks for the comparison. certReq puts the
// authority's certificate in the token, without which nobody could verify it later.
export function timestampRequest(sha256Hex: string, nonce: Uint8Array): TimestampQuery | MalformedDigest | EmptyNonce {
  const digest = digestOf(sha256Hex);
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
  const tst = readTstInfo(tokenBytes);
  if (tst === null) return { ok: false, code: "malformed" };
  // The imprint is what the authority signed, so it alone binds: the digest found anywhere else in the token would let
  // a token for some other document be filed as this one's. This is not a check of the signature.
  const want = digestOf(expectDigestHex);
  if (want === null || !isOver(tst, want)) {
    return { ok: false, code: "not-bound", status };
  }
  return { ok: true, status, token: tokenBytes };
}

// id-signedData, 1.2.840.113549.1.7.2, and id-ct-TSTInfo, 1.2.840.113549.1.9.16.1.4: their contents octets.
const OID_SIGNED_DATA = Uint8Array.from([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x07, 0x02]);
const OID_TST_INFO = Uint8Array.from([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x09, 0x10, 0x01, 0x04]);

const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => a.length === b.length && a.every((x, i) => x === b[i]);

/** The TLVs a constructed value holds, in order; null when they do not fill it exactly. */
function children(bytes: Uint8Array): readonly Tlv[] | null {
  const out: Tlv[] = [];
  for (let at = 0; at < bytes.length; ) {
    const t = readTlv(bytes.subarray(at), 0);
    if (t === null) return null;
    out.push(t);
    at += t.end;
  }
  return out;
}

/** The one TLV a value holds, when it has that tag. */
function only(bytes: Uint8Array, tag: number): Uint8Array | null {
  const c = children(bytes);
  return c?.length === 1 && c[0]?.tag === tag ? c[0].value : null;
}

/** The value explicitly tagged [0] in a SEQUENCE of a type and its content, when the type is the one asked for. */
function contentOf(typed: Uint8Array, type: Uint8Array): Uint8Array | null {
  const [oid, content] = children(typed) ?? [];
  return oid?.tag === 0x06 && sameBytes(oid.value, type) && content?.tag === 0xa0 ? content.value : null;
}

interface TstInfo {
  /** The digest imprinted, or null when it is of another algorithm than SHA-256. */
  readonly sha256: Uint8Array | null;
  readonly genTime: Uint8Array;
  readonly nonce: Uint8Array | null;
}

/** Whether the imprint is that digest. */
const isOver = (info: TstInfo, digest: Uint8Array): boolean => info.sha256 !== null && sameBytes(info.sha256, digest);

// The fields a TSTInfo may end with, in their order: accuracy, ordering, nonce, tsa and extensions.
const TST_INFO_OPTIONAL = [0x30, 0x01, 0x02, 0xa0, 0xa1];

/** Whether each field is one TSTInfo may end with, at most once and in its order. */
function optionalInOrder(fields: readonly Tlv[]): boolean {
  const places = fields.map((f) => TST_INFO_OPTIONAL.indexOf(f.tag));
  return places.every((p, i) => p > (places[i - 1] ?? -1));
}

/** An INTEGER's contents, when DER would write them so: at least one byte, and none needless in front. */
function integer(field: Tlv | undefined): Uint8Array | null {
  if (field?.tag !== 0x02 || field.value.length === 0) return null;
  const [first = 0, second] = field.value;
  if (second !== undefined && ((first === 0 && second < 0x80) || (first === 0xff && second >= 0x80))) return null;
  return field.value;
}

/** A MessageImprint { hashAlgorithm { algorithm, parameters OPTIONAL }, hashedMessage } read as a SHA-256 digest, or
 * as null when it is another algorithm's; undefined when it is no MessageImprint. */
function sha256Imprint(field: Tlv | undefined): Uint8Array | null | undefined {
  const parts = field?.tag === 0x30 ? children(field.value) : null;
  const [algorithm, hashed] = parts ?? [];
  if (parts?.length !== 2 || algorithm?.tag !== 0x30 || hashed?.tag !== 0x04) return undefined;
  const oid = children(algorithm.value)?.[0];
  if (oid?.tag !== 0x06) return undefined;
  return sameBytes(oid.value, OID_SHA256.subarray(2)) && hashed.value.length === 32 ? hashed.value : null;
}

// A token is CMS: ContentInfo { id-signedData, [0] SignedData { version, digestAlgorithms, encapContentInfo
// { id-ct-TSTInfo, [0] OCTET STRING }, … } }, and the string holds TSTInfo { version, policy, messageImprint,
// serialNumber, genTime, accuracy OPTIONAL, ordering DEFAULT FALSE, nonce OPTIONAL, tsa [0], extensions [1] }. It is
// walked to by its structure, never searched for, since a certificate in the token carries times and numbers too.
function readTstInfo(token: unknown): TstInfo | null {
  if (!(token instanceof Uint8Array)) return null;
  const contentInfo = only(token, 0x30);
  const signed = contentInfo === null ? null : contentOf(contentInfo, OID_SIGNED_DATA);
  const signedData = signed === null ? null : only(signed, 0x30);
  const encap = signedData === null ? undefined : children(signedData)?.[2];
  const content = encap?.tag === 0x30 ? contentOf(encap.value, OID_TST_INFO) : null;
  const octets = content === null ? null : only(content, 0x04);
  const info = octets === null ? null : only(octets, 0x30);
  const fields = info === null ? null : children(info);
  if (fields === null) return null;
  const [version, policy, imprint, serial, genTime, ...optional] = fields;
  const v = integer(version);
  const sha256 = sha256Imprint(imprint);
  if (v?.length !== 1 || v[0] !== 1 || policy?.tag !== 0x06 || sha256 === undefined || integer(serial) === null) {
    return null;
  }
  if (genTime?.tag !== 0x18 || !optionalInOrder(optional)) return null;
  const stated = optional.find((f) => f.tag === 0x02);
  const nonce = integer(stated);
  if (stated !== undefined && nonce === null) return null;
  return { sha256, genTime: genTime.value, nonce };
}

// RFC 3161 fixes GeneralizedTime to UTC with whole seconds stated and an optional fraction. It forbids a fraction's
// trailing zeros, but they leave the instant in no doubt, and refusing them would lose a genuine token over a spelling.
const GENERALIZED_TIME = /^(\d{4})(\d{2})(\d{2})([01]\d|2[0-3])([0-5]\d)([0-5]\d)(?:\.(\d+))?Z$/;

export function timestampInstant(token: Uint8Array): TimestampInstant | Malformed {
  const info = readTstInfo(token);
  const m = info === null ? null : GENERALIZED_TIME.exec(latin1(info.genTime));
  if (m === null) return { ok: false, code: "malformed" };
  const [, y, mo, d, h, min, s, fraction = ""] = m;
  const day = `${y}-${mo}-${d}`;
  if (!dateExists(day)) return { ok: false, code: "malformed" };
  return { ok: true, states: `${day}T${h}:${min}:${s}.${fraction.slice(0, 3).padEnd(3, "0")}Z` };
}

export function checkTimestampImprint(
  token: Uint8Array,
  sha256Hex: string,
): ImprintMatched | Malformed | MalformedDigest | WrongImprint {
  const digest = digestOf(sha256Hex);
  if (digest === null) return { ok: false, code: "malformed-digest" };
  const info = readTstInfo(token);
  if (info === null) return { ok: false, code: "malformed" };
  return isOver(info, digest) ? { ok: true } : { ok: false, code: "wrong-imprint" };
}

/** An unsigned number's bytes with no leading zero. */
function magnitude(bytes: Uint8Array): Uint8Array {
  const first = bytes.findIndex((b) => b !== 0);
  return first < 0 ? new Uint8Array(0) : bytes.subarray(first);
}

export function checkTimestampNonce(
  token: Uint8Array,
  nonce: Uint8Array,
): NonceEchoed | Malformed | EmptyNonce | WrongNonce {
  if (!(nonce instanceof Uint8Array) || nonce.length === 0) return { ok: false, code: "empty-nonce" };
  const info = readTstInfo(token);
  if (info === null) return { ok: false, code: "malformed" };
  // A set high bit makes the INTEGER negative, which no request of ours carries.
  const echoed = info.nonce !== null && ((info.nonce[0] ?? 0) & 0x80) === 0 ? info.nonce : null;
  return echoed !== null && sameBytes(magnitude(echoed), magnitude(nonce))
    ? { ok: true }
    : { ok: false, code: "wrong-nonce" };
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
