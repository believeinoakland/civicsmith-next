// What still holds something removed; and the consumer that hears of it and of conflicts.
import {
  arrivalsOf,
  type CaptureFeedPosition,
  documentsGone,
  type HolderTold,
  heldDocuments,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-document";
import {
  caseFileOf,
  type EditionRef,
  type EntryDay,
  editionsOf,
  movesAfter,
  type PublishedPage,
  type PublishedPosition,
  placesCarrying,
  type Stands,
  whereStands,
} from "@civicsmith/slice-publication";
import { conflictsWait, hearConflicts } from "./owed.ts";
import { caseOf, dayOf, entryAt } from "./record.ts";
import { addTo, isSession, keep, owns, PHASE, runIn, type State } from "./state.ts";
import { ARCHIVE, KEPT, STILL } from "./tables.ts";
import { accept, must } from "./values.ts";

/** What still holds something removed, told by the ground and the day alone: an edition or an entry of a case, or a
 *  document of the record with whom it is told to. `id` tells nothing. */
export type StillOpen = {
  readonly id: string;
  readonly ground: Exclude<ExpungeGround["ground"], "confidential">;
  readonly day: EntryDay;
  readonly at: Instant;
} & (
  | {
      readonly about: "published";
      readonly case: Id<"CASE">;
      readonly project: Id<string>;
      readonly of: { readonly edition: number } | { readonly entry: number };
    }
  | { readonly about: "document"; readonly document: InformationId; readonly tell: HolderTold }
);
type Told = StillOpen["ground"];
type Place = { readonly case: Id<"CASE"> } & ({ readonly edition: number } | { readonly entry: number });

/** Each edition, and each entry by its copy, that carries one of these files in public now, once. */
export function placesHolding(state: State, files: readonly Sha256Hex[]): readonly Place[] {
  const places = new Map<string, Place>();
  for (const { at } of placesCarrying(state.given.publication, files))
    for (const place of at) {
      if ("at" in place) places.set(`${place.at.case}#edition-${place.at.edition}`, { ...place.at });
      else if (place.as === "captured_copy")
        places.set(`${place.docket.case}#entry-${place.docket.entry}`, { ...place.docket });
    }
  return [...places.values()];
}
/** Whether an edition, or the copy that an entry carries, wasn't deleted since. */
function isHeld(state: State, place: Place): boolean {
  if ("entry" in place) return entryAt(state, place.case, place.entry)?.copyDeleted === null;
  const editions = editionsOf(state.given.publication, place.case);
  return editions.some(({ edition, standing }) => edition === place.edition && standing.deletedBy === null);
}
/** Which removal a row of `STILL` is of, sealed under that row's own id, which travels with it. */
const sealed = (id: string, removal: string): string => sha256(`${id}\nremoval\n${removal}`);
/** Keeps what may still hold something that was removed, in the transaction that keeps the removal: once for each
 *  removal, however often it is heard of. A later one is kept though it concerns the same place on the same ground, since
 *  whoever chose to keep that place chose it for something else. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function stillIn(
  state: State,
  tx: Transaction,
  still: { readonly places: readonly Place[]; readonly documents: readonly Id<string>[] },
  { removal, ground, day }: { readonly removal: string; readonly ground: Told; readonly day: EntryDay },
): void {
  const keepOne = (
    about: StillOpen["about"],
    one: { case_id?: string; edition?: number; entry?: number; document?: string },
  ) => {
    const { case_id = null, edition = null, entry = null, document = null } = one;
    const kept = state.rows(
      sql`SELECT id, removal FROM ${STILL} WHERE case_id IS ${case_id} AND edition IS ${edition} AND entry IS ${entry} AND document IS ${document}`,
    );
    if (kept.some((row) => row.removal === sealed(String(row.id), removal))) return;
    const [id, at] = [state.drawn(), state.instant()];
    const its = { id, removal: sealed(id, removal) };
    addTo(tx, STILL, { ...its, about, case_id, edition, entry, document, ground, day, at });
  };
  for (const { case: case_id, ...of } of still.places) keepOne("published", { case_id, ...of });
  for (const document of still.documents) keepOne("document", { document });
}

/** What stands of these now that the call may be told of, in an order that stays: what is published to the owners of its
 *  project alone, and a document to whoever sees it. */
export function stillOpen(state: State, ctx: CallContext): readonly StillOpen[] {
  const { capturing } = state.given;
  return state.rows(sql`SELECT * FROM ${STILL} ORDER BY write_order`).flatMap((row): StillOpen | readonly [] => {
    const told = { id: String(row.id), ground: row.ground as Told, day: String(row.day), at: row.at as Instant };
    if (row.about === "document") {
      const [held] = heldDocuments(capturing, ctx, [String(row.document) as Id<string>]);
      if (held === undefined || held === null || held.capture === null) return [];
      // Who is told changes, as they leave or hand it over.
      const its = holdersOf(capturing, held.capture).find(({ document }) => document === held.document);
      return its === undefined ? [] : { ...told, about: "document", ...its };
    }
    const of = caseOf(state, String(row.case_id));
    if (of === null || !isSession(ctx) || !owns(state, ctx.caller, of.project)) return [];
    const its = row.edition === null ? { entry: Number(row.entry) } : { edition: Number(row.edition) };
    if (!isHeld(state, { case: of.case, ...its })) return [];
    return { ...told, about: "published", case: of.case, project: of.project, of: its };
  });
}

// ---- what was published of a document ----

/** Each place in public that carries a file of a document, its original or the copy in its place, and the fingerprint that
 *  place states of it. */
function* carrying(
  state: State,
  document: Id<string>,
): Generator<{ readonly place: Place; readonly material: Sha256Hex; readonly file: Sha256Hex }> {
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<Stands> = whereStands(state.given.publication, document, after, 200);
    for (const { file, material, ...where } of page.items)
      if (file !== null) yield { file, material, place: "at" in where ? where.at : where.docket };
    after = page.next;
  } while (after !== null);
}
/** The archives an edition carries because something it carries whole was cut from one, each with the fingerprint of that. */
const archivesIn = (state: State, at: EditionRef) =>
  must(caseFileOf(state.given.publication, at), "the case file of an edition").manifest.files.flatMap(({ path }) => {
    const entry = readCaseFilePath(path);
    return entry?.is === "container" ? [{ material: entry.material, archive: entry.sha256 }] : [];
  });
