// What a device or a security key answers in a browser (W3C Web Authentication, an assertion by ES256), carried in an
// SSHSIG as OpenSSH carries it (openssh PROTOCOL.u2f, "webauthn signatures"):
//
//   string "webauthn-sk-ecdsa-sha2-nistp256@openssh.com" | string (mpint r | mpint s) | byte flags | uint32 counter
//   | string origin | string clientData | string extensions
//
//   the browser's challenge:  the very bytes an SSHSIG's signature covers
//   the device signs:         SHA-256(application) | byte flags | uint32 counter | extensions | SHA-256(clientData)
//
// All of it is signed, so all of it is needed to check, and nothing of it can be left out: the counter tells how often a
// security key has signed, and the flags whether the owner was known by more than a touch (0x04) and whether the key can
// be, and is, on other devices too (0x08, 0x10). It holds no name, make or number of the device. What could, an
// attestation, an extension or a further field of the client data, is refused, so that none is ever published.

import type { DeviceAnswer } from "../contract.ts";
import { concat, latin1, toBase64Url, utf8 } from "./bytes.ts";
import { ES256, P256, type PlatformKey, subtle } from "./web-crypto.ts";
import { reading, WireReader, wireNumber, wireString } from "./wire.ts";

const ANSWER_TYPE = "webauthn-sk-ecdsa-sha2-nistp256@openssh.com";

const PRESENT = 0x01;
const CARRIES_MORE = 0x40 | 0x80;

/** A device's answer read from an SSHSIG's signature field. */
export interface Answered {
  /** r and s, each of 32 bytes, as the platform verifies them. */
  readonly signature: Uint8Array;
  readonly flags: number;
  readonly counter: number;
  readonly challenge: string;
  readonly clientData: Uint8Array;
}

// The whole of the client data of a page that stands by itself. Web Authentication fixes the order and the spelling of
// its fields, and OpenSSH reads the first three just so; a browser may leave out `crossOrigin`. Chromium adds the last one
// to one answer in five, always with these words, so to refuse it would fail a member now and then for nothing. Any other
// field is refused, since it may tell of the device, as Android's `androidPackageName` does.
const CLIENT_DATA =
  /^\{"type":"webauthn\.get","challenge":"([A-Za-z0-9_-]+)","origin":"([^"\\]+)"(?:,"crossOrigin":false)?(?:,"other_keys_can_be_added_here":"do not compare clientDataJSON against a template\. See https:\/\/goo\.gl\/yabPex")?\}$/;

function readClientData(bytes: Uint8Array) {
  const [, challenge, origin] = CLIENT_DATA.exec(latin1(bytes)) ?? [];
  return challenge === undefined || origin === undefined ? null : { challenge, origin };
}

/** Whether a page at the origin may use a key made for the address: it is there, or beneath it, and came over a secure
 *  connection, as only the member's own machine needs none. */
function isOriginOf(origin: string, application: string): boolean {
  const host = /^(?:https:\/\/([a-z0-9.-]+)|http:\/\/(localhost))(?::\d{1,5})?$/.exec(origin);
  const name = host?.[1] ?? host?.[2] ?? "";
  return name === application || name.endsWith(`.${application}`);
}

/** A positive whole number's bytes without the zeros before it, or null when it is none or longer than 32 bytes. */
function plainNumber(bytes: Uint8Array): Uint8Array | null {
  if (((bytes[0] ?? 0) & 0x80) !== 0) return null;
  const from = bytes.findIndex((byte) => byte !== 0);
  const plain = bytes.slice(from);
  return from < 0 || plain.length > 32 ? null : plain;
}

function padded(number: Uint8Array): Uint8Array {
  const out = new Uint8Array(32);
  out.set(number, 32 - number.length);
  return out;
}

/** The signature field of an SSHSIG by a device's key made for `application`; null when it is not one that says somebody
 *  was there, at that address, and nothing more of the device. */
