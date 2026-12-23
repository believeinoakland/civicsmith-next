// Keeping an edition once what came of it is there: its rows, its files and what its text says are written in one
// commit, with what the publisher is thereby seen to have done, and it is then checked.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseDocument, Manifest } from "@civicsmith/slice-case-document";
import type { MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
import type { ImportedEditionId, ImportId } from "../contract.ts";
import { type Edition, editionOf, editionsOf } from "./editions.ts";
import { mayDrop } from "./files.ts";
import { keepFacts, whatChanged } from "./findings.ts";
import { IMPORT_ID, IMPORTED_EDITION_ID } from "./ids.ts";
import { betterKeys, type KeysRead, keepKeys, keyStanding, keysOf } from "./keys.ts";
import { keepMove } from "./moves.ts";
import { must } from "./outcome.ts";
import { type ImportState, runIn } from "./state.ts";
import { CHECKING, COMING, DOCKET, EDITION, FILE, HELD, IMPORTED, MOVE, PROGRESS, SAYS, UNSAID } from "./tables.ts";
import { keepDone, moved } from "./telling.ts";
import { textOrNull, written } from "./values.ts";

/** What a page of the publisher's says beside the signed text: itself, its stake, and the editions it lists. */
export type PageSaid = {
  readonly identity: TeamIdentity;
  readonly stake: MatterStake;
  readonly address: string;
  readonly at: string;
  readonly lists: Readonly<Record<string, string>> | null;
};
export type Keeping = {
  readonly bringing: string;
  readonly by: Actor;
  /** When the bringing in began. */
  readonly since: string;
  readonly from: string | null;
  readonly manifest: Manifest;
  readonly manifestSha: Sha256Hex;
  readonly document: CaseDocument;
  readonly signer: Edition["signer"];
  readonly keys: KeysRead | null;
  readonly said: PageSaid | null;
};

/** The year an id is drawn in. */
const yearOf = (state: ImportState): number => Number(state.instant().slice(0, 4));

/** Keeps an edition in the project named, or in a new one, and has it checked. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:hps4gm — No case file is "import-only": it always carries the complete edition
export function keepEdition(
  state: ImportState,
  tx: Transaction,
  ctx: CallContext,
  place: ImportId | null,
  of: Keeping,
): Edition {
  const { document, manifest, manifestSha, by, signer } = of;
  const at = state.instant();
  const latest = Number(runIn(tx, sql`SELECT max(latest) AS last FROM ${IMPORTED}`)[0]?.last ?? 0) + 1;
  const imported: ImportId = place ?? must(allocateId(tx, IMPORT_ID, yearOf(state), null), "an imported case's id");
  if (place === null)
    runIn(
      tx,
      sql`INSERT INTO ${IMPORTED} (imported, team, case_id, latest) VALUES (${imported}, ${document.team.slug}, ${document.case}, ${latest})`,
    );
  else runIn(tx, sql`UPDATE ${IMPORTED} SET latest = ${latest} WHERE imported = ${imported}`);
  const id: ImportedEditionId = must(
    allocateId(tx, IMPORTED_EDITION_ID, yearOf(state), null),
    "an imported edition's id",
  );
  const { previous } = document;
  const before = previous === null ? null : written({ edition: previous.edition, document: previous.document });
  runIn(
    tx,
    sql`INSERT INTO ${EDITION} (edition, imported, number, document, manifest, title, display_name, address, bar, previous, signer, by_actor, at, came_from, bringing, known_at, rev, filing, filed_by) VALUES (${id}, ${imported}, ${document.edition}, ${manifest.document}, ${manifestSha}, ${document.title}, ${manifest.displayName}, ${document.team.address}, ${document.bar === null ? null : written(document.bar)}, ${before}, ${signer}, ${by}, ${at}, ${of.from}, ${of.bringing}, ${of.since}, 1, 'held_back', ${by})`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${FILE} (edition, n, path, sha, bytes, part, cause) SELECT ${id}, n, path, sha, bytes, part, CASE WHEN held IS NULL THEN coalesce(cause, ${NOT_SENT}) END FROM ${COMING} WHERE bringing = ${of.bringing} AND listed = 1`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${HELD} (edition, path, sha, bytes, crc, got, listed) SELECT ${id}, path, held, held_bytes, crc, got, listed FROM ${COMING} WHERE bringing = ${of.bringing} AND held IS NOT NULL`,
  );
  keepFacts(state, tx, id, document, manifest);
  const keys = betterKeys(keysOf(state, imported), of.keys);
  if (keys !== null) keepKeys(tx, imported, keys);
  if (of.said !== null) keepSaid(state, tx, imported, of.said);
  keepDone(tx, { imported, edition: id, number: document.edition }, { did: "brought_in", by, at });
  queueCheck(state, tx, id, of.bringing);
  showNewer(state, tx, ctx, imported, of);
  const held = editionOf(state, id);
  if (held === null) throw new TypeError("import: an edition just kept is not held");
  return held;
}
/** Why a file is not here, as it is written: it was in nothing sent, or it was expunged from here. */
export const NOT_SENT = written({ why: "not_sent" });
export const REMOVED = written({ why: "removed_here" });

/** Keeps that a newer edition is held here, by its signed text, where an older one is and nothing told of it yet. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
function showNewer(state: ImportState, tx: Transaction, ctx: CallContext, imported: ImportId, of: Keeping): void {
  const editions = editionsOf(state, imported);
  const least = Math.min(...editions.map(({ number }) => number));
  for (const { number, signer } of [...editions].reverse()) {
    if (number === least) continue;
    const isTold = state.has(
      sql`SELECT 1 AS told FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${number} AND (taken_back IS NULL OR verified_by = 'signed_text')`,
    );
    if (isTold || signer === null) continue;
    keepMove(state, tx, ctx, imported, {
      happened: "new_edition",
      entry: null,
      key: keyStanding(state, imported, of.document.team.slug, signer),
      edition: number,
      whatChanged: number === of.document.edition ? whatChanged(of.document) : null,
      verifiedBy: "signed_text",
    });
  }
}

/** Keeps what the publisher says of itself, in place of what it said before; words of it that were expunged here are
 *  not kept again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function keepSaid(
  state: ImportState,
  tx: Transaction,
  imported: string,
  { identity, stake, address, at, lists }: PageSaid,
): void {
  // A page that does not give the case's own stake says nothing against what one that does gave before.
  const before = stake === "stake_untold" ? saidStake(state, imported) : null;
  const [who, what] = [written(identity), before ?? written(stake)];
  if (!state.has(sql`SELECT 1 AS gone FROM ${UNSAID} WHERE imported = ${imported} AND words = ${saidKey(who, what)}`))
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${SAYS} (imported, identity, stake, address, read_at) VALUES (${imported}, ${who}, ${what}, ${address}, ${at})`,
    );
  if (lists !== null) keepLists(tx, imported, lists);
}
const saidStake = (state: ImportState, imported: string): string | null =>
  textOrNull(state.row(sql`SELECT stake FROM ${SAYS} WHERE imported = ${imported}`)?.stake);
export const saidKey = (identity: string, stake: string): string => sha256(`${identity}\n${stake}`);
export function keepLists(tx: Transaction, imported: string, lists: Readonly<Record<string, string>>): void {
  runIn(
    tx,
    sql`INSERT INTO ${DOCKET} (imported, lists) VALUES (${imported}, ${written(lists)}) ON CONFLICT (imported) DO UPDATE SET lists = excluded.lists`,
  );
}

/** Has an edition checked, anew where a check of it was under way: what it is made from changed. */
export function queueCheck(state: ImportState, tx: Transaction, edition: string, bringing: string | null): void {
  const now = state.now();
  runIn(tx, sql`DELETE FROM ${PROGRESS} WHERE edition = ${edition}`);
  runIn(
    tx,
    sql`INSERT INTO ${CHECKING} (edition, since, asked, tries, due, bringing) VALUES (${edition}, ${now}, 1, 0, ${now}, ${bringing}) ON CONFLICT (edition) DO UPDATE SET asked = asked + 1, tries = 0, due = excluded.due, bringing = coalesce(excluded.bringing, bringing)`,
  );
}

/** Takes into an edition held the files a bringing in has for it, each in the place of what came altered. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export function addFiles(
  state: ImportState,
  tx: Transaction,
  edition: Edition,
  bringing: string,
  by: Actor,
  did: "files_added" | "document_added",
): void {
  const replaced = runIn(
    tx,
    sql`SELECT sha FROM ${HELD} WHERE edition = ${edition.id} AND path IN (SELECT path FROM ${COMING} WHERE bringing = ${bringing} AND held IS NOT NULL)`,
  );
  mayDrop(
    state,
    tx,
    replaced.map((row) => String(row.sha)),
  );
  const brought = runIn(tx, sql`SELECT * FROM ${COMING} WHERE bringing = ${bringing} AND held IS NOT NULL`);
  for (const { path = null, held = null, held_bytes = null, crc = null, got = null, listed = null } of brought) {
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${HELD} (edition, path, sha, bytes, crc, got, listed) VALUES (${edition.id}, ${path}, ${held}, ${held_bytes}, ${crc}, ${got}, ${listed})`,
    );
    runIn(tx, sql`UPDATE ${FILE} SET cause = NULL WHERE edition = ${edition.id} AND path = ${path}`);
  }
  const { imported, id, number } = edition;
  keepDone(tx, { imported, edition: id, number }, { did, by, at: state.instant() });
  moved(tx, id);
  queueCheck(state, tx, id, bringing);
}
