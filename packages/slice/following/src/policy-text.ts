// What a policy's watch reads: the one public address its text was captured from, while the policy stands.
import { arrivalsOf, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Norm, type NormId, normOf } from "@civicsmith/substrate-norms";
import { accept, refuse } from "./outcome.ts";
import type { FollowingState } from "./state.ts";

export type PolicyText = { readonly norm: Norm; readonly address: string; readonly document: InformationId };

/** Whether a document came by a fetch of its address, not signed in, and so from a public one. */
const wasFetched = (state: FollowingState, document: InformationId): boolean =>
  arrivalsOf(state.given.capturing, document).some(({ came, signedIn }) => came === "fetched" && signedIn !== true);

/** Whether a policy was superseded by one that everybody who sees it sees too. Where the later one is kept from some of
 *  them its watch goes on, since that it ended would tell them of it. */
// canon:m3nb22 — A count is a disclosure
function isOver(state: FollowingState, { id, supersededBy }: Norm): boolean {
  if (supersededBy === null) return false;
  const [later, policy] = [supersededBy, id].map((one) => wholeRestriction(state.given.record, one));
  if (later === null || later === undefined) return true;
  return policy != null && policy.every((project) => later.includes(project));
}

/** The public address a policy's text was captured from, the first of its passages that has one; or why it has no
 *  watch. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export function policyText(
  state: FollowingState,
  ctx: CallContext,
  policy: string,
): Outcome<PolicyText, "policy_unknown" | "policy_over" | "no_public_address"> {
  const held = normOf(state.given.norms, ctx, policy as NormId);
  if (!held.ok || held.value.kind !== "policy") return refuse("policy_unknown");
  const norm = held.value;
  if (isOver(state, norm)) return refuse("policy_over");
  if (norm.held.state !== "text") return refuse("no_public_address");
  for (const { document } of norm.held.text) {
    const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
    if (facts === null || facts.address === null || facts.addressCut) continue;
    if (!readPublicAddress(facts.address).ok || !wasFetched(state, facts.document)) continue;
    return accept({ norm, address: facts.address, document: facts.document });
  }
  return refuse("no_public_address");
}
