// Whether a filing, or a document an owner brings, may be published now, and which file of it would go. Nothing else
// judges either: what a member reads of a filing's bars is worked out here too.
import { documentFacts, type HeldDocument, heldDocuments, transportOf } from "@civicsmith/intake-capture";
import { attestationsOf } from "@civicsmith/intake-fetch";
import { useOf } from "@civicsmith/intake-file-safety";
import { restsOf, withdrawalsWaiting } from "@civicsmith/intake-sources";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Carried, CONTENT_PAGE_MAX, carriageLapsed, carry, originalSeal } from "@civicsmith/slice-content";
import { type EntryCapture, type EntryCopy, orderOver, unlawfulOver } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { originalsOf, senderAsked } from "./arrival.ts";
import { filingHeld, filingSeen, type Seen } from "./filing.ts";
import { cameBy } from "./record.ts";
import { State } from "./state.ts";
import { accept, digestOf, refuse } from "./values.ts";

// ---- the file that goes ----

/** What an entry carries of a document: the file as it was captured; a copy made of it, with its size; or none, by the
 *  bar that says why. */
type ToCarry =
  | { readonly is: "capture" }
  | { readonly is: "copy"; readonly copy: EntryCopy; readonly bytes: number }
  | { readonly is: "none"; readonly bar: C.PlacingBar };
/** What goes of each document asked of, by its id. */
export type Copies = ReadonlyMap<string, ToCarry>;

/** What an entry carries of each document that the team adds itself, as a published case would. What others sent goes as
 *  they sent it, and isn't asked. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
async function copiesOf(state: State, ctx: CallContext, documents: readonly Id<string>[]): Promise<Copies> {
  const found = new Map<string, ToCarry>();
  const asked = [...new Set(documents)];
  for (let from = 0; from < asked.length; from += CONTENT_PAGE_MAX) {
    const some = asked.slice(from, from + CONTENT_PAGE_MAX);
    // What is printed of anyone's home is the docket's own to ask (`PrintedDetails`), so nothing is to be covered here.
    const given = await carry(state.given.contents, ctx, some, () => []);
    for (const [i, document] of some.entries()) found.set(document, toCarry(given[i] ?? null));
  }
  return found;
}
function toCarry(one: Carried | null): ToCarry {
  switch (one?.as) {
    case "whole":
      return { is: "capture" };
    case "cleaned_copy":
      return { is: "copy", copy: { as: one.as, copy: one.copy, nothingToClean: one.same }, bytes: one.bytes };
    case "photo_copy": {
      const { digest, bytes, pixels, covered } = one.copy;
      return { is: "copy", copy: { as: one.as, copy: digest, pixels, covered }, bytes };
    }
    case "waiting":
      return { is: "none", bar: "copy_being_made" };
    case "unchecked":
      return { is: "none", bar: "photo_unchecked" };
    case "held":
      return { is: "none", bar: "document_not_in_use" };
    default:
      return { is: "none", bar: "copy_impossible" };
  }
}
/** The document of a filing of which `copiesOf` chooses the file: one the team adds itself, while it is held. */
const ownDocument = ({ kind, document, held }: Seen): Id<string> | null =>
  held !== null && (kind === "outcome" || kind === "disclosure" || kind === "court_order") ? document : null;
/** Reads filings, asks which copy goes of each document among them, and reads them again, until nothing is left to ask: so
 *  what is told of each is as it stands after the wait. */
export async function readWithCopies<F extends { readonly items: readonly Seen[] }>(
  state: State,
  ctx: CallContext,
  read: () => F,
): Promise<F & { readonly copies: Copies }> {
  const copies = new Map<string, ToCarry>();
  for (;;) {
    const found = read();
    const unknown = found.items.flatMap((one) => ownDocument(one) ?? []).filter((one) => !copies.has(one));
    if (unknown.length === 0) return { ...found, copies };
    for (const [document, its] of await copiesOf(state, ctx, unknown)) copies.set(document, its);
  }
}

/** Where a public archive holds a copy of a document's file: the latest one made, or else the one it was captured from. */
export function archivedAt(state: State, ctx: CallContext, held: HeldDocument | null): string | null {
  if (held === null || held.capture === null) return null;
  const found = attestationsOf(state.given.fetching, ctx, held.capture);
  const made = found.ok ? found.value.attempts : [];
  const copies = made.flatMap((one) => (one.kind === "archive_save" && one.outcome === "held" ? [one.copy] : []));
  // What is left of an address that was cut back is another page's.
  if (copies.length > 0 || held.addressCut) return copies.at(-1) ?? null;
  const fetches = transportOf(state.given.capturing, ctx, held.document);
  if (!fetches.ok) return null;
  return fetches.value.findLast(({ through }) => through.route === "archive")?.servedFrom ?? null;
}

