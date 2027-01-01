// What goes from here as a document is expunged. Rows are many, so their marks are left to `register-rows`; from the
// same commit on none of their cells is read.

import { arrivalsOf, documentFacts, holdersOf, madeFrom, tiesOf } from "@civicsmith/intake-capture";
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import {
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  joinTransaction,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { FileStanding } from "@civicsmith/slice-register-list";
import { bar, freezeAll, leaveBarring } from "./barring.ts";
import { filesCarried, forgetCarrier, isOpenly } from "./carriers.ts";
import { giveWayToMembers, letFileGo } from "./copies.ts";
import { changeFile, fileAt, filesFrom, setCutTold } from "./files.ts";
import { type Barring, ENDED, jobOf, rowOf } from "./moving.ts";
import {
  barKeyDrawn,
  bump,
  goneAs,
  moveKept,
  noteChanged,
  parsed,
  rowsIn,
  runIn,
  type State,
  tellOriginGone,
} from "./state.ts";
import { FILE, FILE_ALONE, KEPT_FILE, MEANT, PASS, PUT_BY, REMOVED, ROW, SETTLED, UNDER_HOLD } from "./tables.ts";
import { keptOfRow } from "./texts.ts";
import { jsonOf, must, there } from "./values.ts";

const AT_A_TIME = 1000;

/** Removes what is held of a document. Most documents are no register's, and nothing is held of them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetter =
  (state: State): DocumentForgetter =>
  (open, document, ground, by, hold) => {
    const tx = joinTransaction(open, state.given.store);
    if (isGivingWay(tx, document, hold)) return;
    const going = { ground, by, at: state.instant() };
    forgetKept(state, tx, document, going);
    forgetSource(state, tx, document, going);
    forgetWords(state, tx, document, going, hold);
    forgetCarrier(tx, document);
  };
type Going = Pick<Barring, "ground" | "by" | "at">;

/** Whether a member's removal of a row gives the file up in this very commit: its copy stands in its place already, and
 *  what is left is to note, for the package that keeps the holds, that it gave way under one. Every step takes a number,
 *  held or not. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function isGivingWay(tx: Transaction, document: string, hold: HoldAnswer): boolean {
  const [giving] = runIn(tx, sql`SELECT row, ground, by_actor, at FROM ${REMOVED} WHERE giving = ${document}`);
  if (giving === undefined) return false;
  const { row = null, by_actor: by = null, at = null } = giving;
  const [last] = runIn(tx, sql`SELECT coalesce(max(fed), 0) AS fed FROM ${REMOVED}`);
  const position = Number(last?.fed ?? 0) + 1;
  runIn(tx, sql`UPDATE ${REMOVED} SET fed = ${position}, giving = NULL WHERE row = ${row}`);
  if (hold.stands !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, row, over, ground, by_actor, at, hold) VALUES (${position}, ${row}, ${document}, ${parsed<ExpungeGround>(giving.ground).ground}, ${by}, ${at}, ${hold.stands === true ? "in_place" : "unknown"})`,
    );
  return true;
}

const barLater = (state: State, tx: Transaction, register: string, part: string, one: Barring): void => {
  leaveBarring(tx, jobOf(state, register, part, "bar"), register, part, one);
  noteChanged(tx, register, one.at);
  bump(tx, register, part);
};

/** The member's own redacted copy of a kept file that every member may read: the last one made, or else one of which the
 *  team held the bytes already. One that is a kept file itself has rows of its own. */
function ownCopyOf({ given: { capturing } }: State, tx: Transaction, document: string): string | null {
  const made = madeFrom(capturing, document as never).filter(({ as }) => as === "redacted");
  const held = tiesOf(capturing, [document as never]).filter(
    (tie) => tie.source === document && tie.way === "redacted",
  );
  return (
    [...held, ...made]
      .map((one) => String(one.document))
      .findLast(
        (copy) =>
          documentFacts(capturing, [copy as never])[0]?.limitedTo === null &&
          runIn(tx, sql`SELECT 1 FROM ${KEPT_FILE} WHERE document = ${copy}`).length === 0,
      ) ?? null
  );
}
/** A kept file: a member's own redacted copy takes its place, or its rows get their marks and go with it. */
function forgetKept(state: State, tx: Transaction, document: string, going: Going): void {
  const { capturing } = state.given;
  const [row] = runIn(tx, sql`SELECT * FROM ${KEPT_FILE} WHERE document = ${document}`);
  if (row === undefined) {
    if (arrivalsOf(capturing, document as never).some(({ came }) => came === "register_part"))
      forgetMeant(state, tx, document, going);
    return;
  }
  const kept = keptOfRow(row);
  const copy = ownCopyOf(state, tx, document);
  if (copy !== null) {
    giveWayToMembers(tx, kept, copy, going);
    noteChanged(tx, kept.register, going.at);
    bump(tx, kept.register, kept.part);
    return;
  }
  if (!moveKept(tx, kept.n, "expunged")) return;
  letFileGo(tx, kept.sha256);
  letFileGo(tx, kept.searched);
  // Neither its digest stays nor a name by which its derived files would.
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  runIn(tx, sql`UPDATE ${KEPT_FILE} SET sha256 = NULL, searched = NULL, redacted = NULL WHERE n = ${kept.n}`);
  barLater(state, tx, kept.register, kept.part, { ...going, kept: kept.n, file: null });
}
/** A file that was filed and is not held here yet: what was put by of it goes, and its rows get their marks, so that the
 *  reading that asks again brings none of them; and those held already are looked for no more. */
function forgetMeant(state: State, tx: Transaction, document: string, { ground, by, at }: Going): void {
  for (const meant of runIn(tx, sql`SELECT * FROM ${MEANT}`)) {
    const sha = String(meant.sha256);
    if (!holdersOf(state.given.capturing, sha as never).some((holder) => holder.document === document)) continue;
    const [reading, file] = [String(meant.reading), Number(meant.file_no)];
    const [register, part] = [String(meant.register), String(meant.part)];
    for (let line = 0; ; ) {
      const page = runIn(
        tx,
        sql`SELECT line, keep FROM ${PUT_BY} WHERE reading = ${reading} AND file_no = ${file} AND line > ${line} ORDER BY line LIMIT ${AT_A_TIME}`,
      );
      if (page.length === 0) break;
      const rows = page.map((one) =>
        parsed<{ row: string | null; known: string; compared: { stated: string } }>(one.keep),
      );
      const going = { state, tx, ctx: null, register, part, ground, by, at };
      bar(
        going,
        rows.map(({ known, compared }) => ({ known, stated: compared.stated })),
      );
      const held = rowsIn(
        (statement) => runIn(tx, statement),
        rows.map(({ row }) => row),
        (list) => sql`SELECT * FROM ${ROW} WHERE row IN (SELECT value FROM json_each(${list}))`,
      ).map(rowOf);
      freezeAll(going, held);
      if (held.length > 0) noteChanged(tx, register, at);
      line = Number(page.at(-1)?.line);
    }
    runIn(tx, sql`DELETE FROM ${PUT_BY} WHERE reading = ${reading} AND file_no = ${file}`);
    runIn(tx, sql`DELETE FROM ${MEANT} WHERE reading = ${reading} AND file_no = ${file}`);
    letFileGo(tx, sha);
    bump(tx, register, part);
  }
}

/** A document that rows were read from: the file keeps its place, its date and what it said, without the document and any
 *  words of it, and without its digests where no other document that has it is held; and the rows that stood in it come in
 *  by no later file. */
function forgetSource(state: State, tx: Transaction, document: string, going: Going): void {
  const carried = filesCarried(state, document);
  // One noted by another document, now gone, was told with its fingerprint while this one was there for all to read.
  const isOpen = documentFacts(state.given.capturing, [document as never])[0]?.limitedTo === null;
  const bare = carried.filter(({ file }) => isOpen && !isOpenly(state, file, document)).map(({ file }) => file);
  const told = runIn(
    tx,
    sql`SELECT DISTINCT register FROM ${FILE} WHERE document = ${document} OR (document IS NULL AND n IN (SELECT value FROM json_each(${jsonOf(bare)})))`,
  );
  for (const { file, isLast } of carried) if (isLast) digestsGone(state, tx, file);
  // Rows looked for no more already are told of by this alone, and state the file all the same.
  for (const { register } of told) tellOriginGone(tx, String(register), going);
  setCutTold(tx, document, false);
  for (const file of filesFrom(state, document)) {
    const { dated, standing, standingBy } = file;
    const isOwn = (one: FileStanding | null): boolean => one !== null && one.passage?.in !== "document";
    changeFile(
      tx,
      (table) =>
        sql`UPDATE ${table} SET document = NULL, inside = NULL, dated = ${jsonOf(dated.dated === "stated" ? { ...dated, words: null } : dated)}, standing = ${jsonOf(isOwn(standing) ? wordless(standing) : standing)}, standing_by = ${standingBy === null ? null : jsonOf(isOwn(standingBy) ? wordless(standingBy) : standingBy)} WHERE n = ${file.n}`,
    );
    barLater(state, tx, file.register, file.part, { ...going, kept: null, file: file.n });
  }
}
/** A mark takes the place of each digest of a file, keyed by the random number of its register. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function digestsGone(state: State, tx: Transaction, n: number): void {
  const { register, sha256 } = there(fileAt(state, n), "a file read from a document");
  if (sha256 === null) return;
  const secret = barKeyDrawn(state, tx, register);
  for (const table of [FILE, FILE_ALONE])
    for (const { same } of runIn(tx, sql`SELECT same FROM ${table} WHERE n = ${n}`))
      runIn(
        tx,
        sql`UPDATE ${table} SET same = ${goneAs(secret, "same", String(same))}, sha256 = ${goneAs(secret, "bytes", sha256)} WHERE n = ${n}`,
      );
  // How far a reading of it that stopped had come is told by a row that is held.
  runIn(
    tx,
    sql`UPDATE ${PASS} SET upto = coalesce((SELECT max(r.known) FROM ${ROW} r WHERE r.data = ${PASS}.data AND r.known <= ${PASS}.upto), '') WHERE file = ${n} AND upto <> ${ENDED}`,
  );
}
const wordless = (standing: FileStanding): FileStanding => ({ ...standing, words: null, passage: null });

/** The words that a member quoted from the document as they said how final a file is. */
function forgetWords(
  state: State,
  tx: Transaction,
  document: string,
  { ground, by }: { readonly ground: ExpungeGround; readonly by: Barring["by"] },
  hold: HoldAnswer,
): void {
  for (const { n } of runIn(tx, sql`SELECT DISTINCT file AS n FROM ${SETTLED} WHERE page = ${document}`)) {
    const file = fileAt(state, Number(n));
    if (file === null) continue;
    const { standingBy } = file;
    if (standingBy?.passage?.in === "document" && standingBy.passage.document === document)
      changeFile(
        tx,
        (table) => sql`UPDATE ${table} SET standing_by = ${jsonOf(wordless(standingBy))} WHERE n = ${file.n}`,
      );
    bump(tx, file.register, file.part);
  }
  const gone = expunge(tx, SETTLED, { page: document }, ground, by, hold);
  if (!gone.ok && gone.code !== "nothing_to_expunge") must(gone, "what members said of a file, expunged");
}
