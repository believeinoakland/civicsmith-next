// What of a filing, or of its document, keeps it from being published whole. Which copy of a document would go is asked
// first, since that may wait (`copiesFor`); all else is judged in one turn, after the last wait (`barsOf`), what stands
// in the documents of a standard that is sold among it, asked once for all that are judged together (`textsIn`).
import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import { arrivalsOf, documentFacts, gradeOf, type InformationId, transportOf } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { GradeLetter, Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, readBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Carried, carry, photoSaid, soldTextAskable, soldTextLooked } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { publicOf } from "./beside.ts";
import { type Held, holdsDocument, removedFrom, statedTo } from "./held.ts";
import type { State } from "./state.ts";
import { withdrawalOf } from "./withdrawal.ts";

// ---- which copy would go ----

/** How each document would travel, by its id. */
export type Copies = ReadonlyMap<string, Carried | null>;
/** Whether what goes of a document that a filing of that kind rests on is the copy that a case would carry: a response
 *  goes as it was sent, and of a reaction nothing goes. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const goesAsCarried = (kind: C.FilingKind): boolean => kind !== "response" && kind !== "reaction";

/** How a document would travel now. What of a home stands in it is the filing's own to say (`printedBar`), so it is asked
 *  of as if there were nothing to cover. */
export async function copyOf(state: State, ctx: CallContext, document: InformationId): Promise<Carried | null> {
  const [carried = null] = await carry(state.given.renditions, ctx, [document], () => []);
  return carried;
}
/** Selects filings, and asks which copy of each one's document would go. What is selected may be another once that was
 *  waited for, so it is selected again until there is nothing left to ask: the last is of the turn this answers in, and
 *  so is what stands in their documents. */
export async function copiesFor<T>(
  state: State,
  ctx: CallContext,
  select: () => T,
  among: (selected: T) => readonly Held[],
): Promise<{ readonly selected: T; readonly known: Known }> {
  const copies = new Map<string, Carried | null>();
  for (;;) {
    const selected = select();
    const asked = new Set(
      among(selected).flatMap(({ kind, stated: { document } }) =>
        document !== null && goesAsCarried(kind) && !copies.has(document) ? [document] : [],
      ),
    );
    if (asked.size === 0) return { selected, known: { copies, texts: textsIn(state, ctx, copies, among(selected)) } };
    await Promise.all([...asked].map(async (one) => copies.set(one, await copyOf(state, ctx, one))));
  }
}

/** What keeps the copy that would go from going. */
const COPY_BARS: { readonly [K in Carried["as"]]: (carried: Extract<Carried, { as: K }>) => C.PlacingBar | null } = {
  whole: () => null,
  photo_copy: () => null,
  cleaned_copy: () => null,
  covered_copy: () => null,
  waiting: () => "copy_being_made",
  private_list: () => "private_list",
  unchecked: ({ is }) => (is === "photo" ? "photo_unchecked" : "home_not_looked_for"),
  cannot: (one) => (one.is === "archive" && one.passes ? "copy_being_made" : "copy_impossible"),
  register_extract: () => "copy_impossible",
  held: () => "document_not_in_use",
};
/** Of a document that is held, `null` says that nothing of it was ever captured. */
const copyBar = (carried: Carried | null): C.PlacingBar | null =>
  carried === null ? "copy_impossible" : (COPY_BARS[carried.as] as (one: Carried) => C.PlacingBar | null)(carried);

// ---- a standard that is sold ----

