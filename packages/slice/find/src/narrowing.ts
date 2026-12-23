// Which documents an owner's records rest on that meet what is asked of them: some at a time, to look in; and of
// documents given, each asked for until one record is known to meet it.
import { type FindAsk, type FindItem, findIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { contentWhere } from "@civicsmith/slice-content";
import type { Lane } from "../contract.ts";
import type { Call } from "./call.ts";
import { Given } from "./given.ts";
import type { FieldAsked } from "./plan.ts";
import { pieceVerdict, soughtOf } from "./sought.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { DOCUMENTS_AT_ONCE, inGroups, JUDGING_PAGES, NARROWED_MAX, NARROWING_PAGES } from "./values.ts";

// ---- asking an owner ----

type Cursor = string | null;
type Page<T> = { readonly items: readonly T[]; readonly next: Cursor };

/** One page of the records of a dimension that meet conditions, of those resting on one of some documents where they
 *  are given. */
function recordsPage(
  call: Call,
  lane: Lane,
  ask: Pick<FindAsk, "fields"> & Partial<FindAsk>,
  after: Cursor,
): Page<FindItem> {
  const owner = call.words.dimensions.get(lane)?.owner;
  if (owner === undefined) throw new TypeError(`find: no package answers for the lane ${lane}`);
  const page = findIn(call.state.given.dimensions, call.ctx, owner, {
    types: null,
    terms: null,
    entities: null,
    documents: null,
    on: null,
    order: null,
    limit: DOCUMENTS_AT_ONCE,
    ...ask,
    after: after as FindAsk["after"],
  });
  if (!page.ok) throw new LaneUnreadable(lane, page.code);
  return page.value;
}

/** Those records, page after page. */
export function* recordsMeeting(...[call, lane, ask]: [Call, Lane, Parameters<typeof recordsPage>[2]]) {
  let after: Cursor = null;
  do {
    const page: Page<FindItem> = recordsPage(call, lane, ask, after);
    yield* page.items;
    after = page.next;
  } while (after !== null);
}

/** A document that a record meeting what is asked rests on, with what of the ask that record leaves undetermined. */
type Resting = { readonly document: Id<string>; readonly undetermined: readonly string[] };

/** One page of the documents the records rest on that meet an owner's part and those beside it, in the owner's order, a
 *  document as often as a record rests on it; of only some documents where they are given, one where the owner is
 *  content. */
function restingPage(call: Call, part: FieldAsked, among: readonly Id<string>[] | null, after: Cursor): Page<Resting> {
  const { owner } = part;
  if (owner === null) throw new TypeError(`find: ${part.name} has no owner to ask`);
  const parts = [part, ...part.beside];
  if (owner === "content") {
    const sought = soughtOf(parts);
    if (sought === null) return { items: [], next: null };
    const [document = null] = among ?? [];
    const page = contentWhere(call.state.given.contents, call.ctx, { ...sought, document }, after, DOCUMENTS_AT_ONCE);
    if (!page.ok) throw new LaneUnreadable("content", page.code);
    const items = page.value.items.flatMap(({ piece }): Resting[] => {
      const verdict = pieceVerdict(piece, parts);
      return verdict === false ? [] : [{ document: piece.document, undetermined: verdict }];
    });
    return { items, next: page.value.next };
  }
  const fields = parts.flatMap(({ on }) => (on === null ? [] : [on]));
  const { items, next } = recordsPage(call, owner, { fields, documents: among }, after);
  return {
    items: items.flatMap(({ cites, undetermined }) =>
      cites.map(({ document }) => ({ document, undetermined: undetermined.map((name) => `${owner}.${name}`) })),
    ),
    next,
  };
}

// ---- the documents to look in ----

/** Where the documents of an owner's records are gone through: the page of them to read, how much of it was taken, and
 *  the documents given before. */
export type NarrowedFrom = { readonly cursor: Cursor; readonly skip: number; readonly carried: string };
export type Narrowed = {
  readonly documents: readonly Id<string>[];
  readonly wasEarlier: (document: Id<string>) => boolean;
  /** `null` where the owner has no more. */
  readonly next: NarrowedFrom | null;
};

/** The next documents an owner's records rest on that meet a part of a query: as many as are carried over at once, or
 *  as so many pages of the records give. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
// canon:13fwm1 — The tally is bounded and publishes its bound
export function narrowedBy(call: Call, part: FieldAsked, from: NarrowedFrom | null): Narrowed {
  const earlier = new Given(from?.carried);
  const met = new Set<Id<string>>();
  const done = (next: Omit<NarrowedFrom, "carried"> | null): Narrowed => {
    const documents = call.facts.seen([...met]);
    const carried = new Given(from?.carried);
    if (next !== null) for (const document of documents) carried.add(document);
    return {
      documents,
      wasEarlier: (document) => earlier.has(document),
      next: next === null ? null : { ...next, carried: carried.kept() },
    };
  };
  let [cursor, skip] = [from?.cursor ?? null, from?.skip ?? 0];
  for (let pages = 0; ; pages++) {
    if (pages === NARROWING_PAGES) return done({ cursor, skip: 0 });
    const page = restingPage(call, part, null, cursor);
    for (const [n, { document, undetermined }] of page.items.entries()) {
      if (n < skip) continue;
      if (!met.has(document) && !earlier.has(document)) {
        if (met.size === NARROWED_MAX) return done({ cursor, skip: n });
        met.add(document);
      }
      if (undetermined.length === 0) call.facts.learn(part, document);
    }
    if (page.next === null) return done(null);
    [cursor, skip] = [page.next, 0];
  }
}

// ---- how an owner's part stands of documents ----

/** What of a part, and those beside it, is undetermined of each document one of its owner's records meets it for, none
 *  where one meets it outright; a document not in it is one that no record does. Where the owner has more to go through
 *  than is read here, what is not settled is undetermined, and `isCut`. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:13fwm1 — The tally is bounded and publishes its bound
export function restingOn(
  call: Call,
  part: FieldAsked,
  documents: readonly Id<string>[],
): { readonly truths: ReadonlyMap<string, readonly string[]>; readonly isCut: boolean } {
  const truths = new Map<string, readonly string[]>();
  let isCut = false;
  for (const group of inGroups(documents, part.owner === "content" ? 1 : NARROWED_MAX)) {
    const open = new Set<string>(group);
    let asked: readonly Id<string>[] = group;
    let cursor: Cursor = null;
    for (let pages = 0; open.size > 0; pages++) {
      if (pages === JUDGING_PAGES) {
        isCut = true;
        for (const id of open) if (!truths.has(id)) truths.set(id, [part.name]);
        break;
      }
      const page: Page<Resting> = restingPage(call, part, asked, cursor);
      const before = open.size;
      for (const { document, undetermined } of page.items) {
        if (!open.has(document)) continue;
        if (!truths.has(document) || undetermined.length === 0) truths.set(document, undetermined);
        if (undetermined.length === 0) open.delete(document);
      }
      if (page.next === null) break;
      cursor = page.next;
      // A run of records on documents already settled is passed over by asking of the rest alone.
      if (open.size === before && open.size < asked.length) {
        asked = group.filter((id) => open.has(id));
        cursor = null;
      }
    }
  }
  return { truths, isCut };
}
