// What is always read, and what is interpreted only once a member's act asks for it.
import type { WHAT_IS_READ as Choice } from "../contract.ts";

// canon:1q6wfe — That not all content is interpreted is stated in the intake contract as a choice, not an optimization
export const WHAT_IS_READ: typeof Choice = Object.freeze({
  always: Object.freeze(["profile", "text", "content"] as const),
  whenAsked: Object.freeze(["cells", "names", "dates", "agenda_files"] as const),
});
