// What is said at every act that removes something for good, hold or none, so that no act tells that a hold stands.
import type { ActPair } from "../bind.ts";

const SAID =
  "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy may stay until that is over. Nobody can open it in Civicsmith, but a lawyer may be given it to read. This is said at every removal, whether or not there is such a dispute.";

/** Those that aren't called expungings: what goes by them goes the same way, and may leave a locked copy. */
const OTHERS: ReadonlySet<string> = new Set(["delete_note", "clear_standing", "remove_row", "mark_paid_result"]);
const isRemoval = (act: string): boolean => act.startsWith("expunge_") || OTHERS.has(act);

/** The acts given, with that sentence after what each of those that remove for good says of itself. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const withRemoving = <A extends Readonly<Record<string, ActPair>>>(acts: A): A =>
  Object.fromEntries(
    Object.entries(acts).map(([name, [label, does]]) => [
      name,
      isRemoval(name) ? [label, `${does} ${SAID}`] : [label, does],
    ]),
  ) as unknown as A;
