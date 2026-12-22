// Reading the two envelopes every receiving package's ops share: a proposal sent, and an acceptance.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { Acceptance, ArgumentsMalformed, Proposed, WorkRequestId } from "../contract.ts";
import { parseWorkProposalId, parseWorkRequestId } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre } from "./shapes.ts";

// A request left out is refused rather than read as `null`: a route that lost its request would otherwise pass its
// proposal off as one from a run nobody's package asked for.
export function parseProposed<P extends JsonValue>(input: unknown): Outcome<Proposed<P>, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["request", "proposal"]) || !isObject(input.proposal))
    return refuse("arguments_malformed");
  let request: WorkRequestId | null = null;
  if (input.request !== null) {
    const read = parseWorkRequestId(input.request);
    if (!read.ok) return refuse("arguments_malformed");
    request = read.value;
  }
  return accept({ request, proposal: input.proposal as unknown as P });
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function parseAcceptance<P extends JsonValue>(input: unknown): Outcome<Acceptance<P>, ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["proposal", "taken"])) return refuse("arguments_malformed");
  const proposal = parseWorkProposalId(input.proposal);
  const taken = input.taken;
  if (!proposal.ok || !isObject(taken)) return refuse("arguments_malformed");
  if (taken.uptake === "as_proposed" && keysAre(taken, ["uptake"]))
    return accept({ proposal: proposal.value, taken: { uptake: "as_proposed" } });
  if (
    (taken.uptake === "edited" || taken.uptake === "own_words") &&
    keysAre(taken, ["uptake", "content"]) &&
    isObject(taken.content)
  )
    return accept({
      proposal: proposal.value,
      taken: { uptake: taken.uptake, content: taken.content as unknown as P },
    });
  return refuse("arguments_malformed");
}
