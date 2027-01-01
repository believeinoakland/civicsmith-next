// Whether a text is sent, whether it can still be revised (the contract's head, "how a text stands"), and what of a
// version's digests may be told.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { entryOf } from "@civicsmith/slice-action";
import { actionOver, actionWhole } from "@civicsmith/slice-filing-facts";
import {
  type ApprovalHeld,
  approvalsHeld,
  fileHeld,
  fillsHeld,
  type SendingHeld,
  sendingsHeld,
  standsWhole,
  type TextHeld,
  type VersionHeld,
  versionsHeld,
} from "./held.ts";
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
/** The version of a text that was sent, `null` for none. */
export const versionSent = (state: State, text: string): number | null => sentNow(state, text)?.version ?? null;
/** Whether an approval counts: it stands, and all that it approved is held, or went out as it was approved. Once a passage
 *  or words of a file are removed before that is sent, nobody can send it as it was approved. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
export const isApprovalGood = (state: State, one: ApprovalHeld, version: VersionHeld): boolean =>
  one.version === version.version &&
  one.state === "standing" &&
  (versionSent(state, version.text) === version.version || fileHeld(state, one, version)?.text != null);
/** Whether the digests of a version's words may be told: of one that is sent, whatever went of its words since; of any
 *  other while its words stand, or somebody could try by them what was removed. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const digestsTold = (state: State, version: VersionHeld): boolean =>
  versionSent(state, version.text) === version.version || standsWhole(state, version, fillsHeld(state, version));
/** The fingerprints of the versions of a text that were approved, which may be told. */
export function fingerprintsTold(state: State, text: string): ReadonlySet<Sha256Hex> {
  const told = new Set(versionsHeld(state, text).flatMap((one) => (digestsTold(state, one) ? [one.version] : [])));
  return new Set(
    approvalsHeld(state, text).flatMap((one) =>
      told.has(one.version) && one.fingerprint !== null ? [one.fingerprint] : [],
    ),
  );
}
/** Why a text can't be revised now, nor looked through for what to revise, or `null` where it can. */
export function closedNow(state: State, text: Pick<TextHeld, "text" | "action">): "text_sent" | "action_over" | null {
  if (!mayMove(sentNow(state, text.text) === null ? "not_sent" : "sent", "revised")) return "text_sent";
  return actionOver(actionWhole(state.facts, text.action)) ? "action_over" : null;
}
