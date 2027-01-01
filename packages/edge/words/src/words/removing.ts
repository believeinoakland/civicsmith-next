// What is said at every act that removes something for good, hold or none, so that no act tells that a hold stands.
import type { ActPair } from "../bind.ts";

const SAID =
  "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy that nobody can open in Civicsmith may stay until that is over. This is said at every removal, whether or not there is such a dispute.";

const isRemoval = (act: string): boolean =>
  act.startsWith("expunge_") || act === "delete_note" || act === "clear_standing";

/** The acts given, with that sentence after what each of those that remove for good says of itself. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const withRemoving = <A extends Readonly<Record<string, ActPair>>>(acts: A): A =>
  Object.fromEntries(
    Object.entries(acts).map(([name, [label, does]]) => [
      name,
      isRemoval(name) ? [label, `${does} ${SAID}`] : [label, does],
    ]),
  ) as unknown as A;
