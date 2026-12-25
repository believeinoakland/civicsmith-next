// Keeping an edition once what came of its files is there: its rows, its files and what its text says are written in one
// commit, with what the publisher is thereby seen to have done, and it then waits to be checked. And giving one held a
// file it lacks.
import { type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { queueCheck } from "./checks.ts";
import { type Edition, editionOf, editionsOf } from "./editions.ts";
import { mayDrop } from "./files.ts";
import { keepFacts, whatChanged } from "./findings.ts";
import { isMarked, keepFiled, REMOVED, type Removed, removedAt, unmark } from "./gone.ts";
import { inHand } from "./hand.ts";
import { IMPORT_ID, IMPORTED_EDITION_ID } from "./ids.ts";
import { betterKeys, keysOf, teamOf, writeKeys } from "./keys.ts";
import { handedOver, letGo } from "./marks.ts";
import { comparing, isShownByText, keepMove } from "./moves.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type Placed, placeOf } from "./placing.ts";
import { keepPage } from "./saying.ts";
import { type HeldState, runIn } from "./state.ts";
import { EDITION, FILE, HELD, IMPORTED, MATERIAL } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

/** The year an id is drawn in. */
const yearOf = (state: HeldState): number => Number(state.instant().slice(0, 4));

/** Why a file is not here that nobody sent, as it is written. */
const NOT_SENT = written({ why: "not_sent" });

/** Where an edition goes as it was asked to, with what a refusal tells. */
export function placed(
  state: HeldState,
  coming: C.EditionComing,
  into: C.BringInto,
  isAgain: boolean,
): Outcome<Exclude<Placed, { readonly place: "none" }>, C.EditionUnplaced, C.UnplacedDetail> {
  const place = placeOf(state, coming, into, isAgain);
  if (place.place !== "none") return accept(place);
  const { why, held, given, fits } = place;
  return refuse(why, { held, given, fits });
}

type Kept = ReturnType<typeof C.keepEdition>;
/** Keeps an edition where it belongs as the transaction finds things, and has it checked. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
// canon:343836 — A write over a stale base is never silently applied
export function keepNew(state: HeldState, tx: Transaction, ctx: CallContext, of: C.EditionToKeep): Kept {
  const { act, by, manifest, manifestSha256, document, signer } = of;
  const { slug, address } = document.team;
  if (document.case !== manifest.case || document.edition !== manifest.edition || slug !== manifest.team)
    throw new TypeError("import-keeping: a manifest and a signed text of two editions");
  const coming: C.EditionComing = {
    team: slug,
    case: document.case,
    edition: document.edition,
    document: manifest.document,
    manifest: manifestSha256,
    read: { previous: document.previous, signer, keys: of.keys },
  };
  const place = placed(state, coming, of.into, of.again);
  if (!place.ok) return place;
  if (place.value.place === "held") return accept({ edition: inHand(state, place.value.edition), held: "already" });

  const at = state.instant();
  const imported = place.value.place === "into" ? place.value.imported : newCase(state, tx, coming);
  if (place.value.place === "into")
    runIn(
      tx,
      sql`UPDATE ${IMPORTED} SET latest = (SELECT max(latest) + 1 FROM ${IMPORTED}) WHERE imported = ${imported}`,
    );
  // What its pages said is kept first: it is told of the editions that stood before.
  const { keys, said } = of;
  if (keys !== null || said !== null)
    comparing(state, tx, imported, () => {
      if (keys !== null) keepRead(state, tx, imported, keys);
      if (said !== null) keepPage(state, tx, imported, said);
    });
  const id = must(allocateId(tx, IMPORTED_EDITION_ID, yearOf(state), null), "an imported edition's id");
  const { previous } = document;
  const before = previous === null ? null : written({ edition: previous.edition, document: previous.document });
  runIn(
    tx,
    sql`INSERT INTO ${EDITION} (edition, imported, number, document, manifest, title, display_name, address, bar, previous, signer, by_actor, at, came_from, act, known_at, asked, filing, filed_by) VALUES (${id}, ${imported}, ${document.edition}, ${manifest.document}, ${manifestSha256}, ${document.title}, ${manifest.displayName}, ${address}, ${document.bar === null ? null : written(document.bar)}, ${before}, ${signer}, ${by}, ${at}, ${of.from}, ${act}, ${of.since}, 0, 'held_back', ${by})`,
  );
  keepFacts(state, tx, id, document, manifest);
  keepFiles(state, tx, id, of);
  const turn = queueCheck(state, tx, id);
  state.tell(tx, { imported, by, happened: "brought_in", edition: id });
  showNewer(state, tx, ctx, imported, of);
  return accept({ edition: inHand(state, heldNow(state, id)), held: "new", turn });
}
function heldNow(state: HeldState, id: string): Edition {
  const held = editionOf(state, id);
  if (held === null) throw new TypeError("import-keeping: an edition just kept is not held");
  return held;
}
function newCase(state: HeldState, tx: Transaction, coming: C.EditionComing): C.ImportId {
  const imported = must(allocateId(tx, IMPORT_ID, yearOf(state), null), "an imported case's id");
  runIn(
    tx,
    sql`INSERT INTO ${IMPORTED} (imported, team, case_id, latest) SELECT ${imported}, ${coming.team}, ${coming.case}, coalesce(max(latest), 0) + 1 FROM ${IMPORTED}`,
  );
  return imported;
}
/** Keeps the keys a page listed, where they are to go by. Its caller tells of what then stands otherwise. */
export function keepRead(state: HeldState, tx: Transaction, imported: C.ImportId, read: C.KeysRead): void {
  const before = keysOf(state, imported);
  const now = betterKeys(before, read);
  if (now !== null && now !== before) writeKeys(tx, imported, teamOf(state, imported), now);
}

/** Writes each file the manifest lists, with those that came: the act's marks on them end, and the edition has them. A
 *  file of a document expunged meanwhile is not taken. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function keepFiles(state: HeldState, tx: Transaction, id: string, of: C.EditionToKeep): void {
  const { act, manifest, manifestSha256 } = of;
  const listed = new Set(manifest.files.map(({ path }) => path));
  const cameNot = new Map<string, string>();
  const named = new Set<Sha256Hex>([manifestSha256]);
  if (handedOver(tx, act, manifestSha256) === null)
    throw new TypeError("import-keeping: the manifest of an edition was expunged as a document");
  for (const file of of.files) {
    const isListed = listed.has(file.path);
    if (!isListed && !isOriginal(state, id, file.path)) throw new TypeError("import-keeping: a file no edition wants");
    if ("cause" in file.is) {
      cameNot.set(file.path, written(file.is.cause));
      continue;
    }
    named.add(file.is.held);
    const put = handedOver(tx, act, file.is.held);
    if (put === null || isMarked(state, file.path, file.is.held)) cameNot.set(file.path, REMOVED);
    else {
      cameNot.delete(file.path);
      take(tx, id, act, file, file.is.held, put, isListed);
    }
  }
  const held = new Set(runIn(tx, sql`SELECT path FROM ${HELD} WHERE edition = ${id}`).map((row) => String(row.path)));
  for (const [n, { path, sha256: sha, bytes, part }] of manifest.files.entries()) {
    let cause: string | null = null;
    if (!held.has(path)) cause = isMarked(state, path, sha) ? REMOVED : (cameNot.get(path) ?? NOT_SENT);
    // The edition says so of itself from then on, though a member gives the file for another.
    if (cause === REMOVED) sayRemoved(tx, id, [path], removedAt(state, path, sha));
    runIn(
      tx,
      sql`INSERT INTO ${FILE} (edition, n, path, sha, bytes, part, cause) VALUES (${id}, ${n + 1}, ${path}, ${sha}, ${bytes}, ${part}, ${cause})`,
    );
  }
  // An original that was given is no file the manifest lists.
  for (const [path, cause] of cameNot)
    if (cause === REMOVED && !listed.has(path)) sayRemoved(tx, id, [path], removedAt(state, path, path));
  letGo(state, tx, act, named);
}
/** Says of the documents and observations whose files stood at some paths of an edition that they were expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function sayRemoved(tx: Transaction, edition: string, paths: readonly string[], removed: Removed | null): void {
  if (removed === null) return;
  runIn(
    tx,
    sql`UPDATE ${MATERIAL} SET removed = ${written(removed)} WHERE edition = ${edition} AND removed IS NULL AND coalesce(path, sha) IN (SELECT value FROM json_each(${JSON.stringify(paths)}))`,
  );
}
/** Whether a path is the digest of a document or observation that the case names and does not carry. */
const isOriginal = (state: HeldState, edition: string, path: string): boolean =>
  state.has(sql`SELECT 1 AS named FROM ${MATERIAL} WHERE edition = ${edition} AND path IS NULL AND sha = ${path}`);
function take(
  tx: Transaction,
  edition: string,
  act: string,
  { path, from, by }: C.FileCome,
  sha: Sha256Hex,
  { bytes, crc }: { readonly bytes: number; readonly crc: number },
  isListed: boolean,
  document: string | null = null,
): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${HELD} (edition, path, sha, bytes, crc, got, listed, act, by_actor, document) VALUES (${edition}, ${path}, ${sha}, ${bytes}, ${crc}, ${from}, ${isListed ? 1 : 0}, ${act}, ${by}, ${document})`,
  );
}

/** Keeps that a newer edition is held here, by its signed text, where an older one is, whether or not an entry told of it
 *  already. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
function showNewer(
  state: HeldState,
  tx: Transaction,
  ctx: CallContext,
  imported: C.ImportId,
  { document }: C.EditionToKeep,
): void {
  const editions = editionsOf(state, imported);
  const least = Math.min(...editions.map(({ number }) => number));
  for (const { number, signer } of [...editions].reverse()) {
    if (number === least || signer === null || isShownByText(state, imported, number)) continue;
    keepMove(state, tx, ctx, imported, {
      happened: "new_edition",
      entry: null,
      signedBy: signer,
      edition: number,
      whatChanged: number === document.edition ? whatChanged(document) : null,
      verifiedBy: "signed_text",
    });
  }
}

// ---- giving one held what it lacks ----

type Added = Parameters<typeof C.addToEdition>[2];
/** Takes into an edition held what it lacks as it stands now, answering the check then asked for, or `null` where there
 *  was nothing: a file that is not here, or a sound one in the place of one that came altered. What is held sound
 *  stays. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function addFiles(state: HeldState, tx: Transaction, edition: Edition, added: Added): C.CheckTurn | null {
  const { id, imported } = edition;
  const { act, by, given, document } = added;
  const taken: C.FileCome[] = [];
  const named = new Set<Sha256Hex>();
  for (const file of added.files) {
    if ("cause" in file.is) continue;
    const { held } = file.is;
    named.add(held);
    const put = handedOver(tx, act, held);
    const lacking = put === null ? null : lackingAt(tx, id, file.path);
    if (put === null || lacking === null) continue;
    // Another altered one in the place of one that is altered would settle nothing, and an original is known by its
    // digest alone.
    if (held !== lacking.wanted && (lacking.now !== null || !lacking.isListed)) continue;
    if (given) unmark(tx, file.path, held);
    else if (lacking.isRemoved || isMarked(state, file.path, held)) continue;
    take(tx, id, act, file, held, put, lacking.isListed, document);
    if (lacking.now !== null) mayDrop(state, tx, [lacking.now]);
    runIn(tx, sql`UPDATE ${FILE} SET cause = NULL WHERE edition = ${id} AND path = ${file.path}`);
    runIn(tx, sql`UPDATE ${MATERIAL} SET removed = NULL WHERE edition = ${id} AND coalesce(path, sha) = ${file.path}`);
    taken.push(file);
  }
  if (taken.length === 0) return null;
  letGo(state, tx, act, named);
  if (document !== null) keepAsFiled(state, tx, id, document, taken);
  const turn = queueCheck(state, tx, id);
  state.tell(tx, { imported, by, happened: document === null ? "files_added" : "document_added", edition: id });
  return turn;
}
type Lacking = {
  readonly wanted: string;
  readonly now: string | null;
  readonly isListed: boolean;
  /** Whether it went from this very edition by an expunging. */
  readonly isRemoved: boolean;
};
/** What an edition wants at a path and does not hold sound: a file it lists, or the original of what it does not
 *  carry. */
function lackingAt(tx: Transaction, edition: string, path: string): Lacking | null {
  const [listed] = runIn(
    tx,
    sql`SELECT f.sha, f.cause, h.sha AS now FROM ${FILE} f LEFT JOIN ${HELD} h ON h.edition = f.edition AND h.path = f.path WHERE f.edition = ${edition} AND f.path = ${path}`,
  );
  if (listed !== undefined)
    return listed.now === listed.sha
      ? null
      : {
          wanted: String(listed.sha),
          now: textOrNull(listed.now),
          isListed: true,
          isRemoved: listed.cause === REMOVED,
        };
  const [original] = runIn(
    tx,
    sql`SELECT m.removed FROM ${MATERIAL} m WHERE m.edition = ${edition} AND m.path IS NULL AND m.sha = ${path} AND NOT EXISTS (SELECT 1 FROM ${HELD} h WHERE h.edition = m.edition AND h.path = m.sha)`,
  );
  return original === undefined
    ? null
    : { wanted: path, now: null, isListed: false, isRemoved: original.removed != null };
}
/** Says of the case's documents whose files a document of this team's own was that they are filed as that one; and by
 *  which bytes it is known here, so that they go with it. */
function keepAsFiled(
  state: HeldState,
  tx: Transaction,
  edition: string,
  document: string,
  taken: readonly C.FileCome[],
): void {
  const paths = JSON.stringify(taken.map(({ path }) => path));
  const filed = runIn(
    tx,
    sql`UPDATE ${MATERIAL} SET document = ${document} WHERE edition = ${edition} AND document IS NULL AND coalesce(path, sha) IN (SELECT value FROM json_each(${paths})) AND NOT EXISTS (SELECT 1 FROM ${HELD} h JOIN ${FILE} f ON f.edition = h.edition AND f.path = h.path WHERE h.edition = ${edition} AND h.path = ${MATERIAL}.path AND h.sha <> f.sha) RETURNING sha`,
  );
  const own = new Set([
    ...filed.map(({ sha }) => String(sha)),
    ...taken.flatMap(({ is }) => ("held" in is ? [is.held] : [])),
  ]);
  for (const sha of own) keepFiled(state, tx, document, sha);
}
