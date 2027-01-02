// What an act weighs for the member who presses it, and so how it is pressed. Everything is read from what the act's
// owner declared; the interface has no list of acts of its own.

import type { OpDescription } from "@civicsmith/kernel-ops";
import type { Shown } from "./kit/marks.ts";

/** How an act is pressed: at once; with a reason, asked in place; or through the dialog that says what follows. */
export type Friction = "at_once" | "reason" | "dialog";

/** The weight shown on an act's button. An act that changes nothing, or whose owner states a ground in place of a
 *  rung, shows none. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
export function shownWeight({ weight }: Pick<OpDescription, "weight">): Shown {
  if (weight === null) return "reversible";
  return weight.neverUndone ? "irreversible" : (weight.rung ?? "reversible");
}

/** An op as it weighs where the act does something for good on this one object, which its op doesn't everywhere. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const neverUndoneHere = (op: OpDescription): OpDescription => ({
  ...op,
  weight:
    op.weight === null
      ? { rung: "reversible", neverUndone: true, effectOutside: false }
      : { ...op.weight, neverUndone: true },
});

/** An op as it weighs where its screen asks no reason (`none`): one that is asked for a reason elsewhere says here
 *  neither that it asks one nor that it is heavier than an act that is undone. */
// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
export const asAsked = (op: OpDescription, reason: "own" | "asked" | "none" | undefined): OpDescription =>
  reason === "none" && op.weight?.rung === "reasoned" ? { ...op, weight: { ...op.weight, rung: "reversible" } } : op;

/** Whether an act is done with once it is answered, so that its button is not ready again. */
export const forGood = (op: Pick<OpDescription, "weight">): boolean =>
  ["terminal", "attested", "irreversible"].includes(shownWeight(op));

// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:e2f4t3 — One dialog for every act, with the rung merely highlighted, is not used
export function frictionOf(
  op: Pick<OpDescription, "weight">,
  asked: { readonly reason: boolean; readonly password: boolean; readonly warns: boolean; readonly tells: boolean },
): Friction {
  if (forGood(op) || op.weight?.effectOutside === true || asked.password || asked.warns || asked.tells) return "dialog";
  return asked.reason ? "reason" : "at_once";
}

/** Whether the shell asks the reason: of a reasoned act, unless the screen says where it is given or that the op takes
 *  none; and of any other whose op takes one, where the screen says so. */
export const asksReason = (op: Pick<OpDescription, "weight">, reason: "own" | "asked" | "none" | undefined): boolean =>
  reason === "asked" || (reason === undefined && op.weight?.rung === "reasoned");

// canon:3hdj5a — On a phone a member reads everything and does everyday acts; signing, publishing and sending are done on a larger screen
export const heldOnPhone = (op: Pick<OpDescription, "weight">, larger: boolean): boolean =>
  larger || ["attested", "irreversible"].includes(shownWeight(op));

/** The refusals that say an act is not this member's to take at all, whatever they give it. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
const NOT_THEIRS: ReadonlySet<string> = new Set([
  "capability_missing",
  "class_refused",
  "not_a_contributor",
  "not_a_participant",
  "not_a_session",
  "not_an_administrator",
  "not_an_owner",
  "not_its_author",
  "not_joined",
  "not_joined_participant",
  "not_the_asker",
  "not_the_author",
  "not_the_bringer",
  "not_the_capturer",
  "not_the_filer",
  "not_the_founder",
  "not_the_holder",
  "not_the_placer",
  "not_your_aspiration",
  "not_your_contribution",
  "not_your_word",
  "not_yours",
  "session_required",
]);

/** Whether an op may be a step of another act, before it is sent: one that a press alone would do, with no rung or
 *  reversible, nothing felt outside, nothing beyond undoing, and no password asked. */
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
export const mayBeStep = ({ weight, asksPassword }: Pick<OpDescription, "weight" | "asksPassword">): boolean =>
  weight === null ||
  ((weight.rung === null || weight.rung === "reversible") &&
    !weight.neverUndone &&
    !weight.effectOutside &&
    asksPassword === "never");
/** Whether an op may be sent where nothing is said of what came of it: a step that has no rung at all. */
export const mayGoUnsaid = (op: Pick<OpDescription, "weight" | "asksPassword">): boolean =>
  mayBeStep(op) && (op.weight === null || op.weight.rung === null);

export const notTheirs = (code: string): boolean => NOT_THEIRS.has(code);
