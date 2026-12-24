// The passages a published case quotes that a newer copy of their document no longer holds. How one stands
// there is worked out at each reading and kept nowhere; `CITED_TOLD` keeps that the owners were told.
import { contentAddress, type Extent } from "@civicsmith/found-passages";
import {
  type CaptureFeedPosition,
  documentsGone,
  factsChanged,
  filesArrived,
  type HeldDocument,
  heldDocuments,
  type InformationId,
  newerDocuments,
} from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { affectedBy, type Survival, survivesIn } from "@civicsmith/slice-content";
import { DOCKET_PAGE_MAX } from "@civicsmith/slice-docket";
import { type EditionRef, movesAfter, type PublishedPosition, restingDocuments } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { caseOf, isWithholding, newestStanding, shownFacts } from "./record.ts";
import {
  addTo,
  isSession,
  keep,
  orderAfter,
  owns,
  PHASE,
  positionAt,
  type Run,
  runIn,
  type State,
  sees,
} from "./state.ts";
import { CITED_TOLD, KEPT } from "./tables.ts";
import { accept, isObject, limitOf, refuse } from "./values.ts";

/** A passage an edition quotes: its place among them, its document, its address as the edition has it, by which it is
 *  found there, and as the record has it, by which it is compared and told of once; and its words. `isLost` where the call can't see the
 *  document, or nothing of it is held: then the record's own address can't be known. */
type Cited = {
  readonly n: number;
  readonly document: Id<string>;
  readonly address: string;
  readonly passage: string;
  readonly quoted: string;
  readonly isLost: boolean;
};
type Stands = C.CitationMoved["survives"];
const untold = (why: C.CitedUntold): Stands => ({ grade: "undetermined", why });
const isAffected = (stands: Stands): boolean => affectedBy(stands as Survival) !== "unaffected";

/** Every passage an edition quotes from a document, once each. What an order withholds is left out, as from the edition
 *  itself. */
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
      if (document === undefined || typeof quoted !== "string") continue;
      if (isWithholding(extent) || isWithholding(chain) || typeof address !== "string") continue;
      // Where the edition seals the document's fingerprint, its passages' addresses are not the record's own.
      const passage =
        its !== null && its !== capture
          ? contentAddress(its, extent as Extent, chain as string | null, (text) => sha256(text))
          : address;
      const key = `${document} ${address}`;
      if (!cited.has(key)) cited.set(key, { n, document, address, passage, quoted, isLost: its === null });
    }
  }
  return [...cited.values()];
}

/** How a passage stands in a newer document, or, given `null`, in those that can't be looked for: `null` where the call
 *  may not see that one. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
async function standsIn(
  state: State,
  ctx: CallContext,
  { document, passage, isLost }: Cited,
  newer: Id<string> | null,
): Promise<Stands | null> {
  if (newer !== null && !sees(state, ctx, newer)) return null;
  if (isLost) return untold("not_held");
  if (newer === null) return untold("history_unread");
  const piece = { document, address: passage as ReturnType<typeof contentAddress> };
  const stands = await survivesIn(state.given.contents, ctx, piece, newer);
  if (stands.ok) return stands.value;
  return untold(NOT_COMPARED[stands.code]);
}

/** Why a passage can't be compared. One held no longer has no words of it here. */
const NOT_COMPARED = {
  document_unknown: "not_held",
  document_not_in_use: "not_in_use",
  content_unknown: "words_not_kept",
} as const;

/** The documents served at the same address after one, oldest first; `null` alone where the address's history can't be
 *  read, so that what can't be looked for is told as any newer copy is. */
const newerThan = (state: State, document: Id<string>): readonly (InformationId | null)[] =>
  (newerDocuments(state.given.capturing)(document) as readonly InformationId[] | null)?.toReversed() ?? [null];