// ---- what bars it ----

/** What of a document bars whatever publishes it. Whether a response's sender withdrew it is asked apart, of the arrival
 *  it came by; of any other document it is asked here, of all who gave it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
function documentBars(state: State, ctx: CallContext, document: Id<string>, isResponse: boolean): C.PlacingBar[] {
  const { capturing, safety, sources } = state.given;
  const [facts = null] = documentFacts(capturing, [document]);
  if (facts === null) return ["document_gone"];
  const bars: C.PlacingBar[] = [];
  const use = useOf(safety, ctx, document, null);
  if (!use.ok || use.value.use !== "released") bars.push("document_not_in_use");
  if (facts.limitedTo !== null) bars.push("document_limited");
  if (!isResponse) {
    const rests = restsOf(sources, ctx, document, "public");
    const mayBeShown = rests.ok && (rests.value === "no_source" || rests.value === "named");
    if (!mayBeShown || withdrawalsWaiting(sources, [document]).length > 0) bars.push("source_protected");
  }
  return bars;
}
/** What of a document the team adds bars it: what it prints of anyone's home, and that no copy of it can go. `its` is
 *  `undefined` where it isn't known which copy goes. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function ownBars(
  state: State,
  ctx: CallContext,
  held: HeldDocument | null,
  printed: C.PrintedDetails | null,
  its: ToCarry | undefined,
): C.PlacingBar[] {
  const bars: C.PlacingBar[] = [];
  if (printed === null) bars.push("home_not_looked_for");
  // `covered` is true of a redacted copy, and of a photo that goes as a copy in which areas are covered. Of a file cut from
  // a redacted archive it is not: whether the original held the same file can't be told where that was never read whole.
  const showsAll = its?.is === "capture" || (its?.is === "copy" && !(its.copy.as === "photo_copy" && its.copy.covered));
  const isSo = () => !showsAll || held === null || originalsOf(state, held.document).length > 0;
  if (printed?.is === "to_cover" || (printed?.is === "covered" && !isSo())) bars.push("home_to_cover");
  if (held !== null && its?.is === "none") bars.push(its.bar);
  return bars;
}
/** All that keeps a filing from being published whole, as it stands now. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
function filingBars(state: State, ctx: CallContext, one: Seen, its: ToCarry | undefined): readonly C.PlacingBar[] {
  const { states, held, document, kind } = one;
  const bars = document === null ? [] : documentBars(state, ctx, document, kind === "response");
  const { bar } = senderOf(state, ctx, one);
  if (bar !== null) bars.push(bar);
  // What bars it for what it states would tell of that. Its document is gone, which bars it whatever it states.
  if (!one.isTold) return bars;
  if (kind === "reaction" && archivedAt(state, ctx, held) === null) bars.push("archive_copy_missing");
  if (states === null) return [...bars, "expunged"];
  if ("namesPrivatePerson" in states && states.namesPrivatePerson) bars.push("names_private_person");
  if ("homeDetails" in states) {
    if (states.homeDetails === "not_to_show") bars.push("tells_home_details");
    if (states.homeDetails === "own_unasked") bars.push("sender_not_asked");
  }
  if ("printed" in states && document !== null) bars.push(...ownBars(state, ctx, held, states.printed, its));
  if (states.kind === "reaction" && states.summary === null) bars.push("summary_missing");
  if (document !== null && states.origin === null && (held?.address ?? null) === null) bars.push("origin_missing");
  return [...new Set(bars)];
}
const senderOf = (state: State, ctx: CallContext, one: Seen) =>
  senderAsked(state, ctx, { ...one, received: one.kept.received });

/** What a member is told keeps a filing from being placed. */
export const barsOf = (state: State, ctx: CallContext, one: Seen, copies: Copies): readonly C.PlacingBar[] =>
  filingBars(state, ctx, one, copies.get(ownDocument(one) ?? ""));
/** Whether it can't be told whether a response's sender withdrew it. */
export const isSenderUntold = (state: State, ctx: CallContext, one: Seen): boolean => senderOf(state, ctx, one).untold;

