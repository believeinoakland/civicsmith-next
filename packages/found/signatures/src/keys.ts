// The two kinds of public key a signature may be by, in OpenSSH's wire form:
//
//   ssh-ed25519:                        string type | string key(32)
//   sk-ecdsa-sha2-nistp256@openssh.com: string type | string "nistp256" | string point(65) | string application
//
// The second is the key of a device or a security key, on the curve P-256. Its application is the address the key was
// made for, which a device's every answer is bound to.

import type { KeyKind, SshPublicKey } from "../contract.ts";
import { concat, fromBase64, latin1, toBase64, utf8 } from "./bytes.ts";
import { reading, wireString } from "./wire.ts";

export const PERSONAL_TYPE = "ssh-ed25519";
export const DEVICE_TYPE = "sk-ecdsa-sha2-nistp256@openssh.com";
const CURVE = "nistp256";
const TYPE_OF = { personal: PERSONAL_TYPE, device: DEVICE_TYPE } as const satisfies Record<KeyKind, string>;

/** A public key read from its wire form. */
export type PublicKey =
  | { readonly kind: "personal"; readonly raw: Uint8Array }
  | { readonly kind: "device"; readonly raw: Uint8Array; readonly application: string };

// A host name as a browser gives a page's: lower-case ASCII labels. A key OpenSSH itself makes on a security key has the
// application "ssh:" and never answers a browser, so it is not one of these.
const HOST = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/;

const isPoint = (raw: Uint8Array): boolean => raw.length === 65 && raw[0] === 4;

/** The key in a wire public key, or null when it is of neither kind. */
export function readKey(blob: Uint8Array): PublicKey | null {
  return reading(blob, (r): PublicKey | null => {
    const type = latin1(r.str());
    if (type === PERSONAL_TYPE) {
      const raw = r.str();
      return raw.length === 32 ? { kind: "personal", raw } : null;
    }
    if (type !== DEVICE_TYPE || latin1(r.str()) !== CURVE) return null;
    const raw = r.str();
    const application = latin1(r.str());
    return isPoint(raw) && HOST.test(application) && r.ended ? { kind: "device", raw, application } : null;
  });
}

/** A key as the one base64 text it is named by. */
export function writeKey(key: PublicKey): SshPublicKey {
  const type = wireString(utf8(TYPE_OF[key.kind]));
  const rest =
    key.kind === "personal"
      ? [wireString(key.raw)]
      : [wireString(utf8(CURVE)), wireString(key.raw), wireString(utf8(key.application))];
  return toBase64(concat(type, ...rest)) as SshPublicKey;
}

export function normalizeKey(entry: string): SshPublicKey | null {
  const tokens = String(entry ?? "")
    .trim()
    .split(/\s+/);
  const i = tokens.findIndex((token) => token === PERSONAL_TYPE || token === DEVICE_TYPE);
  const b64 = i >= 0 ? tokens[i + 1] : tokens.length === 1 ? tokens[0] : undefined;
  if (b64 === undefined || !b64.startsWith("AAAA")) return null;
  const blob = fromBase64(b64);
  const key = blob === null ? null : readKey(blob);
  if (key === null || (i >= 0 && tokens[i] !== TYPE_OF[key.kind])) return null;
  return key.kind === "device" && writeKey(key) !== b64 ? null : (b64 as SshPublicKey);
}

export function keyKind(key: SshPublicKey): KeyKind {
  const read = readKey(fromBase64(key) ?? new Uint8Array(0));
  // Every value of the type was made by this package, so one that names no key is a defect of its caller's.
  if (read === null) throw new TypeError("signatures: not a public key");
  return read.kind;
}

export const keyLine = (key: SshPublicKey): string => `${TYPE_OF[keyKind(key)]} ${key}`;

// The DER every P-256 public key opens with as a SubjectPublicKeyInfo; the 65 bytes of its point follow.
const P256_SPKI = Uint8Array.from([
  0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86, 0x48, 0xce, 0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a, 0x86, 0x48, 0xce,
  0x3d, 0x03, 0x01, 0x07, 0x03, 0x42, 0x00,
]);

export function deviceKeyOf(spki: Uint8Array, address: string): SshPublicKey | null {
  const raw = spki.slice(P256_SPKI.length);
  if (!P256_SPKI.every((byte, i) => spki[i] === byte) || !isPoint(raw) || !HOST.test(address)) return null;
  return writeKey({ kind: "device", raw, application: address });
}
