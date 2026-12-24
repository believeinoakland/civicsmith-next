// SSHSIG, OpenSSH's detached signature format (openssh PROTOCOL.sshsig), by an ssh-ed25519 key or a device's.
//
//   armored:   -----BEGIN SSH SIGNATURE----- base64 -----END SSH SIGNATURE-----
//   blob:      byte[6] "SSHSIG" | uint32 version=1 | string publickey | string namespace | string reserved
//              | string hash_algorithm | string signature
//   publickey: as `keys.ts` says
//   signature: string "ssh-ed25519" | string sig(64), or as `device.ts` says
//   signed:    byte[6] "SSHSIG" | string namespace | string reserved | string hash_algorithm | string H(message)
//
// Stock `ssh-keygen -Y verify` is the reference: whatever this accepts must agree with it. This holds no
// private key and makes no signature: it verifies, and writes what a device has signed in this form. A release is signed
// by `ssh-keygen -Y sign` outside every shipped package.
// Every other key type, version or inner hash is refused rather than half supported.

// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
import type {
  Armored,
  BadSignature,
  CryptoUnavailable,
  DeviceAnswer,
  Malformed,
  Namespace,
  SignatureKey,
  SshPublicKey,
  UnknownKey,
  Verified,
  WrongNamespace,
} from "../contract.ts";
import { asUint8, concat, fromBase64, isBytes, latin1, toBase64, utf8 } from "./bytes.ts";
import { type Answered, isAnswerTo, readAnswer, writeAnswer } from "./device.ts";
import { normalizeKey, PERSONAL_TYPE, type PublicKey, readKey, writeKey } from "./keys.ts";
import { readSteps, signedOver } from "./together.ts";
import { ED25519, type PlatformKey, subtle } from "./web-crypto.ts";
import { reading, wireNumber, wireString } from "./wire.ts";

const MAGIC = "SSHSIG";
const VERSION = 1;

type HashAlgorithm = "sha512" | "sha256";

/** A signature with the key it is by, each of one kind. */
type By =
  | { readonly key: Extract<PublicKey, { kind: "personal" }>; readonly signature: Uint8Array }
  | { readonly key: Extract<PublicKey, { kind: "device" }>; readonly answered: Answered };

interface Parsed {
  readonly namespace: string;
  readonly hashAlg: HashAlgorithm;
  readonly reserved: Uint8Array;
  readonly by: By;
  readonly key: SshPublicKey;
  /** What stands after the armored signature. */
  readonly after: string;
}

function readBy(key: PublicKey, field: Uint8Array): By | null {
  if (key.kind === "device") {
    const answered = readAnswer(field, key.application);
    return answered === null ? null : { key, answered };
  }
  return reading(field, (r) => {
    if (latin1(r.str()) !== PERSONAL_TYPE) return null;
    const signature = r.str();
    return signature.length === 64 ? { key, signature } : null;
  });
}

const ARMOR = /-----BEGIN SSH SIGNATURE-----\s*([\s\S]*?)\s*-----END SSH SIGNATURE-----/;

/** The fields of an armored SSHSIG, nothing verified; null when it is not a version-1 SSHSIG by a key of either kind. */
function parse(armored: unknown): Parsed | null {
  if (typeof armored !== "string") return null;
  const m = ARMOR.exec(armored);
  const blob = m?.[1] === undefined ? null : fromBase64(m[1]);
  if (m === null || blob === null) return null;
  const after = armored.slice(m.index + m[0].length);
  return reading(blob, (r) => {
    if (latin1(r.bytes(6)) !== MAGIC || r.u32() !== VERSION) return null;
    const key = readKey(r.str());
    const namespace = latin1(r.str());
    const reserved = r.str();
    const hashAlg = latin1(r.str());
    const field = r.str();
    if (key === null || (hashAlg !== "sha512" && hashAlg !== "sha256")) return null;
    const by = readBy(key, field);
    return by === null ? null : { namespace, hashAlg, reserved, by, key: writeKey(key), after };
  });
}

export function keyOfSignature(armored: string): SignatureKey | Malformed {
  try {
    const p = parse(armored);
    return p === null ? { ok: false, code: "malformed" } : { ok: true, key: p.key };
  } catch {
    return { ok: false, code: "malformed" };
  }
}