/** Every file that the published record carries of a document, whichever copy of it, and each archive carried beside it,
 *  which holds it within. */
function filesPublished(state: State, document: Id<string>): readonly Sha256Hex[] {
  const files = new Set<Sha256Hex>();
  for (const { file, material, place } of carrying(state, document)) {
    files.add(file);
    if ("edition" in place)
      for (const its of archivesIn(state, place)) if (its.material === material) files.add(its.archive);
  }
  return [...files];
}
/** What the bytes of a document are, `null` where it is gone or has none, or the call may not see it. */
const bytesOf = (state: State, ctx: CallContext, document: InformationId): Sha256Hex | null =>
  heldDocuments(state.given.capturing, ctx, [document])[0]?.capture ?? null;

// ---- what else holds what a deletion removes ----

/** What a deletion removes for its cause: the files given or ordered, and the documents they are of. */
export type Removed = { readonly causes: readonly Sha256Hex[]; readonly of: readonly Id<string>[] };
/** What else of the team's holds that: every file marked as the cause, and every document that holds one or that one was
 *  made from. */
export type Reach = { readonly files: ReadonlySet<Sha256Hex>; readonly documents: ReadonlySet<InformationId> };
/** The one place where that is worked out, for what an owner is told before a deletion and for who is told after it. A
 *  document leads to each other that holds its bytes, the same ones or within, as an archive does; to every copy of it in
 *  public, with the archives carried beside it; and to the original it is a redacted copy of. It never leads from an
 *  archive to what else is in it. An archive that is in public only beside something else cut from it, and a document that
 *  is there only as a copy made of it, are found by their own bytes, known to a call that may see them: so without one
 *  (`null`) less is found, and never anything else. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function reachOf(state: State, ctx: CallContext | null, { causes, of }: Removed): Reach {
  const files = new Set<Sha256Hex>();
  const documents = new Set(of as readonly InformationId[]);
  const finds = (file: Sha256Hex) => {
    if (files.has(file)) return;
    files.add(file);
    for (const { document } of holdersOf(state.given.capturing, file)) documents.add(document);
  };
  causes.forEach(finds);
  // A set gives what is added to it while it is walked.
  for (const document of documents) {
    const bytes = ctx === null ? null : bytesOf(state, ctx, document);
    if (bytes !== null) finds(bytes);
    filesPublished(state, document).forEach(finds);
    for (const original of originalsOf(state, document)) documents.add(original);
  }
  return { files, documents };
}
const originalsOf = (state: State, document: InformationId): readonly InformationId[] =>
  arrivalsOf(state.given.capturing, document).flatMap(({ came, from }) =>
    came === "redacted" && from !== null ? [from] : [],
  );

const TO_TELL = "still to tell ";
/** What a deletion leaves for the consumer, which may see every document, to look for again. */
type ToTell = Removed & { readonly removal: string; readonly ground: Told; readonly day: EntryDay };
/** Keeps whom to tell of a deletion, in the transaction that keeps it: all that was found before its commit, after which
 *  the published record no longer says what the deleted stated; and what the consumer looks further for. */
