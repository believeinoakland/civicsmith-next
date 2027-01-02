// Which acts remove something for good: the one list of them. By it each such act says that a locked copy may stay, and a
// screen asks at each whether what goes tells who a source is.
import type * as C from "../contract.ts";

/** Those that aren't called expungings: what goes by them goes the same way, and may leave a locked copy. */
const OTHERS: ReadonlySet<string> = new Set([
  ...["delete_note", "delete_step", "clear_standing", "mark_paid_result", "remove_row", "remove_step_cost"],
]);
export const isRemoval = (act: string): boolean => act.startsWith("expunge_") || OTHERS.has(act);

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removesForGood: typeof C.removesForGood = ({ name }) => isRemoval(name);
