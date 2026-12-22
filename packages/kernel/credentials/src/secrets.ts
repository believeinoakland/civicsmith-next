// How a secret is drawn, kept and compared: issued secrets drawn from the randomness given, kept as SHA-256 digests,
// passwords as a salted PBKDF2 derivation, and every comparison of two digests made in constant time.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Randomness } from "@civicsmith/kernel-store";

// The platform's WebCrypto and text encoder, typed for the one derivation this package makes; Workers and Node both
// provide them on `globalThis`, read at each call.
interface Subtle {
  importKey(
    format: "raw",
    keyData: Uint8Array,
    algorithm: "PBKDF2",
    extractable: false,
    usages: readonly "deriveBits"[],
  ): Promise<object>;
  deriveBits(
    algorithm: {
      readonly name: "PBKDF2";
      readonly hash: "SHA-256";
      readonly salt: Uint8Array;
      readonly iterations: number;
    },
    key: object,
    length: number,
  ): Promise<ArrayBuffer>;
}

interface Encoder {
  encode(text: string): Uint8Array;
}

const subtle = (): Subtle => (globalThis as unknown as { readonly crypto: { readonly subtle: Subtle } }).crypto.subtle;

/** The iterations a password is derived with: the most the Workers runtime allows. */
export const ITERATIONS = 100_000;

/** Lower-case hexadecimal text of the bytes. */
export const hex = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Lower-case hexadecimal text of `count` random bytes, from the randomness given. */
export function drawHex(randomness: Randomness, count: number): string {
  const drawn = new Uint8Array(count);
  randomness.fill(drawn);
  return hex(drawn);
}

/** The digest a secret is kept and found by. */
export const digestOf = (secret: string): string => sha256(secret);

/** Whether two digests agree, every character compared whatever the first difference; a digest's length is no
 *  secret, so digests of two lengths differ at once. */
export function sameDigest(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

/** A password as it is kept: the salt, the iterations and the derivation, never the password. */
export type KeptPassword = { readonly salt: string; readonly iterations: number; readonly hash: string };

/** Derives a password's hash with the salt and iterations given. */
export async function derive(password: string, salt: string, iterations: number): Promise<string> {
  const encoder = new (globalThis as unknown as { readonly TextEncoder: new () => Encoder }).TextEncoder();
  const key = await subtle().importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle().deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations },
    key,
    256,
  );
  return hex(new Uint8Array(bits));
}

/** A password made ready to keep, under a fresh salt. */
export async function prepare(randomness: Randomness, password: string): Promise<KeptPassword> {
  const salt = drawHex(randomness, 16);
  return { salt, iterations: ITERATIONS, hash: await derive(password, salt, ITERATIONS) };
}

// A fixed salt a refusal derives against when no password is kept, so that refusing costs what accepting does and the
// time taken tells nobody whether a password is kept.
const NO_SALT = "civicsmith-no-password-kept";

/** Whether the presented value derives the kept hash, at one derivation's cost whether or not a password is kept. */
export async function matches(kept: KeptPassword | null, presented: unknown): Promise<boolean> {
  const typed = typeof presented === "string" ? presented : "";
  if (kept === null) {
    await derive(typed, NO_SALT, ITERATIONS);
    return false;
  }
  const derived = await derive(typed, kept.salt, kept.iterations);
  return typeof presented === "string" && sameDigest(derived, kept.hash);
}
