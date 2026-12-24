// What a publisher did that reaches editions held here: a new edition, a withdrawal, a deletion. Each is kept once,
// with what it said, and told in the commit that keeps it to everything that rests on an edition it reaches.
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DeletionGround } from "@civicsmith/slice-public-docket";
import type { EntryKey, PublisherMove, PublisherStanding } from "../contract.ts";
import { type Edition, editionRead, editionsOf } from "./editions.ts";
import { must } from "./outcome.ts";
import { type ImportState, runIn } from "./state.ts";
import { DOCKET, EDITION, GONE_WORDS, MOVE, WORDS } from "./tables.ts";
import { keepDone, moved, tell } from "./telling.ts";
import { keepWords, wordsOfAct } from "./texts.ts";
import { json, jsonOrNull, numberOrNull, textOrNull, written } from "./values.ts";

/** The editions a move reaches: a new edition, every one before it; a withdrawal, the one it names or every one through
 *  it; a deletion, the one it names. */
type Reach = { readonly first: number; readonly through: number };
/** A move that reaches every edition up to one starts here, below the first. */
const FROM_START = 0;
const actOf = (n: number): string => `move:${n}`;

export type Moving = {
  readonly entry: number | null;
  readonly signedBy: SshPublicKey;
  readonly key: EntryKey;
} & (
  | {
      readonly happened: "new_edition";
      readonly edition: number;
      readonly whatChanged: readonly string[] | null;
      readonly verifiedBy: "entry" | "signed_text";
    }
  | {
      readonly happened: "withdrawn";
      readonly editions: number | { readonly through: number };
      readonly reason: string;
    }
  | {
      readonly happened: "deleted";
      readonly edition: number;
      readonly ground: DeletionGround["is"];
      readonly reason: string;
    }
);
const reachOf = (move: Moving): Reach => {
  if (move.happened === "new_edition") return { first: FROM_START, through: move.edition - 1 };
  if (move.happened === "deleted") return { first: move.edition, through: move.edition };
  return typeof move.editions === "number"
    ? { first: move.editions, through: move.editions }
    : { first: FROM_START, through: move.editions.through };
};

const reached = (state: ImportState, imported: string, { first, through }: Reach): readonly Edition[] =>
  state
    .rows(
      sql`SELECT * FROM ${EDITION} WHERE imported = ${imported} AND number BETWEEN ${first} AND ${through} ORDER BY number`,
    )
    .map(editionRead);