export function readAnswer(field: Uint8Array, application: string): Answered | null {
  return reading(field, (r) => {
    if (latin1(r.str()) !== ANSWER_TYPE) return null;
    const numbers = new WireReader(r.str());
    const first = plainNumber(numbers.str());
    const second = plainNumber(numbers.str());
    const flags = r.bytes(1)[0] ?? 0;
    const counter = r.u32();
    const origin = latin1(r.str());
    const clientData = r.str();
    const extensions = r.str();
    if (first === null || second === null || !numbers.ended || !r.ended || extensions.length > 0) return null;
    if ((flags & PRESENT) === 0 || (flags & CARRIES_MORE) !== 0) return null;
    const client = readClientData(clientData);
    if (client === null || client.origin !== origin || !isOriginOf(origin, application)) return null;
    return {
      signature: concat(padded(first), padded(second)),
      flags,
      counter,
      challenge: client.challenge,
      clientData,
    };
  });
}

/** r and s out of the DER a device signs in: a SEQUENCE of two INTEGERs, each short enough to state its length in one
 *  byte. */
function derNumbers(der: Uint8Array): readonly [Uint8Array, Uint8Array] | null {
  if (der[0] !== 0x30 || der[1] !== der.length - 2) return null;
  const read = (at: number): Uint8Array | null => {
    const length = der[at + 1] ?? 0;
    return der[at] === 0x02 && at + 2 + length <= der.length ? plainNumber(der.slice(at + 2, at + 2 + length)) : null;
  };
  const first = read(2);
  const next = 4 + (der[3] ?? 0);
  const second = read(next);
  const isWhole = next + 2 + (der[next + 1] ?? 0) === der.length;
  return first === null || second === null || !isWhole ? null : [first, second];
}

/** A number as the wire holds one: a zero before it where its first bit is set. */
const wireInteger = (number: Uint8Array): Uint8Array =>
  wireString(((number[0] ?? 0) & 0x80) !== 0 ? concat(new Uint8Array(1), number) : number);

/** What a browser gave of a device's answer, as an SSHSIG's signature field, or null when it is not such an answer. */
export function writeAnswer(answer: DeviceAnswer): Uint8Array | null {
  const { clientDataJSON, authenticatorData, signature } = answer;
  const client = readClientData(clientDataJSON);
  const numbers = derNumbers(signature);
  // 32 bytes for the address, one for the flags and four for the counter: whatever is longer carries more.
  if (client === null || numbers === null || authenticatorData.length !== 37) return null;
  return concat(
    wireString(utf8(ANSWER_TYPE)),
    wireString(concat(...numbers.map(wireInteger))),
    authenticatorData.slice(32),
    wireString(utf8(client.origin)),
    wireString(clientDataJSON),
    wireString(new Uint8Array(0)),
  );
}

/** Whether a device's answer verifies over the bytes an SSHSIG's signature covers; `not_a_key` when its key is no point
 *  of the curve, and `unavailable` when the runtime can't judge it. */
export async function isAnswerTo(
  signed: Uint8Array,
  answered: Answered,
  key: { readonly raw: Uint8Array; readonly application: string },
): Promise<boolean | "not_a_key" | "unavailable"> {
  if (answered.challenge !== toBase64Url(signed)) return false;
  const digest = async (bytes: Uint8Array) => new Uint8Array(await subtle().digest("SHA-256", bytes));
  const covered = concat(
    await digest(utf8(key.application)),
    Uint8Array.of(answered.flags),
    wireNumber(answered.counter),
    await digest(answered.clientData),
  );
  let imported: PlatformKey;
  try {
    imported = await subtle().importKey("raw", key.raw, P256, false, ["verify"]);
  } catch (e) {
    return e instanceof Error && e.name === "DataError" ? "not_a_key" : "unavailable";
  }
  return subtle().verify(ES256, imported, answered.signature, covered);
}
