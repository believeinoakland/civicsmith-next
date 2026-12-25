// What still holds something removed as unlawful to hold, by a court's order or on a lawful demand: other published
// editions and entries, and documents of the record; which conflicts were found on a newest standing edition since it was
// signed; and which questions each edition answered. The consumer `docket-late` keeps all three from the feeds of the
// packages below.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { allocateId, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { barsOver, type EditionRef, type PublishedPosition, sameDocuments } from "@civicsmith/slice-public-docket";
import {
  caseFileOf,
  editionsNaming,
  type FilePlace,
  type Move,
  movesAfter,
  placesCarrying,
  readPosition,
} from "@civicsmith/slice-publication";
import { signedFacts } from "./cases.ts";
import { CONFLICTS, conflictsAfter, findingsOf, markedBy } from "./conflicts.ts";
import { type Cause, copyCarried, documentsHolding, everyFormOf, filesOf, type Held } from "./deleting.ts";
import { placingId, STILL_ID } from "./ids.ts";
import { must } from "./outcome.ts";
import { type DocketState, runIn, setReached } from "./state.ts";
import { CONFLICT, FINDING, PLACED, REMOVED, STILL } from "./tables.ts";
import { keyOf, textOrNull } from "./values.ts";

export type Ground = Exclude<ExpungeGround["ground"], "confidential">;

type Target =
  | { readonly case: string; readonly edition: number }
  | { readonly case: string; readonly entry: number }
  | { readonly document: string };
/** Keeps that something still holds what one removal took elsewhere, once for the two, with the files by which an edition
 *  does. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function keepStill(
  tx: Transaction,
  target: Target,
  removal: string,
  ground: Ground,
  at: Instant,
  files: readonly Sha256Hex[] = [],
): void {
  const key = JSON.stringify([target, removal]);
  const [of, edition, entry, document] =
    "document" in target
      ? [null, null, null, target.document]
      : [target.case, "edition" in target ? target.edition : null, "entry" in target ? target.entry : null, null];
  if (runIn(tx, sql`SELECT 1 AS held FROM ${STILL} WHERE still = ${key}`).length > 0) return;
  const item = must(allocateId(tx, STILL_ID, Number(at.slice(0, 4)), null), "an id for something still held");
  runIn(
    tx,
    sql`INSERT INTO ${STILL} (still, item, case_id, edition, entry, document, cause, files, ground, at) VALUES (${key}, ${item}, ${of}, ${edition}, ${entry}, ${document}, ${removal}, ${JSON.stringify(files)}, ${ground}, ${at})`,
  );
}

const targetOf = (place: FilePlace): Target =>
  "docket" in place
    ? { case: place.docket.case, entry: place.docket.entry }
    : { case: place.at.case, edition: place.at.edition };

/** Keeps what still holds the cause of a deletion just placed, elsewhere in the published record and in the team's. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function keepCause(
  state: DocketState,
  tx: Transaction,
  { placing }: { readonly placing: string },
  cause: Cause,
  ground: Ground,
  at: Instant,
): void {
  const every = keepRemoved(state, tx, placing, cause, ground, at);
  for (const document of documentsHolding(state, every)) keepStill(tx, { document }, placing, ground, at);
}

/** Keeps each edition and entry that carries one of some files, once for one removal. */
function keepCarrying(
  state: DocketState,
  tx: Transaction,
  removal: string,
  files: readonly Sha256Hex[],
  ground: Ground,
  at: Instant,
): void {
  const still = new Map<string, { readonly target: Target; readonly files: Set<Sha256Hex> }>();
  for (const { file, at: places } of placesCarrying(state.given.publication, files))
    for (const target of places.map(targetOf)) {
      const its = still.get(keyOf(target)) ?? { target, files: new Set() };
      still.set(keyOf(target), { ...its, files: its.files.add(file) });
    }
  for (const one of still.values()) keepStill(tx, one.target, removal, ground, at, [...one.files]);
}

