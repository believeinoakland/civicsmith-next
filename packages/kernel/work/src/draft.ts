// The mark of a text that began as a machine's draft.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DraftId, DraftMark, DraftMarkMalformed } from "../contract.ts";
import { draftIdOf, drawDraftId } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, keysAre } from "./shapes.ts";

export const newDraftId = (randomness: { fill(bytes: Uint8Array): void }): DraftId => drawDraftId(randomness);

// Only `null` says that no machine drafted the text: a mark left out or misshapen is refused, or a machine's draft
// would be kept as a member's own writing.
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function parseDraftMark(value: unknown): Outcome<DraftMark | null, DraftMarkMalformed> {
  if (value === null) return accept(null);
  if (!isObject(value) || !keysAre(value, ["draft", "edited"])) return refuse("draft_mark_malformed");
  const draft = draftIdOf(value.draft);
  if (draft === null || typeof value.edited !== "boolean") return refuse("draft_mark_malformed");
  return accept({ draft, edited: value.edited });
}
