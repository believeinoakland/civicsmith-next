// Whether where a document came from, as an entry gives it, may show the original of a copy that leaves something out.
import { type Arrived, arrivalsOf, arrivalsUntold, documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { EntryCapture } from "@civicsmith/slice-public-docket";
import type { State } from "./state.ts";

/** How deep an archive is looked for inside others, and a copy among copies of copies. */
const DEPTH = 16;

/** The archive that one the team made was made from first: through each copy it was made of, and through the archive it
 *  lies in. One that is held no longer ends the climb, since nothing says any more what it was made from. */
function originalOf(state: State, archive: Id<string>): Id<string> | null {
  let at = archive;
  for (let i = 0; i < DEPTH; i += 1) {
    const [first] = arrivalsOf(state.given.capturing, at);
    const isMade = first?.came === "redacted" || (first?.came === "unpacked" && first.fromCopy === true);
    if (first === undefined || !isMade) return at;
    if (first.from === null) return null;
    at = first.from;
  }
  return null;
}
const isCutFrom = (one: Arrived): one is Arrived & { readonly from: Id<"INFO"> } =>
  one.came === "unpacked" && one.from !== null;
/** Whether something held says that a file lay in an archive, or in one that lies in it. A cutting from a copy that is
 *  held no longer keeps that it was one (`Arrived.fromCopy`), so such an archive is never taken for the original. */
function layIn(state: State, document: Id<string>, archive: Id<string>, depth = 0): boolean {
  return (
    depth < DEPTH &&
    arrivalsOf(state.given.capturing, document).some(
      (one) =>
        isCutFrom(one) &&
        one.fromCopy === false &&
        (one.from === archive || layIn(state, one.from, archive, depth + 1)),
    )
  );
}
/** The same, of an archive whose holding the file is in no arrival, since it was limited: told only to who may see it. */
const layInLimited = (state: State, ctx: CallContext, document: Id<string>, archive: Id<string>): boolean =>
  arrivalsUntold(state.given.capturing, document).some((one) => one === archive) &&
  heldAndVisible(state.given.record, ctx, archive).ok;

/** Whether an archive is held that a call may not see. */
const isUnseen = (state: State, ctx: CallContext, archive: Id<string>): boolean =>
  documentFacts(state.given.capturing, [archive])[0] != null && !heldAndVisible(state.given.record, ctx, archive).ok;

/** Whether a document is a copy the team made in which something may be left out, or a file cut from one that isn't known
 *  to have lain in the original as it is. Of a file cut from an archive the call may not see it is always said, so that
 *  it tells nothing of that archive. */
function mayLeaveOut(state: State, ctx: CallContext, document: Id<string>): boolean {
  const arrivals = arrivalsOf(state.given.capturing, document);
  if (arrivals.some((one) => one.came === "redacted")) return true;
  return arrivals.filter(isCutFrom).some((one) => {
    if (isUnseen(state, ctx, one.from)) return true;
    if (one.fromCopy !== true) return false;
    const original = originalOf(state, one.from);
    return original === null || !(layIn(state, document, original) || layInLimited(state, ctx, document, original));
  });
}

/** Whether a text gives a web address anywhere. Any other words of where something came from lead nobody to it. */
export const givesAddress = (text: string): boolean =>
  [...text.matchAll(STARTS)].some(({ index }) => beginsWithAddress(text.slice(index)));
/** Where an address may begin in a text: at a word, whatever stands before it but an email's sign, and wherever a scheme
 *  is written, though a word runs into it. */
const STARTS = /(?<![\p{L}\p{N}@._-])[\p{L}\p{N}]|https?:/giu;

/** Whether an entry that carries a file of a document points to a fuller original: by an address in where it came from, or
 *  by its copy in a public archive. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function pointsToOriginal(
  state: State,
  ctx: CallContext,
  document: Id<string>,
  { copy, origin, archived }: EntryCapture,
): boolean {
  if (archived === null && !givesAddress(origin)) return false;
  const isOwnFile = copy === null || (copy.as === "cleaned_copy" && copy.nothingToClean);
  return !isOwnFile || mayLeaveOut(state, ctx, document);
}
