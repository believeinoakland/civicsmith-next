// What each handle offers the packages above: every item is read from the state behind it, and one that writes joins the
// caller's transaction.
import { type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { outcomeOf, queueCheck } from "./checks.ts";
import { type Edition, editionOf, isGone } from "./editions.ts";
import { putMarked, readHeld } from "./files.ts";
import { fileFor } from "./filing.ts";
import {
  casesRead,
  editionRead,
  findingsRead,
  gapsRead,
  inHand,
  mustHold,
  outcomesRead,
  pageOf,
  wantedBy,
  wantedOf,
} from "./hand.ts";
import { addFiles, keepNew, placed } from "./keeping.ts";
import { keepRead, keyStanding } from "./keys.ts";
import { keepMarks, letGo } from "./marks.ts";
import { comparing, isInForce, keepMove, moveAt, moveRead, movesOn, takenBackBy } from "./moves.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { documentRead, documentsFiled, editionsFiled, materialsNamed } from "./reads.ts";
import { type Act, dropDocument, dropEdition, dropEntry, dropSaid, type NotRemoved, refusedBy } from "./removing.ts";
import { keepPage } from "./saying.ts";
import { type HeldState, readingOf, writingOf } from "./state.ts";
import { MATERIAL } from "./tables.ts";
import { idOf } from "./values.ts";

export const casesInHand: typeof C.casesInHand = (held, of) => casesRead(readingOf(held), of);
export const editionInHand: typeof C.editionInHand = (held, of) => editionRead(readingOf(held), of);
export const findingsInHand: typeof C.findingsInHand = (held, edition) => findingsRead(readingOf(held), edition);
export const gapsInHand: typeof C.gapsInHand = (held, edition, finding) => gapsRead(readingOf(held), edition, finding);
export const outcomesInHand: typeof C.outcomesInHand = (held, edition) => outcomesRead(readingOf(held), edition);
export const editionPage: typeof C.editionPage = (held, edition) => pageOf(readingOf(held), edition);

export const putCaseFile: typeof C.putCaseFile = (writing, act, sha256, bytes, resuming) =>
  putMarked(writingOf(writing), act, sha256, bytes, resuming);
export const keepCaseFiles: typeof C.keepCaseFiles = (writing, tx, act, files) => {
  const state = writingOf(writing);
  return keepMarks(state, state.joined(tx), act, files);
};
export const letGoCaseFiles: typeof C.letGoCaseFiles = (writing, tx, act, digests) => {
  const state = writingOf(writing);
  letGo(state, state.joined(tx), act, digests);
};
export const readCaseFile: typeof C.readCaseFile = (writing, sha256, offset, length) =>
  readHeld(writingOf(writing), sha256, offset, length);

export const placeOfEdition: typeof C.placeOfEdition = (held, coming, into, again) => {
  const state = readingOf(held);
  const place = placed(state, coming, into, again);
  if (!place.ok) return place;
  return accept(place.value.place === "held" ? inHand(state, place.value.edition) : null);
};
export const wantedFiles: typeof C.wantedFiles = (held, of) =>
  typeof of === "string" ? wantedOf(readingOf(held), of) : wantedBy(readingOf(held), of);
export const keepEdition: typeof C.keepEdition = (writing, tx, ctx, edition) => {
  const state = writingOf(writing);
  return keepNew(state, state.joined(tx), ctx, edition);
};
export const addToEdition: typeof C.addToEdition = (writing, tx, added) => {
  const state = writingOf(writing);
  const edition = standing(state, added.edition);
  return edition.ok ? accept(addFiles(state, state.joined(tx), edition.value, added)) : edition;
};
/** An edition that was held, or that it is expunged since. */
function standing(state: HeldState, id: C.ImportedEditionId): Judged<Edition, C.EditionExpunged> {
  const edition = editionOf(state, id);
  if (edition !== null) return accept(edition);
  if (isGone(state, id)) return refuse("edition_expunged");
  throw new TypeError("import-keeping: an edition named by its id was never held");
}

export const checkOutcome: typeof C.checkOutcome = (held, id) => {
  const state = readingOf(held);
  const edition = standing(state, id);
  return edition.ok ? accept(outcomeOf(state, edition.value)) : edition;
};
export const checkAnew: typeof C.checkAnew = (writing, tx, id) => {
  const state = writingOf(writing);
  const edition = standing(state, id);
  return edition.ok ? accept(queueCheck(state, state.joined(tx), id)) : edition;
};

export const keepKeys: typeof C.keepKeys = (writing, tx, imported, read) => {
  const state = writingOf(writing);
  const joined = state.joined(tx);
  comparing(state, joined, imported, () => keepRead(state, joined, imported, read));
};
export const keyStands: typeof C.keyStands = (held, imported, key) => keyStanding(readingOf(held), imported, key);
export const keepSaid: typeof C.keepSaid = (writing, tx, imported, said) => {
  const state = writingOf(writing);
  const joined = state.joined(tx);
  comparing(state, joined, imported, () => keepPage(state, joined, imported, said));
};
export const movesInHand: typeof C.movesInHand = (held, id) => {
  const state = readingOf(held);
  return movesOn(state, mustHold(state, id)).map((row) => ({
    number: Number(row.n) as C.MoveNumber,
    move: moveRead(state, row),
    stands: isInForce(row),
  }));
};
export const moveNumbered: typeof C.moveNumbered = (held, number) => moveAt(readingOf(held), number);
export const recordMove: typeof C.recordMove = (writing, tx, ctx, imported, move) => {
  const state = writingOf(writing);
  keepMove(state, state.joined(tx), ctx, imported, move);
};
export const takeBackMove: typeof C.takeBackMove = (writing, tx, imported, entry, by) => {
  const state = writingOf(writing);
  takenBackBy(state, state.joined(tx), imported, entry, by);
};

export const fileDocuments: typeof C.fileDocuments = (writing, tx, id, by) => {
  const state = writingOf(writing);
  return fileFor(state, state.joined(tx), mustHold(state, id), by) ? accept(true) : refuse("filed_already");
};
export const materialsInHand: typeof C.materialsInHand = (held, id, of) => {
  const state = readingOf(held);
  return materialsNamed(state, mustHold(state, id), of);
};
export const filedFrom: typeof C.filedFrom = (held, id, material) => {
  const state = readingOf(held);
  return documentsFiled(state, mustHold(state, id).id, material);
};
export const editionsWith: typeof C.editionsWith = (held, document) => {
  const state = readingOf(held);
  return editionsFiled(state, document).map((edition) => inHand(state, edition));
};
export const documentInHand: typeof C.documentInHand = (held, _ctx, at) => documentRead(readingOf(held), at);
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const importsResting: typeof C.importsResting = (held) => {
  const state = readingOf(held);
  // Every member sees an imported case, so whatever one rests on is seen by somebody outside any projects.
  return (documents) =>
    state
      .rows(
        sql`SELECT DISTINCT edition FROM ${MATERIAL} WHERE document IN (SELECT value FROM json_each(${JSON.stringify(documents)})) ORDER BY edition`,
      )
      .map((row) => idOf(row.edition));
};

/** Removes something in the caller's transaction, `null` once it is gone; or answers why nothing goes, having written
 *  nothing. */
function removing<K extends string>(
  writing: C.ImportsHeldWriter,
  tx: Transaction,
  of: { readonly ground: ExpungeGround; readonly by: Act["by"]; readonly hold: HoldAnswer },
  nothing: K,
  work: (state: HeldState, joined: Transaction, act: Act) => boolean,
): K | NotRemoved | null {
  const state = writingOf(writing);
  const refused = refusedBy(of);
  if (refused !== null) return refused;
  return work(state, state.joined(tx), { ...of, at: state.instant() }) ? null : nothing;
}
export const forgetMove: typeof C.forgetMove = (writing, tx, imported, entry, ground, by, hold) =>
  removing(writing, tx, { ground, by, hold }, "nothing_said", (state, joined, act) =>
    dropEntry(state, joined, imported, entry, act),
  );
export const forgetSaid: typeof C.forgetSaid = (writing, tx, imported, ground, by, hold) =>
  removing(writing, tx, { ground, by, hold }, "nothing_said", (state, joined, act) =>
    dropSaid(state, joined, imported, act),
  );
export const removeDocument: typeof C.removeDocument = (writing, tx, edition, material, ground, by, hold) =>
  removing(writing, tx, { ground, by, hold }, "nothing_held", (state, joined, act) =>
    dropDocument(state, joined, mustHold(state, edition), material, act),
  );
export const removeEdition: typeof C.removeEdition = (writing, tx, id, ground, by, hold) => {
  const state = writingOf(writing);
  const refused = refusedBy({ ground, hold });
  if (refused !== null) return refused;
  const [joined, edition] = [state.joined(tx), mustHold(state, id)];
  // By its key, and by being held, the others stood otherwise with their publisher.
  comparing(state, joined, edition.imported, () =>
    dropEdition(state, joined, edition, { ground, by, hold, at: state.instant() }),
  );
  return null;
};
