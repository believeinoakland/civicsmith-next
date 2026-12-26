// Whether a text is sent, and whether it can still be revised (the contract's head, "how a text stands").
import { entryOf } from "@civicsmith/slice-action";
import { actionOver } from "./basis.ts";
import { type SendingHeld, sendingsHeld, type TextHeld } from "./held.ts";
import { actionWhole } from "./rests.ts";
import { mayMove } from "./stands.ts";
import type { State } from "./state.ts";

/** The sending by which a text is sent now: its last one, while the entry that records it stands in its action. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export function sentNow(state: State, text: string): SendingHeld | null {
  const last = sendingsHeld(state, text).at(-1);
  if (last === undefined) return null;
  const entry = entryOf(state.given.actions, state.given.whole(), last.entry);
  return entry.ok && entry.value.stands ? last : null;
}
/** Why a text can't be revised now, nor looked through for what to revise, or `null` where it can. */
export function closedNow(state: State, text: Pick<TextHeld, "text" | "action">): "text_sent" | "action_over" | null {
  if (!mayMove(sentNow(state, text.text) === null ? "not_sent" : "sent", "revised")) return "text_sent";
  return actionOver(actionWhole(state, text.action)) ? "action_over" : null;
}
