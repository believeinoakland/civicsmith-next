// The page's own cryptography: what opens a file, made of the passphrase, and a sealed page opened, as `found/part-locks`
// states its form. Each step is a function of noble cryptography. The browser's own isn't asked for, since a page opened
// from a disk isn't given it in every browser.
import { gcm } from "@noble/ciphers/aes.js";
import { x25519 } from "@noble/curves/ed25519.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { HANDLE, hexOf, joined, utf8 } from "./form.ts";

const ROUNDS = 600_000;
const VERSION = 1;
const HALF = 32;
const NONCE = 12;
const PROOF = 16;
const INFO = utf8("civicsmith part-page 1");

/** The steps by themselves, each with the sizes that the form gives it left open, as the published vectors have others. */
export const STEPS = {
  /** PBKDF2 with HMAC-SHA-256. */
  stretched: (passphrase: Uint8Array, salt: Uint8Array, rounds: number, length: number): Uint8Array =>
    pbkdf2(sha256, passphrase, salt, { c: rounds, dkLen: length }),
  /** X25519. Throws where the other half agrees the same secret with everyone. */
  agreed: (own: Uint8Array, their: Uint8Array): Uint8Array => x25519.getSharedSecret(own, their),
  /** HKDF with SHA-256. */
  drawn: (secret: Uint8Array, salt: Uint8Array, info: Uint8Array, length: number): Uint8Array =>
    hkdf(sha256, secret, salt, info, length),
  /** AES-256-GCM, its proof of 16 bytes last. Throws where that isn't the one. */
  unlocked: (key: Uint8Array, nonce: Uint8Array, bound: Uint8Array, locked: Uint8Array): Uint8Array =>
    gcm(key, nonce, bound).decrypt(locked),
} as const;

/** What opens the pages sealed under a lock: both halves of its pair. */
export type Opener = { readonly own: Uint8Array; readonly lock: Uint8Array };

/** What a passphrase makes for a taking. Another passphrase makes one too, which opens nothing. */
export function openerOf(passphrase: string, taking: string): Opener {
  const salt = utf8(JSON.stringify(["civicsmith part-lock", 1, taking, HANDLE]));
  const own = STEPS.stretched(utf8(passphrase.normalize("NFC")), salt, ROUNDS, HALF);
  return { own, lock: x25519.getPublicKey(own) };
}

/** Opens one page; `null` where the opener, the text it is bound to or any byte of it isn't the one. */
export function opensPage({ own, lock }: Opener, bound: string, sealed: Uint8Array): Uint8Array | null {
  if (sealed[0] !== VERSION || sealed.length < 1 + HALF + PROOF) return null;
  const half = sealed.slice(1, 1 + HALF);
  try {
    const drawn = STEPS.drawn(STEPS.agreed(own, half), joined([half, lock]), INFO, HALF + NONCE);
    return STEPS.unlocked(drawn.slice(0, HALF), drawn.slice(HALF), utf8(bound), sealed.slice(1 + HALF));
  } catch {
    return null;
  }
}

/** The SHA-256 digest of pieces that follow one another, in hexadecimal. */
export function digestOf(pieces: readonly Uint8Array[]): string {
  const hash = sha256.create();
  for (const piece of pieces) hash.update(piece);
  return hexOf(hash.digest());
}