/** The bytes an SSHSIG's signature covers. */
async function signedBytes(namespace: string, reserved: Uint8Array, hashAlg: HashAlgorithm, message: Uint8Array) {
  const hash = new Uint8Array(await subtle().digest(hashAlg === "sha512" ? "SHA-512" : "SHA-256", message));
  return concat(
    utf8(MAGIC),
    wireString(utf8(namespace)),
    wireString(reserved),
    wireString(utf8(hashAlg)),
    wireString(hash),
  );
}

// The challenge is what `ssh-keygen` finds signed, by the inner hash it uses itself and with nothing reserved, as
// `armorDeviceAnswer` then states.
export const deviceChallenge = (message: Uint8Array, namespace: Namespace): Promise<Uint8Array> =>
  signedBytes(namespace, new Uint8Array(0), "sha512", message);

export function armorDeviceAnswer(key: SshPublicKey, namespace: Namespace, answer: DeviceAnswer): Armored | Malformed {
  const field = writeAnswer(answer);
  const blob = fromBase64(key);
  if (field === null || blob === null) return { ok: false, code: "malformed" };
  const whole = concat(
    utf8(MAGIC),
    wireNumber(VERSION),
    wireString(blob),
    wireString(utf8(namespace)),
    wireString(new Uint8Array(0)),
    wireString(utf8("sha512")),
    wireString(field),
  );
  const lines = toBase64(whole).replace(/(.{70})(?=.)/g, "$1\n");
  const armored = `-----BEGIN SSH SIGNATURE-----\n${lines}\n-----END SSH SIGNATURE-----\n`;
  return parse(armored) === null ? { ok: false, code: "malformed" } : { ok: true, armored };
}

export type VerifyAnswer = Verified | Malformed | WrongNamespace | UnknownKey | BadSignature | CryptoUnavailable;

export async function verifySshsig(
  armored: string,
  message: Uint8Array,
  namespace: Namespace,
  allowedKeys: readonly string[],
): Promise<VerifyAnswer> {
  try {
    return await verify(armored, message, namespace, allowedKeys);
  } catch {
    return { ok: false, code: "malformed" };
  }
}

// The order of judgment is fixed: the namespace before the key list, the key list before the signature, so a
// signature from the wrong purpose is named as such whoever made it.
async function verify(
  armored: unknown,
  message: unknown,
  namespace: unknown,
  allowedKeys: unknown,
): Promise<VerifyAnswer> {
  const p = parse(armored);
  const steps = p === null ? null : readSteps(p.after);
  if (p === null || steps === null || !isBytes(message)) return { ok: false, code: "malformed" };
  if (p.namespace !== namespace) {
    return { ok: false, code: "wrong-namespace", expected: String(namespace), got: p.namespace };
  }
  // SSHSIG carries its own key, so without the list any self-consistent signature would pass.
  const allowed = (Array.isArray(allowedKeys) ? allowedKeys : []).map((k) =>
    typeof k === "string" ? normalizeKey(k) : null,
  );
  if (!allowed.includes(p.key)) return { ok: false, code: "unknown-key", key: p.key };
  const signed = await signedBytes(p.namespace, p.reserved, p.hashAlg, await signedOver(asUint8(message), steps));
  const good = "answered" in p.by ? await isAnswerTo(signed, p.by.answered, p.by.key) : await isSigned(signed, p.by);
  if (good === "unavailable") return { ok: false, code: "crypto-unavailable" };
  if (good === "not_a_key") return { ok: false, code: "malformed" };
  return good
    ? { ok: true, key: p.key, namespace: p.namespace as Namespace }
    : { ok: false, code: "bad-signature", key: p.key };
}

async function isSigned(signed: Uint8Array, by: Extract<By, { signature: Uint8Array }>) {
  let key: PlatformKey;
  try {
    key = await subtle().importKey("raw", by.key.raw, ED25519, false, ["verify"]);
  } catch {
    return "unavailable";
  }
  return subtle().verify(ED25519, key, by.signature, signed);
}
