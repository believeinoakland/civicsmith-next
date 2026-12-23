// What a call may see that changed in the record and is not in the index yet, read from the record itself for that call.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdsLimited, holdsProject, type Since } from "./gate.ts";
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
import { DOCUMENTS_AT_ONCE, FRESH_MAX, idOf, inGroups, written } from "./values.ts";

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

export function freshFor(state: FindState, ctx: CallContext): Fresh {
  const standing = standings(state);
  const staleDocuments = new Set<Id<string>>();
  const changed = new Map<Id<string>, ChangeTold & { readonly place: PlaceName }>();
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
        if (place === CORPUS && isDocumentId(id)) staleDocuments.add(id);
        else changed.set(id, { ...told, place });
      }
      if (page.next === null) break;
      after = page.next;
    }
  for (const [feed, read] of Object.entries(FACT_FEEDS))
    for (let after = standing(feed).position; ; ) {
      const page = read(state, after, 200);
      for (const document of page.documents) staleDocuments.add(document);
      if (page.next === null) break;
      after = page.next;
    }

  // The last to change is read first, so that a member finds what they just wrote however much there is.
  let unread = false;
  const documents = new Map<string, DocumentHeld>();
  for (const group of inGroups([...staleDocuments].filter((id) => !gone.has(id)).reverse(), DOCUMENTS_AT_ONCE)) {
    for (const held of documentsHeld(state, group)) {
      if (held === null || !holdsLimited(ctx.sight, held.limited)) continue;
      if (documents.size < FRESH_MAX) documents.set(held.document, held);
      else unread = true;
    }
    if (unread) break;
  }
  const items = new Map<string, ItemHeld>();
  for (const [id, { place, type, limited }] of [...changed].reverse()) {
    if (gone.has(id) || !holdsLimited(ctx.sight, limited)) continue;
    if (type !== null && !state.texts.has(type)) continue;
    const held = itemHeld(state, place, id);
    if (held === null || !holdsLimited(ctx.sight, held.limited)) continue;
    if (items.size === FRESH_MAX) {
      unread = true;
      break;
    }
    items.set(id, held);
  }
  const ids = (some: Iterable<string>) => written([...some]);
  return {
    documents,
    items,
    ofDocuments: { stale: ids([...staleDocuments, ...gone]), opened: ids(documents.keys()) },
    ofItems: { stale: ids([...changed.keys(), ...gone]), opened: "[]" },
    staleItems: new Set([...changed.keys(), ...gone]),
    unread,
  };
}
