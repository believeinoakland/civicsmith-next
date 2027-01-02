// What a call may see that changed in the record and is not in the index yet, read from the record itself for that
// call.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { fragment, gated, holdsLimited, holdsProject, NOTHING_SINCE, type Since } from "./gate.ts";
import { type ChangeTold, FACT_FEEDS, happenedIn, standings } from "./projecting.ts";
import {
  CORPUS,
  type DocumentHeld,
  documentsHeld,
  type ItemHeld,
  isDocumentId,
  itemHeld,
  type PlaceName,
  projectPlaces,
  sharedPlaces,
} from "./reading.ts";
import type { FindState } from "./state.ts";
import { DOCUMENT, ITEM } from "./tables.ts";
import { byText, DOCUMENTS_AT_ONCE, FRESH_MAX, idOf, inGroups, LEFT_OUT_CHARS, written } from "./values.ts";

const PAGE = 1_000;

/** What the index has not caught up with. Every id something happened to is `stale`, seen by the call or not; what the
 *  call sees of them is held here as the record holds it now, up to a bound that only what it sees counts against. */
// canon:88715r — The index is maintained in the same write that changes what it indexes
// canon:m3nb22 — A count is a disclosure
export type Fresh = {
  readonly documents: ReadonlyMap<string, DocumentHeld>;
  readonly items: ReadonlyMap<string, ItemHeld>;
  /** For the statements over documents and over items. */
  readonly ofDocuments: Since;
  readonly ofItems: Since;
  readonly staleItems: ReadonlySet<string>;
  /** Whether something the call sees changed and is in neither. */
  readonly unread: boolean;
};

/** A change to a bundle with where it is held. */
type Changed = ChangeTold & { readonly place: PlaceName };

/** Those last to change first; what the feed gives no instant of, as an expunged row's, before them all. */
const lastFirst = <T>(changed: ReadonlyMap<T, Pick<ChangeTold, "at">>): readonly T[] =>
  [...changed]
    .reverse()
    .sort(([, { at: a }], [, { at: b }]) =>
      a === null || b === null ? (a === b ? 0 : a === null ? -1 : 1) : byText(b, a),
    )
    .map(([id]) => id);

/** One of each list after another, so that a long one keeps nothing of another waiting. */
function* inTurn<T>(...lists: readonly (readonly T[])[]): Generator<T> {
  for (let n = 0; lists.some(({ length }) => n < length); n++) for (const list of lists) yield* list.slice(n, n + 1);
}

export function freshFor(state: FindState, ctx: CallContext): Fresh {
  const standing = standings(state);
  const documentsChanged = new Map<Id<string>, ChangeTold>();
  const changed = new Map<Id<string>, Changed>();
  const gone = new Set<Id<string>>();
  const places = [
    ...sharedPlaces(state),
    ...projectPlaces(state).filter((project) => holdsProject(ctx.sight, idOf(project))),
  ];
  for (const place of places)
    for (let after = standing(place).position; ; ) {
      const page = happenedIn(state, place, after, PAGE);
      for (const id of page.gone) gone.add(id);
      for (const [id, told] of page.changed) {
        if (place === CORPUS && isDocumentId(id)) documentsChanged.set(id, told);
        else changed.set(id, { ...told, place });
      }
      if (page.next === null) break;
      after = page.next;
    }
  const byFacts = Object.entries(FACT_FEEDS).map(([feed, read]) => {
    const documents = new Set<Id<string>>();
    for (let after = standing(feed).position; ; ) {
      const page = read(state, after, 200);
      for (const document of page.documents) {
        documents.delete(document);
        documents.add(document);
      }
      if (page.next === null) return [...documents].reverse();
      after = page.next;
    }
  });

  // A member finds what they just wrote however much changed before it, and wherever that was.
  const staleDocuments = new Set(inTurn(lastFirst(documentsChanged), ...byFacts));
  let unread = false;
  const documents = new Map<string, DocumentHeld>();
  for (const group of inGroups(
    [...staleDocuments].filter((id) => !gone.has(id)),
    DOCUMENTS_AT_ONCE,
  )) {
    for (const held of documentsHeld(state, group)) {
      if (held === null || !holdsLimited(state, ctx, held.document, held.limited)) continue;
      if (documents.size < FRESH_MAX) documents.set(held.document, held);
      else unread = true;
    }
    if (unread) break;
  }
  const items = new Map<string, ItemHeld>();
  for (const id of lastFirst(changed)) {
    const { place, type, limited } = changed.get(id) as Changed;
    if (gone.has(id) || !holdsLimited(state, ctx, id, limited)) continue;
    if (type !== null && !state.texts.has(type)) continue;
    const held = itemHeld(state, place, id);
    if (held === null || !holdsLimited(state, ctx, id, held.limited)) continue;
    if (items.size === FRESH_MAX) {
      unread = true;
      break;
    }
    items.set(id, held);
  }
  const staleItems = new Set([...changed.keys(), ...gone]);
  const [ofDocuments, ofItems] = [
    leftOut(state, ctx, "documents", [...staleDocuments, ...gone]),
    leftOut(state, ctx, "items", [...staleItems]),
  ];
  return {
    documents,
    items,
    ofDocuments: { stale: ofDocuments, opened: written([...documents.keys()]) },
    ofItems: { stale: ofItems, opened: "[]" },
    staleItems,
    // Where nothing of the index can be read, what it holds is not in the answer.
    unread: unread || ofDocuments === null || ofItems === null,
  };
}

/** The ids a statement over the index is told to leave out, written as it binds them. Where they are more than a
 *  statement takes, those alone of which the index has a row the call would see by it, since the others are in no
 *  answer from there; and `null` where even those are too many, so that nothing is read from the index. */
// canon:56px7a — No test depends on load, and load on a copy never causes an error
function leftOut(
  state: FindState,
  ctx: CallContext,
  of: "documents" | "items",
  ids: readonly Id<string>[],
): string | null {
  const all = written(ids);
  if (all.length <= LEFT_OUT_CHARS) return all;
  const seen: string[] = [];
  for (const group of inGroups(ids, PAGE)) {
    const named = written(group);
    const rows = gated(state, ctx, NOTHING_SINCE, (gate) =>
      of === "documents"
        ? fragment`SELECT d.document AS id FROM ${DOCUMENT} AS d WHERE d.document IN (SELECT value FROM json_each(${named})) AND ${gate.documents("d")}`
        : fragment`SELECT i.item AS id FROM ${ITEM} AS i WHERE i.item IN (SELECT value FROM json_each(${named})) AND ${gate.items("i")}`,
    );
    seen.push(...rows.map(({ id }) => String(id)));
  }
  const some = written(seen);
  return some.length <= LEFT_OUT_CHARS ? some : null;
}
