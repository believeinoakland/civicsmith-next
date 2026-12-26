// What was removed as nothing the team may hold, or on a court's order or a lawful demand, and where it stands yet: in
// public, once the record gave it up or it was deleted from another published place; and in the record, once it was
// deleted from what is published. The same finds what an owner is told before a deletion.
import {
  type CaptureFeedPosition,
  documentFacts,
  factsChanged,
  filesArrived,
  holdersOf,
} from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type DocketEntry,
  docketEntryAt,
  type EntryRef,
  type PublishedEntry,
  type PublishedPosition,
} from "@civicsmith/slice-public-docket";
import {
  caseFileOf,
  editionAsSigned,
  type FilePlace,
  movesAfter,
  placesCarrying,
  publishedEdition,
  whereStands,
} from "@civicsmith/slice-publication";
import { CONFLICTS_READ, conflictsToKeep } from "./conflicts.ts";
import { forget, keep, runIn, type State } from "./state.ts";
import { BROUGHT, TOLD_HELD, TOLD_PUBLISHED } from "./tables.ts";
import { accept, must } from "./values.ts";

// ---- where it stands ----

/** Something whose copies are looked for: the documents it is, whether held or not, and its files, by digest. */
export type Sought = { readonly documents: readonly Id<string>[]; readonly files: readonly Sha256Hex[] };
/** One place in public that carries a file: a path of an edition, or an entry's captured copy, whose path is empty. */
export type Carrying = {
  readonly case: Id<"CASE">;
  readonly isEntry: boolean;
  readonly number: number;
  readonly path: string;
};
const keyOf = (one: Carrying): string => `${one.case} ${one.isEntry ? "entry" : "edition"} ${one.number} ${one.path}`;

/** The digest of a document's own bytes, where it is held and has any. */
const captureOf = (state: State, document: Id<string>): readonly Sha256Hex[] => {
  const [held] = heldDocuments(state.given.reviewing, state.given.whole(), [document]);
  return held?.capture == null ? [] : [held.capture];
};
/** A document with who is told that it holds something, where it is held: who answers for the record where nobody can name
 *  its bytes. */
export function holderOf(state: State, document: Id<string>): ReturnType<typeof holdersOf> {
  const [facts] = documentFacts(state.given.capturing, [document]);
  if (facts == null) return [];
  const own = captureOf(state, document).flatMap((digest) => holdersOf(state.given.capturing, digest));
  const tell = own.find((one) => one.document === document)?.tell ?? "administrators";
  return [{ document: facts.document, tell }];
}
/** Whose sight what is found is held to: nobody's, where no call is asked for. */
type Sees = (document: Id<string>) => boolean;
const ALL: Sees = () => true;
/** Every document of the record that holds one of these files, or the bytes of one of these documents, with who is told of
 *  it: an archive one was cut from and a page one is a part of among them. For a sight given, only what that sees, by
 *  what it sees. */
export function holdersNow(state: State, { documents, files }: Sought, sees = ALL): ReturnType<typeof holdersOf> {
  const { capturing } = state.given;
  const found = new Map<string, ReturnType<typeof holdersOf>[number]>();
  const seen = documents.filter(sees);
  for (const digest of new Set([...files, ...seen.flatMap((one) => captureOf(state, one))]))
    for (const one of holdersOf(capturing, digest)) if (sees(one.document)) found.set(one.document, one);
  for (const one of seen) if (!found.has(one)) for (const held of holderOf(state, one)) found.set(one, held);
  return [...found.values()];
}
/** The documents whose own bytes are one of these files, and none that only holds one inside it. */
export const documentsOf = (state: State, files: readonly Sha256Hex[]): readonly Id<string>[] =>
  holdersNow(state, { documents: [], files })
    .map((one) => one.document)
    .filter((one) => captureOf(state, one).some((own) => files.includes(own)));
const placeOf = (at: FilePlace): readonly Carrying[] => {
  if ("deletedBy" in at) return [];
  if ("path" in at) return [{ case: at.at.case, isEntry: false, number: at.at.edition, path: at.path }];
  if ("docket" in at && at.as === "captured_copy")
    return [{ case: at.docket.case, isEntry: true, number: at.docket.entry, path: "" }];
  return [];
};
/** Every place in public that carries one of these files now, or a copy of one of these documents, or one of these as an
 *  archive beside something cut from it. For a sight given, a document it doesn't see gives no bytes to look for. */