/** The documents an edition cites of which a passage can't be compared, where no newer copy is listed with it. It is
 *  asked of each document by itself, so that it tells nothing of a newer copy the call may not see. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function untoldOf(state: State, ctx: CallContext, cited: readonly Cited[]) {
  const found = new Map<Id<string>, C.CitedUntold>();
  for (const { document, passage, isLost } of cited) {
    if (found.has(document)) continue;
    if (newerThan(state, document).some((one) => one === null || sees(state, ctx, one))) continue;
    const piece = { document, address: passage as ReturnType<typeof contentAddress> };
    const itself = isLost ? null : await survivesIn(state.given.contents, ctx, piece, document);
    if (itself === null) found.set(document, "not_held");
    else if (!itself.ok) found.set(document, NOT_COMPARED[itself.code]);
  }
  return [...found].map(([document, why]) => ({ document, why }));
}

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
  if (newest === null) return accept({ items: [], next: null, untold: [], of: "copies_you_may_see" });
  const { edition } = newest;
  const most = limitOf(limit, DOCKET_PAGE_MAX);
  const items: C.CitationMoved[] = [];
  let last = -1;
  const cited = citedIn(state, ctx, { case: of.case, edition });
  const said = { untold: await untoldOf(state, ctx, cited), of: "copies_you_may_see" } as const;
  for (const one of cited)
    for (const [i, newer] of newerThan(state, one.document).entries()) {
      const n = one.n * NEWER_MOST + i;
      if (n <= from.value) continue;
      const survives = await standsIn(state, ctx, one, newer);
      if (survives === null || !isAffected(survives)) continue;
      if (items.length === most) return accept({ items, next: positionAt(state, list, last), ...said });
      items.push({ edition, document: one.document, newer, quoted: one.quoted, survives });
      last = n;
    }
  return accept({ items, next: null, ...said });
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
    const newer = row.newer === "" ? null : (String(row.newer) as InformationId);
    const one = of.cited.find(({ address }) => address === row.address);
    const survives = one === undefined ? null : await standsIn(state, ctx, one, newer);
    if (one === undefined || survives === null) continue;
    if (isAffected(survives))
      yield {
        ...of,
        ...one,
        told: String(row.passage),
        newer,
        survives,
        n: Number(row.write_order),
        at: row.at as Instant,
      };
  }
}

// ---- telling them ----

type Pair = { readonly ref: EditionRef; readonly cited: Cited; readonly newer: string; readonly key: string };
/** `newer` is empty where the newer copies can't be looked for, as in `CITED_TOLD`. */
const pairOf = (ref: EditionRef, cited: Cited, newer: InformationId | null): Pair => ({
  ref,
  cited,
  newer: newer ?? "",
  key: `${ref.case} ${cited.address} ${newer ?? ""}`,
});
const isNewestStanding = (state: State, ref: EditionRef): boolean => {
  const of = caseOf(state, ref.case);
  return of !== null && newestStanding(state, of)?.edition === ref.edition;
};

/** An edition published, or no longer withheld, whose sources may have moved before. */
function pairsOfEdition(state: State, ctx: CallContext, ref: EditionRef): readonly Pair[] {
  if (!isNewestStanding(state, ref)) return [];
  return citedIn(state, ctx, ref).flatMap((cited) =>
    newerThan(state, cited.document).map((newer) => pairOf(ref, cited, newer)),
  );
}

/** The documents being looked for, cited or newer, and how far: after which page of the documents published findings
 *  rest on, and after which pair of the page that follows. It is kept, so that a run stopped goes on from there. */
type Sweep = { readonly seen: readonly string[]; readonly at: string | null; readonly done: string };

const FILES = "cited files";
const FACTS = "cited facts";
const MOVES = "cited moves";
const CURSOR = "cited cursor";
const SWEEP = "cited sweep";
const GONE = "cited gone";
const USE = "cited use";
const HEARD = 200;
const RESTING = 50;
const COMPARED = 50;

