// Section E: the passages a published case quotes that a newer copy of their document no longer holds. How one stands
// there is worked out at each reading and kept nowhere; `CITED_TOLD` keeps that the owners were told.
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import {
  type CaptureFeedPosition,
  documentFacts,
  documentsAt,
  factsChanged,
  filesArrived,
  type HeldDocument,
  heldDocuments,
  type InformationId,
  newerDocuments,
} from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type Survival, survivesIn } from "@civicsmith/slice-content";
import {
  type EditionRef,
  editionsNaming,
  movesAfter,
  type Naming,
  type PublishedPage,
  type PublishedPosition,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { caseOf, isWithholding, newestStanding, shownFacts } from "./record.ts";
import { addTo, isSession, keep, orderAfter, owns, PHASE, positionAt, type Run, runIn, type State } from "./state.ts";
import { CITED_TOLD, KEPT } from "./tables.ts";
import { accept, isObject, limitOf, refuse } from "./values.ts";

/** A passage an edition quotes: its place among them, its document, its address as the record has it, and its words. */
type Cited = {
  readonly n: number;
  readonly document: Id<string>;
  readonly passage: string;
  readonly quoted: string;
};

/** Every passage an edition quotes from a document the call may see, once each. What an order withholds is left out, as
 *  from the edition itself. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function citedIn(state: State, ctx: CallContext, ref: EditionRef): readonly Cited[] {
  const facts = shownFacts(state, ref);
  if (!isObject(facts)) return [];
  const each = (list: unknown) =>
    (Array.isArray(list) ? list : []).filter((one) => isObject(one) && !isWithholding(one)) as Record<
      string,
      unknown
    >[];
  // An observation has no newer copy, and is never sealed.
  const materials = each(facts.materials).filter(
    ({ sha256: digest, document, sealed }) =>
      typeof digest === "string" && typeof document === "string" && typeof sealed === "boolean",
  );
  const ids = [...new Set(materials.map(({ document }) => document as Id<string>))];
  const held = new Map<string, HeldDocument | null>();
  for (let at = 0; at < ids.length; at += 200) {
    const some = ids.slice(at, at + 200);
    for (const [i, one] of heldDocuments(state.given.capturing, ctx, some).entries()) held.set(some[i] as string, one);
  }
  const cited = new Map<string, Cited>();
  let n = 0;
  for (const leg of each(facts.chain).flatMap(({ legs }) => each(legs))) {
    if (!isObject(leg.target) || leg.target.kind !== "content") continue;
    for (const { capture, extent, chain, quoted, address } of each(leg.passages)) {
      n += 1;
      const material = materials.find(({ sha256: digest }) => digest === capture);
      const document = material?.document as Id<string> | undefined;
      const its = document === undefined ? null : (held.get(document)?.capture ?? null);
      if (document === undefined || its === null || typeof quoted !== "string") continue;
      if (isWithholding(extent) || isWithholding(chain) || typeof address !== "string") continue;
      // Where the edition seals the document's fingerprint, its passages' addresses are not the record's own.
      const passage =
        material?.sealed === true
          ? contentAddress(its, extent as Extent, chain as string | null, (text) => sha256(text))
          : address;
      const key = `${document} ${passage}`;
      if (!cited.has(key)) cited.set(key, { n, document, passage, quoted });
    }
  }
  return [...cited.values()];
}

/** How a passage stands in a newer document: `null` where the call may not see that one, and `waits` where the document
 *  cited is itself held out of use now, so that nothing can be compared. */
async function standsIn(
  state: State,
  ctx: CallContext,
  { document, passage }: Cited,
  newer: Id<string>,
): Promise<Survival | "waits" | null> {
  if (heldDocuments(state.given.capturing, ctx, [newer])[0] === null) return null;
  const piece = { document, address: passage as ReturnType<typeof contentAddress> };
  const stands = await survivesIn(state.given.contents, ctx, piece, newer);
  if (stands.ok) return stands.value;
  if (stands.code === "document_not_in_use") return "waits";
  // The document is seen and the piece is held no longer: there are no words of it to compare.
  return stands.code === "content_unknown" ? { grade: "undetermined", why: "words_not_kept" } : null;
}

/** The documents served at the same address after one, oldest first; none where the address's history can't be read. */
const newerThan = (state: State, document: Id<string>): readonly InformationId[] =>
  [...((newerDocuments(state.given.capturing)(document) ?? []) as readonly InformationId[])].reverse();

// ---- for an owner ----

const NEWER_MOST = 2 ** 20;
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export const citationsMovedRun: Run<typeof C.citationsMoved> = async (state, ctx, { case: asked, after, limit }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = caseOf(state, asked);
  if (of === null) return refuse("case_unknown");
  if (!owns(state, ctx.caller, of.project)) return refuse("not_an_owner");
  const list = `cited\n${of.case}\n${of.newest.edition}`;
  const from = orderAfter(state, list, after, -1);
  if (!from.ok) return from;
  const newest = newestStanding(state, of);
  if (newest === null) return accept({ items: [], next: null });
  const { edition } = newest;
  const most = limitOf(limit, DOCKET_PAGE_MAX);
  const items: C.CitationMoved[] = [];
  let last = -1;
  for (const one of citedIn(state, ctx, { case: of.case, edition }))
    for (const [i, newer] of newerThan(state, one.document).entries()) {
      const n = one.n * NEWER_MOST + i;
      if (n <= from.value) continue;
      const survives = await standsIn(state, ctx, one, newer);
      if (survives === null || survives === "waits" || affectedBy(survives) === "unaffected") continue;
      if (items.length === most) return accept({ items, next: positionAt(state, list, last) });
      items.push({ edition, document: one.document, newer, quoted: one.quoted, survives });
      last = n;
    }
  return accept({ items, next: null });
};

/** What owners were told of and that the call, an owner's, may still be shown: of its cases' newest standing editions,
 *  from after the place given. */
export async function* citationsTold(state: State, ctx: CallContext, from: number) {
  const cases = new Map<string, ReturnType<typeof ofCase>>();
  const ofCase = (id: string) => {
    const of = caseOf(state, id);
    const edition = of === null ? undefined : newestStanding(state, of)?.edition;
    if (of === null || edition === undefined || !owns(state, ctx.caller, of.project)) return null;
    return { case: of.case, project: of.project, edition, cited: citedIn(state, ctx, { case: of.case, edition }) };
  };
  for (const row of state.rows(sql`SELECT * FROM ${CITED_TOLD} WHERE write_order > ${from} ORDER BY write_order`)) {
    const id = String(row.case_id);
    const of = cases.get(id) ?? ofCase(id);
    cases.set(id, of);
    if (of === null || of.edition !== Number(row.edition)) continue;
    const newer = String(row.newer) as InformationId;
    const one = of.cited.find(({ passage }) => passage === row.passage);
    const survives = one === undefined ? null : await standsIn(state, ctx, one, newer);
    if (one === undefined || survives === null || survives === "waits") continue;
    if (affectedBy(survives) !== "unaffected")
      yield { ...of, ...one, newer, survives, n: Number(row.write_order), at: row.at as Instant };
  }
}

// ---- telling them ----

type Pair = { readonly ref: EditionRef; readonly cited: Cited; readonly newer: InformationId; readonly key: string };
const pairOf = (ref: EditionRef, cited: Cited, newer: InformationId): Pair => ({
  ref,
  cited,
  newer,
  key: `${ref.case} ${cited.passage} ${newer}`,
});
const isNewestStanding = (state: State, ref: EditionRef): boolean => {
  const of = caseOf(state, ref.case);
  return of !== null && newestStanding(state, of)?.edition === ref.edition;
};

/** A document that arrived, or was served again, against each passage quoted from one it is newer than. */
function pairsOfDocument(state: State, ctx: CallContext, newer: InformationId): readonly Pair[] {
  const { capturing, publication } = state.given;
  const [facts] = documentFacts(capturing, [newer]);
  if (facts === null || facts === undefined || facts.address === null || facts.addressCut) return [];
  const pairs: Pair[] = [];
  for (const document of documentsAt(capturing, facts.address)) {
    if (document === newer) continue;
    const refs = new Map<string, EditionRef>();
    let after: PublishedPosition | null = null;
    do {
      const page: PublishedPage<Naming> = editionsNaming(publication, { id: document }, after, 200);
      for (const { at, standing } of page.items) if (standing.newest === null) refs.set(at.case, at);
      after = page.next;
    } while (after !== null);
    if (refs.size === 0 || !newerThan(state, document).includes(newer)) continue;
    for (const ref of refs.values())
      if (isNewestStanding(state, ref))
        for (const cited of citedIn(state, ctx, ref))
          if (cited.document === document) pairs.push(pairOf(ref, cited, newer));
  }
  return pairs;
}
/** An edition published, or no longer withheld, whose sources may have moved before. */
function pairsOfEdition(state: State, ctx: CallContext, ref: EditionRef): readonly Pair[] {
  if (!isNewestStanding(state, ref)) return [];
  return citedIn(state, ctx, ref).flatMap((cited) =>
    newerThan(state, cited.document).map((newer) => pairOf(ref, cited, newer)),
  );
}

type Heard = {
  readonly position: string;
  readonly pairs: ((ctx: CallContext) => readonly Pair[]) | null;
};
/** A feed read one by one, by a position of its own; `null` where nothing of it waits. */
type Source = { readonly name: string; readonly next: (state: State, after: string | null) => Heard | null };
const position = (after: string | null) => (after === null ? null : (Number(after) as CaptureFeedPosition));
const heard = (after: string | null, next: unknown, pairs: Heard["pairs"]): Heard | null =>
  next === null || String(next) === after ? null : { position: String(next), pairs };
const SOURCES: readonly Source[] = [
  {
    name: "cited files",
    next(state, after) {
      const { files, next } = filesArrived(state.given.capturing, position(after), 1);
      const [one] = files;
      return heard(after, next, one?.is === "document" ? (ctx) => pairsOfDocument(state, ctx, one.document) : null);
    },
  },
  {
    name: "cited facts",
    next(state, after) {
      const { changed, next } = factsChanged(state.given.capturing, position(after), 1);
      const [one] = changed;
      return heard(after, next, one === undefined ? null : (ctx) => pairsOfDocument(state, ctx, one.document));
    },
  },
  {
    name: "cited moves",
    next(state, after) {
      const { items, next } = movesAfter(state.given.publication, after as PublishedPosition | null, 1);
      const [one] = items;
      const isIn = one?.happened === "published" || one?.happened === "ordered";
      return heard(after, next, isIn ? (ctx) => pairsOfEdition(state, ctx, one) : null);
    },
  },
];

const EVENTS = 100;
const COMPARED = 50;
const CURSOR = "cited cursor";
const UNREAD = "cited unread ";
const DAY = 86_400_000;
/** How long after a newer copy came its reading is waited for, before the owners are told that it can't be told. */
const WAITED = 7 * DAY;

const isTold = (state: State, { ref, cited, newer }: Pair): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${CITED_TOLD} WHERE case_id = ${ref.case} AND passage = ${cited.passage} AND newer = ${newer}`,
  ).length > 0;
const isUnread = (survives: Survival): boolean =>
  survives.grade === "undetermined" && (survives.why === "there_unread" || survives.why === "there_being_read");

/** Compares a pair, and keeps that it was told of where it is to be: once for a case, whichever edition quotes it. One
 *  that can't be compared yet is looked at again in a day. `beside` is written with it. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
async function compare(state: State, ctx: CallContext, pair: Pair, beside: (tx: Transaction) => void): Promise<void> {
  const { ref, cited, newer } = pair;
  const survives = await standsIn(state, ctx, cited, newer);
  const now = state.given.clock.now();
  const entered = documentFacts(state.given.capturing, [newer])[0]?.entered ?? null;
  const waits =
    survives === "waits" ||
    (survives !== null && isUnread(survives) && entered !== null && now - Date.parse(entered) < WAITED);
  state.transact(null, (tx) => {
    if (waits) keep(tx, `${UNREAD}${newer}`, instantAt(now + DAY, "millisecond"));
    else if (survives !== null && affectedBy(survives) !== "unaffected")
      if (isNewestStanding(state, ref) && !isTold(state, pair))
        addTo(tx, CITED_TOLD, {
          case_id: ref.case,
          edition: ref.edition,
          passage: cited.passage,
          newer,
          at: state.instant(),
        });
    beside(tx);
    return accept(true);
  });
}

/** The newer copies to be looked at again, the first due first. */
const unread = (state: State) =>
  state.rows(sql`SELECT name, value FROM ${KEPT} WHERE name LIKE ${`${UNREAD}%`} ORDER BY value, name LIMIT ${EVENTS}`);

export const citedConsumer = (state: State): ConsumerSpec => {
  const waits = () => SOURCES.some(({ name, next }) => next(state, state.kept(name)) !== null);
  const again = () => (unread(state)[0]?.value as Instant | undefined) ?? null;
  return {
    name: "docket-cited",
    phase: PHASE,
    wake: (now) => (waits() ? now : again()),
    due: () => (waits() ? "every_firing" : again()),
    holdsItself: false,
    async run(ctx) {
      let left = COMPARED;
      let endedRows = false;
      for (const { name, next } of SOURCES)
        for (let read = 0; read < EVENTS; read++) {
          const event = next(state, state.kept(name));
          if (event === null) break;
          // Its pairs are taken in an order of their own, so that a run stopped among them goes on where it was.
          const mark = `${name} ${event.position} `;
          const cursor = state.kept(CURSOR) ?? "";
          const done = cursor.startsWith(mark) ? cursor.slice(mark.length) : "";
          const pairs = (event.pairs?.(ctx) ?? []).filter(({ key }) => key > done);
          for (const pair of pairs.sort((a, b) => (a.key < b.key ? -1 : 1))) {
            if (isTold(state, pair)) continue;
            if (left === 0) return { endedRows };
            left -= 1;
            await compare(state, ctx, pair, (tx) => keep(tx, CURSOR, `${mark}${pair.key}`));
          }
          state.transact(null, (tx) => accept(keep(tx, name, event.position)));
          endedRows = true;
        }
      const now = state.given.clock.now();
      for (const { name, value } of unread(state)) {
        if (Date.parse(String(value)) > now || left <= 0) break;
        const newer = String(name).slice(UNREAD.length) as InformationId;
        for (const pair of pairsOfDocument(state, ctx, newer)) {
          if (isTold(state, pair)) continue;
          left -= 1;
          await compare(state, ctx, pair, () => {});
        }
        // One still to be waited for has been given another day by now.
        state.transact(null, (tx) =>
          accept(void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${String(name)} AND value = ${String(value)}`)),
        );
        endedRows = true;
      }
      return { endedRows };
    },
  };
};
