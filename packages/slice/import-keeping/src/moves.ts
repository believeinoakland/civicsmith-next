// What a publisher did that reaches editions held here: a new edition, a withdrawal, a document deleted. Each is kept
// once, with what it said, and told of in the commit that keeps it. How an edition stands with its publisher is worked
// out from these, and from what the publisher's pages only list.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import type { DeletionGround } from "@civicsmith/slice-public-docket";
import type { LaterMissing } from "@civicsmith/slice-public-read";
import type {
  ImportId,
  MaterialTaken,
  MoveNumber,
  MoveShown,
  OnlyListed,
  PublisherMove,
  PublisherStanding,
  TakenFromEdition,
  Words,
  WordsExpunged,
} from "../contract.ts";
import { type Edition, editionRead, editionsOf } from "./editions.ts";
import { bearing } from "./gone.ts";
import { keyStanding } from "./keys.ts";
import { must } from "./outcome.ts";
import { type HeldState, runIn } from "./state.ts";
import {
  EDITION,
  FILE,
  LISTED,
  LISTED_REASON,
  LISTED_STAMP,
  MATERIAL,
  MOVE,
  MOVE_WORDS,
  PAGES,
  UNSAID_ENTRY,
} from "./tables.ts";
import { goneAs } from "./texts.ts";
import { json, jsonOrNull, numberOrNull, textOrNull, written } from "./values.ts";

/** The editions a move reaches: a new edition, every one before it; a withdrawal or a document's deletion, the one it
 *  names or every one through it. */
type Reach = { readonly first: number; readonly through: number };
/** A move that reaches every edition up to one starts here, below the first. */
const FROM_START = 0;
const reachOf = (move: MoveShown): Reach => {
  if (move.happened === "new_edition") return { first: FROM_START, through: move.edition - 1 };
  return typeof move.editions === "number"
    ? { first: move.editions, through: move.editions }
    : { first: FROM_START, through: move.editions.through };
};

/** The documents and observations of an edition, by the fingerprints it states, that something deleted by its digest
 *  was: the one of that fingerprint, or of which a file of that digest is a copy or the text (`itself`); and those that
 *  only came in it, as in an archive (`within`). */