const sweepOf = (state: State): Sweep | null => JSON.parse(state.kept(SWEEP) ?? "null");
const arrived = (state: State, limit: number) => {
  const after = state.kept(FILES);
  const position = after === null ? null : (Number(after) as CaptureFeedPosition);
  const { files, next } = filesArrived(state.given.capturing, position, limit);
  const documents = files.flatMap((one) => (one.is === "document" ? [one.document] : []));
  return { name: FILES, documents, next, isMore: next !== null && String(next) !== after };
};
/** Those served again among them. */
const changed = (state: State, limit: number) => {
  const after = state.kept(FACTS);
  const position = after === null ? null : (Number(after) as CaptureFeedPosition);
  const { changed: some, next } = factsChanged(state.given.capturing, position, limit);
  const documents = some.map(({ document }) => document);
  return { name: FACTS, documents, next, isMore: next !== null && String(next) !== after };
};
const moved = (state: State) => {
  const after = state.kept(MOVES) as PublishedPosition | null;
  const { items, next } = movesAfter(state.given.publication, after, 1);
  return next === null || next === after ? null : { move: items[0], next };
};
/** Those expunged: a passage of one can't be compared any more. */
const gone = (state: State, limit: number) => {
  const after = state.kept(GONE);
  const position = after === null ? null : (Number(after) as CaptureFeedPosition);
  const { gone: some, next } = documentsGone(state.given.capturing, position, limit);
  const documents = some.map(({ document }) => document);
  return { name: GONE, documents, next, isMore: next !== null && String(next) !== after };
};
/** Those taken out of use, which can't be compared until they are back. */
const withdrawn = (state: State, limit: number) => {
  const after = state.kept(USE);
  const position = after === null ? null : (Number(after) as SafetyFeedPosition);
  const { changes, next } = useChangesAfter(state.given.safety, position, limit);
  const documents = changes.flatMap(({ own, use, document }) => (own && use === "withdrawn" ? [document] : []));
  return { name: USE, documents, next, isMore: next !== null && String(next) !== after };
};
/** What the feeds have after what was read of them. */
const heard = (state: State, limit: number) =>
  [arrived, changed, gone, withdrawn].map((feed) => feed(state, limit)).filter(({ isMore }) => isMore);

/** Begins to look for what came, was served again, was expunged or went out of use since; `false` where there is
 *  nothing of these. */
function begins(state: State): boolean {
  const feeds = heard(state, HEARD);
  if (feeds.length === 0) return false;
  const seen = new Set<string>(feeds.flatMap(({ documents }) => documents));
  state.transact(null, (tx) => {
    for (const { name, next } of feeds) keep(tx, name, String(next));
    if (seen.size > 0) keep(tx, SWEEP, JSON.stringify({ seen: [...seen], at: null, done: "" } satisfies Sweep));
    return accept(true);
  });
  return true;
}
/** A page of the documents that published findings rest on, each with what is newer than it of the copies looked for,
 *  or with every newer copy where it is looked for itself. It is asked of each document cited, since a copy may be
 *  newer than one at an address that is not its own. */
function pairsOfPage(state: State, ctx: CallContext, { seen, at }: Sweep) {
  const page = restingDocuments(state.given.publication, at as PublishedPosition | null, RESTING);
  const sought = new Set(seen);
  const pairs = page.items.flatMap(({ document, findings }) => {
    const newer = newerThan(state, document).filter((one) => sought.has(document) || (one !== null && sought.has(one)));
    if (newer.length === 0) return [];
    const refs = new Map(findings.map(({ at: ref }) => [`${ref.case} ${ref.edition}`, ref]));
    return [...refs.values()]
      .filter((ref) => isNewestStanding(state, ref))
      .flatMap((ref) => citedIn(state, ctx, ref).map((cited) => ({ ref, cited })))
      .filter(({ cited }) => cited.document === document)
      .flatMap(({ ref, cited }) => newer.map((one) => pairOf(ref, cited, one)));
  });
  return { pairs, next: page.next };
}

