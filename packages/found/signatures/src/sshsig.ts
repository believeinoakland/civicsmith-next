// SSHSIG, OpenSSH's detached signature format (openssh PROTOCOL.sshsig), for ssh-ed25519 keys only.
//
//   armored:   -----BEGIN SSH SIGNATURE----- base64 -----END SSH SIGNATURE-----
//   blob:      byte[6] "SSHSIG" | uint32 version=1 | string publickey | string namespace | string reserved
//              | string hash_algorithm | string signature
//   publickey: string "ssh-ed25519" | string key(32)
//   signature: string "ssh-ed25519" | string sig(64)
//   signed:    byte[6] "SSHSIG" | string namespace | string reserved | string hash_algorithm | string H(message)
//
// Stock `ssh-keygen -Y verify` is the reference: whatever this accepts or emits must agree with it byte for byte.
// Every other key type, version or inner hash is refused rather than half supported.

import type {
  BadSignature,
  CryptoUnavailable,
  Malformed,
  Namespace,
  NotAnEnvelope,
  PublicLine,
  SeedLength,
  SignatureKey,
  Signed,
  SshPublicKey,
  UnknownKey,
  Verified,
  WrongNamespace,
} from "../contract.ts";
import { asUint8, concat, fromBase64, fromBase64Url, isBytes, latin1, toBase64, utf8 } from "./bytes.ts";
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

// ---- signing ----

const ENVELOPE = /^BIOKEY-RAW1\.([^.]*)\.((?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?)$/;

// An Ed25519 PKCS#8 private key is this fixed prefix and the 32-byte seed (RFC 8410); WebCrypto has no import of a
// bare seed, so this is the way in.
const PKCS8_ED25519_PREFIX = Uint8Array.from([
  0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20,
]);

/** The seed in an envelope, or the refusal; the seed's bytes never reach a refusal. */
function seedOf(envelope: unknown): Uint8Array | NotAnEnvelope | SeedLength {
  const m = ENVELOPE.exec(typeof envelope === "string" ? envelope.trim() : "");
  const b64 = m?.[2];
  if (b64 === undefined || b64 === "") return { ok: false, code: "not-an-envelope" };
  const seed = fromBase64(b64);
  if (seed === null) return { ok: false, code: "not-an-envelope" };
  if (seed.length !== 32) return { ok: false, code: "seed-length", bytes: seed.length };
  return seed;
}

interface SigningKey {
  readonly key: PlatformKey;
  readonly pubRaw: Uint8Array;
}

async function signingKeyOf(seed: Uint8Array): Promise<SigningKey | CryptoUnavailable> {
  try {
    const key = await subtle().importKey("pkcs8", concat(PKCS8_ED25519_PREFIX, seed), ED25519, true, ["sign"]);
    const x = (await subtle().exportKey("jwk", key)).x;
    const pubRaw = x === undefined ? null : fromBase64Url(x);
    if (pubRaw?.length !== 32) return { ok: false, code: "crypto-unavailable" };
    return { key, pubRaw };
  } catch {
    return { ok: false, code: "crypto-unavailable" };
  }
}

const wrap70 = (b64: string): string => b64.replace(/(.{70})/g, "$1\n").replace(/\n$/, "");

export async function signSshsig(
  envelope: string,
  message: Uint8Array,
  namespace: Namespace,
): Promise<Signed | NotAnEnvelope | SeedLength | CryptoUnavailable> {
  const seed = seedOf(envelope);
  if (!(seed instanceof Uint8Array)) return seed;
  const k = await signingKeyOf(seed);
  if ("ok" in k) return k;
  const empty = new Uint8Array(0);
  const signed = await signedBytes(namespace, empty, "sha512", message);
  const sigRaw = new Uint8Array(await subtle().sign(ED25519, k.key, signed));
  const version = new Uint8Array(4);
  new DataView(version.buffer).setUint32(0, 1);
  const blob = concat(
    utf8("SSHSIG"),
    version,
    wireString(wirePublicKey(k.pubRaw)),
    wireString(utf8(namespace)),
    wireString(empty),
    wireString(utf8("sha512")),
    wireString(concat(wireString(utf8(KEY_TYPE)), wireString(sigRaw))),
  );
  return {
    ok: true,
    armored: `-----BEGIN SSH SIGNATURE-----\n${wrap70(toBase64(blob))}\n-----END SSH SIGNATURE-----\n`,
  };
}

export async function signerPublicLine(
  envelope: string,
  comment = "bio-release",
): Promise<PublicLine | NotAnEnvelope | SeedLength | CryptoUnavailable> {
  const seed = seedOf(envelope);
  if (!(seed instanceof Uint8Array)) return seed;
  const k = await signingKeyOf(seed);
  if ("ok" in k) return k;
  return { ok: true, line: `${KEY_TYPE} ${toBase64(wirePublicKey(k.pubRaw))} ${comment}` };
}