/** Keeps what was removed, and what is published that carries it still in any form, and answers what it is in each. */
function keepRemoved(
  state: DocketState,
  tx: Transaction,
  removal: string,
  { documents, files }: Held,
  ground: Ground,
  at: Instant,
): Held {
  const every = everyFormOf(state, { documents, files });
  // An order that names an edition whole and nothing in it has no cause that others could hold.
  if (every.files.length === 0 && every.documents.length === 0) return every;
  keepCarrying(state, tx, removal, every.files, ground, at);
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (cause, documents, files, ground, at, known) VALUES (${removal}, ${JSON.stringify(documents)}, ${JSON.stringify(files)}, ${ground}, ${at}, ${JSON.stringify(every.files)}) ON CONFLICT (cause) DO NOTHING`,
  );
  return every;
}

/** Finds what holds something removed by an archive that the record has learned of since, and says whether there was any:
 *  each edition, entry and document of the record that has it is told of as the rest were. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function hearArchives(state: DocketState): boolean {
  const late = state.rows(sql`SELECT * FROM ${REMOVED} ORDER BY n`).flatMap((row) => {
    const read = (column: string): readonly Sha256Hex[] => JSON.parse(String(row[column]));
    const known = read("known");
    const documents = JSON.parse(String(row.documents)) as readonly Id<string>[];
    const { files } = sameDocuments(state.given.docket, documents, read("files"));
    const found = files.filter((file) => !known.includes(file));
    return found.length === 0 ? [] : [{ row, known, found }];
  });
  if (late.length === 0) return false;
  state.write(null, (tx) => {
    for (const { row, known, found } of late) {
      const [cause, ground, at] = [String(row.cause), String(row.ground) as Ground, String(row.at) as Instant];
      // A removal's own items name what it was found by, and may be settled: what a later file holds is another's.
      const isDeletedHere = placingId(cause) !== null;
      for (const file of found) {
        // What was let in again since, or named by an order that has ended, may stand.
        if (isDeletedHere && barsOver(state.given.docket, { documents: [], files: [file], words: [] }).length === 0)
          continue;
        keepCarrying(state, tx, `${cause} ${file}`, [file], ground, at);
        if (isDeletedHere)
          for (const document of documentsHolding(state, { documents: [], files: [file] }))
            keepStill(tx, { document }, `${cause} ${file}`, ground, at);
      }
      runIn(tx, sql`UPDATE ${REMOVED} SET known = ${JSON.stringify([...known, ...found])} WHERE cause = ${cause}`);
    }
  });
  return true;
}

export function keepFindings(
  tx: Transaction,
  { case: of, edition }: { readonly case: string; readonly edition: number },
  questions: readonly string[],
): void {
  for (const question of questions)
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${FINDING} (case_id, edition, question) VALUES (${of}, ${edition}, ${question})`,
    );
}

// ---- the feeds ----

const [GONE, PUBLISHED] = ["documents gone", "editions published"] as const;

const goneAfter = (state: DocketState, limit: number) =>
  documentsGone(state.given.withholding, asPosition(state.reached(GONE)), limit);
const asPosition = (reached: string | null): CaptureFeedPosition | null =>
  reached === null ? null : (Number(reached) as CaptureFeedPosition);

/** The moves of the published record after the position a reader of this package's reached. */
export function movesFrom(state: DocketState, reader: string, limit: number) {
  const reached = state.reached(reader);
  const after: PublishedPosition | null =
    reached === null ? null : must(readPosition({ of: "movesAfter" }, reached), "a place in what moved");
  return movesAfter(state.given.publication, after, limit);
}
export const publishedIn = (moves: readonly Move[]): readonly EditionRef[] =>
  moves.flatMap((move) => (move.happened === "published" ? [{ case: move.case, edition: move.edition }] : []));

/** The files by which an edition carries a document, none where only its words are there; `null` where it carries nothing
 *  of it, but at most its fingerprint, or it was deleted from there. */
function documentIn(state: DocketState, ref: EditionRef, document: string): readonly Sha256Hex[] | null {
  const material = signedFacts(state, ref)?.materials.find((one) => one.document === document);
  const file = caseFileOf(state.given.publication, ref);
  if (material === undefined || material.travels.as === "fingerprint" || !file.ok) return null;
  const { files, left } = filesOf(file.value, [material.sha256], signedFacts(state, ref));
  return files.length > 0 && left.length === 0 ? null : left.map((one) => one.sha256);
}
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function hearGone(state: DocketState): boolean {
  const { gone, next } = goneAfter(state, 20);
  if (gone.length === 0 || next === null) return false;
  const { publication } = state.given;
  const found = gone.flatMap(({ document, ground: { ground }, at }) => {
    // What was published is public, so on this ground there is nothing to say.
    if (ground === "confidential") return [];
    const targets: { readonly target: Target; readonly files?: readonly Sha256Hex[] }[] = [];
    for (let after: PublishedPosition | null = null; ; ) {
      const page = editionsNaming(publication, { id: document }, after, 200);
      for (const { at: ref } of page.items) {
        const files = documentIn(state, ref, document);
        if (files !== null) targets.push({ target: ref, files });
      }
      after = page.next;
      if (after === null) break;
    }
    for (const row of state.rows(
      sql`SELECT case_id, entry FROM ${PLACED} WHERE document = ${document} AND carried = 1`,
    )) {
      const [of, entry] = [String(row.case_id), Number(row.entry)];
      if (copyCarried(state, of, entry) !== null) targets.push({ target: { case: of, entry } });
    }
    return targets.map((one) => ({ ...one, document, ground, at }));
  });
  state.write(null, (tx) => {
    for (const { target, files, document, ground, at } of found) keepStill(tx, target, document, ground, at, files);
    for (const {
      document,
      ground: { ground },
      at,
    } of gone)
      if (ground !== "confidential") keepRemoved(state, tx, document, { documents: [document], files: [] }, ground, at);
    setReached(tx, GONE, next);
  });
  return true;
}
function hearConflicts(state: DocketState): boolean {
  const before = state.reached(CONFLICTS);
  const { changes, next } = conflictsAfter(state, before);
  if (next === null || String(next) === before) return false;
  const marked = markedBy(state, changes);
  state.write(null, (tx) => {
    for (const { case: of, edition, finding, candidate, at } of marked)
      runIn(
        tx,
        sql`INSERT INTO ${CONFLICT} (case_id, edition, finding, candidate, at) VALUES (${of}, ${edition}, ${finding}, ${candidate}, ${at}) ON CONFLICT (case_id, edition, finding, candidate) DO NOTHING`,
      );
    setReached(tx, CONFLICTS, next);
  });
  return true;
}
function hearPublished(state: DocketState): boolean {
  const { items, next } = movesFrom(state, PUBLISHED, 50);
  if (items.length === 0 || next === null) return false;
  const found = publishedIn(items).map((ref) => {
    const document = signedFacts(state, ref);
    return { ref, questions: document === null ? [] : findingsOf(document).map(({ inquiry }) => inquiry) };
  });
  state.write(null, (tx) => {
    for (const { ref, questions } of found) keepFindings(tx, ref, questions);
    setReached(tx, PUBLISHED, next);
  });
  return true;
}

