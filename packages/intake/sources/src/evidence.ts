// What an entry or a consent rests on: checked as it is recorded, and read again as it then stands.
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { isCutBack } from "@civicsmith/kernel-provenance";
import type { EvidenceRead, PublicAt, SourceEvidence } from "../contract.ts";
import { isNoPerson, originOf } from "./origin.ts";
import type { SourcesState } from "./state.ts";
import { isWebAddress, json, said } from "./values.ts";
import { itemOf, seesHeld, View } from "./view.ts";

/** Whether evidence is words, and what it cites is an address or something the call may see. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export function isEvidence(view: View, ctx: CallContext, { words, cites }: SourceEvidence): boolean {
  if (!said(words)) return false;
  if (cites === null) return true;
  if ("address" in cites) return isWebAddress(cites.address);
  if ("document" in cites) return seesHeld(view.state, ctx, cites.document);
  const item = itemOf(view.state, cites.item);
  return item !== null && !item.gone && view.item(item);
}

/** Whether the record fetched a document as the public can, and no arrival of it was a person's, or may have been, one
 *  in a document that is limited (`arrivalsUntold` of `intake/capture`) among them: to cite what a source handed in, for
 *  their own name, would tie them to it. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
function isOnlyPublic(state: SourcesState, document: string): boolean {
  const { origins } = originOf(state, document);
  const { arrivals } = originOf(state, document, { untold: true });
  return (
    arrivals.every(({ gave }) => isNoPerson(gave)) &&
    [document, ...origins].some((one) =>
      arrivalsOf(state.given.capturing, one as Id<string>).some(
        ({ came, signedIn }) => came === "fetched" && signedIn === false,
      ),
    )
  );
}

/** Whether a citation is one anyone can follow: an address, or a document the call may see that is only public. */
export const isPublic = (state: SourcesState, ctx: CallContext, at: PublicAt): boolean =>
  "address" in at ? isWebAddress(at.address) : seesHeld(state, ctx, at.document) && isOnlyPublic(state, at.document);

const isHeld = (state: SourcesState, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).length > 0;

/** Whether what a public citation names can still be followed, no person having given it since. */
export const stillPublic = (state: SourcesState, at: PublicAt): boolean =>
  "address" in at || isOnlyPublic(state, at.document);

/** Evidence or a public citation as it is kept, with each text in it that is an address and nothing more as `cut` answers
 *  it, a sentence that holds one staying as it is. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const withAddresses = (kept: string, cut: (text: string) => string): string =>
  JSON.stringify(JSON.parse(kept), (_, part: unknown) => (typeof part === "string" ? cut(part) : part));

/** Of a text as two parts say it, the one of which an address was cut back in either, where the text is that alone. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutInEither(one: string, other: string): string {
  const [here, there] = [one.trim(), other.trim()];
  return here !== there && isAddressAlone(here) && isAddressAlone(there) && isCutBack(here, there) ? other : one;
}

/** Whether a text may be an address and nothing more. */
export const isAddressAlone = (text: string): boolean => text !== "" && !/\s/.test(text.trim());

/** Evidence as it is kept: as it was recorded; or, from a part of a team's copy, as that part's reader was told it, who
 *  may not have seen what it cites. */
export type EvidenceKept = EvidenceRead;

/** Evidence as a reader is told it now. */
export function evidenceRead(state: SourcesState, ctx: CallContext, evidence: unknown): EvidenceRead | null {
  if (evidence === null || evidence === undefined) return null;
  const { words, cites } = json<EvidenceKept>(evidence);
  if (cites === null || typeof cites === "string" || "address" in cites) return { words, cites };
  if ("document" in cites) {
    if (!isHeld(state, cites.document)) return { words, cites: "gone" };
    return { words, cites: seesHeld(state, ctx, cites.document) ? cites : "not_seen" };
  }
  const item = itemOf(state, cites.item);
  if (item === null || item.gone) return { words, cites: "gone" };
  return { words, cites: new View(state, ctx).item(item) ? cites : "not_seen" };
}
