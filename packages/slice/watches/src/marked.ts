// The things members mark and the team flags: whether a call may see one, its title, and what changed in it. The one
// place that asks their owners.
import {
  CAPTURE_PAGE_MAX,
  type CapturePage,
  documentFacts,
  documentsAt,
  type InformationId,
  type ObservationNoted,
  observationsOf,
} from "@civicsmith/intake-capture";
import {
  type AddressVersion,
  type HeldDocument,
  heldAt,
  heldDocuments,
  newerDocuments,
} from "@civicsmith/intake-review";
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { ItemRef, ItemSubject } from "@civicsmith/kernel-notice";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { changesUntold, followSeen, toldOtherwise } from "@civicsmith/slice-following";
import {
  type ConcernedDocument,
  type EntityId,
  entityOf,
  entitySeen,
  type Resolution,
  referencesIn,
  strongestByDocument,
} from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** Whether the call may see an item, a document, an entity or a follow here, or what its owner answers for: one not
 *  held, one hidden and one of a kind that nothing answers for are alike. */
export function itemSeen(state: State, ctx: CallContext, { kind, id }: C.MarkedItem): boolean {
  const { entities, following } = state.given;
  if (kind === "document") return documentSeen(state, ctx, id);
  if (kind === "entity") return entityOf(entities, ctx, id).ok;
  if (kind === "follow") return followSeen(following, ctx, id as Id<string>);
  return state.markable.get(kind)?.titled(ctx, id as Id<string>).ok === true;
}
/** Whether the call may see the flags of an item. A mark is told to nobody else, but a flag says that somebody looked
 *  into the item, so of an entity that only hidden documents name none is told, nor raised where one may stand. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const flagsAreSeen = (state: State, ctx: CallContext, item: C.MarkedItem): boolean =>
  itemSeen(state, ctx, item) && (item.kind !== "entity" || entitySeen(state.given.entities, ctx, item.id));
/** Whether an id is of a document that the call may see. */
export const documentSeen = (state: State, ctx: CallContext, document: string): boolean =>
  heldAndVisible(state.given.record, ctx, document as Id<string>).ok &&
  documentFacts(state.given.capturing, [document as InformationId])[0] !== null;

const written = (title: string | null | undefined): string | null => (title?.trim() ? title : null);

/** An item that the call may see, with its title, `null` for one that has none: a follow has none of its own. */
export function subjectOf(state: State, ctx: CallContext, { kind, id }: ItemRef): ItemSubject {
  let title: string | null | undefined = null;
  if (kind === "document") title = documentsRead(state, ctx, [id])[0]?.name;
  else if (kind === "entity") {
    const entity = entityOf(state.given.entities, ctx, id);
    if (entity.ok) title = entity.value.label;
  } else {
    const titled = state.markable.get(kind)?.titled(ctx, id as Id<string>);
    if (titled?.ok) title = titled.value;
  }
  return { kind, id, title: written(title) };
}
/** The documents given that the call may see, each with its name as its title. */
export const documentSubjects = (
  state: State,
  ctx: CallContext,
  documents: readonly string[],
): readonly ItemSubject[] =>
  documentsRead(state, ctx, documents).map(({ document, name }) => ({
    kind: "document",
    id: document,
    title: written(name),
  }));

const AT_ONCE = 200;
/** Every document given, as the call may see it; those it may not see are left out. */
function documentsRead(state: State, ctx: CallContext, documents: readonly string[]): readonly HeldDocument[] {
  const read: (HeldDocument | null)[] = [];
  for (let from = 0; from < documents.length; from += AT_ONCE)
    read.push(...heldDocuments(state.given.reviewing, ctx, documents.slice(from, from + AT_ONCE) as Id<string>[]));
  return read.filter((one) => one !== null);
}

// ---- what changed ----

type Derived = "by_comparison" | "by_two_looks" | "by_the_record";
/** One change of an item, and the document it is told by, where that is another than the item. */
export type Changed = {
  readonly at: Instant;
  readonly what: Exclude<C.MarkedChangedCode, Derived | "marked_changed" | "found_in_several_ways">;
  readonly by: Derived;
  readonly document: Id<string> | null;
};

