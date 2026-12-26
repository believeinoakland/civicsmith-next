// What the cases about suggestions share: something suggested, and what a member states as they take it up.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { CallerName } from "@civicsmith/world-docket";
import {
  openSuggestedResponses,
  type ResponseSuggestion,
  suggestResponse,
  type takeUpResponse,
} from "../../contract.ts";
import type { World } from "./world.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type TakingUp = ArgsOf<typeof takeUpResponse>;

export const SUMMARY = "A rower says the vote was skipped.";
/** A reaction by somebody the case doesn't name, with a summary, unless told otherwise. */
export const reaction = (
  of: Id<"CASE">,
  document: string,
  over: Partial<ResponseSuggestion> = {},
): ResponseSuggestion => ({
  case: of,
  edition: 1,
  document,
  kind: "reaction",
  from: { who: "other", name: "The Rowing Club" },
  why: "It names the case.",
  summary: SUMMARY,
  ...over,
});
/** Suggests it, and answers the id it is held under. */
export async function suggested(
  w: World,
  who: CallerName,
  proposal: ResponseSuggestion,
  request: string | null = null,
): Promise<WorkProposalId> {
  const held = await w.done(who, suggestResponse, { request: request as never, proposal });
  if (held.proposal === null) throw new Error("nothing is held");
  return held.proposal;
}
/** The ids of the open suggestions a caller sees. */
export const openTo = async (w: World, who: CallerName, limit = 50, after: string | null = null, request = null) =>
  (await w.done(who, openSuggestedResponses, { request, after, limit })).map(({ id }) => id);

/** A member's own statement as they take up that reaction, kept to the record. */
export const statedOf = (
  w: World,
  of: Id<"CASE">,
  words: string | null = SUMMARY,
): Extract<TakingUp["states"], { kind: "reaction" }> => ({
  case: of,
  edition: 1,
  reason: "It speaks of our case.",
  kind: "reaction",
  from: { who: "other", name: "The Rowing Club" },
  received: w.today(),
  origin: null,
  contests: false,
  namesPrivatePerson: false,
  where: { on: "record_only" },
  summary: words === null ? null : { words, drafted: null },
});
export const AS_PROPOSED = { uptake: "as_proposed" } as const;
