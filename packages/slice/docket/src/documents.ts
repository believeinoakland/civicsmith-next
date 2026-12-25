// The documents filings and entries rest on: who may see one, now or once it is gone, and what an entry states of its
// copy.

import { attestationsOf } from "@civicsmith/intake-attestations";
import { INFORMATION, INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import { restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import { type GradeLetter, type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible } from "@civicsmith/kernel-record";
import type { PlacingBar } from "../contract.ts";
import type { DocketState } from "./state.ts";

/** Whether the call may see a document, or could see it last where it is no longer held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function seesDocument(state: DocketState, ctx: CallContext, document: string): boolean {
  if (!parseId(INFORMATION_ID, document).ok) return false;
  const { record } = state.given;
  const held = heldAndVisible(record, ctx, document as Id<string>);
  if (held.ok) return held.value.held === "bundle" && held.value.type === INFORMATION.name;
  return bundleHistory(record, ctx, document as Id<string>, 0, 1).ok;
}

/** What the record holds of a document the call may see, `null` for any other and for one no longer held. */
export function heldNow(state: DocketState, ctx: CallContext, document: string): HeldDocument | null {
  if (!parseId(INFORMATION_ID, document).ok) return null;
  return heldDocuments(state.given.reviewing, ctx, [document as Id<string>])[0] ?? null;
}

/** The copy of a document in a public archive, `null` where none is held. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export function archivedCopy(state: DocketState, ctx: CallContext, held: HeldDocument): string | null {
  if (held.capture === null) return null;
  const attested = attestationsOf(state.given.attesting, ctx, held.capture);
  if (!attested.ok) return null;
  for (const one of attested.value.attempts.toReversed())
    if (one.kind === "archive_save" && one.outcome === "held") return one.copy;
  return null;
}

export const gradeOf = (held: HeldDocument): GradeLetter => held.grade.letter;

/** Whether a document's own file is released for use now. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function isInUse(state: DocketState, ctx: CallContext, held: HeldDocument): boolean {
  if (held.capture === null || held.heldFrom !== null) return false;
  const use = useOf(state.given.safety, ctx, held.document, null);
  return use.ok && use.value.use === "released";
}

/** Whether a person gave a document whom nothing allows showing, or whose withdrawal waits, or whether that can't be
 *  told. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
function isSourceProtected(state: DocketState, ctx: CallContext, document: InformationId): boolean {
  const { sources } = state.given;
  if (withdrawalsWaiting(sources, [document]).length > 0) return true;
  const rests = restsOf(sources, ctx, document, "public");
  return !rests.ok || rests.value === "withheld" || rests.value === "undetermined";
}

/** What keeps a document from being published whole now. */
// canon:yz1ber — There are no confidential docket entries
export function documentBars(
  state: DocketState,
  ctx: CallContext,
  document: string,
  isAuthorsOwn: boolean,
): readonly PlacingBar[] {
  const held = heldNow(state, ctx, document);
  if (held === null) return ["document_gone"];
  return [
    ...(isInUse(state, ctx, held) ? [] : (["document_not_in_use"] as const)),
    ...(held.limitedTo === null ? [] : (["document_limited"] as const)),
    ...(!isAuthorsOwn && isSourceProtected(state, ctx, held.document) ? (["source_protected"] as const) : []),
  ];
}
