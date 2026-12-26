// What of a filing, or of its document, keeps it from being published whole. Which copy of a document would go is asked
// first, since that may wait (`copiesFor`); all else is judged in one turn, after the last wait (`barsOf`).
import { type Attestations, attestationsOf } from "@civicsmith/intake-attestations";
import { arrivalsOf, documentFacts, gradeOf, type InformationId, transportOf } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { GradeLetter } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, readBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Carried, carry } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { type Held, removedFrom, statedTo } from "./held.ts";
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
 *  waited for, so it is selected again until there is nothing left to ask: the last is of the turn this answers in. */
export async function copiesFor<T>(
  state: State,
  ctx: CallContext,
  select: () => T,
  among: (selected: T) => readonly Held[],
): Promise<{ readonly selected: T; readonly copies: Copies }> {
  const copies = new Map<string, Carried | null>();
  for (;;) {
    const selected = select();
    const asked = new Set(
      among(selected).flatMap(({ kind, stated: { document } }) =>
        document !== null && goesAsCarried(kind) && !copies.has(document) ? [document] : [],
      ),
    );
    if (asked.size === 0) return { selected, copies };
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
  unchecked: ({ is }) => (is === "photo" ? "photo_unchecked" : "home_not_looked_for"),
  cannot: () => "copy_impossible",
  register_extract: () => "copy_impossible",
  held: () => "document_not_in_use",
};
/** Of a document that is held, `null` says that nothing of it was ever captured. */
const copyBar = (carried: Carried | null): C.PlacingBar | null =>
  carried === null ? "copy_impossible" : (COPY_BARS[carried.as] as (one: Carried) => C.PlacingBar | null)(carried);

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

/** What of a document keeps a filing of that kind on it from being published whole. Of one that `copies` doesn't have, no
 *  copy was asked for, and what bars that isn't told: whoever judges it says so (`publishing.ts`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
export function documentBars(
  state: State,
  ctx: CallContext,
  kind: C.FilingKind,
  document: InformationId,
  copies: Copies,
): readonly C.PlacingBar[] {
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
  const carried = goesAsCarried(kind) ? copies.get(document) : undefined;
  const copy = carried === undefined ? null : copyBar(carried);
  if (copy !== null) bars.push(copy);
  if (kind === "reaction" && archivedAt(state, ctx, document) === null) bars.push("archive_copy_missing");
  return bars;
}

/** What a document that the team adds prints of anyone's home, as far as that bars it. `covered` is taken for so of a
 *  redacted copy, and of a photo in whose copy something is covered; of anything else it says that something isn't. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function printedBar(
  state: State,
  document: InformationId,
  printed: C.HomeDetailsPrinted | null,
  copies: Copies,
): C.PlacingBar | null {
  if (printed === null) return "home_not_looked_for";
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

/** Everything that keeps a filing from being published whole now, each once; `copies` as `copiesFor` answered it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export function barsOf(state: State, ctx: CallContext, held: Held, copies: Copies): readonly C.PlacingBar[] {
  const { kind } = held;
  const { document } = held.stated;
  const bars = new Set<C.PlacingBar>(document === null ? [] : documentBars(state, ctx, kind, document, copies));
  const withdrawn = withdrawalOf(state, ctx, held)?.bar ?? null;
  if (withdrawn !== null) bars.add(withdrawn);
  const says = statedTo(state, ctx, held);
  if (says === null) return [...bars.add(removedFrom(state, held) === null ? "document_gone" : "expunged")];
  if ("namesPrivatePerson" in says && says.namesPrivatePerson) bars.add("names_private_person");
  if ("homeDetails" in says && says.homeDetails === "not_to_show") bars.add("tells_home_details");
  if (says.kind === "reaction" && says.summary === null) bars.add("summary_missing");
  if (document === null || bars.has("document_gone")) return [...bars];
  const printed = "printed" in says ? printedBar(state, document, says.printed, copies) : null;
  if (printed !== null) bars.add(printed);
  if (originMissing(state, document, says.origin)) bars.add("origin_missing");
  return [...bars];
}