// ---- weighed, and judged ----

/** What `weigh` answers, held for the turns of one call. */
class Weighing {
  /** What is to be published: a filing, with a digest of what it stated and rested on; or an owner's own document. */
  readonly what:
    | { readonly filing: string; readonly as: "whole" | "receipt"; readonly stood: Sha256Hex }
    | Extract<C.ToPublish, { document: string }>;
  /** The document of which an entry states a copy that the team chooses, and what would go of it. */
  readonly own: { readonly document: Id<string>; readonly carries: ToCarry; readonly seal: Sha256Hex | null } | null;
  /** Since when that must still be what goes. */
  readonly asOf: Instant;
  constructor(what: Weighing["what"], own: Weighing["own"], asOf: Instant) {
    this.what = what;
    this.own = own;
    this.asOf = asOf;
  }
}
const stoodAs = ({ states, document }: Seen): Sha256Hex => digestOf([states, document]);

export const weigh: typeof C.weigh = async (docket, ctx, what) => {
  const state = State.of(docket);
  const asOf = state.instant();
  let document: Id<string> | null;
  let weighed: Weighing["what"];
  if ("filing" in what) {
    const one = filingSeen(state, ctx, what.filing);
    if (one === null) return refuse("filing_unknown");
    // Of a reaction nothing goes; but which fingerprint is stated of it rests on what would.
    const isOwn = what.as === "whole" && (one.kind === "reaction" ? one.held !== null : ownDocument(one) !== null);
    document = isOwn ? one.document : null;
    weighed = { ...what, stood: stoodAs(one) };
  } else {
    document = what.document as Id<string>;
    if (heldDocuments(state.given.capturing, ctx, [document])[0] === null) return refuse("document_unknown");
    weighed = what;
  }
  const carries = document === null ? undefined : (await copiesOf(state, ctx, [document])).get(document);
  if (document === null || carries === undefined) return accept(new Weighing(weighed, null, asOf) as never);
  const seal = originalSeal(state.given.contents, ctx, document);
  const own = { document, carries, seal: seal.ok ? seal.value.fingerprint : null };
  return accept(new Weighing(weighed, own, asOf) as never);
};

/** What keeps back a receipt too, which shows nothing of its document: that nobody may be told that it came. */
const KEEPS_RECEIPT_BACK: ReadonlySet<C.PlacingBar> = new Set([
  "document_limited",
  "document_gone",
  "source_protected",
  "sender_withdrew",
  "expunged",
] as const);
/** What `carriageLapsed` answers for too, though no other copy would go. */
const NOT_ITS_COPY: ReadonlySet<C.PlacingBar> = new Set(["document_gone", "document_not_in_use"] as const);

/** What bars it now, and what its entry would state and carry. `isAnother` is that a filing states or rests on something
 *  else than it did as it was weighed; `brings` is the document whose copy is stated, `null` for none, and `held` that
 *  document while the call may see it. */
type Judged = {
  readonly bars: readonly C.PlacingBar[];
  readonly isAnother: boolean;
  readonly brings: Id<string> | null;
  readonly held: HeldDocument | null;
  readonly origin: string | null;
  readonly own: Weighing["own"];
  readonly isCarried: boolean;
  readonly senderUntold: boolean;
};
function filingJudged(
  state: State,
  ctx: CallContext,
  what: Extract<Weighing["what"], { filing: string }>,
  own: Weighing["own"],
): Judged {
  const nothing = { brings: null, held: null, origin: null, own: null, isCarried: false, senderUntold: false } as const;
  const one = filingSeen(state, ctx, what.filing);
  if (one === null) {
    const isHeld = filingHeld(state, what.filing) !== null;
    return { ...nothing, bars: [isHeld ? "document_limited" : "document_gone"], isAnother: true };
  }
  const isAnother = stoodAs(one) !== what.stood;
  const its = own?.document === one.document ? own?.carries : undefined;
  const bars = filingBars(state, ctx, one, its);
  const senderUntold = isSenderUntold(state, ctx, one);
  if (what.as === "receipt")
    return { ...nothing, bars: bars.filter((bar) => KEEPS_RECEIPT_BACK.has(bar)), isAnother, senderUntold };
  const { held, states, kind } = one;
  const origin = states?.origin ?? held?.address ?? null;
  const { document: brings } = one;
  return { bars, isAnother, brings, held, origin, own, isCarried: held !== null && kind !== "reaction", senderUntold };
}
function documentJudged(
  state: State,
  ctx: CallContext,
  { document, origin: said, printed: stated }: Extract<Weighing["what"], { document: string }>,
  own: Weighing["own"],
): Judged {
  const id = document as Id<string>;
  const [held = null] = heldDocuments(state.given.capturing, ctx, [id]);
  // An address is left visible for a reason, or it isn't.
  const isUnreasoned = stated?.is === "left_visible" && state.words(stated.reason, "reason") === null;
  const printed = isUnreasoned ? ({ is: "to_cover" } as const) : stated;
  const bars = [...documentBars(state, ctx, id, false), ...ownBars(state, ctx, held, printed, own?.carries)];
  const origin = said === null ? (held?.address ?? null) : state.words(said, "origin");
  if (origin === null) bars.push("origin_missing");
  if (held === null && bars.length === 0) bars.push("document_limited");
  const all = [...new Set(bars)];
  return { bars: all, isAnother: false, brings: id, held, origin, own, isCarried: true, senderUntold: false };
}