type Stated = { readonly itself: ReadonlySet<string>; readonly within: ReadonlySet<string> };
function statedAs(state: HeldState, edition: string, deleted: string): Stated {
  const [itself, within] = [new Set([deleted]), new Set<string>()];
  for (const row of state.rows(sql`SELECT path, sha FROM ${FILE} WHERE edition = ${edition} AND sha = ${deleted}`)) {
    const path = String(row.path);
    const into = readCaseFilePath(path)?.is === "container" ? within : itself;
    for (const sha of bearing(path, deleted)) if (sha !== deleted) into.add(sha);
  }
  const stated = (among: ReadonlySet<string>) =>
    new Set(
      [...among].filter((sha) =>
        state.has(sql`SELECT 1 AS stated FROM ${MATERIAL} WHERE edition = ${edition} AND sha = ${sha}`),
      ),
    );
  return { itself: stated(itself), within: stated(within) };
}
/** Whether a move that names an edition by its number is about anything it has. */
function isAbout(state: HeldState, edition: string, move: Row): boolean {
  if (move.material === null) return true;
  const { itself, within } = statedAs(state, edition, String(move.material));
  return itself.size + within.size > 0;
}
/** The documents and observations that a publisher deleted from an edition, by the fingerprints it states, each with
 *  whether a verified entry shows it. An archive that a deleted document came in goes with it, and says nothing of what
 *  else came in that: only where its entry names nothing else is what came in it what was deleted. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function deletedFrom(
  state: HeldState,
  { id, imported }: Edition,
  taken: TakenFromEdition | null,
): ReadonlyMap<string, MaterialTaken["by"]> {
  const found = new Map<string, MaterialTaken["by"]>();
  const deleted = taken?.deleted ?? [];
  for (const { entry, material, move } of deleted) {
    const { itself, within } = statedAs(state, id, material);
    const isAlone =
      !deleted.some((one) => one.entry === entry && one.material !== material) &&
      !state.has(
        sql`SELECT 1 AS other FROM ${MOVE} WHERE imported = ${imported} AND entry = ${entry} AND material <> ${material}`,
      );
    for (const sha of itself.size > 0 || !isAlone ? itself : within)
      if (move !== null || !found.has(sha)) found.set(sha, move === null ? "listing" : "entry");
  }
  return found;
}
const reached = (state: HeldState, move: Row): readonly Edition[] =>
  state
    .rows(
      sql`SELECT * FROM ${EDITION} WHERE imported = ${move.imported ?? null} AND number BETWEEN ${move.first ?? null} AND ${move.through ?? null} ORDER BY number`,
    )
    .map(editionRead)
    .filter(({ id }) => isAbout(state, id, move));

/** Keeps a move and tells of it, with a cascade from each edition that a withdrawal or a newer edition reaches. A new
 *  edition known already is no second one: it gains the entry that announces it, with what that says where nothing did,
 *  or that its signed text shows it, which no taking back of the entry undoes. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:aef3q8 — What sets off a cascade
export function keepMove(
  state: HeldState,
  tx: Transaction,
  ctx: CallContext,
  imported: ImportId,
  move: MoveShown,
): void {
  if (isKept(state, imported, move) || (move.happened === "new_edition" && isKnown(state, tx, imported, move))) return;
  const { first, through } = reachOf(move);
  const isNew = move.happened === "new_edition";
  const material = move.happened === "document_deleted" ? move.material : null;
  const ground = move.happened === "document_deleted" ? move.ground : null;
  const [row = {}] = runIn(
    tx,
    sql`INSERT INTO ${MOVE} (imported, happened, first, number, through, entry, signed_by, seen_at, verified_by, material, ground) VALUES (${imported}, ${move.happened}, ${first}, ${isNew ? move.edition : through}, ${through}, ${move.entry}, ${move.signedBy}, ${state.instant()}, ${isNew ? move.verifiedBy : "entry"}, ${material}, ${ground}) RETURNING *`,
  );
  const n = Number(row.n) as MoveNumber;
  keepMoveWords(state, tx, imported, n, move);
  const editions = reached(state, row);
  state.tell(tx, {
    imported,
    by: null,
    happened: "publisher_moved",
    reached: editions.map(({ id }) => id),
    move: n,
    takenBack: false,
  });
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  if (move.happened === "document_deleted") return;
  for (const { id } of editions)
    must(
      cascade(state.given.record, tx, ctx, { cause: "upstream_retraction", source: id }),
      "a cascade from an edition held",
    );
}
/** Whether an entry's withdrawal or deletion is kept already, as where the entry was read twice. */
const isKept = (state: HeldState, imported: string, move: MoveShown): boolean =>
  move.happened !== "new_edition" &&
  state.has(
    sql`SELECT 1 AS kept FROM ${MOVE} WHERE imported = ${imported} AND entry = ${move.entry} AND happened = ${move.happened} AND material IS ${move.happened === "document_deleted" ? move.material : null}`,
  );
