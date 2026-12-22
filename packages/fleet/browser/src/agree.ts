// The connection between a member's page and the program that shows it a source's page. The two agree a new key each
// time they connect, and all that follows is sealed under it, so the program between them carries what it cannot read
// by looking.

import { type Bytes, joined } from "./codec.ts";
import { decoded, encoded, type Frame } from "./line.ts";
import { keyFrom, seal, unseal } from "./sealing.ts";

/** What stands before the 32 bytes of a private key of this kind, in the form every runtime takes one in. */
const PRIVATE = Uint8Array.from([48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 110, 4, 34, 4, 32]);
/** The point every public key of this kind is made from. */
const BASE = Uint8Array.from({ length: 32 }, (_, i) => (i === 0 ? 9 : 0));

type Key = Awaited<ReturnType<typeof crypto.subtle.importKey>>;
export type Pair = { readonly own: Key; readonly shown: Bytes };

const shared = async (own: Key, theirs: Uint8Array): Promise<Bytes> => {
  const key = await crypto.subtle.importKey("raw", new Uint8Array(theirs), "X25519", false, []);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "X25519", public: key }, own, 256));
};

/** Makes one side's key for one connection of 32 random bytes. */
export async function pairFrom(random: Uint8Array): Promise<Pair> {
  const own = await crypto.subtle.importKey("pkcs8", joined([PRIVATE, random]), "X25519", false, ["deriveBits"]);
  return { own, shown: await shared(own, BASE) };
}

/** One connection's sealing, both ways. What is sealed and what is opened each keep their order. */
export type Private = {
  readonly seal: (head: object, bytes?: Uint8Array | null) => Promise<Bytes>;
  /** `null` where it was not sealed by the other side as the next of this connection. */
  readonly open: (sealed: Uint8Array) => Promise<Frame | null>;
};

export async function agreed(pair: Pair, theirs: Uint8Array, side: "page" | "program"): Promise<Private> {
  const secret = await shared(pair.own, theirs);
  const [page, program] = side === "page" ? [pair.shown, theirs] : [theirs, pair.shown];
  const parts = [secret, page, program];
  const keys = { page: await keyFrom(parts, "from the page"), program: await keyFrom(parts, "from the program") };
  const other = side === "page" ? "program" : "page";
  let [out, into] = [0, 0];
  let [sealing, opening] = [Promise.resolve(), Promise.resolve()];
  // The key serves one connection, so a count is a nonce that never comes twice.
  const counted = (n: number): Bytes => {
    const nonce = new Uint8Array(12);
    new DataView(nonce.buffer).setUint32(8, n);
    return nonce;
  };
  return {
    seal(head, bytes) {
      const n = out++;
      const frame = encoded(head, bytes ?? null);
      const sealed = sealing.then(() => seal(keys[side], `view|${n}`, frame, counted(n)));
      sealing = sealed.then(() => {});
      return sealed;
    },
    open(sealed) {
      const n = into++;
      const opened = opening.then(async () => {
        const bytes = await unseal(keys[other], `view|${n}`, sealed);
        return bytes === null ? null : decoded(bytes);
      });
      opening = opened.then(() => {});
      return opened;
    },
  };
}