export function carryingNow(state: State, { documents, files }: Sought, sees = ALL): readonly Carrying[] {
  const { publication } = state.given;
  const found = new Map<string, Carrying>();
  const own = [...files, ...documents.filter(sees).flatMap((one) => captureOf(state, one))];
  for (const { at } of placesCarrying(publication, [...new Set(own)]))
    for (const one of at.flatMap(placeOf)) found.set(keyOf(one), one);
  for (const document of documents) {
    let after: PublishedPosition | null = null;
    do {
      const page: ReturnType<typeof whereStands> = whereStands(publication, document, after, 200);
      for (const stands of page.items) {
        if (stands.file === null) continue;
        const [places] = placesCarrying(publication, [stands.file]);
        for (const one of (places?.at ?? []).flatMap(placeOf)) {
          const isHere =
            "at" in stands
              ? !one.isEntry && one.case === stands.at.case && one.number === stands.at.edition
              : one.isEntry && one.case === stands.docket.case && one.number === stands.docket.entry;
          if (isHere) found.set(keyOf(one), one);
        }
      }
      after = page.next;
    } while (after !== null);
  }
  return [...found.values()];
}
/** Whether a place still carries what it was told of for. */
export function isCarrying(state: State, { case: of, isEntry, number, path }: Carrying): boolean {
  if (isEntry) {
    const entry = docketEntryAt(state.given.publicDocket, of, number);
    return entry.ok && entry.value.copyDeleted === null;
  }
  const file = caseFileOf(state.given.publication, { case: of, edition: number });
  if (!file.ok || !file.value.manifest.files.some((one) => one.path === path)) return false;
  return !file.value.deleted.some((one) => one.path === path);
}

/** What a deletion took, as the entry that made it names it: the document or the archive, with the file that was carried
 *  of it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const takenBy = (state: State, { case: of, entry }: EntryRef): Sought =>
  takenFrom(state, must(docketEntryAt(state.given.publicDocket, of, entry), "the entry of a deletion").says.entry);
/** The file an entry carried as its captured copy, whether that was deleted since or not; none where it carried none. */
export function copyOf({ says }: PublishedEntry): readonly Sha256Hex[] {
  const { body } = says.entry;
  if (!("captured" in body) || body.captured?.carried !== true) return [];
  return [body.captured.copy?.copy ?? body.captured.sha256];
}
/** What a deletion takes, by the entry that says so, public or not yet. */
export function takenFrom(state: State, { case: of, edition, body }: DocketEntry): Sought {
  if (body.kind === "copy_deletion") {
    const files = copyOf(must(docketEntryAt(state.given.publicDocket, of, body.entry), "an entry"));
    const [row] = state.rows(sql`SELECT document FROM ${BROUGHT} WHERE case_id = ${of} AND entry = ${body.entry}`);
    return { documents: row === undefined ? [] : [String(row.document) as Id<string>], files };
  }
  if (body.kind !== "document_deletion") return { documents: [], files: [] };
  const { material } = body;
  const [first, last] = typeof edition === "number" ? [edition, edition] : [1, edition.through];
  const documents = new Set<Id<string>>();
  const files = new Set<Sha256Hex>();
  for (let at = first; at <= last; at += 1) {
    const signed = editionAsSigned(state.given.publication, { case: of, edition: at });
    if (!signed.ok) continue;
    for (const { sha256: stated, document, travels } of signed.value.document.materials) {
      if (stated === material) {
        documents.add(document);
        if ("copy" in travels) files.add(travels.copy);
        else if (travels.as === "whole") files.add(stated);
      } else if (travels.as === "whole" && travels.container === material) files.add(material);
    }
  }
  return { documents: [...documents], files: [...files] };
}

// ---- those told who may act on it ----

