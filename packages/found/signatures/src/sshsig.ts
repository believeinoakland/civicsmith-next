// SSHSIG, OpenSSH's detached signature format (openssh PROTOCOL.sshsig), for ssh-ed25519 keys only.
//
//   armored:   -----BEGIN SSH SIGNATURE----- base64 -----END SSH SIGNATURE-----
//   blob:      byte[6] "SSHSIG" | uint32 version=1 | string publickey | string namespace | string reserved
//              | string hash_algorithm | string signature
//   publickey: string "ssh-ed25519" | string key(32)
//   signature: string "ssh-ed25519" | string sig(64)
//   signed:    byte[6] "SSHSIG" | string namespace | string reserved | string hash_algorithm | string H(message)
//
// Stock `ssh-keygen -Y verify` is the reference: whatever this accepts must agree with it. This only verifies; a
// release is signed by `ssh-keygen -Y sign` outside every shipped package.
// Every other key type, version or inner hash is refused rather than half supported.

// canon:h0xddj — An installed copy only verifies a release's signature and carries no way to sign one
import type {
  BadSignature,
  CryptoUnavailable,
  Malformed,
  Namespace,
  SignatureKey,
  SshPublicKey,
  UnknownKey,
  Verified,
  WrongNamespace,
} from "../contract.ts";
import { asUint8, concat, fromBase64, isBytes, latin1, toBase64, utf8 } from "./bytes.ts";
import { ED25519, type PlatformKey, subtle } from "./web-crypto.ts";

const KEY_TYPE = "ssh-ed25519";

class Truncated extends Error {}

/** A reader of the SSH wire format's uint32-length-prefixed strings; it throws Truncated past the end. */
class WireReader {
  private at = 0;
  private readonly buf: Uint8Array;
  constructor(buf: Uint8Array) {
    this.buf = buf;
  }
  bytes(n: number): Uint8Array {
    if (this.at + n > this.buf.length) throw new Truncated();
    const v = this.buf.slice(this.at, this.at + n);
    this.at += n;
    return v;
  }
  u32(): number {
    const b = this.bytes(4);
    return (((b[0] ?? 0) << 24) | ((b[1] ?? 0) << 16) | ((b[2] ?? 0) << 8) | (b[3] ?? 0)) >>> 0;
  }
  str(): Uint8Array {
    return this.bytes(this.u32());
  }
}

/** A wire string: the length as a big-endian uint32, then the bytes. */
export function wireString(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + bytes.length);
  new DataView(out.buffer).setUint32(0, bytes.length);
  out.set(bytes, 4);
  return out;
}

function wirePublicKey(raw: Uint8Array): Uint8Array {
  return concat(wireString(utf8(KEY_TYPE)), wireString(raw));
}

/** The raw 32-byte key inside a base64 wire public key, or null when it is not an ssh-ed25519 key. */
function rawKeyOf(b64: string): Uint8Array | null {
  const blob = fromBase64(b64);
  if (blob === null) return null;
  try {
    const r = new WireReader(blob);
    if (latin1(r.str()) !== KEY_TYPE) return null;
    const raw = r.str();
    return raw.length === 32 ? raw : null;
  } catch {
    return null;
  }
}

export function normalizeKey(entry: string): SshPublicKey | null {
  const tokens = String(entry ?? "")
    .trim()
    .split(/\s+/);
  const i = tokens.indexOf(KEY_TYPE);
  const b64 = i >= 0 ? tokens[i + 1] : tokens.length === 1 ? tokens[0] : undefined;
  if (b64 === undefined || !b64.startsWith("AAAA")) return null;
  return rawKeyOf(b64) === null ? null : (b64 as SshPublicKey);
}

interface Parsed {
  readonly namespace: string;
  readonly hashAlg: "sha512" | "sha256";
  readonly reserved: Uint8Array;
  readonly pubRaw: Uint8Array;
  readonly sigRaw: Uint8Array;
  readonly key: SshPublicKey;
}

/** The fields of an armored SSHSIG, nothing verified; null when it is not a version-1 ssh-ed25519 SSHSIG. */
function parse(armored: unknown): Parsed | null {
  if (typeof armored !== "string") return null;
  const m = /-----BEGIN SSH SIGNATURE-----\s*([\s\S]*?)\s*-----END SSH SIGNATURE-----/.exec(armored);
  const blob = m?.[1] === undefined ? null : fromBase64(m[1]);
  if (blob === null) return null;
  try {
    const r = new WireReader(blob);
    if (latin1(r.bytes(6)) !== "SSHSIG" || r.u32() !== 1) return null;
    const pubBlob = r.str();
    const namespace = latin1(r.str());
    const reserved = r.str();
    const hashAlg = latin1(r.str());
    const sigBlob = r.str();
    const pr = new WireReader(pubBlob);
    if (latin1(pr.str()) !== KEY_TYPE) return null;
    const pubRaw = pr.str();
    const sr = new WireReader(sigBlob);
    if (latin1(sr.str()) !== KEY_TYPE) return null;
    const sigRaw = sr.str();
    if (pubRaw.length !== 32 || sigRaw.length !== 64) return null;
    if (hashAlg !== "sha512" && hashAlg !== "sha256") return null;
    const key = toBase64(wirePublicKey(pubRaw)) as SshPublicKey;
    return { namespace, hashAlg, reserved, pubRaw, sigRaw, key };
  } catch (e) {
    if (e instanceof Truncated) return null;
    throw e;
  }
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
async function signedBytes(namespace: string, reserved: Uint8Array, hashAlg: "sha512" | "sha256", message: Uint8Array) {
  const hash = new Uint8Array(await subtle().digest(hashAlg === "sha512" ? "SHA-512" : "SHA-256", message));
  return concat(
    utf8("SSHSIG"),
    wireString(utf8(namespace)),
    wireString(reserved),
    wireString(utf8(hashAlg)),
    wireString(hash),
  );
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
  if (p === null || !isBytes(message)) return { ok: false, code: "malformed" };
  if (p.namespace !== namespace) {
    return { ok: false, code: "wrong-namespace", expected: String(namespace), got: p.namespace };
  }
  // SSHSIG carries its own key, so without the list any self-consistent signature would pass.
  const allowed = (Array.isArray(allowedKeys) ? allowedKeys : []).map((k) =>
    typeof k === "string" ? normalizeKey(k) : null,
  );
  if (!allowed.includes(p.key)) return { ok: false, code: "unknown-key", key: p.key };
  const signed = await signedBytes(p.namespace, p.reserved, p.hashAlg, asUint8(message));
  let key: PlatformKey;
  try {
    key = await subtle().importKey("raw", p.pubRaw, ED25519, false, ["verify"]);
  } catch {
    return { ok: false, code: "crypto-unavailable" };
  }
  const good = await subtle().verify(ED25519, key, p.sigRaw, signed);
  return good
    ? { ok: true, key: p.key, namespace: p.namespace as Namespace }
    : { ok: false, code: "bad-signature", key: p.key };
}
