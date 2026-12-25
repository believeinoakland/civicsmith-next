// What a call sees now. Nothing of it is kept from one asking to the next: a call that has waited asks again, in the
// turn in which it writes or answers.
import {
  type DocumentNotInUse,
  type DocumentUnknown,
  type HeldFrom,
  INFORMATION_ID,
  type NothingCaptured,
} from "@civicsmith/intake-capture";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import { type Id, type Outcome, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { materialHeld, OBSERVATION_ID, observationsNamed, type UseLimit } from "@civicsmith/slice-content";
import { accept, refuse } from "./outcome.ts";
import type { RenditionsState } from "./state.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => !ctx.away && ctx.class === "interface" && ctx.session !== null;

export const isObservationId = (id: string): boolean => parseId(OBSERVATION_ID, id).ok;

/** A captured document, as the call sees it. */
export type Seen = {
  readonly document: Id<string>;
  readonly capture: Sha256Hex | null;
  readonly held: HeldDocument;
  readonly heldFrom: HeldFrom | null;
};

/** A document as it is held now, `null` where it is not held or the call may not see it. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export function seenNow(state: RenditionsState, ctx: CallContext, id: string): Seen | null {
  if (!parseId(INFORMATION_ID, id).ok) return null;
  const document = id as Id<string>;
  const [held] = heldDocuments(state.given.reviewing, ctx, [document]);
  if (held === undefined || held === null) return null;
  return { document, capture: held.capture, held, heldFrom: held.capture === null ? null : held.heldFrom };
}

/** A document whose file may be used. */
export type Usable = Seen & { readonly capture: Sha256Hex; readonly heldFrom: null };
export type NotUsable = DocumentUnknown | NothingCaptured | DocumentNotInUse;

/** A document that is held, seen and in use now, or which of these it is not. It stands before every write and every
 *  answer that follows a wait. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function inUse(state: RenditionsState, ctx: CallContext, document: string): Outcome<Usable, NotUsable> {
  const seen = seenNow(state, ctx, document);
  if (seen === null) return refuse("document_unknown");
  const { capture, heldFrom } = seen;
  if (capture === null) return refuse("nothing_captured");
  return heldFrom === null ? accept({ ...seen, capture, heldFrom }) : refuse("document_not_in_use");
}

export const isObservationSeen = (state: RenditionsState, ctx: CallContext, observation: string): boolean =>
  (observationsNamed(state.given.contents, ctx, [observation as Id<string>])[0] ?? null) !== null;

/** Whether a document is a register's kept file, whoever asks. */
export const isRegisterFile = (state: RenditionsState, document: Id<string>): boolean =>
  materialHeld(state.given.contents, document)?.is === "register_file";

/** The limit on the use of what stands in a document, whoever asks, `null` for none. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function useLimitOf(state: RenditionsState, document: Id<string>): UseLimit | null {
  const material = materialHeld(state.given.contents, document);
  return material === null || material.is === "observation" ? null : material.useLimit;
}