/** What changed in an item after an instant, as far as the call may see, the earliest first, leaving out what
 *  `slice/following` tells the caller, or tells nobody. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export async function changesOf(
  state: State,
  ctx: CallContext,
  { kind, id }: C.MarkedItem,
  since: Instant,
): Promise<readonly Changed[]> {
  const found =
    kind === "document"
      ? await ofDocument(state, ctx, id as InformationId)
      : kind === "entity"
        ? ofEntity(state, ctx, id as EntityId)
        : kind === "follow"
          ? changesUntold(state.given.following, ctx, id as Id<string>, since).map(
              ({ at, by }): Changed => ({ at, what: "follow_changed", by, document: null }),
            )
          : (state.markable.get(kind)?.changes(ctx, id as Id<string>, since) ?? []).map(
              ({ at, what }): Changed => ({ at, what, by: "by_the_record", document: null }),
            );
  return found.filter(({ at }) => compareInstants(at, since) > 0).sort((a, b) => compareInstants(a.at, b.at));
}

/** Of a document: each time its address served another version than before, as that came into the record, a return to an
 *  earlier one among them; its source having changed with no copy held of what it changed to; and that source being
 *  gone. */
async function ofDocument(state: State, ctx: CallContext, document: InformationId): Promise<readonly Changed[]> {
  const [own] = documentsRead(state, ctx, [document]);
  if (own === undefined) return [];
  const { following, reviewing } = state.given;
  const turns = await turnsOf(state, ctx, own);
  const copies = turns
    .filter(({ from, to }) => !toldOtherwise(following, ctx, { from, to }))
    .map(
      ({ at, to }): Changed =>
        to === document
          ? { at, what: "source_changed", by: "by_comparison", document: null }
          : { at, what: "newer_copy", by: "by_comparison", document: to },
    );
  const changed: readonly Changed[] =
    own.source?.status === "modified" && turns.length === 0
      ? [{ at: own.source.at, what: "source_changed", by: "by_comparison", document: null }]
      : [];
  const versions = [...documentsRead(state, ctx, newerDocuments(reviewing)(document) ?? []), own];
  return [...copies, ...changed, ...removalsOf(state, ctx, versions)];
}

/** An address having come to serve one version in place of another, and when that came into the record. */
type Turn = { readonly from: InformationId; readonly to: InformationId; readonly at: Instant };
/** The turns of a document's address since it first served that document, as far as the call may see its versions. */
async function turnsOf(state: State, ctx: CallContext, own: HeldDocument): Promise<readonly Turn[]> {
  const { capturing, reviewing } = state.given;
  const newer = newerDocuments(reviewing);
  const { document, address } = own;
  // Most addresses have served one version, which asks no more.
  if (address === null || newer(document) === null || documentsAt(capturing, address).length < 2) return [];
  const versions: AddressVersion[] = [];
  let after: string | null = null;
  do {
    const read: PageRead<AddressVersion> = await call(state.given.ops, ctx, heldAt, {
      at: { address },
      after,
      limit: CAPTURE_PAGE_MAX,
    });
    if (!read.ok) return [];
    versions.push(...read.value.items);
    after = read.value.next;
  } while (after !== null);
  // One that a member only says was published there, and an archive's copy of an unknown day, are no version served.
  const served = versions.filter(
    (one) => one.document === document || (one.by !== "stated" && newer(one.document) !== null),
  );
  const servings = (await Promise.all(served.map((one) => servingsOf(state, ctx, one))))
    .flat()
    .sort((a, b) => compareInstants(a.served, b.served));
  const start = servings.findIndex(({ version }) => version.document === document);
  const [first, ...later] = start === -1 ? [] : servings.slice(start);
  if (first === undefined) return [];
  // A document that repeats the version served just before it is no change.
  const textOf = ({ document, repeats }: AddressVersion): InformationId => repeats ?? document;
  const turns: Turn[] = [];
  let before = first.version;
  for (const { version, at } of later) {
    if (textOf(version) === textOf(before)) continue;
    // A version that repeats the document itself is a return to it.
    const to = textOf(version) === textOf(first.version) ? document : version.document;
    turns.push({ from: before.document, to, at });
    before = version;
  }
  return turns;
}

