// Locks and openers as text, and the pair of keys behind them (the contract's rule: the form).
import type { PartLock, PartOpener } from "../contract.ts";
import { fromText, joined, subtle, toText } from "./runtime.ts";

const LOCK = "part-lock-1.";
const OPENER = "part-opener-1.";

/** The length of either half of an X25519 pair, in bytes. */
export const HALF = 32;

/** What stands before the 32 bytes of an X25519 private half in PKCS #8, the one form Web Crypto takes it in. */
const PKCS8 = Uint8Array.of(48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 110, 4, 34, 4, 32);

/** The curve's base point: what it agrees with a private half is that one's public half. */
const BASE = Uint8Array.of(9, ...new Uint8Array(HALF - 1));

/** The prime of the field, 2^255 - 19. */
const PRIME = 2n ** 255n - 19n;

/** The public halves that agree the same secret, nothing, with every private half: the points of small order on the
 *  curve and on its twist, in the one way each is written below the prime. */
const EMPTY: ReadonlySet<bigint> = new Set([
  0n,
  1n,
  PRIME - 1n,
  325606250916557431795983626356110631294008115727848805560023387167927233504n,
  39382357235489614581723060781553021112529911719440698176882885853963445705823n,
]);

/** Whether 32 bytes are a public half that agrees a secret, written in the one way it is written. */
export function agrees(half: Uint8Array): boolean {
  const u = half.reduceRight((sum, byte) => sum * 256n + BigInt(byte), 0n);
  return u < PRIME && !EMPTY.has(u);
}

/** The 32 bytes a text holds after its prefix, or `null` where it isn't written as this package writes it. */
function halfOf(value: unknown, prefix: string): Uint8Array | null {
  if (typeof value !== "string" || !value.startsWith(prefix)) return null;
  const text = value.slice(prefix.length);
  if (!/^[\w-]{43}$/.test(text)) return null;
  const half = fromText(text);
  return toText(half) === text ? half : null;
}

export const lockHalf = (value: unknown): Uint8Array | null => {
  const half = halfOf(value, LOCK);
  return half !== null && agrees(half) ? half : null;
};

export const openerHalf = (value: unknown): Uint8Array | null => halfOf(value, OPENER);

export const lockText = (half: Uint8Array): PartLock => `${LOCK}${toText(half)}` as PartLock;

export const openerText = (half: Uint8Array): PartOpener => `${OPENER}${toText(half)}` as PartOpener;

/** The secret that a private half agrees with a public one. */
export async function agreed(own: Uint8Array, their: Uint8Array): Promise<Uint8Array> {
  const key = await subtle().importKey("pkcs8", joined(PKCS8, own), "X25519", false, ["deriveBits"]);
  const other = await subtle().importKey("raw", their, "X25519", false, []);
  return new Uint8Array(await subtle().deriveBits({ name: "X25519", public: other }, key, HALF * 8));
}

/** The public half of a private one. */
export const publicHalf = (own: Uint8Array): Promise<Uint8Array> => agreed(own, BASE);