type Removal = { readonly name: string; readonly ground: string; readonly at: Instant };
function tellPublished(state: State, tx: Transaction, removal: Removal, places: readonly Carrying[]): void {
  for (const one of places) {
    const [told] = runIn(
      tx,
      sql`SELECT 1 FROM ${TOLD_PUBLISHED} WHERE removal = ${removal.name} AND case_id = ${one.case} AND is_entry = ${Number(one.isEntry)} AND number = ${one.number} AND place = ${one.path}`,
    );
    if (told !== undefined) continue;
    const edition = { case: one.case, edition: one.isEntry ? 1 : one.number };
    const { project } = must(publishedEdition(state.given.publication, edition), "an edition of a published case");
    const row = {
      removal: removal.name,
      case_id: one.case,
      is_entry: Number(one.isEntry),
      number: one.number,
      place: one.path,
      project,
      ground: removal.ground,
      at: removal.at,
    };
    must(append(tx, TOLD_PUBLISHED, row), "that a place still carries what was removed");
  }
}
const nameOfEntry = ({ case: of, entry }: EntryRef): string => `${of}#${entry}`;
/** Sees that whoever may act on it is told where what a deletion took still stands: in public, and in the record. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function tellDeletion(state: State, tx: Transaction, by: EntryRef): void {
  const taken = takenBy(state, by);
  const { publishedAt } = must(docketEntryAt(state.given.publicDocket, by.case, by.entry), "the entry of a deletion");
  const holders = holdersNow(state, taken);
  const everywhere = { files: taken.files, documents: [...taken.documents, ...holders.map((one) => one.document)] };
  const removal = { name: nameOfEntry(by), ground: "unlawful_to_hold", at: publishedAt };
  tellPublished(state, tx, removal, carryingNow(state, everywhere));
  for (const { document } of holders) {
    const [told] = runIn(
      tx,
      sql`SELECT 1 FROM ${TOLD_HELD} WHERE case_id = ${by.case} AND entry = ${by.entry} AND document = ${document}`,
    );
    if (told === undefined)
      must(
        append(tx, TOLD_HELD, { case_id: by.case, entry: by.entry, document, at: publishedAt }),
        "that a document still holds what was deleted",
      );
  }
}

// ---- the consumer ----

/** How many removals, deletions told of, moves and files a firing takes. */
const GONE = 10;
const KNOWN = 10;
const MOVES = 20;
const FILES = 200;
const GONE_TO = "late_gone";
const MOVED_TO = "late_moves";
const FILES_TO = "late_files";
const FACTS_TO = "late_facts";
const DELETIONS = "late_deletions";
const LEARNING = "late_learning";
const feedAt = (state: State, name: string): CaptureFeedPosition | null => {
  const held = state.kept(name);
  return held === null ? null : (Number(held) as unknown as CaptureFeedPosition);
};
const placeAt = (state: State): PublishedPosition | null => state.kept(MOVED_TO) as unknown as PublishedPosition | null;
/** Every deletion here that was told of, by whose entries it is known which files the record may learn of later. */
const deletionsKnown = (state: State): readonly EntryRef[] => JSON.parse(state.kept(DELETIONS) ?? "[]");

const nameOfGone = (position: CaptureFeedPosition): string => `gone-${position}`;
/** The next documents the record gave up, on a ground other than confidence, and where each stands in public. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function goneSince(state: State): boolean {
  const { gone, next } = documentsGone(state.given.withholding, feedAt(state, GONE_TO), GONE);
  const last = next ?? gone.at(-1)?.position;
  if (last === undefined || gone.length === 0) return false;
  state.transact(null, (tx) => {
    for (const { position, ground, at, publishedIn, stillHeld } of gone) {
      // Of a confidence nothing is said: what was published is public.
      if (ground.ground === "confidential") continue;
      const places = new Map<string, Carrying>();
      for (const one of publishedIn ?? []) {
        const place =
          "path" in one
            ? { case: one.case, isEntry: false, number: one.edition, path: one.path }
            : { case: one.case, isEntry: true, number: one.entry, path: "" };
        places.set(keyOf(place), place);
      }
      for (const one of carryingNow(state, { documents: stillHeld ?? [], files: [] })) places.set(keyOf(one), one);
      tellPublished(state, tx, { name: nameOfGone(position), ground: ground.ground, at }, [...places.values()]);
    }
    return accept(keep(tx, GONE_TO, last));
  });
  return true;
}
/** The next moves of the published record, for the deletions among them. */
function deletedSince(state: State): boolean {
  const { items, next } = movesAfter(state.given.publication, placeAt(state), MOVES);
  if (items.length === 0 || next === null) return false;
  state.transact(null, (tx) => {
    for (const move of items) {
      if (move.happened !== "entry_placed") continue;
      if (move.kind !== "document_deletion" && move.kind !== "copy_deletion") continue;
      const by = { case: move.case, entry: move.entry };
      tellDeletion(state, tx, by);
      const known = deletionsKnown(state).filter((one) => nameOfEntry(one) !== nameOfEntry(by));
      keep(tx, DELETIONS, JSON.stringify([...known, by]));
    }
    return accept(keep(tx, MOVED_TO, next));
  });
  return true;
}
/** The next removals told of already whose bytes documents of the record hold yet, where one of these files is such a
 *  document's own; each with every document that is known to hold them by now, an archive that one was cut from among
 *  them; and after which removal the next firing goes on, `null` once all were looked at. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
function removalsMet(state: State, came: ReadonlySet<string>, after: number | null) {
  const upTo = Number(feedAt(state, GONE_TO) ?? 0);
  const met: { readonly removal: Removal; readonly documents: readonly Id<string>[] }[] = [];
  const page = documentsGone(state.given.withholding, after as CaptureFeedPosition | null, GONE);
  for (const { position, ground, at, stillHeld } of page.gone) {
    if (Number(position) > upTo || ground.ground === "confidential") continue;
    const files = (stillHeld ?? []).flatMap((one) => captureOf(state, one));
    if (!files.some((one) => came.has(one))) continue;
    const documents = holdersNow(state, { documents: stillHeld ?? [], files }).map((one) => one.document);
    met.push({ removal: { name: nameOfGone(position), ground: ground.ground, at }, documents });
  }
  const isMore = page.gone.length > 0 && page.next !== null && Number(page.next) < upTo;
  return { met, next: isMore ? Number(page.next) : null };
}
/** How far the look at what came in has got: the last file taken in and the last change that it looks for, how many of
 *  the deletions known were looked at, and after which removal it goes on, `null` for the first. What comes in while it
 *  goes on waits for the next. */