type PageRead<T> = { readonly ok: true; readonly value: CapturePage<T> } | { readonly ok: false };
/** The ways by which a publisher's own copy comes. */
const FROM_THE_SOURCE: ReadonlySet<ObservationNoted["route"]> = new Set<ObservationNoted["route"]>([
  "publisher",
  "other_route",
  "drive",
  "direct",
  "own_browser",
]);
/** Each time a version was served at its address: when that was, and when it came into the record. */
async function servingsOf(state: State, ctx: CallContext, version: AddressVersion) {
  const { document, at: served, last } = version;
  const entered = documentFacts(state.given.capturing, [document])[0]?.entered ?? served;
  const servings = [{ version, served, at: entered }];
  // An archive's copies say when the archive took them, and what is met again says when it came here.
  if (version.by !== "publisher" || compareInstants(last, served) <= 0) return servings;
  servings.push({ version, served: last, at: last });
  let after: string | null = null;
  do {
    const read: PageRead<ObservationNoted> = await call(state.given.ops, ctx, observationsOf, {
      document,
      after,
      limit: CAPTURE_PAGE_MAX,
    });
    if (!read.ok) break;
    for (const { at, route } of read.value.items)
      if (FROM_THE_SOURCE.has(route) && compareInstants(at, served) > 0 && compareInstants(at, last) < 0)
        servings.push({ version, served: at, at });
    after = read.value.next;
  } while (after !== null);
  return servings;
}

/** Each time the source was found to be gone. One removal is written on several versions of an address, and may be by
 *  several who looked: it is one until another version came. */
function removalsOf(state: State, ctx: CallContext, versions: readonly HeldDocument[]): readonly Changed[] {
  const { following } = state.given;
  const removals = new Map<number, { at: Instant; isTold: boolean }>();
  for (const { document, source } of versions) {
    if (source?.status !== "removed") continue;
    const { at } = source;
    const come = versions.filter(({ entered }) => compareInstants(entered, at) <= 0).length;
    const other = removals.get(come);
    removals.set(come, {
      at: other !== undefined && compareInstants(other.at, at) < 0 ? other.at : at,
      isTold: other?.isTold === true || toldOtherwise(following, ctx, { from: document, to: null }),
    });
  }
  return [...removals.values()]
    .filter(({ isTold }) => !isTold)
    .map(({ at }) => ({ at, what: "source_gone", by: "by_two_looks", document: null }));
}

/** The most documents asked of an entity at first; where more name it, twice as many are asked, and so on. */
const NAMING_AT_FIRST = 500;
/** Of an entity: each document that names it, as that was read there. */
function ofEntity(state: State, ctx: CallContext, entity: EntityId): readonly Changed[] {
  const { entities } = state.given;
  let documents: readonly ConcernedDocument[] = [];
  for (let limit = NAMING_AT_FIRST, more = true; more; limit *= 2) {
    const read = strongestByDocument(entities, ctx, entity, limit);
    if (!read.ok) return [];
    ({ documents, more } = read.value);
  }
  return documents.flatMap(({ document }): readonly Changed[] => {
    const at = namedSince(state, ctx, document, entity);
    return at === null ? [] : [{ at, what: "named_in", by: "by_the_record", document }];
  });
}
/** Since when a document has named an entity: the first of what was read there that nobody reported as wrong, as long as
 *  a reading gives any of it still; `null` where none does. */
function namedSince(state: State, ctx: CallContext, document: Id<string>, entity: EntityId): Instant | null {
  const named = referencesIn(state.given.entities, ctx, document).filter(
    (one): one is Resolution => "entity" in one && one.entity === entity && one.disputed === null,
  );
  if (named.every(({ stale }) => stale !== undefined)) return null;
  return named.map(({ at }) => at).sort(compareInstants)[0] ?? null;
}