/** What a filing of each kind is asked of what its document holds of a standard whose text isn't known to be free, and
 *  what bars it where that is so. A quotation in what others sent goes as they sent it, and what the team adds is held to
 *  the judgment of a case. Of a reaction nothing goes, so nothing is asked. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
const TEXT_RULE: Readonly<
  Record<C.FilingKind, { readonly asks: "heldBack" | "whole"; readonly bar: C.PlacingBar } | null>
> = {
  response: { asks: "whole", bar: "holds_whole_standard" },
  statement: { asks: "whole", bar: "holds_whole_standard" },
  outcome: { asks: "heldBack", bar: "holds_unfree_text" },
  disclosure: { asks: "heldBack", bar: "holds_unfree_text" },
  reaction: null,
};
/** What is known of the texts in documents, by what each is judged as (`textKey`). */
type Texts = ReadonlyMap<string, C.SoldTextKnown>;
/** What was asked of documents before the filings on them are judged. */
export type Known = { readonly copies: Copies; readonly texts: Texts };
/** A filing, or a document that an owner brings of their own to a case's docket, which is a disclosure. */
export type Judged = Held | { readonly case: string; readonly document: InformationId };
const isFiling = (one: Judged): one is Held => "filing" in one;
const kindOf = (one: Judged): C.FilingKind => (isFiling(one) ? one.kind : "disclosure");
const documentOf = (one: Judged): InformationId | null => (isFiling(one) ? one.stated.document : one.document);
/** The same document may be filed on several cases, and as several people's. */
const textKey = (one: Judged): string => (isFiling(one) ? one.filing : `${one.case} ${one.document}`);

/** The ways in which another file goes than the document's own, or is to. */
const COPIED: ReadonlySet<Carried["as"]> = new Set(["photo_copy", "cleaned_copy", "covered_copy", "waiting"]);
const isOwnFile = (kind: C.FilingKind, document: string, copies: Copies): boolean => {
  const as = goesAsCarried(kind) ? copies.get(document)?.as : undefined;
  return as === undefined || !COPIED.has(as);
};
/** What stands of such a text in the documents of filings, as things are now: asked once for all of them, and of none
 *  that is no longer held, each with whose it is: the team's, for that case, or a sender's, with what they have in public
 *  there (`beside.ts`). */
export function textsIn(state: State, ctx: CallContext, copies: Copies, among: readonly Judged[]): Texts {
  const asked = new Map<string, Parameters<C.SoldTextReader>[0][number]>();
  const publicThere = publicOf(state);
  for (const one of among) {
    const [kind, document] = [kindOf(one), documentOf(one)];
    if (document === null || TEXT_RULE[kind] === null || !bundleHeld(state.given.record, document)) continue;
    const itself = isOwnFile(kind, document, copies);
    const states = isFiling(one) ? statedTo(state, ctx, one) : null;
    const name = states !== null && "from" in states ? states.from.name : null;
    const sentHere = () => (name === null ? [] : publicThere(one.case, name));
    const by = TEXT_RULE[kind].asks === "whole" ? { sentHere } : { case: one.case as Id<"CASE"> };
    asked.set(textKey(one), { document: document as Id<string>, itself, ...by });
  }
  const told = asked.size === 0 ? [] : (state.soldText?.([...asked.values()]) ?? []);
  return new Map([...asked.keys()].flatMap((key, at) => (told[at] === undefined ? [] : [[key, told[at]] as const])));
}
/** The documents that a member opens with a filing's own, or first, as far as the call may see them, and what it is told
 *  of that look: why a word given before doesn't answer, and whether another has to give it. Nothing where no look is
 *  waited for. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function lookOf(
  state: State,
  ctx: CallContext,
  held: Held,
  { texts }: Known,
  bars: readonly C.PlacingBar[],
): Pick<C.FilingShown, "lookWith" | "lookLacking" | "lookTold"> {
  const known = texts.get(textKey(held));
  const { document } = held.stated;
  if (known === undefined || document === null || !bars.includes("standard_not_looked_for"))
    return { lookWith: [], lookLacking: null, lookTold: [] };
  const lookWith = known.lookWith.filter((one) => holdsDocument(state, ctx, one));
  // Of the team's, others are named only once its own file is answered for.
  const isOthers = TEXT_RULE[held.kind]?.asks === "heldBack" && known.lookWith.length > 0;
  const told: readonly (readonly [C.LookTold, boolean])[] = [
    ["said_before", !isOthers && soldTextLooked(state.given.renditions, ctx, document)],
    ["each_alone", isOthers && lookWith.length > 0],
    ["one_not_yours", lookWith.length < known.lookWith.length],
    ["one_nobodys", known.lacking !== null],
  ];
  return { lookWith, lookLacking: known.lacking, lookTold: told.flatMap(([code, is]) => (is ? [code] : [])) };
}
/** Whether what bars a filing of that kind for a text in its document is so, by the rule of its kind; `null` where that
 *  can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isTextIn = (one: Judged, { texts }: Known, asks: "heldBack" | "whole"): boolean | null =>
  texts.get(textKey(one))?.[asks] ?? null;
/** What such a text in a document bars a filing of that kind by. */
function textBar(one: Judged, known: Known): C.PlacingBar | null {
  const rule = TEXT_RULE[kindOf(one)];
  const is = rule === null ? false : isTextIn(one, known, rule.asks);
  return is === null ? "standard_not_looked_for" : is && rule !== null ? rule.bar : null;
}
/** Whether a receipt is for a filing: it says that it names a private person or tells of anyone's home, or a whole copy
 *  of such a standard is in its document, `isWhole`, `null` where that can't be told; the answer is then `null` too where
 *  the filing says neither. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function receiptFor(says: C.FilingStated, isWhole: boolean | null): boolean | null {
  if ("namesPrivatePerson" in says && says.namesPrivatePerson) return true;
  if ("homeDetails" in says && says.homeDetails === "not_to_show") return true;
  return TEXT_RULE[says.kind]?.asks === "whole" ? isWhole : false;
}
/** Whether a whole copy of such a standard is in the document of a filing, `null` where that can't be told. */
export const isWholeIn = (held: Held, known: Known): boolean | null => isTextIn(held, known, "whole");

