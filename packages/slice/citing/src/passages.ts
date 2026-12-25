// The passage a leg rests on, and the copies of its document that were served since.
import { heldDocuments, newerDocuments } from "@civicsmith/intake-review";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Content, contentNamed, OBSERVATION_ID } from "@civicsmith/slice-content";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export type Passage = Extract<LegTarget, { readonly kind: "content" }>;
/** The passage of a document that a leg rests on. A member's own account is no document: it is cited whole, and has no
 *  part to narrow to and no other copy. */
export const passageOf = ({ target }: HeldLeg) =>
  target.kind !== "content" || parseId(OBSERVATION_ID, target.document).ok ? refuse("no_passage") : accept(target);
/** The piece a passage names, as it is held; `null` where the call may not see it. */
export const pieceOf = (state: State, ctx: CallContext, { document, address }: Passage): Content | null =>
  contentNamed(state.given.contents, ctx, [{ document, address }])[0] ?? null;

/** The documents the source served after it last served this one, the last served first; none where that can't be read. */
export const newerThan = (state: State, document: Id<string>): readonly Id<string>[] =>
  newerDocuments(state.given.reviewing)(document) ?? [];
/** Whether the call may see a document. */
export const isDocumentSeen = (state: State, ctx: CallContext, document: string): boolean =>
  heldDocuments(state.given.reviewing, ctx, [document as Id<string>])[0] != null;
