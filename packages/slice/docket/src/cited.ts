// The passages a case quotes, set against newer copies of their documents: compared once as a newer copy comes, so that
// the case's owners are told, and afresh whenever anybody asks. Nothing marks the edition.
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import {
  type CaptureFeedPosition,
  documentFacts,
  documentsAt,
  factsChanged,
  filesArrived,
  type InformationId,
} from "@civicsmith/intake-capture";
import { newerDocuments } from "@civicsmith/intake-review";
import { type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { affectedBy, type PieceNamed, type Survival, survivesIn } from "@civicsmith/slice-content";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { PublishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Case, caseOf, everyCase, newestStanding, newestToStand, signedFacts } from "./cases.ts";
import { heldNow } from "./documents.ts";
import { DOCKET_PAGE_MAX, NEWER_MOST } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageByKey } from "./owed.ts";
import type { RunOf } from "./runs.ts";
import { type DocketState, isSession, ownerRefused, runIn, setReached } from "./state.ts";
import { movesFrom, publishedIn } from "./still.ts";
import { CITED_TOLD, COMPARING } from "./tables.ts";
import { limitOf } from "./values.ts";

/** A passage an edition quotes: its place in the document cited, as the case names it; the words as the case has them;
 *  and, of a document stated by a sealed fingerprint, what its address in the record is made from beside its capture. */
export type Quoted = {
  readonly piece: PieceNamed;
  readonly quoted: string;
  readonly sealed: { readonly extent: Extent; readonly chain: string | null } | null;
};
export type Edition = EditionRef & { readonly preparedAt: string; readonly passages: readonly Quoted[] };

function passagesOf(document: CaseDocument): readonly Quoted[] {
  const documents = new Map(document.materials.map((one) => [one.sha256 as string, one]));
  const found = new Map<string, Quoted>();
  for (const { legs } of document.chain)
    for (const leg of legs)
      for (const { capture, extent, chain, address, quoted } of "passages" in leg ? leg.passages : []) {
        const cited = documents.get(capture);
        if (cited === undefined) continue;
        const sealed = "sealed" in cited && cited.sealed ? { extent, chain } : null;
        const piece = { document: cited.document, address };
        found.set(`${cited.document} ${address}`, { piece, quoted, sealed });
      }
  return [...found.values()];
}
/** A case's newest standing edition with the passages it quotes, `null` for a case that has none. */
export const quotedBy = (state: DocketState, one: Case): Edition | null => quoting(state, newestStanding(state, one));
function quoting(state: DocketState, edition: PublishedEdition | null): Edition | null {
  const document = edition === null ? null : signedFacts(state, edition);
  if (edition === null || document === null) return null;
  return {
    case: edition.case,
    edition: edition.edition,
    preparedAt: String(document.preparedAt),
    passages: passagesOf(document),
  };
}

/** The documents newer than one cited, that came in since an edition was prepared: an older one its publisher knew. */
function newerThan(state: DocketState, cited: string, preparedAt: string): readonly InformationId[] {
  const { capturing, reviewing } = state.given;
  const newer = (newerDocuments(reviewing)(cited as Id<string>) ?? []).slice(0, NEWER_MOST);
  return documentFacts(capturing, newer).flatMap((facts) =>
    // An edition that states its day alone may have been prepared at any time on it.
    facts !== null && facts.entered.slice(0, preparedAt.length) >= preparedAt ? [facts.document] : [],
  );
}

/** The passage as the record names it. A case that carries a copy gives an address made from a sealed fingerprint, by which
 *  the record knows no passage. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function inTheRecord(state: DocketState, ctx: CallContext, { piece, sealed }: Omit<Quoted, "quoted">): PieceNamed {
  const capture = sealed === null ? null : (heldNow(state, ctx, piece.document)?.capture ?? null);
  return sealed === null || capture === null
    ? piece
    : { ...piece, address: contentAddress(capture, sealed.extent, sealed.chain, sha256) };
}

/** How a passage stands in a newer copy now; where its own document can't be compared, that this can't be told. */
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
export async function standsIn(
  state: DocketState,
  ctx: CallContext,
  passage: Omit<Quoted, "quoted">,
  newer: string,
): Promise<Survival> {
  const piece = inTheRecord(state, ctx, passage);
  const survives = await survivesIn(state.given.contents, ctx, piece, newer as Id<string>);
  if (survives.ok) return survives.value;
  return { grade: "undetermined", why: survives.code === "document_unknown" ? "there_held" : "words_not_kept" };
}

// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export const movedRun: RunOf<typeof C.citationsMoved> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const one = caseOf(state, args.case);
  if (one === null) return refuse("case_unknown");
  const refused = ownerRefused(state, ctx, one.project);
  if (refused !== null) return refuse(refused);
  const edition = quotedBy(state, one);
  const all = [];
  for (const passage of edition?.passages ?? []) {
    const { piece } = passage;
    for (const newer of newerThan(state, piece.document, edition?.preparedAt ?? ""))
      if (heldNow(state, ctx, newer) !== null)
        all.push({ key: [piece.document, piece.address, newer] as readonly string[], passage, newer });
  }
  // Every pair is compared before a page is cut, so that one which leaves its passage unaffected takes no place.
  const moved: { readonly key: readonly string[]; readonly item: C.CitationMoved }[] = [];
  for (const { key, passage, newer } of all) {
    const { piece, quoted } = passage;
    const survives = await standsIn(state, ctx, passage, newer);
    if (edition !== null && affectedBy(survives) !== "unaffected")
      moved.push({ key, item: { edition: edition.edition, document: piece.document, newer, quoted, survives } });
  }
  const page = pageByKey(moved, args.after, limitOf(args.limit, DOCKET_PAGE_MAX));
  if (page === null) return refuse("position_malformed");
  return accept({ items: page.items.map(({ item }) => item), next: page.next });
};

// ---- the consumer ----

const [ARRIVED, FACTS, PUBLISHED] = ["files arrived", "document facts", "editions to compare"] as const;
const asPosition = (reached: string | null): CaptureFeedPosition | null =>
  reached === null ? null : (Number(reached) as CaptureFeedPosition);

/** The editions a newer copy is compared for, one that an order withholds among them: a feed is read once. */
const editionsNow = (state: DocketState): readonly Edition[] =>
  [...everyCase(state)].flatMap((one) => {
    const edition = quoting(state, newestToStand(state, one));
    return edition === null ? [] : [edition];
  });

/** Has the passages an edition quotes from one document compared with a newer one, once for each pair. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
function pair(
  state: DocketState,
  tx: Transaction,
  { case: of, edition, passages }: Edition,
  cited: string,
  newer: string,
) {
  for (const { piece } of passages)
    if (piece.document === cited)
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${COMPARING} (case_id, edition, document, address, newer, due, tries) SELECT ${of}, ${edition}, ${cited}, ${piece.address}, ${newer}, ${state.now()}, 0 WHERE NOT EXISTS (SELECT 1 FROM ${CITED_TOLD} WHERE case_id = ${of} AND edition = ${edition} AND document = ${cited} AND address = ${piece.address} AND newer = ${newer})`,
      );
}

const feeds = (state: DocketState, limit: number) => ({
  arrived: filesArrived(state.given.capturing, asPosition(state.reached(ARRIVED)), limit),
  facts: factsChanged(state.given.capturing, asPosition(state.reached(FACTS)), limit),
  published: movesFrom(state, PUBLISHED, limit),
});
const isEmpty = ({ arrived, facts, published }: ReturnType<typeof feeds>): boolean =>
  arrived.files.length + facts.changed.length + published.items.length === 0;

function hear(state: DocketState): boolean {
  const { capturing } = state.given;
  const read = feeds(state, 100);
  if (isEmpty(read)) return false;
  const { arrived, facts, published } = read;
  const came = [
    ...arrived.files.filter((file) => file.is === "document").map(({ document }) => document),
    ...facts.changed.map(({ document }) => document),
  ];
  const fresh = new Set(publishedIn(published.items).map(({ case: of, edition }) => `${of} ${edition}`));
  const editions = came.length === 0 && fresh.size === 0 ? [] : editionsNow(state);
  state.write(null, (tx) => {
    for (const newer of new Set(came)) {
      const address = documentFacts(capturing, [newer])[0]?.address ?? null;
      const older = new Set<string>(address === null ? [] : documentsAt(capturing, address));
      older.delete(newer);
      for (const edition of editions)
        for (const cited of new Set(edition.passages.map(({ piece }) => piece.document)))
          if (older.has(cited) && newerThan(state, cited, edition.preparedAt).includes(newer))
            pair(state, tx, edition, cited, newer);
    }
    for (const edition of editions)
      if (fresh.has(`${edition.case} ${edition.edition}`))
        for (const cited of new Set(edition.passages.map(({ piece }) => piece.document)))
          for (const newer of newerThan(state, cited, edition.preparedAt)) pair(state, tx, edition, cited, newer);
    if (arrived.next !== null) setReached(tx, ARRIVED, arrived.next);
    if (facts.next !== null) setReached(tx, FACTS, facts.next);
    if (published.next !== null) setReached(tx, PUBLISHED, published.next);
  });
  return true;
}

const HOUR = 60 * 60_000;
/** Why a comparison can't be made yet, for something that usually passes: the newer copy is not scanned or read. */
const PASSES: ReadonlySet<string> = new Set(["there_held", "there_unread", "there_being_read"]);
/** How often such a comparison is tried, over about two days, before its owners are told that it can't be told. */
const TRIES_MOST = 12;

// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
async function compareNext(state: DocketState, ctx: CallContext): Promise<boolean> {
  const row = state.row(sql`SELECT * FROM ${COMPARING} WHERE due <= ${state.now()} ORDER BY due, n LIMIT 1`);
  if (row === null) return false;
  const { n = null, case_id: of = null, edition = null, document = null, address = null, newer = null } = row;
  const tries = Number(row.tries) + 1;
  // The next try is set before this one, so that one that fails keeps nothing behind it from its turn.
  const again = state.now() + Math.min(2 ** tries * 60_000, 6 * HOUR);
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${COMPARING} SET tries = ${tries}, due = ${again} WHERE n = ${n}`));
  const piece = { document: String(document) as Id<string>, address: String(address) as PieceNamed["address"] };
  const quoted = signedFacts(state, { case: String(of) as Id<"CASE">, edition: Number(edition) });
  const passage = (quoted === null ? [] : passagesOf(quoted)).find(
    (one) => one.piece.document === piece.document && one.piece.address === piece.address,
  );
  const survives = await standsIn(state, ctx, passage ?? { piece, sealed: null }, String(newer));
  if (survives.grade === "undetermined" && PASSES.has(survives.why) && tries < TRIES_MOST) return true;
  state.write(null, (tx) => {
    if (affectedBy(survives) !== "unaffected")
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${CITED_TOLD} (case_id, edition, document, address, newer, at) VALUES (${of}, ${edition}, ${document}, ${address}, ${newer}, ${state.instant()})`,
      );
    runIn(tx, sql`DELETE FROM ${COMPARING} WHERE n = ${n}`);
  });
  return true;
}

function dueAt(state: DocketState): Instant | null {
  if (!isEmpty(feeds(state, 1))) return state.instant();
  const due = state.row(sql`SELECT min(due) AS due FROM ${COMPARING}`)?.due;
  return due == null ? null : instantAt(Number(due), "millisecond");
}
const PIECES = 40;
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const citedConsumer = (state: DocketState): ConsumerSpec => ({
  name: "docket-cited",
  phase: must(parsePhase(7), "the phase of the consumer of cited documents"),
  holdsItself: false,
  wake: () => dueAt(state),
  due: () => dueAt(state),
  run: async (ctx) => {
    let pieces = 0;
    for (let isMore = true; isMore && pieces < PIECES; pieces += 1) {
      const heard = hear(state);
      isMore = (await compareNext(state, ctx)) || heard;
    }
    return { endedRows: pieces > 1 };
  },
});