/** Whether the owners were told of a pair, in whichever form the edition then stated its document: by the record's address
 *  of the passage, or by the edition's, where the record's can't be told any more. */
const isTold = (state: State, { ref, cited, newer }: Pair): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${CITED_TOLD} WHERE case_id = ${ref.case} AND newer = ${newer} AND (passage = ${cited.passage} OR address = ${cited.address})`,
  ).length > 0;

/** Compares a pair, and keeps that it was told of where it is to be: once for a case, whichever edition quotes it. One
 *  that can't be compared yet, as where the newer copy is still to be read, is told of as that: how it stands is worked
 *  out at each reading, so its item says more once it can. `beside` is written with it. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
async function compare(state: State, ctx: CallContext, pair: Pair, beside: (tx: Transaction) => void): Promise<void> {
  const { ref, cited, newer } = pair;
  const survives = await standsIn(state, ctx, cited, newer === "" ? null : (newer as InformationId));
  state.transact(null, (tx) => {
    if (survives !== null && isAffected(survives))
      if (isNewestStanding(state, ref) && !isTold(state, pair))
        addTo(tx, CITED_TOLD, {
          case_id: ref.case,
          edition: ref.edition,
          passage: cited.passage,
          newer,
          address: cited.address,
          at: state.instant(),
        });
    beside(tx);
    return accept(true);
  });
}

export const citedConsumer = (state: State): ConsumerSpec => {
  const waits = () => state.kept(SWEEP) !== null || moved(state) !== null || heard(state, 1).length > 0;
  return {
    name: "docket-cited",
    phase: PHASE,
    wake: (now) => (waits() ? now : null),
    due: () => (waits() ? "every_firing" : null),
    holdsItself: false,
    async run(ctx) {
      let left = COMPARED;
      let endedRows = false;
      /** Compares the pairs after one, in an order of their own; `false` where some are left for the next run. */
      const through = async (pairs: readonly Pair[], done: string, mark: (tx: Transaction, key: string) => void) => {
        const rest = pairs.filter((pair) => pair.key > done && !isTold(state, pair));
        for (const pair of rest.sort((a, b) => (a.key < b.key ? -1 : 1))) {
          if (left === 0) return false;
          left -= 1;
          await compare(state, ctx, pair, (tx) => mark(tx, pair.key));
        }
        return true;
      };
      for (let read = 0; read < HEARD; read++) {
        const event = moved(state);
        if (event === null) break;
        const { move, next } = event;
        if (move?.happened === "published" || move?.happened === "ordered") {
          const mine = `${next} `;
          const cursor = state.kept(CURSOR) ?? "";
          const done = cursor.startsWith(mine) ? cursor.slice(mine.length) : "";
          const pairs = pairsOfEdition(state, ctx, move);
          if (!(await through(pairs, done, (tx, key) => keep(tx, CURSOR, `${mine}${key}`)))) return { endedRows };
        }
        state.transact(null, (tx) => accept(keep(tx, MOVES, next)));
        endedRows = true;
      }
      for (let page = 0; page < 4; page++) {
        const sweep = sweepOf(state) ?? (begins(state) ? sweepOf(state) : null);
        if (sweep === null) break;
        const { pairs, next } = pairsOfPage(state, ctx, sweep);
        const goesOn = (tx: Transaction, to: Partial<Sweep>) => keep(tx, SWEEP, JSON.stringify({ ...sweep, ...to }));
        if (!(await through(pairs, sweep.done, (tx, done) => goesOn(tx, { done })))) return { endedRows };
        state.transact(null, (tx) => {
          if (next === null) runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${SWEEP}`);
          else goesOn(tx, { at: next, done: "" });
          return accept(true);
        });
        endedRows = true;
      }
      return { endedRows };
    },
  };
};