/** The copy as an entry states it. Its fingerprint is the captured file's own only where that file itself goes, or would:
 *  beside another file it would let what was taken out be found by trying. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
function capturedOf(
  state: State,
  ctx: CallContext,
  { held, origin, own, isCarried }: Judged & { readonly held: HeldDocument },
): EntryCapture | null {
  if (held.capture === null || origin === null) return null;
  const isPlain =
    own === null ||
    own.carries.is === "capture" ||
    (own.carries.is === "copy" && own.carries.copy.copy === held.capture);
  const sha256 = isPlain ? held.capture : own.seal;
  if (sha256 === null) return null;
  return {
    sha256,
    sealed: !isPlain,
    copy: isCarried && own?.carries.is === "copy" ? own.carries.copy : null,
    origin,
    grade: held.grade.letter,
    archived: archivedAt(state, ctx, held),
    carried: isCarried,
  };
}

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const mayPublish: typeof C.mayPublish = (docket, ctx, given) => {
  const state = State.of(docket);
  const weighed: unknown = given;
  if (!(weighed instanceof Weighing)) throw new TypeError("docket: what is judged was not made by weigh");
  const { what, own, asOf } = weighed;
  const judged = "filing" in what ? filingJudged(state, ctx, what, own) : documentJudged(state, ctx, what, own);
  const { bars, brings, held, isCarried, senderUntold } = judged;
  const why: C.NotPublished[] = bars.map((bar) => ({ bar }));
  if (brings !== null) {
    const { publication } = state.given;
    const order = orderOver(publication, brings);
    if (order !== null) why.push({ order });
    const unlawful = unlawfulOver(publication, brings);
    if (unlawful !== null) why.push({ unlawful });
  }
  // What a bar tells already is no other copy.
  const isTold = own === null || !isCarried || own.carries.is === "none" || bars.some((bar) => NOT_ITS_COPY.has(bar));
  if (judged.isAnother || (!isTold && hasLapsed(state, own, asOf))) why.push({ weighAgain: true });
  const captured = held === null ? null : capturedOf(state, ctx, { ...judged, held });
  if (held !== null && captured === null && why.length === 0) why.push({ bar: "copy_impossible" });
  const [first, ...others] = why;
  if (first !== undefined) return { may: false, why: [first, ...others] };
  if (held === null) return { may: true, brings: null, captured: null, file: null, senderUntold };
  return {
    may: true,
    brings: held.document,
    captured,
    file: isCarried ? fileOf(state, ctx, held, own) : null,
    senderUntold,
  };
};
const hasLapsed = (state: State, { document, carries }: NonNullable<Weighing["own"]>, asOf: Instant): boolean => {
  const stated = { document, copy: carries.is === "copy" ? carries.copy.copy : null, container: null };
  return carriageLapsed(state.given.contents, [stated], asOf).length > 0;
};
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
function fileOf(state: State, ctx: CallContext, held: HeldDocument, own: Weighing["own"]) {
  const copy = own?.carries.is === "copy" ? own.carries : null;
  const sha256 = copy?.copy.copy ?? held.capture;
  const bytes = copy?.bytes ?? held.bytes;
  if (sha256 === null || bytes === null) throw new TypeError(`docket: ${held.document} has no file to go`);
  return { sha256, bytes, ...cameBy(state, ctx, held.document) };
}