/** The questions each published edition answered: those kept, and those of editions no consumer has read yet. */
export function questionsAnswered(state: DocketState): ReadonlyMap<string, readonly Id<"INQ">[]> {
  const found = new Map<string, Set<Id<"INQ">>>();
  const add = (ref: { readonly case: string; readonly edition: number }, question: Id<"INQ">): void => {
    const key = `${ref.case} ${ref.edition}`;
    found.set(key, (found.get(key) ?? new Set()).add(question));
  };
  for (const row of state.rows(sql`SELECT * FROM ${FINDING}`))
    add({ case: String(row.case_id), edition: Number(row.edition) }, String(row.question) as Id<"INQ">);
  for (const ref of publishedIn(movesFrom(state, PUBLISHED, 200).items)) {
    const document = signedFacts(state, ref);
    for (const { inquiry } of document === null ? [] : findingsOf(document)) add(ref, inquiry);
  }
  return new Map([...found].map(([key, questions]) => [key, [...questions]]));
}

/** What one removal left elsewhere, as it is kept. */
export type StillHeld = {
  readonly item: string;
  readonly case: string | null;
  readonly edition: number | null;
  readonly entry: number | null;
  readonly document: string | null;
  readonly files: readonly Sha256Hex[];
  readonly ground: Ground;
  readonly at: Instant;
};
export const stillHeld = (state: DocketState): readonly StillHeld[] =>
  state.rows(sql`SELECT * FROM ${STILL} ORDER BY n`).map((row) => ({
    item: String(row.item),
    case: textOrNull(row.case_id),
    edition: row.edition === null ? null : Number(row.edition),
    entry: row.entry === null ? null : Number(row.entry),
    document: textOrNull(row.document),
    files: JSON.parse(String(row.files)) as Sha256Hex[],
    ground: String(row.ground) as Ground,
    at: String(row.at) as Instant,
  }));

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function dueAt(state: DocketState): Instant | null {
  const reached = state.reached(CONFLICTS);
  const conflicts = conflictsAfter(state, reached, 1).next;
  const isWaiting =
    goneAfter(state, 1).gone.length > 0 ||
    (conflicts !== null && String(conflicts) !== reached) ||
    movesFrom(state, PUBLISHED, 1).items.length > 0;
  return isWaiting ? state.instant() : null;
}
/** The most pieces one run does before it leaves the rest to the next. */
const PIECES = 30;
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const lateConsumer = (state: DocketState): ConsumerSpec => ({
  name: "docket-late",
  phase: must(parsePhase(7), "the phase of the consumer of what is found late"),
  holdsItself: false,
  wake: () => dueAt(state),
  // Nothing says that the record has learned of an archive, and whatever teaches it leaves work, and so a firing.
  due: () =>
    dueAt(state) ?? (state.row(sql`SELECT 1 AS held FROM ${REMOVED} LIMIT 1`) === null ? null : "every_firing"),
  run: async (_ctx: CallContext) => {
    let pieces = 0;
    for (let isMore = true; isMore && pieces < PIECES; ) {
      isMore = false;
      for (const hear of [hearPublished, hearGone, hearArchives, hearConflicts])
        if (hear(state)) {
          isMore = true;
          pieces += 1;
        }
    }
    return { endedRows: pieces > 0 };
  },
});
