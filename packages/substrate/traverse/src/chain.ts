// Verifying a chain a leg cites: each derived hop's owner is asked to derive it again, each other hop is cited as it
// stands, and the chain is a lead through a declared or hunch hop.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import { type Derivation, type Relationship, type RelationshipId, rederive } from "@civicsmith/kernel-dimension";
import { type Id, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  ChainBroken,
  ChainHop,
  ChainMalformed,
  ChainVerified,
  HopVerified,
} from "../contract.ts";
import { DEPTH_MAX } from "./bounds.ts";
import { type KindEntry, TraverseState } from "./handle.ts";
import { accept, refuse } from "./outcome.ts";

export type ChainCode = ArgumentsMalformed | ChainMalformed | ChainBroken;

type Loose = { readonly [key: string]: unknown };
const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null;
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** The most characters a derivation's method holds, as `kernel/dimension`'s `Derivation` states it. */
const METHOD_MAX = 512;

/** A derivation as `kernel/dimension`'s `Derivation` states it: its method not blank and at most `METHOD_MAX`
 *  characters, its as-of a calendar date or an instant. One that is not is the leg's malformed argument, refused here
 *  before its owner is asked, never answered as a hop the owner could not derive. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function isDerivation(value: Loose): value is Loose & Derivation {
  const { method, asOf } = value;
  if (typeof method !== "string" || method.trim() === "" || [...method].length > METHOD_MAX) return false;
  return typeof asOf === "string" && (isCalendarDate(asOf) || parseInstant(asOf).ok);
}

/** A chain hop read, with its registered kind. */
type Read = { readonly hop: ChainHop; readonly kind: KindEntry };

/** Reads one hop of a chain as `ChainHop` states it, against the registry: a derived hop's kind must be one of the
 *  derived kinds; another hop's kind must be registered to the owner it names and not be derived, which is cited only
 *  in the derived form so that it can be checked. Anything else does not name a hop of the record. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function readHop(value: unknown, kinds: ReadonlyMap<string, KindEntry>): Read | null {
  if (!isObject(value) || !isText(value.kind) || !isText(value.id)) return null;
  const kind = kinds.get(value.kind);
  if (kind === undefined) return null;
  if (value.derived === true) {
    const derivation = value.derivation;
    if (kind.class !== "derived" || !isText(value.from) || !isText(value.to) || !isObject(derivation)) return null;
    if (!isDerivation(derivation)) return null;
    const asked: Derivation = { method: derivation.method, asOf: derivation.asOf };
    const hop: ChainHop = {
      derived: true,
      kind: kind.name,
      from: value.from as Id<string>,
      to: value.to as Id<string>,
      derivation: asked,
      id: value.id as RelationshipId,
    };
    return { hop, kind };
  }
  if (value.derived !== false || kind.class === "derived") return null;
  const owner = parsePackageName(value.owner);
  if (!owner.ok || owner.value !== kind.owner) return null;
  return { hop: { derived: false, id: value.id as RelationshipId, kind: kind.name, owner: owner.value }, kind };
}

/** A derived hop asked of its owner again: its id matches what the owner derives now or not, and is undetermined where
 *  the owner, or the registry judging its answer, refuses. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function verified(state: TraverseState, ctx: CallContext, read: Read): HopVerified {
  const { hop, kind } = read;
  if (!hop.derived) return { rederived: false };
  const again: Outcome<Relationship | null, string> = rederive(state.reader, ctx, kind.owner, {
    kind: hop.kind,
    from: hop.from,
    to: hop.to,
    derivation: hop.derivation,
  });
  if (!again.ok) return { rederived: true, matches: false, undetermined: true };
  return { rederived: true, matches: again.value !== null && again.value.id === hop.id, undetermined: false };
}

/** Verifies a chain: its length, each hop's form, that consecutive hops whose ends are stated share a node (a hop cited
 *  by its id states none), then each hop. Writes nothing. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
export function verifyChain(
  state: TraverseState,
  ctx: CallContext,
  chain: readonly unknown[],
): Outcome<ChainVerified, ChainCode, OffendingItems> {
  if (chain.length === 0 || chain.length > DEPTH_MAX) return refuse("chain_malformed");
  const kinds = state.kinds();
  const reads: Read[] = [];
  for (const value of chain) {
    const read = readHop(value, kinds);
    if (read === null) return refuse("arguments_malformed");
    reads.push(read);
  }
  for (let index = 1; index < reads.length; index++) {
    const before = reads[index - 1]?.hop;
    const hop = reads[index]?.hop;
    if (before?.derived !== true || hop?.derived !== true) continue;
    if (![before.from, before.to].some((node) => node === hop.from || node === hop.to))
      return refuse("chain_broken", { items: [hop.id as string as Id<string>] });
  }
  const hops = reads.map((read) => verified(state, ctx, read));
  const matches = hops.every((hop) => !hop.rederived || (hop.matches && !hop.undetermined));
  const lead = reads.some((read) => read.kind.class === "declared" || read.kind.class === "hunch");
  return accept({ hops, matches, lead });
}