/** Keeps a move and tells of it: in the case's history, in the feed, and by a cascade from each edition it reaches. A
 *  new edition known already is no second one: it gains the entry that announces it, or that its signed text shows it,
 *  which no taking back of the entry undoes. */
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:aef3q8 — What sets off a cascade
export function keepMove(state: ImportState, tx: Transaction, ctx: CallContext, imported: string, move: Moving): void {
  if (move.happened === "new_edition") {
    const known = state.row(
      sql`SELECT n, entry FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${move.edition} AND taken_back IS NULL ORDER BY n LIMIT 1`,
    );
    if (known !== null) {
      if (known.entry === null && move.entry !== null)
        runIn(tx, sql`UPDATE ${MOVE} SET entry = ${move.entry} WHERE n = ${known.n ?? null}`);
      if (move.verifiedBy === "signed_text")
        runIn(tx, sql`UPDATE ${MOVE} SET verified_by = 'signed_text' WHERE n = ${known.n ?? null}`);
      return;
    }
  }
  const { first, through } = reachOf(move);
  const at = state.instant();
  const number = move.happened === "new_edition" ? move.edition : through;
  const verifiedBy = move.happened === "new_edition" ? move.verifiedBy : "entry";
  const ground = move.happened === "deleted" ? move.ground : null;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${MOVE} (imported, happened, first, number, through, entry, signed_by, key, seen_at, verified_by, ground) VALUES (${imported}, ${move.happened}, ${first}, ${number}, ${through}, ${move.entry}, ${move.signedBy}, ${move.key}, ${at}, ${verifiedBy}, ${ground}) RETURNING n`,
  );
  const n = Number(row?.n);
  const words = move.happened === "new_edition" ? move.whatChanged : move.reason;
  if (words !== null) keepWords(tx, imported, actOf(n), "said", written(words));
  keepDone(tx, { imported, edition: null, number: null }, { did: "publisher_moved", by: null, at, move: n });
  for (const edition of reached(state, imported, { first, through })) {
    tell(state, tx, tellingOf(edition), "publisher_moved", null, n);
    moved(tx, edition.id);
    const event = { cause: "upstream_retraction", source: edition.id } as const;
    must(cascade(state.given.record, tx, ctx, event), "a cascade from an edition held");
  }
}
export const tellingOf = ({ imported, id, number }: Edition) => ({ imported, edition: id, number });

/** Marks the new edition an entry announced as taken back, and tells of it again. One its signed text shows stands. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function takeBackMove(state: ImportState, tx: Transaction, imported: string, entry: number, by: number): void {
  const row = state.row(
    sql`SELECT * FROM ${MOVE} WHERE imported = ${imported} AND entry = ${entry} AND happened = 'new_edition' AND taken_back IS NULL`,
  );
  if (row === null) return;
  runIn(tx, sql`UPDATE ${MOVE} SET taken_back = ${by} WHERE n = ${row.n ?? null}`);
  for (const edition of reached(state, imported, { first: Number(row.first), through: Number(row.through) })) {
    tell(state, tx, tellingOf(edition), "publisher_moved", null, Number(row.n));
    moved(tx, edition.id);
  }
}

/** A move as it is told. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
export function moveRead(state: ImportState, row: Row): PublisherMove {
  const [imported, act] = [String(row.imported), actOf(Number(row.n))];
  const base = {
    entry: numberOrNull(row.entry),
    key: String(row.key) as EntryKey,
    seenAt: String(row.seen_at) as Instant,
  };
  const said = <T>() => {
    const held = wordsOfAct(state, imported, act, "said");
    return typeof held === "string" ? json<T>(held) : held;
  };
  switch (String(row.happened)) {
    case "new_edition":
      return {
        ...base,
        happened: "new_edition",
        edition: Number(row.number),
        whatChanged: isSaid(state, imported, act) ? said<readonly string[]>() : null,
        takenBack: numberOrNull(row.taken_back),
        verifiedBy: String(row.verified_by) as "entry" | "signed_text",
      };
    case "withdrawn": {
      const through = Number(row.through);
      const editions = Number(row.first) === FROM_START ? { through } : through;
      return { ...base, happened: "withdrawn", editions, reason: said<string>() };
    }
    default:
      return {
        ...base,
        happened: "deleted",
        edition: Number(row.number),
        ground: String(row.ground) as DeletionGround["is"],
        reason: said<string>(),
      };
  }
}
const isSaid = (state: ImportState, imported: string, act: string): boolean =>
  state.has(
    sql`SELECT 1 AS said FROM ${WORDS} WHERE home = ${imported} AND act = ${act} UNION ALL SELECT 1 FROM ${GONE_WORDS} WHERE home = ${imported} AND act = ${act}`,
  );
export function moveAt(state: ImportState, n: number): PublisherMove {
  const row = state.row(sql`SELECT * FROM ${MOVE} WHERE n = ${n}`);
  if (row === null) throw new TypeError("import: a move told of is not held");
  return moveRead(state, row);
}
/** The moves drawn from an entry, by what their words are kept under. */
export const movesOfEntry = (state: ImportState, imported: string, entry: number): readonly string[] =>
  state
    .rows(sql`SELECT n FROM ${MOVE} WHERE imported = ${imported} AND entry = ${entry} ORDER BY n`)
    .map((row) => actOf(Number(row.n)));
/** Those whose words came from the signed text of an edition. */
export const movesOfText = (state: ImportState, imported: string, number: number): readonly string[] =>
  state
    .rows(
      sql`SELECT n FROM ${MOVE} WHERE imported = ${imported} AND number = ${number} AND verified_by = 'signed_text' ORDER BY n`,
    )
    .map((row) => actOf(Number(row.n)));

/** The moves that reach an edition and stand, the oldest first: of a new edition taken back, only one that its signed
 *  text shows. */
const standing = (state: ImportState, { imported, number }: Pick<Edition, "imported" | "number">): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${MOVE} WHERE imported = ${imported} AND ${number} BETWEEN first AND through AND (taken_back IS NULL OR verified_by = 'signed_text') ORDER BY n`,
  );
