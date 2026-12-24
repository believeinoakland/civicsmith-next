// Members' signing keys, thrown away with the world, and signatures as `ssh-keygen` makes them.
import assert from "node:assert/strict";
import { normalizeKey, type SshPublicKey, sha256Hex } from "@civicsmith/found-signatures";
import { credentialsOf } from "./kernel-credentials.ts";
import { bytesOf, type World } from "./world.ts";

const joined = (...all: readonly Uint8Array[]): Uint8Array => new Uint8Array(all.flatMap((one) => [...one]));
const u32 = (n: number): Uint8Array => new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const field = (given: string | Uint8Array): Uint8Array => {
  const its = typeof given === "string" ? bytesOf(given) : given;
  return joined(u32(its.length), its);
};
const base64 = (given: Uint8Array): string => btoa(String.fromCharCode(...given));

export type Key = { readonly key: SshPublicKey; readonly wire: Uint8Array; readonly priv: CryptoKey };

/** Makes a key that is registered to nobody. */
export async function newKey(): Promise<Key> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const wire = joined(field("ssh-ed25519"), field(raw));
  const key = normalizeKey(base64(wire)) ?? assert.fail("the key made is none");
  return { key, wire, priv: pair.privateKey };
}

const held = new WeakMap<World, Map<string, Key>>();
/** A member's own key, made and registered the first time it is asked for. */
export async function keyOf(w: World, member: string): Promise<Key> {
  const its = held.get(w) ?? new Map<string, Key>();
  held.set(w, its);
  const before = its.get(member);
  if (before !== undefined) return before;
  const made = await newKey();
  its.set(member, made);
  const { keys } = credentialsOf(w);
  keys.set(member, new Set([...(keys.get(member) ?? []), made.key as string]));
  return made;
}
/** Has credentials accept a member's key no longer, as once they revoked it. */
export const revoke = (w: World, member: string): void => void credentialsOf(w).keys.delete(member);

/** Signs a statement under a namespace of `found/signatures`. */
export async function sign(by: Key, namespace: string, message: Uint8Array): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-512", message));
  const over = joined(bytesOf("SSHSIG"), field(namespace), field(""), field("sha512"), field(hash));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", by.priv, over));
  const blob = joined(
    bytesOf("SSHSIG"),
    u32(1),
    field(by.wire),
    field(namespace),
    field(""),
    field("sha512"),
    field(joined(field("ssh-ed25519"), field(signature))),
  );
  return `-----BEGIN SSH SIGNATURE-----\n${base64(blob).replace(/(.{70})/g, "$1\n")}\n-----END SSH SIGNATURE-----\n`;
}
/** A digest as the statements of `found/signatures` take one. */
export const digestOf = (digest: string) => sha256Hex(digest) ?? assert.fail(`${digest} is no digest`);
