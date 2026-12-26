// The passages a case's newest standing edition quotes, and how each stands in the newer copies of its document. How one
// stands is worked out at each reading and kept nowhere; that the owners were told of a pair is all that is kept.
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import { type CaptureFeedPosition, factsChanged, filesArrived, type InformationId } from "@civicsmith/intake-capture";
import { heldDocuments, newerDocuments } from "@civicsmith/intake-review";
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, sql } from "@civicsmith/kernel-store";
import { affectedBy, OBSERVATION_ID, type PieceNamed, survivesIn } from "@civicsmith/slice-content";
import type { EditionRef, PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionAsSigned, movesAfter, restingDocuments } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { caseOwned, isLaterLost, newestHeld, newestStanding, pageSize, placeAfter } from "./owed.ts";
import { forget, isSession, keep, type State } from "./state.ts";
import { TOLD_CITED } from "./tables.ts";
import { accept, must, refuse, type Told } from "./values.ts";

/** A passage an edition quotes, once however often its findings rest on it: `address` is its content address as the
 *  edition states it, which is not the record's own where the document's fingerprint is sealed. */
export type Quoted = {
  readonly document: Id<string>;
  readonly address: string;
  readonly extent: Extent;
  readonly chain: string | null;
  readonly quoted: string;
};
export function passagesOf(state: State, ref: EditionRef): readonly Quoted[] {
  const { document } = must(editionAsSigned(state.given.publication, ref), "a published edition");
  const passages = new Map<string, Quoted>();
  for (const { legs } of document.chain)
    for (const leg of legs) {
      // A member's own account has no newer copy.
      if (!("passages" in leg) || parseId(OBSERVATION_ID, leg.target.document).ok) continue;
      const cited = leg.target.document as Id<string>;
      for (const { address, extent, chain, quoted } of leg.passages)
        passages.set(`${cited} ${address}`, { document: cited, address, extent, chain, quoted });
    }
  return [...passages.values()];
}

/** The passage as the record holds it, or why it can't be compared with anything, for the call given. */
async function pieceOf(state: State, ctx: CallContext, one: Quoted): Promise<PieceNamed | C.CitedUntold> {
  const [held] = heldDocuments(state.given.reviewing, ctx, [one.document]);
  if (held == null) return "not_held";
  if (held.capture === null) return "words_not_kept";
  const piece = {
    document: one.document,
    address: contentAddress(held.capture, one.extent, one.chain, (text) => sha256(text)),
  };
  const own = await survivesIn(state.given.contents, ctx, piece, one.document);
  if (!own.ok) return CANNOT[own.code];
  const { value: stands } = own;
  const hasNone = stands.grade === "undetermined" && (stands.why === "words_not_kept" || stands.why === "no_words");
  return hasNone ? "words_not_kept" : piece;
}
const CANNOT = {
  content_unknown: "words_not_kept",
  document_not_in_use: "not_in_use",
  document_unknown: "not_held",
} as const satisfies Readonly<Record<string, C.CitedUntold>>;

/** How a passage stands in a newer copy, `null` where it stands there unaffected or the call may not see that copy. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
async function standsIn(
  state: State,
  ctx: CallContext,
  piece: PieceNamed | C.CitedUntold,
  newer: Id<string>,
): Promise<C.CitationMoved["survives"] | null> {
  if (typeof piece === "string") return { grade: "undetermined", why: piece };
  const survives = await survivesIn(state.given.contents, ctx, piece, newer);
  if (survives.ok) return affectedBy(survives.value) === "unaffected" ? null : survives.value;
  return survives.code === "document_unknown" ? null : { grade: "undetermined", why: CANNOT[survives.code] };
}
const UNREAD = { grade: "undetermined", why: "history_unread" } as const;

/** The newer copies of a document that a call may see, in the order of their ids; `null` where that can't be told. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export function newerSeen(state: State, ctx: CallContext, document: Id<string>): readonly InformationId[] | null {
  const newer = newerDocuments(state.given.reviewing)(document);
  if (newer === null) return null;
  const seen: InformationId[] = [];
  for (let i = 0; i < newer.length; i += SEEN_AT_ONCE)
    for (const one of heldDocuments(state.given.reviewing, ctx, newer.slice(i, i + SEEN_AT_ONCE)))
      if (one !== null) seen.push(one.document);
  return seen.sort();
}
const SEEN_AT_ONCE = 200;

/** How a passage of an edition stands in one newer copy, or in copies nobody can tell, for the call given; `null` where the
 *  passage is unaffected, or is quoted there no more. */