export function stillAfter(
  state: State,
  tx: Transaction,
  { removal, ground, day, causes, of }: ToTell,
  found: { readonly files: readonly Sha256Hex[]; readonly documents: readonly InformationId[] },
): void {
  const { documents } = found;
  stillIn(state, tx, { places: placesHolding(state, found.files), documents }, { removal, ground, day });
  keep(tx, `${TO_TELL}${removal}`, JSON.stringify({ removal, ground, day, causes, of } satisfies ToTell));
}
const toTell = (state: State, limit: number) =>
  state.rows(
    sql`SELECT name, value FROM ${KEPT} WHERE name >= ${TO_TELL} AND name < ${"still to tell!"} LIMIT ${limit}`,
  );
function tellRest(state: State, ctx: CallContext): boolean {
  const rows = toTell(state, BATCH);
  for (const { name, value } of rows) {
    const { causes, of, ...about }: ToTell = JSON.parse(String(value));
    const { files, documents } = reachOf(state, ctx, { causes, of });
    state.transact(null, (tx) => {
      const places = [...placesHolding(state, [...files]), ...carriedAsArchive(state, [...documents])];
      stillIn(state, tx, { places, documents: [...documents] }, about);
      runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${String(name)}`);
      return accept(true);
    });
  }
  return rows.length > 0;
}

// ---- the consumer ----

const BATCH = 20;
const TOLD = "documents gone";
function goneAfter(state: State, limit: number) {
  const held = state.kept(TOLD);
  return documentsGone(state.given.capturing, held === null ? null : (Number(held) as CaptureFeedPosition), limit).gone;
}
/** Each edition that carries one of these files as the archive that something in it was cut from. */
const besideWhatWasCut = (state: State, files: readonly Sha256Hex[]): readonly Place[] =>
  placesCarrying(state.given.publication, files).flatMap(({ at }) =>
    at.flatMap((place) => ("path" in place && readCaseFilePath(place.path)?.is === "container" ? [place.at] : [])),
  );
/** Each edition, not deleted since, that carries one of these documents as such an archive, whether the document is held
 *  still or gone. */
const carriedAsArchive = (state: State, documents: readonly InformationId[]): readonly Place[] =>
  documents
    .flatMap((document) => state.rows(sql`SELECT case_id, edition FROM ${ARCHIVE} WHERE document = ${document}`))
    .map((row) => ({ case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) }))
    .filter((at) => isHeld(state, at));

const ARCHIVES = "archives carried";
const movesUnread = (state: State, limit: number) =>
  movesAfter(state.given.publication, state.kept(ARCHIVES) as PublishedPosition | null, limit).items;
/** Keeps, of each edition published since, which documents of the record are the archives it carries, while the record can
 *  still say so: once one is gone, neither its bytes nor what was cut from it tells which it was. It goes one move at a
 *  time, each in a commit of its own, and answers whether there was any. */
function keepArchives(state: State, ctx: CallContext): boolean {
  const { publication, capturing } = state.given;
  for (let n = 0; n < BATCH; n++) {
    const { items, next } = movesAfter(publication, state.kept(ARCHIVES) as PublishedPosition | null, 1);
    const [move] = items;
    if (move === undefined || next === null) return n > 0;
    state.transact(null, (tx) => {
      const at = move.happened === "published" ? { case: move.case, edition: move.edition } : null;
      if (at !== null && isHeld(state, at))
        for (const file of new Set(archivesIn(state, at).map(({ archive }) => archive)))
          for (const { document } of holdersOf(capturing, file))
            if (bytesOf(state, ctx, document) === file)
              addTo(tx, ARCHIVE, { document, case_id: at.case, edition: at.edition });
      keep(tx, ARCHIVES, next);
      return accept(true);
    });
  }
  return true;
}
/** Takes a bounded batch of capture's feed of documents expunged, and answers whether there was any. What was published of
 *  such a document, or of another that held its bytes as it went and holds them yet, an archive it was cut from among
 *  them, is told of, and so is each of these that is carried as an archive beside something else cut from it; and each
 *  place that carried the document's own bytes as it went, by whichever document they came there. On the confidential
 *  ground nothing is: what was published is public. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function hearRemovals(state: State, ctx: CallContext): boolean {
  const gone = goneAfter(state, BATCH);
  for (const { position, document, ground: on, at, stillHeld, publishedIn } of gone) {
    state.transact(null, (tx) => {
      const { ground } = on;
      if (ground !== "confidential") {
        const those = [document, ...(stillHeld ?? [])];
        const files = those.flatMap((one) => [bytesOf(state, ctx, one) ?? [], filesPublished(state, one)].flat());
        const places = [
          ...those.flatMap((one) => [...carrying(state, one)].map(({ place }) => place)),
          ...besideWhatWasCut(state, [...new Set(files)]),
          ...carriedAsArchive(state, those),
          ...(publishedIn ?? []).filter((place) => isHeld(state, place)),
        ];
        stillIn(state, tx, { places, documents: [] }, { removal: document, ground, day: dayOf(state, at) });
      }
      keep(tx, TOLD, position);
      return accept(true);
    });
  }
  return gone.length > 0;
}

export const lateConsumer = (state: State): ConsumerSpec => {
  const waits = () =>
    conflictsWait(state) ||
    movesUnread(state, 1).length > 0 ||
    goneAfter(state, 1).length > 0 ||
    toTell(state, 1).length > 0;
  return {
    name: "docket-late",
    phase: PHASE,
    wake: (now) => (waits() ? now : null),
    due: () => (waits() ? "every_firing" : null),
    holdsItself: false,
    async run(ctx) {
      const heard = hearConflicts(state);
      const kept = keepArchives(state, ctx);
      // A removal is judged by which archives are carried, so it waits until that is known of every edition.
      if (movesUnread(state, 1).length > 0) return { endedRows: true };
      const told = tellRest(state, ctx);
      return { endedRows: hearRemovals(state, ctx) || told || kept || heard };
    },
  };
};