function isKnown(
  state: HeldState,
  tx: Transaction,
  imported: string,
  move: MoveShown & { readonly happened: "new_edition" },
): boolean {
  const known = state.row(
    sql`SELECT * FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${move.edition} AND (taken_back IS NULL OR verified_by = 'signed_text') ORDER BY n LIMIT 1`,
  );
  if (known === null) return false;
  const n = Number(known.n);
  if ((known.entry === null || known.taken_back !== null) && move.entry !== null) {
    if (known.entry !== null) setAsideWords(state, tx, imported, known);
    runIn(tx, sql`UPDATE ${MOVE} SET entry = ${move.entry}, taken_back = NULL WHERE n = ${n}`);
  }
  if (move.verifiedBy === "signed_text") runIn(tx, sql`UPDATE ${MOVE} SET verified_by = 'signed_text' WHERE n = ${n}`);
  keepMoveWords(state, tx, imported, n, move);
  return true;
}
/** Takes from a move what the entry taken back said of it, or that this was expunged, in whose place another entry's
 *  words come. What its signed text says stays. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function setAsideWords(state: HeldState, tx: Transaction, imported: string, { n = null, entry = null }: Row): void {
  runIn(tx, sql`DELETE FROM ${MOVE_WORDS} WHERE move = ${n} AND entry = ${entry}`);
  const gone = entryUnsaid(state, imported, Number(entry));
  if (gone !== null) runIn(tx, sql`UPDATE ${MOVE} SET gone = NULL WHERE n = ${n} AND gone = ${written(gone)}`);
}
/** Keeps what a move says, unless words of it stand or were expunged; and of an entry whose words were expunged, whether
 *  or not it was ever read, only that they were. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function keepMoveWords(state: HeldState, tx: Transaction, imported: string, n: number, move: MoveShown): void {
  const words = move.happened === "new_edition" ? move.whatChanged : move.reason;
  if (words === null) return;
  const gone = move.entry === null ? null : entryUnsaid(state, imported, move.entry);
  if (gone === null)
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${MOVE_WORDS} (move, imported, entry, words) SELECT n, imported, ${move.entry}, ${written(words)} FROM ${MOVE} WHERE n = ${n} AND gone IS NULL`,
    );
  else
    runIn(
      tx,
      sql`UPDATE ${MOVE} SET gone = ${written(gone)} WHERE n = ${n} AND gone IS NULL AND n NOT IN (SELECT move FROM ${MOVE_WORDS})`,
    );
}
/** Who expunged the words of an entry, on what ground and when; `null` where nobody did. */
export function entryUnsaid(state: HeldState, imported: string, entry: number): WordsExpunged | null {
  const row = state.row(sql`SELECT * FROM ${UNSAID_ENTRY} WHERE imported = ${imported} AND entry = ${entry}`);
  return row === null ? null : goneAs(row);
}

/** Marks the new edition an entry announced as taken back, and tells of it again. One its signed text shows stands. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function takenBackBy(state: HeldState, tx: Transaction, imported: ImportId, entry: number, by: number): void {
  const [row] = runIn(
    tx,
    sql`UPDATE ${MOVE} SET taken_back = ${by} WHERE imported = ${imported} AND entry = ${entry} AND happened = 'new_edition' AND taken_back IS NULL RETURNING *`,
  );
  if (row === undefined) return;
  state.tell(tx, {
    imported,
    by: null,
    happened: "publisher_moved",
    reached: reached(state, row).map(({ id }) => id),
    move: Number(row.n) as MoveNumber,
    takenBack: true,
  });
}

/** A move as it is told now. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export function moveRead(state: HeldState, row: Row): PublisherMove {
  const said = <T>(): T | WordsExpunged | null => {
    const words = state.row(sql`SELECT words FROM ${MOVE_WORDS} WHERE move = ${row.n ?? null}`);
    return words === null ? jsonOrNull<WordsExpunged>(row.gone) : json<T>(words.words);
  };
  const base = {
    entry: numberOrNull(row.entry),
    key: keyStanding(state, String(row.imported), String(row.signed_by) as SshPublicKey),
    seenAt: String(row.seen_at) as Instant,
  };
  const through = Number(row.through);
  const editions = Number(row.first) === FROM_START ? { through } : through;
  const reason = (): Words => {
    const words = said<string>();
    if (words === null) throw new TypeError("import-keeping: the reason of a move is neither held nor expunged");
    return words;
  };
  switch (String(row.happened) as PublisherMove["happened"]) {
    case "new_edition":
      return {
        ...base,
        happened: "new_edition",
        edition: Number(row.number),
        whatChanged: said<readonly string[]>(),
        takenBack: numberOrNull(row.taken_back),
        verifiedBy: String(row.verified_by) as "entry" | "signed_text",
      };
    case "withdrawn":
      return { ...base, happened: "withdrawn", editions, reason: reason() };
    case "document_deleted":
      return {
        ...base,
        happened: "document_deleted",
        editions,
        material: String(row.material) as Sha256Hex,
        ground: String(row.ground) as DeletionGround["is"],
        reason: reason(),
      };
  }
}
export function moveAt(state: HeldState, n: number): PublisherMove {
  const row = state.row(sql`SELECT * FROM ${MOVE} WHERE n = ${n}`);
  if (row === null) throw new TypeError("import-keeping: a move told of is not held");
  return moveRead(state, row);
}

type Reached = Pick<Edition, "id" | "imported" | "number">;
/** The moves that ever reached an edition, the oldest first. */
export const movesOn = (state: HeldState, { id, imported, number }: Reached): readonly Row[] =>
  state
    .rows(sql`SELECT * FROM ${MOVE} WHERE imported = ${imported} AND ${number} BETWEEN first AND through ORDER BY n`)
    .filter((row) => isAbout(state, id, row));