export async function citationNow(
  state: State,
  ctx: CallContext,
  ref: EditionRef,
  one: Quoted,
  newer: InformationId | null,
): Promise<C.CitationMoved | null> {
  const base = { edition: ref.edition, document: one.document, newer, quoted: one.quoted };
  const known = newerSeen(state, ctx, one.document);
  if (newer === null) return known === null ? { ...base, survives: UNREAD } : null;
  if (known?.includes(newer) !== true) return null;
  const survives = await standsIn(state, ctx, await pieceOf(state, ctx, one), newer);
  return survives === null ? null : { ...base, survives };
}

const NO_NEWER = "-";
type MovedPage = {
  readonly items: readonly C.CitationMoved[];
  readonly next: string | null;
  readonly untold: readonly { readonly document: Id<string>; readonly why: C.CitedUntold }[];
  readonly laterLost: boolean;
  readonly of: "copies_you_may_see";
};
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
export async function citationsMovedRun(
  state: State,
  ctx: CallContext,
  args: { readonly case: string; readonly after: string | null; readonly limit: number },
): Promise<
  | { readonly ok: true; readonly value: MovedPage }
  | Told<NotASession | NotAnOwner | "case_unknown" | "position_malformed">
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const named = caseOwned(state, ctx, args.case);
  if (!named.ok) return named;
  const held = newestHeld(state, named.value);
  const laterLost = held !== null && isLaterLost(state, held);
  const ref = newestStanding(state, named.value);
  const passages = ref === null ? [] : passagesOf(state, ref);
  // A position names the edition, the passage and the newer copy last shown.
  const after = placeAfter(args.after);
  if (after === "malformed" || (after !== null && after.case !== named.value)) return refuse("position_malformed");
  const [edition, address, last = ""] = after === null ? [] : after.name.split("~");
  const from = after === null ? 0 : passages.findIndex((one) => passageKey(one) === address);
  const isOfNow = after === null || edition === String(ref?.edition);
  if (after !== null && isOfNow && from < 0) return refuse("position_malformed");
  const limit = pageSize(args.limit);
  const items: C.CitationMoved[] = [];
  const names: string[] = [];
  const untold = new Map<string, C.CitedUntold>();
  for (const [i, one] of passages.entries()) {
    if (ref === null) break;
    const piece = await pieceOf(state, ctx, one);
    const newer = newerSeen(state, ctx, one.document);
    if (newer === null) untold.set(one.document, "history_unread");
    else if (typeof piece === "string" && newer.length === 0) untold.set(one.document, piece);
    // A newer edition came between two pages: what is asked of begins with it.
    if (isOfNow && i < from) continue;
    for (const copy of newer ?? [null]) {
      if (items.length > limit) break;
      const name = copy ?? NO_NEWER;
      if (isOfNow && after !== null && i === from && name <= last) continue;
      const survives = copy === null ? UNREAD : await standsIn(state, ctx, piece, copy);
      if (survives === null) continue;
      items.push({ edition: ref.edition, document: one.document, newer: copy, quoted: one.quoted, survives });
      names.push(`${ref.edition}~${passageKey(one)}~${name}`);
    }
  }
  const page = items.slice(0, limit);
  const next = items.length > limit ? `${named.value}~${names[page.length - 1]}` : null;
  const cannot = [...untold].map(([document, why]) => ({ document: document as Id<string>, why }));
  return accept({ items: page, next, untold: cannot, laterLost, of: "copies_you_may_see" });
}
/** What names a passage, whichever edition quotes it: its place in its document. The address an edition states of it is
 *  another once the document's fingerprint is sealed there. */
export const passageKey = ({ document, extent, chain }: Pick<Quoted, "document" | "extent" | "chain">): string =>
  sha256(contentAddress(sha256(document), extent, chain, (text) => sha256(text)));

// ---- the owners told ----

/** How many files, how many moves and how many documents cited a firing looks at. */
const FILES = 200;
const MOVES = 20;
const CITED = 100;

const MOVED_TO = "cited_moves";
const FILES_TO = "cited_files";
const FACTS_TO = "cited_facts";
const WALKING = "cited_walking";
const feedAt = (state: State, name: string): CaptureFeedPosition | null => {
  const held = state.kept(name);
  return held === null ? null : (Number(held) as unknown as CaptureFeedPosition);
};
const placeAt = (state: State, name: string): PublishedPosition | null =>
  state.kept(name) as unknown as PublishedPosition | null;