type Learning = {
  readonly files: number | null;
  readonly facts: number | null;
  readonly known: number;
  readonly gone: number | null;
};
/** Goes on looking at the next files taken in, and the next documents seen once more: the record may learn by one that
 *  an archive, or a document, holds what was deleted here, or what it gave up. A firing looks for them in the next
 *  deletions known and, once those are done, in the next removals, however many there ever were. */
function learnedSince(state: State): boolean {
  const { files } = filesArrived(state.given.capturing, feedAt(state, FILES_TO), FILES);
  const { changed } = factsChanged(state.given.capturing, feedAt(state, FACTS_TO), FILES);
  if (files.length === 0 && changed.length === 0) return false;
  const kept = state.kept(LEARNING);
  const learning: Learning =
    kept === null
      ? { files: files.at(-1)?.position ?? null, facts: changed.at(-1)?.position ?? null, known: 0, gone: null }
      : JSON.parse(kept);
  const isIn = (position: number, last: number | null): boolean => last !== null && position <= last;
  const came = new Set<string>([
    ...files.filter((one) => isIn(one.position, learning.files)).map((one) => one.capture),
    // A file of an archive whose bytes a document held already is no file taken in, but that document seen again.
    ...changed.filter((one) => isIn(one.position, learning.facts)).flatMap((one) => captureOf(state, one.document)),
  ]);
  const known = deletionsKnown(state);
  const looked = known.slice(learning.known, learning.known + KNOWN);
  const met = looked.filter((by) => {
    const { documents, files: taken } = takenBy(state, by);
    return [...taken, ...documents.flatMap((one) => captureOf(state, one))].some((one) => came.has(one));
  });
  const upTo = learning.known + looked.length;
  const isKnownDone = upTo === known.length;
  const removals = isKnownDone ? removalsMet(state, came, learning.gone) : { met: [], next: null };
  state.transact(null, (tx) => {
    for (const by of met) tellDeletion(state, tx, by);
    for (const { removal, documents } of removals.met)
      tellPublished(state, tx, removal, carryingNow(state, { documents, files: [] }));
    if (!isKnownDone || removals.next !== null) {
      keep(tx, LEARNING, JSON.stringify({ ...learning, known: upTo, gone: removals.next }));
      return accept(true);
    }
    forget(tx, LEARNING);
    if (learning.files !== null) keep(tx, FILES_TO, learning.files);
    if (learning.facts !== null) keep(tx, FACTS_TO, learning.facts);
    return accept(true);
  });
  return true;
}
/** Keeps the next changes of the conflicts in the record. */
function conflictsSince(state: State): boolean {
  const next = conflictsToKeep(state);
  if (next === null) return false;
  state.transact(null, (tx) => accept(keep(tx, CONFLICTS_READ, next.keepIn(tx))));
  return true;
}

const isBehind = (state: State): boolean =>
  conflictsToKeep(state) !== null ||
  documentsGone(state.given.withholding, feedAt(state, GONE_TO), 1).gone.length > 0 ||
  movesAfter(state.given.publication, placeAt(state), 1).items.length > 0 ||
  filesArrived(state.given.capturing, feedAt(state, FILES_TO), 1).files.length > 0 ||
  factsChanged(state.given.capturing, feedAt(state, FACTS_TO), 1).changed.length > 0;

/** `docket-late`: keeps what changed of each conflict in the record, and sees that whoever may act on it is told where
 *  what was removed still stands. */
export const lateConsumer = (state: State): ConsumerSpec => ({
  name: "docket-late",
  // After the packages whose feeds this one reads.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => (isBehind(state) ? now : null),
  due: (now) => (isBehind(state) ? now : null),
  holdsItself: false,
  run: async () => {
    const steps = [conflictsSince, goneSince, deletedSince, learnedSince].map((step) => step(state));
    return { endedRows: steps.includes(true) };
  },
});
