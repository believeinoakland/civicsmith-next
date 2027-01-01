// What of a document keeps it from going out whole. It waits for nothing: which copy would go is known by then.
import { arrivalsOf, type InformationId } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { addressTold, restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, wholeRestriction } from "@civicsmith/kernel-record";
import { type Carried, photoSaid, soldTextAskable } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { archivedAt } from "./capture.ts";
import { contactsIn } from "./contacts.ts";
import { textBar } from "./sold.ts";
import { type Copies, goesAsCarried, Known, State } from "./state.ts";

/** Why nothing in a photo is covered, for how its file is saved: the same photo saved otherwise is the way on. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
const NOT_COVERED: ReadonlySet<string> = new Set([
  "unsupported-jpeg-process",
  "png-interlaced",
  "not-a-coverable-format",
]);

/** What keeps the copy that would go from going. */
const COPY_BARS: { readonly [K in Carried["as"]]: (carried: Extract<Carried, { as: K }>) => C.DocumentBar | null } = {
  whole: () => null,
  photo_copy: () => null,
  cleaned_copy: () => null,
  covered_copy: () => null,
  waiting: () => "copy_being_made",
  private_list: () => "private_list",
  unchecked: ({ is }) => (is === "photo" ? "photo_unchecked" : "home_not_looked_for"),
  cannot: (one) => {
    if (one.is === "archive" && one.passes) return "copy_being_made";
    return one.is === "photo" && NOT_COVERED.has(one.why) ? "photo_not_coverable" : "copy_impossible";
  },
  register_extract: () => "copy_impossible",
  held: () => "document_not_in_use",
};
/** Of a document that is held, `null` says that nothing of it was ever captured. */
const copyBar = (carried: Carried | null): C.DocumentBar | null =>
  carried === null ? "copy_impossible" : (COPY_BARS[carried.as] as (one: Carried) => C.DocumentBar | null)(carried);

/** Whether a document is one that the team adds, of which what it prints of anyone's home is said. */
const isTeams = (as: C.GoesAs): boolean => as === "outcome" || as === "disclosure";

/** What a document that the team adds prints of anyone's home, as far as that bars it, and that it lists private persons:
 *  nothing of either where it was public by the record. A member's word that anybody can get it, a photo's mark too, lets
 *  such a list go and nothing else: of homes it is asked all the same, and an answer from before that was asked is none.
 *  `covered` is taken for so of a redacted copy, and of a photo in whose copy something is covered; of anything else it
 *  says that something isn't. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function printedBar(
  state: State,
  document: InformationId,
  printed: C.HomeDetailsPrinted | null,
  copies: Copies,
): C.DocumentBar | null {
  const by = photoSaid(state.given.renditions, document).publicBy?.by ?? null;
  if (by === "record") return null;
  if (printed === null) return "home_not_looked_for";
  if (printed.is === "private_list" && by === null) return "private_list";
  const homes = printed.is === "public" ? (printed.home ?? null) : printed.is;
  if (homes === null || homes === "private_list") return "home_not_looked_for";
  if (homes === "none") return null;
  const carried = copies.get(document);
  const covers =
    arrivalsOf(state.given.capturing, document).some(({ came }) => came === "redacted") ||
    (carried?.as === "photo_copy" && carried.copy.covered);
  return homes === "covered" && covers ? null : "home_to_cover";
}

/** What of the document itself bars it, whatever is said beside it. Nobody is asked to look in a file that is out of use,
 *  or of which nothing can go. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
function ownBars(state: State, ctx: CallContext, asked: C.DocumentAsked, known: Known): C.DocumentBar[] {
  const { as, document } = asked;
  const { record, safety, sources } = state.given;
  const bars: C.DocumentBar[] = [];
  const use = useOf(safety, ctx, document, null);
  if (!use.ok || use.value.use === "held") bars.push("document_not_in_use");
  if (wholeRestriction(record, document) !== null) bars.push("document_limited");
  if (as !== "response") {
    const rests = restsOf(sources, ctx, document, "public");
    const shows = rests.ok && (rests.value === "no_source" || rests.value === "named");
    if (!shows || withdrawalsWaiting(sources, [document]).length > 0) bars.push("source_protected");
  }
  const carried = goesAsCarried(as) ? known.copies.get(document) : undefined;
  const copy = carried === undefined ? null : copyBar(carried);
  if (copy !== null) bars.push(copy);
  const text = textBar(asked, known);
  // A part of a page out of use keeps the page from being looked at too.
  const isAskable = text !== "standard_not_looked_for" || soldTextAskable(state.given.renditions, ctx, document);
  if (!isAskable && !bars.includes("document_not_in_use")) bars.push("document_not_in_use");
  const isClosed = (["document_not_in_use", "copy_impossible", "photo_not_coverable"] as const).some((one) =>
    bars.includes(one),
  );
  if (text !== null && !(isClosed && text === "standard_not_looked_for")) bars.push(text);
  if (as === "reaction" && archivedAt(state, ctx, document) === null) bars.push("archive_copy_missing");
  return bars;
}

export const documentBars: typeof C.documentBars = (documents, ctx, asked, said, given) => {
  const state = State.of(documents);
  const known = Known.of(given);
  const { as, document } = asked;
  if (!bundleHeld(state.given.record, document)) return ["document_gone"];
  const bars = new Set(ownBars(state, ctx, asked, known));
  if (said === null) return [...bars];
  const printed = isTeams(as) ? printedBar(state, document, said.printed, known.copies) : null;
  if (printed !== null) bars.add(printed);
  const looked = contactsIn(asked, said, given);
  if (looked?.unread === "not_now" && !bars.has("document_not_in_use")) bars.add("contacts_not_looked");
  if (looked?.found.some(({ why }) => why === null)) bars.add("contact_unsaid");
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  const address = addressTold(state.given.sources, ctx, document);
  if (said.origin === null && address === null) bars.add("origin_missing");
  return [...bars];
};
