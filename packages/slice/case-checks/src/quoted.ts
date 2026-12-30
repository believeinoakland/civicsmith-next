// The words of a passage as the case may quote them.
import { contentAddress, extentsBeside } from "@civicsmith/found-passages";
import { passageParts, passageText } from "@civicsmith/intake-text";
import { canonicalJson, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CitedPassage, COVERED_MARK, type ExtractedUnit } from "@civicsmith/slice-case-facts";
import { checkPassage, writeExtractedText } from "@civicsmith/slice-case-judging";
import { contentNamed } from "@civicsmith/slice-content";
import { coveredText, privateSite } from "@civicsmith/slice-renditions";
import type { At } from "./legs.ts";
import type { Making, Quoted, Stated } from "./making.ts";
import { linkKept } from "./said.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

/** How the words at a place read now, in the sight of the whole record, by a mark that only the project's secret makes;
 *  `null` where they can't be read, or no secret is held. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function readsAs(state: State, project: string, from: Quoted): Sha256Hex | null {
  const { given } = state;
  const as = (told: unknown) => state.under(project, `quoted ${canonicalJson(asJson(told))}`);
  if ("address" in from) {
    const [one] = contentNamed(given.contents, given.whole(), [from]);
    return one == null ? null : as([one.text, one.readInPart, one.stale]);
  }
  const read = passageText(given.text, given.whole(), from.document, from.extent);
  // How legible its page was is no part of how it reads, and a copy drawn before that was told still stands.
  return read.ok ? as(read.value.parts.map(({ legibility: _, ...part }) => part)) : null;
}
/** A passage in the words that travel. Of a copy in which something is covered they are the copy's: the record's own
 *  where they stand there still, else those of the part cited, with what is covered marked. Of a part that the copy's
 *  text leaves out nothing may be quoted, since what is covered may stand in it; nor of anything while there is no copy,
 *  which is then wanted whatever finding rests on it. Where a leg quotes it (`at`) it is wanted cited again. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function asCarried(
  making: Making,
  one: Stated,
  passage: CitedPassage,
  at: At | null = null,
): CitedPassage | null {
  const { material, travels } = one;
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  if (travels.as === "private_list") return null;
  if ((travels.as === "waiting" || travels.as === "cannot") && travels.is === "covered") {
    if (travels.as === "waiting") making.want({ want: "copy", document: material });
    else making.want({ want: "cover", document: material, why: travels.why as never });
    return null;
  }
  if (travels.as !== "covered_copy") return passage;
  const carried = asCovered(making, one, passage);
  if (carried === "unread") return null;
  if (carried === null && at !== null) making.want({ want: "cited_again", finding: at.question as never, leg: at.leg });
  return carried;
}
/** The address of a document as the case may give it: of one of which something is left out, and that the record doesn't
 *  show to have been public, a link that opens it to whoever is given it is named by its site alone, since the case would
 *  else hand out the whole. That a member says where else anybody can get it opens no such link, but the one they name. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function addressGiven({ sealed, covers }: Stated, address: string): string {
  const { publicBy } = covers;
  const isOpen =
    publicBy !== null &&
    (!("where" in publicBy) || ("address" in publicBy.where && publicBy.where.address === address));
  return sealed && !isOpen ? withoutLink(address) : address;
}
/** The same of an address that leads to nothing the case shows whole, so far as is known: any private link is cut. */
export function withoutLink(address: string): string {
  const site = privateSite(address);
  return site === null ? address : linkKept(site);
}
/** Whether a member typed what a chain gives, so that it states the digest of all they typed. */
export const isTyped = (chain: string | null): boolean =>
  chain !== null && (JSON.parse(chain) as readonly { readonly step?: unknown }[]).some(({ step }) => step === "typed");

/** Whether words stand less often in the copy's text around a place than in the document's own: then those cited there
 *  may be what is gone, though a reader finds the same beside it, as a short number does. */
function standsLess(making: Making, { material }: Stated, passage: CitedPassage, units: readonly ExtractedUnit[]) {
  const { given } = making.state;
  const spaced = (text: string): string => text.replace(/\s+/g, " ").trim();
  const quoted = spaced(passage.quoted);
  const times = (text: string): number => spaced(text).split(quoted).length;
  if (quoted === "") return false;
  return extentsBeside(units.map(({ extent }) => extent))(passage.extent).some((beside) => {
    const { extent, text } = units[beside] as ExtractedUnit;
    if (!text.includes(COVERED_MARK)) return false;
    const read = passageParts(given.text, given.whole(), material, extent);
    if (!read.ok) return true;
    const own = [...read.value].flatMap((part) => (part.says === "document" ? [part.text] : []));
    return times(own.join("\n")) > times(text);
  });
}

/** The same of a document of which something is covered, once its copy is made, and nothing is wanted for it: `null`
 *  where nothing of it may be quoted, and `unread` where the copy's text can't be read now. What a member typed is quoted
 *  only where all of it stands there still: its chain states a fingerprint of the rest. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function asCovered(making: Making, one: Stated, passage: CitedPassage): CitedPassage | "unread" | null {
  const { material, travels } = one;
  if (travels.as !== "covered_copy") return passage;
  const text = coveredText(making.state.given.renditions, making.ctx, material, travels.copy.digest);
  if (!text.ok) return "unread";
  const { units } = text.value;
  const stands = (words: CitedPassage) => checkPassage(words, writeExtractedText(units)).ok;
  if (stands(passage) && !standsLess(making, one, passage, units)) return passage;
  if (isTyped(passage.chain)) return null;
  const place = canonicalJson(asJson(passage.extent));
  const unit = units.find(({ extent }) => canonicalJson(asJson(extent)) === place);
  const covered = unit === undefined ? null : { ...passage, quoted: unit.text };
  return covered !== null && stands(covered) ? covered : null;
}
/** Whether the words at a place of a document stand in what travels of it, or the case itself says of the document that it
 *  isn't included, or by its passages alone, so that a reader knows to look elsewhere: whatever stands under what its copy covers, or
 *  leaves out, is told by nothing else of the case either. While that copy isn't made, and of a photo with an area covered,
 *  it can't be told where they stand. */
export function standsCarried(making: Making, one: Stated, extent: CitedPassage["extent"]): boolean {
  const { travels } = one;
  if (travels.as === "private_list") return false;
  if (travels.as === "photo_copy") return !travels.copy.covered;
  if (travels.as === "waiting" || travels.as === "cannot") return travels.is !== "covered";
  if (travels.as !== "covered_copy") return true;
  const { given } = making.state;
  const read = passageText(given.text, given.whole(), one.material, extent);
  if (!read.ok) return false;
  const quoted = read.value.parts.map(({ text }) => text).join("\n");
  const address = contentAddress(one.stated, extent, null, sha256);
  const carried = asCovered(making, one, { capture: one.stated, extent, chain: null, quoted, address });
  return carried !== null && carried !== "unread";
}