/** The moves raised on an acceptance of an edition: those since the last that an act on it took in. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const raisedSince = (
  state: ImportState,
  edition: Pick<Edition, "imported" | "number">,
  settled: number,
): readonly { readonly n: number; readonly move: PublisherMove }[] =>
  standing(state, edition)
    .filter((row) => Number(row.n) > settled)
    .map((row) => ({ n: Number(row.n), move: moveRead(state, row) }));
export const lastMove = (state: ImportState, imported: string): number =>
  Number(state.row(sql`SELECT max(n) AS last FROM ${MOVE} WHERE imported = ${imported}`)?.last ?? 0);

/** Whether an edition is known to be published by its own signed text, which stands whatever becomes of its entry. */
export const isShownByText = (state: ImportState, imported: string, number: number): boolean =>
  state.has(
    sql`SELECT 1 AS shown FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${number} AND verified_by = 'signed_text'`,
  );
/** Whether an edition is known to be published, by its entry or its text, and was not taken back. */
export const isAnnounced = (state: ImportState, imported: string, number: number): boolean =>
  state.has(
    sql`SELECT 1 AS told FROM ${MOVE} WHERE imported = ${imported} AND happened = 'new_edition' AND number = ${number} AND (taken_back IS NULL OR verified_by = 'signed_text')`,
  );
const listsOf = (state: ImportState, imported: string): Readonly<Record<string, string>> | null =>
  jsonOrNull(state.row(sql`SELECT lists FROM ${DOCKET} WHERE imported = ${imported}`)?.lists);
/** The newest edition a publisher's pages list past one, where neither an entry nor its own text showed it here. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export function unverifiedPast(state: ImportState, imported: string, number: number): number | null {
  const newest = Math.max(0, ...Object.keys(listsOf(state, imported) ?? {}).map(Number));
  return newest > number && !isAnnounced(state, imported, newest) ? newest : null;
}

/** How an edition stands with its publisher, as far as its pages were read here. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function publisherStanding(state: ImportState, edition: Edition): PublisherStanding {
  const docket = state.row(sql`SELECT last_whole FROM ${DOCKET} WHERE imported = ${edition.imported}`);
  const lists = listsOf(state, edition.imported);
  const listed = lists?.[String(edition.number)];
  const rows = standing(state, edition);
  const last = (happened: PublisherMove["happened"]) => rows.filter((row) => row.happened === happened);
  const newest = last("new_edition").reduce<Row | null>(
    (so, row) => (so === null || Number(row.number) >= Number(so.number) ? row : so),
    null,
  );
  const [withdrawn] = last("withdrawn");
  const [deleted] = last("deleted");
  const held =
    newest === null ? false : editionsOf(state, edition.imported).some((one) => one.number === newest.number);
  type Of<H> = PublisherMove & { readonly happened: H };
  return {
    lists:
      lists === null
        ? null
        : listed === undefined
          ? "no_such_edition"
          : listed === edition.document
            ? "this_text"
            : "another_text",
    newer: newest === null ? null : { ...(moveRead(state, newest) as Of<"new_edition">), held },
    unverified: unverifiedPast(state, edition.imported, edition.number),
    withdrawn: withdrawn === undefined ? null : (moveRead(state, withdrawn) as Of<"withdrawn">),
    deleted: deleted === undefined ? null : (moveRead(state, deleted) as Of<"deleted">),
    readAt: textOrNull<Instant>(docket?.last_whole),
  };
}