// ---- a document's capture ----

/** The copy of a document in a public archive: the one it was captured from, or else the newest that an archive made of
 *  its address, or of that of the archive file it was cut from. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export function archivedAt(state: State, ctx: CallContext, document: InformationId): string | null {
  const { capturing, attesting, record } = state.given;
  const [facts] = documentFacts(capturing, [document]);
  const transports = transportOf(capturing, ctx, document);
  // Of an address that was cut back, what is left names no copy.
  const from = transports.ok ? transports.value.findLast(({ through }) => through.route === "archive") : undefined;
  if (from !== undefined && facts?.addressCut === false) return from.servedFrom;
  const view = readBundle(record, ctx, document);
  const file = view.ok ? view.value.files.find(({ path }) => path === view.value.capture) : undefined;
  const held = file === undefined ? null : attestationsOf(attesting, ctx, file.sha256);
  if (held === null || !held.ok) return null;
  const copies = ({ attempts }: Pick<Attestations, "attempts">) =>
    attempts.flatMap((one) => (one.kind === "archive_save" && one.outcome === "held" ? [one.copy] : []));
  return [held.value, ...held.value.carried].map((one) => copies(one).at(-1)).find((one) => one !== undefined) ?? null;
}
/** The grade of a document's capture, `null` for one that is no longer held. */
export function gradeNow(state: State, ctx: CallContext, document: InformationId): GradeLetter | null {
  const note = gradeOf(state.given.capturing, ctx, document);
  return note.ok ? note.value.letter : null;
}

// ---- what bars it ----

