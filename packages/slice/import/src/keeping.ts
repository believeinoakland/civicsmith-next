// Keeping an edition once what came of it is there: its rows, its files and what its text says are written in one
// commit, with what the publisher is thereby seen to have done, and it is then checked.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { Manifest } from "@civicsmith/slice-case-judging";
import type { MatterStake, TeamIdentity } from "@civicsmith/slice-public-read";
import type { ImportedEditionId, ImportId, WordsExpunged } from "../contract.ts";
import { type Edition, editionOf, editionsOf } from "./editions.ts";
import { mayDrop } from "./files.ts";
import { keepFacts, whatChanged } from "./findings.ts";
import { isMarked, unmark } from "./gone.ts";
import { IMPORT_ID, IMPORTED_EDITION_ID } from "./ids.ts";
import { betterKeys, type KeysRead, keepKeys, keyStanding, keysOf } from "./keys.ts";
import { isShownByText, keepMove } from "./moves.ts";
import { must } from "./outcome.ts";
import { type ImportState, runIn } from "./state.ts";
import { CHECKING, COMING, DOCKET, EDITION, FILE, HELD, IMPORTED, MATERIAL, PROGRESS, SAYS, UNSAID } from "./tables.ts";
import { keepDone, moved } from "./telling.ts";
import { goneAs } from "./texts.ts";
import { json, written } from "./values.ts";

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
    sql`INSERT INTO ${HELD} (edition, path, sha, bytes, crc, got, listed, bringing, by_actor) SELECT ${id}, path, held, held_bytes, crc, got, listed, bringing, by_actor FROM ${COMING} WHERE bringing = ${of.bringing} AND held IS NOT NULL`,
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

/** Keeps that a newer edition is held here, by its signed text, where an older one is, whether or not an entry told of it
 *  already. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
function showNewer(state: ImportState, tx: Transaction, ctx: CallContext, imported: ImportId, of: Keeping): void {
  const editions = editionsOf(state, imported);
  const least = Math.min(...editions.map(({ number }) => number));
  for (const { number, signer } of [...editions].reverse()) {
    if (number === least) continue;
    if (signer === null || isShownByText(state, imported, number)) continue;
    keepMove(state, tx, ctx, imported, {
      happened: "new_edition",
      entry: null,
      signedBy: signer,
      key: keyStanding(state, imported, of.document.team.slug, signer),
      edition: number,
      whatChanged: number === of.document.edition ? whatChanged(of.document) : null,
      verifiedBy: "signed_text",
    });
  }
}

/** Keeps what the publisher says of itself, in place of what it said before. Of an identity or a stake that still gives
 *  words expunged here, only that they were is kept; and where that leaves nothing, nothing is. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function keepSaid(
  state: ImportState,
  tx: Transaction,
  imported: string,
  { identity, stake, address, at, lists }: PageSaid,
): void {
  if (lists !== null) keepLists(tx, imported, lists);
  // A page that does not give the case's own stake says nothing against what one that does gave before.
  const before = state.row(sql`SELECT stake FROM ${SAYS} WHERE imported = ${imported}`)?.stake;
  const who = saidOr(state, imported, identity);
  const what = stake === "stake_untold" && before != null ? json<Said>(before) : saidOr(state, imported, stake);
  if (isUnsaid(who) && (what === "stake_untold" || isUnsaid(what)))
    runIn(tx, sql`DELETE FROM ${SAYS} WHERE imported = ${imported}`);
  else
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${SAYS} (imported, identity, stake, address, read_at) VALUES (${imported}, ${written(who)}, ${written(what)}, ${address}, ${at})`,
    );
}
type Said = TeamIdentity | MatterStake | WordsExpunged;
const isUnsaid = (said: Said): said is WordsExpunged => typeof said === "object" && "expungedBy" in said;
/** What a page says, or, where any word of it was expunged here, who did that and when. */
function saidOr(state: ImportState, imported: string, said: TeamIdentity | MatterStake): Said {
  for (const words of keysIn(said)) {
    const gone = state.row(sql`SELECT * FROM ${UNSAID} WHERE imported = ${imported} AND words = ${words}`);
    if (gone !== null) return goneAs(gone);
  }
  return said;
}
/** What an identity or a stake says, a digest for each text of the team's own in it; or one for it whole, where it has
 *  none. */
function keysIn(said: TeamIdentity | MatterStake): readonly string[] {
  const texts =
    typeof said === "string"
      ? []
      : "says" in said
        ? [said.says]
        : [
            typeof said.team === "object" ? said.team.displayName : null,
            said.domain?.host,
            said.logo?.sha256,
            said.stake?.says,
          ].filter((one) => one != null);
  return texts.length === 0 ? [sha256(`whole\n${written(said)}`)] : texts.map((one) => sha256(`words\n${one}`));
}
/** The digests by which what is held of a publisher's word is known again once it is expunged. */
export const saidKeys = (identity: Said, stake: Said): readonly string[] =>
  [identity, stake].flatMap((one) => (isUnsaid(one) || one === "stake_untold" ? [] : keysIn(one)));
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

/** Takes into an edition held what a bringing in has for it and it lacks as it stands now, answering whether there was
 *  anything: a file that is not here, or a sound one in the place of one that came altered. What is held sound stays. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export function addFiles(
  state: ImportState,
  tx: Transaction,
  edition: Edition,
  bringing: string,
  by: Actor,
  did: "files_added" | "document_added",
  /** Whether a member gave the very files for this edition, which alone brings back what was expunged. */
  isGiven: boolean,
): boolean {
  const { imported, id, number } = edition;
  const brought = runIn(
    tx,
    sql`SELECT c.*, h.sha AS now FROM ${COMING} c LEFT JOIN ${HELD} h ON h.edition = ${id} AND h.path = c.path
      WHERE c.bringing = ${bringing} AND c.held IS NOT NULL AND (h.sha IS NULL OR (h.sha <> c.sha AND c.held = c.sha))`,
  ).filter((row) => isGiven || !isMarked(state, String(row.path), String(row.held)));
  if (brought.length === 0) return false;
  for (const row of brought) {
    const { path = null, held = null, held_bytes = null, crc = null, got = null, listed = null, by_actor = null } = row;
    if (row.now !== null) mayDrop(state, tx, [String(row.now)]);
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${HELD} (edition, path, sha, bytes, crc, got, listed, bringing, by_actor) VALUES (${id}, ${path}, ${held}, ${held_bytes}, ${crc}, ${got}, ${listed}, ${bringing}, ${by_actor})`,
    );
    runIn(tx, sql`UPDATE ${FILE} SET cause = NULL WHERE edition = ${id} AND path = ${path}`);
    runIn(tx, sql`UPDATE ${MATERIAL} SET removed = 0 WHERE edition = ${id} AND path IS NULL AND sha = ${path}`);
    unmark(tx, String(path), String(held));
  }
  keepDone(tx, { imported, edition: id, number }, { did, by, at: state.instant() });
  moved(tx, id);
  queueCheck(state, tx, id, bringing);
  return true;
}
