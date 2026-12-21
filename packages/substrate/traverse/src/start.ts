// Starting traverse: its two ops provided over the dimensions' reader, and its handle made.
import type { DimensionsReader } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type OpNameTaken, type OpNotOwned, type PackageOps, provideOp } from "@civicsmith/kernel-ops";
import type { Traverse } from "../contract.ts";
import { verifyChain as verifyChainOf } from "./chain.ts";
import { explore, parseChain, parseExplore, verifyChain } from "./declare.ts";
import { TraverseState } from "./handle.ts";
import { accept, refuse } from "./outcome.ts";
import { walkLoose } from "./walk.ts";

// Both ops are provided here, at startup, before the composition root admits a caller; the handle holds only the
// reader it is given, so nothing outlives a request. Each handler runs its op's parser first, as the door does, so a
// package's call is held to the same checks as a request from outside.
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startTraverse(ops: PackageOps, reader: DimensionsReader): Outcome<Traverse, OpNotOwned | OpNameTaken> {
  const state = new TraverseState(reader);
  // The handle is the state itself, branded as traverse's: `TraverseState.of` takes it back.
  const held: object = state;
  const traverse = held as Traverse;
  for (const provided of [
    provideOp(
      ops,
      explore,
      async (ctx, args) => {
        const parsed = parseExplore(args);
        return parsed.ok ? walkLoose(traverse, ctx, parsed.value) : parsed;
      },
      null,
      null,
    ),
    provideOp(
      ops,
      verifyChain,
      async (ctx, args) => {
        const parsed = parseChain(args);
        return parsed.ok ? verifyChainOf(state, ctx, parsed.value.chain) : parsed;
      },
      null,
      null,
    ),
  ]) {
    if (provided.ok) continue;
    // Neither op names a target or has a dry run, and neither is given a standing check or a dry run, so neither can
    // mismatch; one that does is a defect here.
    if (provided.code === "standing_check_mismatch" || provided.code === "dry_run_mismatch")
      throw new TypeError(`traverse: an op's provision does not match its declaration (${provided.code})`);
    return refuse(provided.code);
  }
  return accept(traverse);
}