/** What of a document keeps a filing of that kind on it from being published whole. Of one whose copy wasn't asked for,
 *  what bars that isn't told: whoever judges it says so (`publishing.ts`). Nobody is asked to look in a file that is out
 *  of use, or of which nothing can go. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
export function documentBars(
  state: State,
  ctx: CallContext,
  judged: Judged,
  document: InformationId,
  known: Known,
): readonly C.PlacingBar[] {
  const kind = kindOf(judged);
  const { record, safety, sources } = state.given;
  if (!bundleHeld(record, document)) return ["document_gone"];
  const bars: C.PlacingBar[] = [];
  const use = useOf(safety, ctx, document, null);
  if (!use.ok || use.value.use === "held") bars.push("document_not_in_use");
  if (wholeRestriction(record, document) !== null) bars.push("document_limited");
  if (kind !== "response") {
    const rests = restsOf(sources, ctx, document, "public");
    const shows = rests.ok && (rests.value === "no_source" || rests.value === "named");
    if (!shows || withdrawalsWaiting(sources, [document]).length > 0) bars.push("source_protected");
  }
  const carried = goesAsCarried(kind) ? known.copies.get(document) : undefined;
  const copy = carried === undefined ? null : copyBar(carried);
  if (copy !== null) bars.push(copy);
  const text = textBar(judged, known);
  // A part of a page out of use keeps the page from being looked at too.
  const isAskable = text !== "standard_not_looked_for" || soldTextAskable(state.given.renditions, ctx, document);
  if (!isAskable && !bars.includes("document_not_in_use")) bars.push("document_not_in_use");
  const isClosed = bars.includes("document_not_in_use") || bars.includes("copy_impossible");
  if (text !== null && !(isClosed && text === "standard_not_looked_for")) bars.push(text);
  if (kind === "reaction" && archivedAt(state, ctx, document) === null) bars.push("archive_copy_missing");
  return bars;
}

/** What a document that the team adds prints of anyone's home, as far as that bars it, and that it lists private persons:
 *  nothing of either where it was public, by the record or as a member said, of a photo by its mark too. `covered` is
 *  taken for so of a redacted copy, and of a photo in whose copy something is covered; of anything else it says that
 *  something isn't. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function printedBar(
  state: State,
  document: InformationId,
  printed: C.HomeDetailsPrinted | null,
  copies: Copies,
): C.PlacingBar | null {
  if (photoSaid(state.given.renditions, document).publicBy !== null) return null;
  if (printed === null) return "home_not_looked_for";
  if (printed.is === "public") return null;
  if (printed.is === "private_list") return "private_list";
  if (printed.is !== "covered") return printed.is === "none" ? null : "home_to_cover";
  const carried = copies.get(document);
  const covered =
    arrivalsOf(state.given.capturing, document).some(({ came }) => came === "redacted") ||
    (carried?.as === "photo_copy" && carried.copy.covered);
  return covered ? null : "home_to_cover";
}

/** Whether there is nothing to say of where a document came from: nobody said it, and it was captured at no address. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const originMissing = (state: State, document: InformationId, origin: string | null): boolean =>
  origin === null && (documentFacts(state.given.capturing, [document])[0]?.address ?? null) === null;

/** Everything that keeps a filing from being published whole now, each once; `known` as `copiesFor` answered it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export function barsOf(state: State, ctx: CallContext, held: Held, known: Known): readonly C.PlacingBar[] {
  const { kind } = held;
  const { document } = held.stated;
  const bars = new Set<C.PlacingBar>(document === null ? [] : documentBars(state, ctx, held, document, known));
  const withdrawn = withdrawalOf(state, ctx, held)?.bar ?? null;
  if (withdrawn !== null) bars.add(withdrawn);
  const says = statedTo(state, ctx, held);
  if (says === null) return [...bars.add(removedFrom(state, held) === null ? "document_gone" : "expunged")];
  if ("namesPrivatePerson" in says && says.namesPrivatePerson) bars.add("names_private_person");
  if ("homeDetails" in says && says.homeDetails === "not_to_show") bars.add("tells_home_details");
  if (says.kind === "reaction" && says.summary === null) bars.add("summary_missing");
  if (document === null || bars.has("document_gone")) return [...bars];
  const printed = "printed" in says ? printedBar(state, document, says.printed, known.copies) : null;
  if (printed !== null) bars.add(printed);
  if (originMissing(state, document, says.origin)) bars.add("origin_missing");
  return [...bars];
}
