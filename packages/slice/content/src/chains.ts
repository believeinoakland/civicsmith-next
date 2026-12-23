// What a piece's chain says: how its place was read, and how far its text can be trusted to be what the bytes say.
import type { Extent } from "@civicsmith/found-passages";
import {
  type CanonicalChain,
  type Chain,
  type ChainKind,
  chainKindFor,
  derivationCap,
  readChain,
  stepKinds,
} from "@civicsmith/found-text-chain";
import type { ChainShown } from "@civicsmith/intake-acquisition";
import type { ContentCap } from "../contract.ts";
import type { Rests } from "./pieces.ts";
import { json, plain } from "./values.ts";

/** A chain read back from its canonical form. */
export function chainFrom(canonical: CanonicalChain | null): Chain | null {
  if (canonical === null) return null;
  const read = readChain(json(canonical));
  if (!read.ok) throw new TypeError(`content: a chain kept here no longer reads (${read.code})`);
  return read.chain;
}

export const chainShown = (chain: Chain | null): ChainShown | null =>
  chain === null ? null : (plain(chain) as unknown as ChainShown);

/** How a place was read: the kind of the last step that made its text, where each step covers the whole document; what
 *  the chain says of its page, where its steps cover pages; `null` where that cannot be told. */
export function howOf(chain: Chain | null, place: Extent): ChainKind | null {
  if (chain === null) return null;
  const derivations = chain.filter(({ step }) => stepKinds[step].role === "derivation");
  if (derivations.every(({ extent }) => extent === undefined || extent === null))
    return derivations.at(-1)?.step ?? null;
  return chainKindFor(chain, place);
}

/** The cap of a piece's text over its place. A picture's words, and a typing, have a chain of their own, which covers
 *  all of them wherever they stand. */
// canon:h12s7h — The cap is computed; a caller never declares it
// canon:df2y4r — A question about content with no chain or no cap answers "does not apply"
// canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
export function capOf(rests: Rests, chain: Chain | null, place: Extent): ContentCap {
  if (rests === "bytes") return { cap: "does_not_apply", why: "cited_as_itself" };
  if (rests === "own") return { cap: "does_not_apply", why: "own_account" };
  if (chain === null) return { cap: "undetermined", why: "no_chain" };
  const cap = rests === "reading" ? derivationCap(chain, place) : derivationCap(chain);
  return cap.letter === null ? { cap: "undetermined", why: cap.undetermined } : { cap: "letter", letter: cap.letter };
}
