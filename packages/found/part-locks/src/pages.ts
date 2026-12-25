// The program's half: pages sealed under a lock, and opened.
import type { LockRandomness, PartLock, PartLocks } from "../contract.ts";
import { agreed, agrees, HALF, lockHalf, lockText, openerHalf, publicHalf } from "./form.ts";
import { joined, type RuntimeKey, subtle, utf8 } from "./runtime.ts";

const VERSION = 1;
const NONCE = 12;
const PROOF = 16;
const INFO = "civicsmith part-page 1";

/** The key of one page and how it is used, from the secret agreed and the two public halves. */
async function keyOf(
  secret: Uint8Array,
  pages: Uint8Array,
  locks: Uint8Array,
  bound: string,
  use: "encrypt" | "decrypt",
) {
  const from = await subtle().importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  const how = { name: "HKDF", hash: "SHA-256", salt: joined(pages, locks), info: utf8(INFO) } as const;
  const drawn = new Uint8Array(await subtle().deriveBits(how, from, (HALF + NONCE) * 8));
  const key: RuntimeKey = await subtle().importKey("raw", drawn.slice(0, HALF), "AES-GCM", false, [use]);
  return { key, how: { name: "AES-GCM", iv: drawn.slice(HALF), additionalData: utf8(bound) } as const };
}

export function partLocks(randomness: LockRandomness): PartLocks {
  const drawnHalf = (): Uint8Array => {
    const half = new Uint8Array(HALF);
    randomness.fill(half);
    return half;
  };
  return {
    lockOf: (value) => (lockHalf(value) === null ? null : (value as PartLock)),
    drawn: async () => lockText(await publicHalf(drawnHalf())),
    matches: async (opener) => {
      const own = openerHalf(opener);
      return own === null ? null : lockText(await publicHalf(own));
    },
    seal: async (lock, bound, page) => {
      const locks = lockHalf(lock);
      if (locks === null) throw new Error("a page is sealed under what is no lock");
      const own = drawnHalf();
      const pages = await publicHalf(own);
      const { key, how } = await keyOf(await agreed(own, locks), pages, locks, bound, "encrypt");
      return joined(Uint8Array.of(VERSION), pages, new Uint8Array(await subtle().encrypt(how, key, page)));
    },
    open: async (opener, bound, sealed) => {
      const own = openerHalf(opener);
      if (own === null || sealed[0] !== VERSION || sealed.length < 1 + HALF + PROOF) return null;
      const pages = sealed.slice(1, 1 + HALF);
      if (!agrees(pages)) return null;
      const locks = await publicHalf(own);
      const { key, how } = await keyOf(await agreed(own, pages), pages, locks, bound, "decrypt");
      try {
        return new Uint8Array(await subtle().decrypt(how, key, sealed.subarray(1 + HALF)));
      } catch (error) {
        // The one thing that a page which isn't the one makes the runtime say; anything else is a defect.
        if ((error as { readonly name?: unknown }).name === "OperationError") return null;
        throw error;
      }
    },
  };
}