/** Sees that the owners of a case are told of a passage and a newer copy of its document where that affects it, or can't
 *  be told to leave it as it was: once for each such pair, whichever edition quotes the passage. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
async function tellPair(
  state: State,
  ctx: CallContext,
  ref: EditionRef,
  one: Quoted,
  newer: InformationId | null,
): Promise<void> {
  const [passage, copy] = [passageKey(one), newer ?? ""];
  const [told] = state.rows(
    sql`SELECT 1 FROM ${TOLD_CITED} WHERE case_id = ${ref.case} AND passage = ${passage} AND newer = ${copy}`,
  );
  if (told !== undefined || (await citationNow(state, ctx, ref, one, newer)) === null) return;
  const row = { case_id: ref.case, edition: ref.edition, passage, newer: copy, document: one.document };
  state.transact(null, (tx) =>
    accept(must(append(tx, TOLD_CITED, { ...row, at: state.instant() }), "that the owners were told")),
  );
}
/** Tells of an edition's passages: all of them, or those of one document and the copies given. */
async function tellEdition(
  state: State,
  ctx: CallContext,
  ref: EditionRef,
  only: { readonly document: string; readonly newer: readonly (InformationId | null)[] } | null,
): Promise<void> {
  if (newestStanding(state, ref.case)?.edition !== ref.edition) return;
  for (const one of passagesOf(state, ref)) {
    if (only !== null && one.document !== only.document) continue;
    for (const copy of only?.newer ?? newerSeen(state, ctx, one.document) ?? [null])
      await tellPair(state, ctx, ref, one, copy);
  }
}

/** How far a walk over every document cited has come: after which of these, and the last file taken in and the last change
 *  that it looks for. What comes in while it goes on waits for the next. */
type Walking = { readonly place: string | null; readonly files: number | null; readonly facts: number | null };
/** What a walk looks for: the documents that came in, or of which something changed, since the walk before; `null` for
 *  none. */
function walkNow(state: State, limit: number): (Walking & { readonly documents: ReadonlySet<string> }) | null {
  const held = state.kept(WALKING);
  const { files } = filesArrived(state.given.capturing, feedAt(state, FILES_TO), limit);
  const { changed } = factsChanged(state.given.capturing, feedAt(state, FACTS_TO), limit);
  const walking: Walking =
    held === null
      ? { place: null, files: files.at(-1)?.position ?? null, facts: changed.at(-1)?.position ?? null }
      : JSON.parse(held);
  const upTo = (rows: readonly { readonly position: number; readonly document: string }[], end: number | null) =>
    rows.flatMap((one) => (end !== null && one.position <= end ? [one.document] : []));
  const documents = new Set([...upTo(files, walking.files), ...upTo(changed, walking.facts)]);
  return held === null && documents.size === 0 ? null : { ...walking, documents };
}

/** Looks at the next documents cited for a newer copy among those that came in. */
async function walk(state: State, ctx: CallContext): Promise<boolean> {
  const walking = walkNow(state, FILES);
  if (walking === null) return false;
  const { documents, files, facts } = walking;
  const page = restingDocuments(state.given.publication, walking.place as PublishedPosition | null, CITED);
  for (const { document, findings } of page.items) {
    const newer = newerSeen(state, ctx, document);
    const met = newer === null ? (documents.has(document) ? [null] : []) : newer.filter((one) => documents.has(one));
    if (met.length === 0) continue;
    const cases = new Map(findings.map(({ at }) => [at.case, at]));
    for (const ref of cases.values()) await tellEdition(state, ctx, ref, { document, newer: met });
  }
  state.transact(null, (tx) => {
    if (page.next !== null) return accept(keep(tx, WALKING, JSON.stringify({ place: page.next, files, facts })));
    // Every document cited was looked at for these.
    forget(tx, WALKING);
    if (files !== null) keep(tx, FILES_TO, files);
    if (facts !== null) keep(tx, FACTS_TO, facts);
    return accept(true);
  });
  return true;
}

/** Tells of each edition published since; one a firing is looked at whole. */
async function editionsSince(state: State, ctx: CallContext): Promise<boolean> {
  let isAny = false;
  for (let i = 0; i < MOVES; i += 1) {
    const { items, next } = movesAfter(state.given.publication, placeAt(state, MOVED_TO), 1);
    const [move] = items;
    if (move === undefined || next === null) return isAny;
    if (move.happened === "published") await tellEdition(state, ctx, { case: move.case, edition: move.edition }, null);
    state.transact(null, (tx) => accept(keep(tx, MOVED_TO, next)));
    isAny = true;
    if (move.happened === "published") return true;
  }
  return isAny;
}

function wakeOf(state: State, now: Instant): Instant | null {
  const isMoved = movesAfter(state.given.publication, placeAt(state, MOVED_TO), 1).items.length > 0;
  return isMoved || walkNow(state, 1) !== null ? now : null;
}

/** `docket-cited`: sees that a case's owners are told of each passage its newest standing edition quotes that a newer copy
 *  of its document may not hold any more. */
export const citedConsumer = (state: State): ConsumerSpec => ({
  name: "docket-cited",
  // After the packages whose feeds this one reads.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => wakeOf(state, now),
  due: (now) => wakeOf(state, now),
  holdsItself: false,
  async run(ctx) {
    const published = await editionsSince(state, ctx);
    const walked = await walk(state, ctx);
    return { endedRows: published || walked };
  },
});