/** Whether a move stands: of a new edition taken back, only one that its signed text shows. */
export const isInForce = (row: Row): boolean => row.taken_back === null || row.verified_by === "signed_text";

/** Whether an edition is known to be published by its own signed text, which stands whatever becomes of its entry. */
export const isShownByText = (state: HeldState, imported: string, number: number): boolean =>
  state.has(
    sql`SELECT 1 AS shown FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${number} AND verified_by = 'signed_text'`,
  );
/** The editions known to be published, by their entries or their texts, and not taken back; the least first. */
export const announcedIn = (state: HeldState, imported: string): readonly number[] =>
  state
    .rows(
      sql`SELECT DISTINCT number FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND (taken_back IS NULL OR verified_by = 'signed_text') ORDER BY number`,
    )
    .map((row) => Number(row.number));
/** The newest edition a publisher's pages list past one, where neither an entry nor its own text showed it here. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export function unverifiedPast(state: HeldState, imported: string, number: number): number | null {
  const newest = Number(
    state.row(sql`SELECT max(edition) AS last FROM ${LISTED} WHERE imported = ${imported}`)?.last ?? 0,
  );
  return newest > number && !announcedIn(state, imported).includes(newest) ? newest : null;
}
/** When a case's docket was last read whole. */
export const readWhole = (state: HeldState, imported: string): Instant | null =>
  textOrNull<Instant>(state.row(sql`SELECT last_whole FROM ${PAGES} WHERE imported = ${imported}`)?.last_whole);

/** How an edition stands with its publisher, as far as its pages were read here. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export function publisherStanding(state: HeldState, edition: Edition): PublisherStanding {
  const { imported, number } = edition;
  const rows = movesOn(state, edition).filter(isInForce);
  const last = (happened: PublisherMove["happened"]) => rows.filter((row) => row.happened === happened);
  const newest = last("new_edition").reduce<Row | null>(
    (so, row) => (so === null || Number(row.number) >= Number(so.number) ? row : so),
    null,
  );
  const [withdrawn] = last("withdrawn");
  type Of<H> = PublisherMove & { readonly happened: H };
  return {
    lists: listsOf(state, edition),
    newer:
      newest === null
        ? null
        : {
            ...(moveRead(state, newest) as Of<"new_edition">),
            held: editionsOf(state, imported).some((one) => one.number === Number(newest.number)),
          },
    unverified: unverifiedPast(state, imported, number),
    withdrawn: withdrawn === undefined ? null : (moveRead(state, withdrawn) as Of<"withdrawn">),
    listed: withdrawn === undefined ? withdrawalListed(state, edition) : null,
    taken: takenFrom(state, edition, last("document_deleted")),
    laterMissing: jsonOrNull<LaterMissing>(
      state.row(sql`SELECT later_missing FROM ${PAGES} WHERE imported = ${imported}`)?.later_missing,
    ),
    readAt: readWhole(state, imported),
  };
}
function listsOf(state: HeldState, { imported, number, document }: Edition): PublisherStanding["lists"] {
  if (!state.has(sql`SELECT 1 AS listed FROM ${PAGES} WHERE imported = ${imported} AND listed_at IS NOT NULL`))
    return null;
  const row = state.row(sql`SELECT document FROM ${LISTED} WHERE imported = ${imported} AND edition = ${number}`);
  if (row === null) return "no_such_edition";
  return row.document === document ? "this_text" : "another_text";
}
/** A stamp of a page's on an edition, with the reason it gives. */
const stampsOf = (state: HeldState, { imported, number }: Reached): readonly Row[] =>
  state.rows(
    sql`SELECT s.*, r.words FROM ${LISTED_STAMP} s LEFT JOIN ${LISTED_REASON} r ON r.imported = s.imported AND r.entry = s.entry WHERE s.imported = ${imported} AND s.edition = ${number} ORDER BY s.entry, s.material`,
  );
