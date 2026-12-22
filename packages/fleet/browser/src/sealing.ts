// Sealing: AES-256-GCM under a key of 32 bytes, each sealing bound to what it is of, so that one put in another's
// place opens as nothing.

import { type Bytes, joined, utf8 } from "./codec.ts";

type Key = Awaited<ReturnType<typeof crypto.subtle.importKey>>;

const NONCE = 12;

const imported = (key: Uint8Array): Promise<Key> =>
  crypto.subtle.importKey("raw", new Uint8Array(key), "AES-GCM", false, ["encrypt", "decrypt"]);

/** Seals bytes under a key, as what `bound` says they are. `nonce` is 12 bytes never used with that key before. */
export async function seal(key: Uint8Array, bound: string, bytes: Uint8Array, nonce: Uint8Array): Promise<Bytes> {
  const sealed = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: new Uint8Array(nonce), additionalData: utf8(bound) },
    await imported(key),
    new Uint8Array(bytes),
  );
  return joined([nonce, new Uint8Array(sealed)]);
}

/** Opens what `seal` made, or answers `null` where it was made under another key, or of something else. */
export async function unseal(key: Uint8Array, bound: string, sealed: Uint8Array): Promise<Bytes | null> {
  try {
    const opened = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: sealed.slice(0, NONCE), additionalData: utf8(bound) },
      await imported(key),
      sealed.slice(NONCE),
    );
    return new Uint8Array(opened);
  } catch {
    return null;
  }
}

/** Makes a key of 32 bytes from others, for one purpose. Without every one of them it cannot be made. */
export async function keyFrom(parts: readonly Uint8Array[], purpose: string): Promise<Bytes> {
  // Each part behind its length, so that no two sets of parts run together into the same bytes.
  const material = joined(parts.flatMap((part) => [utf8(`${part.length}:`), part]));
  const secret = await crypto.subtle.importKey("raw", material, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt: utf8("civicsmith/fleet-browser"), info: utf8(purpose) },
    secret,
    256,
  );
  return new Uint8Array(bits);
}
