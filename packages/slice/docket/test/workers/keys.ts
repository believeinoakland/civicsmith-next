// An owner's throwaway keys, and signatures by them made as `ssh-keygen` makes them.
import assert from "node:assert/strict";
import { normalizeKey, type SshPublicKey, sha256Hex } from "@civicsmith/found-signatures";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytes(given) : given;
  return joined(u32(its.length), its);
};
const base64 = (given: Uint8Array): string => btoa(String.fromCharCode(...given));

export type Key = { readonly key: SshPublicKey; readonly wire: Uint8Array; readonly priv: CryptoKey };

export async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire));
  assert.ok(key !== null);
  return { key, wire, priv: pair.privateKey };
}

/** An armored SSHSIG over a message, field by field as PROTOCOL.sshsig says. */
export async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const over = joined(bytes("SSHSIG"), field(namespace), field(""), field("sha512"), field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytes("SSHSIG"),
    u32(1),
    field(by.wire),
    field(namespace),
    field(""),
    field("sha512"),
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}

export const overDigest = (digest: string) => {
  const read = sha256Hex(digest);
  assert.ok(read !== null);
  return read;
};
