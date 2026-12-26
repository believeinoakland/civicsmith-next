// How the policy behind a watch stands. All of it is the norms core's and the record's, and is asked anew each time:
// that a policy ended, was superseded or lost its text is in no row here, but for the state the upkeep then records.
import { arrivalsOf, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import type { PolicyFollowed } from "@civicsmith/slice-follow-readings";
import { type NormId, normHeld } from "@civicsmith/substrate-norms";
import { type State, today } from "./state.ts";

/** Whether a call sees a policy. What is learned below of how one stands is asked with no call's context, as the slot of
 *  `slice/follow-readings` asks for the scheduler, a list and an item alike, since a watch goes by how its policy stands
 *  and not by who looks; it is told only to a call for which this holds. */
export const policySeen = (state: State, ctx: CallContext, policy: NormId): boolean =>
  heldAndVisible(state.given.record, ctx, policy).ok;
/** The projects a policy is seen by, `null` for the whole team. */
export const policySeenBy = (state: State, policy: NormId): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, policy);

/** Whether everybody who sees the one sees the other: only then may the end of the one's watch tell of the other. A
 *  project more on the other could be one that is kept away from somebody. */
const isSeenAsWidely = (state: State, one: NormId, other: NormId): boolean => {
  const wide = policySeenBy(state, other);
  const narrow = policySeenBy(state, one);
  return (
    wide === null ||
    (narrow !== null && narrow.length === wide.length && narrow.every((project) => wide.includes(project)))
  );
};

/** The public address a document was captured from, `null` for one that was not, or whose address was cut back. */
export function publicAddressOf(state: State, document: Id<string>): string | null {
  const { capturing } = state.given;
  const [facts = null] = documentFacts(capturing, [document]);
  if (facts === null || facts.addressCut || facts.address === null) return null;
  const isCaptured = arrivalsOf(capturing, document).some(
    ({ came, signedIn }) => (came === "fetched" || came === "own_browser") && signedIn !== true,
  );
  return isCaptured ? facts.address : null;
}

/** The document a policy's text rests on: of several, the first that was captured from a public address. `null` for a
 *  norm that isn't held, is no policy, or whose text isn't held. */
export function policyText(state: State, policy: NormId): { readonly text: InformationId; readonly by: Actor } | null {
  const held = normHeld(state.given.norms, policy, today(state));
  if (held === null || held.kind !== "policy") return null;
  const documents = held.documents as readonly InformationId[];
  const text = documents.find((document) => publicAddressOf(state, document) !== null) ?? documents[0];
  return text === undefined ? null : { text, by: held.declaredBy };
}

/** Whether something stands in a policy's place: what superseded it or, where that was withdrawn, what superseded that,
 *  as far as everybody who sees the policy may see it. */
function isSuperseded(state: State, policy: NormId, by: NormId | null): boolean {
  for (let next = by; next !== null && isSeenAsWidely(state, policy, next); ) {
    const held = normHeld(state.given.norms, next, today(state));
    if (held?.ended !== true) return true;
    next = held.supersededBy;
  }
  return false;
}

/** Why a policy has no watch now, or its watch nothing to read; `null` where it is to be watched. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:m3nb22 — A count is a disclosure
export function policyRests(
  state: State,
  { policy, text }: Pick<PolicyFollowed, "policy" | "text">,
): "no_public_address" | "policy_over" | null {
  const held = normHeld(state.given.norms, policy, today(state));
  // One whose stated end has passed was withdrawn.
  if (held === null || held.ended || isSuperseded(state, policy, held.supersededBy)) return "policy_over";
  return publicAddressOf(state, text) === null ? "no_public_address" : null;
}