/** The reason a page gives of an entry, or that it was expunged here. */
function reasonListed(state: HeldState, row: Row): Words {
  const words = textOrNull(row.words) ?? entryUnsaid(state, String(row.imported), Number(row.entry));
  if (words === null) throw new TypeError("import-keeping: the reason of a stamp is neither held nor expunged");
  return words;
}
function withdrawalListed(state: HeldState, edition: Edition): OnlyListed | null {
  const stamp = stampsOf(state, edition).find(({ material }) => material === WITHDRAWAL);
  return stamp === undefined ? null : { entry: Number(stamp.entry), reason: reasonListed(state, stamp) };
}
/** What stands in the place of a document in the stamp of a withdrawal. */
export const WITHDRAWAL = "";
/** The documents a publisher deleted from an edition, by the entries read here and by what its pages list beside
 *  them. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
function takenFrom(state: HeldState, edition: Edition, moves: readonly Row[]): TakenFromEdition | null {
  type Deleted = TakenFromEdition["deleted"][number];
  const read = moves.map((row): Deleted => {
    const move = moveRead(state, row) as NonNullable<Deleted["move"]>;
    return { entry: Number(row.entry), material: move.material, ground: move.ground, reason: move.reason, move };
  });
  const isRead = (row: Row) => read.some(({ entry, material }) => entry === row.entry && material === row.material);
  const listed = stampsOf(state, edition)
    .filter((row) => row.material !== WITHDRAWAL && !isRead(row))
    .map(
      (row): Deleted => ({
        entry: Number(row.entry),
        material: String(row.material) as Sha256Hex,
        ground: String(row.ground) as DeletionGround["is"],
        reason: reasonListed(state, row),
        move: null,
      }),
    );
  const deleted = [...read, ...listed].sort((a, b) => a.entry - b.entry);
  if (deleted.length === 0) return null;
  return { deleted, conclusions: "unchanged", next: nextWhole(state, edition) };
}
/** The newest edition after one that its publisher's pages list as not withdrawn and with nothing taken from it, by
 *  them or by an entry read here. An entry that deletes a document from every edition through one takes it from those
 *  alone that carried it: of one not held here, that is what the pages say. */
function nextWhole(state: HeldState, { imported, number }: Edition): number | null {
  const held = new Map(editionsOf(state, imported).map((one) => [one.number, one.id]));
  const reaches = (move: Row, listed: number): boolean => {
    if (move.happened === "withdrawn" || Number(move.first) !== FROM_START) return true;
    const id = held.get(listed);
    return id !== undefined && isAbout(state, id, move);
  };
  const listed = state.rows(
    sql`SELECT l.edition FROM ${LISTED} l WHERE l.imported = ${imported} AND l.edition > ${number}
      AND NOT EXISTS (SELECT 1 FROM ${LISTED_STAMP} s WHERE s.imported = l.imported AND s.edition = l.edition) ORDER BY l.edition DESC`,
  );
  for (const row of listed) {
    const edition = Number(row.edition);
    const moves = state.rows(
      sql`SELECT * FROM ${MOVE} WHERE imported = ${imported} AND happened <> 'new_edition' AND ${edition} BETWEEN first AND through`,
    );
    if (!moves.some((move) => reaches(move, edition))) return edition;
  }
  return null;
}

/** Does what changes what is read of a publisher's pages, and tells of each edition held that then stands otherwise with
 *  it, but in when they were read; once for them all. */
export function comparing(state: HeldState, tx: Transaction, imported: ImportId, work: () => void): void {
  const standings = () =>
    new Map(
      editionsOf(state, imported).map((edition) => {
        const { readAt: _, ...standing } = publisherStanding(state, edition);
        // The key of a move that another has since passed over is told of too.
        const keys = movesOn(state, edition).map((row) =>
          keyStanding(state, imported, String(row.signed_by) as SshPublicKey),
        );
        return [edition.id, written([standing, keys])];
      }),
    );
  const before = standings();
  work();
  const moved = [...standings()].filter(([id, now]) => before.get(id) !== now).map(([id]) => id);
  if (moved.length > 0) state.tell(tx, { imported, by: null, happened: "publisher_read", reached: moved });
}
