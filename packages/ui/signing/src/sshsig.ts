// SSHSIG, OpenSSH's detached signature (openssh PROTOCOL.sshsig), version 1 over an ssh-ed25519 key with sha512 inside.
// `found/signatures`, which reads it, states the layout.

import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { MemberNamespace } from "../contract.ts";
import { type Bytes, fromBase64, joined, toBase64, utf8 } from "./bytes.ts";

const KEY_TYPE = "ssh-ed25519";
const MAGIC = "SSHSIG";
const HASH = "sha512";

function uint32(value: number): Bytes {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value);
  return bytes;
}

export function string(value: string | Uint8Array): Bytes {
  const bytes = typeof value === "string" ? utf8(value) : value;
  return joined(uint32(bytes.length), bytes);
}

const HEAD = joined(string(KEY_TYPE), uint32(32));

/** The key a raw Ed25519 public key is, as an authorized_keys line writes it. */
export const signingKeyOf = (raw: Uint8Array): SigningKey => toBase64(joined(HEAD, raw)) as SigningKey;

/** Whether a text is an ssh-ed25519 public key, written as `signingKeyOf` writes one. */
export function isSigningKey(text: string): text is SigningKey {
  const wire = fromBase64(text);
  return wire !== null && wire.length === HEAD.length + 32 && HEAD.every((byte, at) => wire[at] === byte);
}

/** Signs a text with an open key, and returns the armored signature. */
export async function armoredSignature(
  subtle: SubtleCrypto,
  open: CryptoKey,
  key: SigningKey,
  namespace: MemberNamespace,
  text: string,
): Promise<string> {
  const digest = new Uint8Array(await subtle.digest("SHA-512", utf8(text)));
  const about = joined(string(namespace), string(""), string(HASH));
  const signature = new Uint8Array(await subtle.sign("Ed25519", open, joined(utf8(MAGIC), about, string(digest))));
  const blob = joined(
    utf8(MAGIC),
    uint32(1),
    string(fromBase64(key) as Bytes),
    about,
    string(joined(string(KEY_TYPE), string(signature))),
  );
  const lines = toBase64(blob).match(/.{1,70}/g) as string[];
  return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
}
