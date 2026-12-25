// The files read of a register: which file this is, what is told of one, where each stands, and which was the better as
// it came in.
import { type When } from "@civicsmith/found-civil-time";
import { arrivalsOf, documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { World } from "./history.ts";
import { goesBy, isBetter, placesOf } from "./order.ts";
import { parsed, runIn, type State, textOrNull } from "./state.ts";
import { DATA, FILE, KEPT_FILE, LESSER, PASS, PLACED } from "./tables.ts";
import { digestOf, jsonOf } from "./values.ts";

// ---- the data a file holds ----

/** The one form of what is covered: two periods are one where their first and last days are, whatever each is called. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export const spanOf = (covers: C.FileCovers): string =>
  covers.covers === "as_it_stands" ? "as_it_stands" : `${covers.period.start}/${covers.period.end}`;
export function dataHeld(state: State, register: string, of: C.DataOf): number | null {
  const row = state.one(
    sql`SELECT data FROM ${DATA} WHERE register = ${register} AND part = ${of.part} AND span = ${spanOf(of.covers)}`,
  );
  return row === null ? null : Number(row.data);
}
/** The data, noted where it is new. */
export function dataNoted(state: State, tx: Transaction, register: string, of: C.DataOf): number {
  const held = dataHeld(state, register, of);
  if (held !== null) return held;
  const [made] = runIn(
    tx,
    sql`INSERT INTO ${DATA} (register, part, span, covers) VALUES (${register}, ${of.part}, ${spanOf(of.covers)}, ${jsonOf(of.covers)}) RETURNING data`,
  );
  return Number(made?.data);
}

// ---- a file ----

export type FileRow = {
  readonly n: number;
  readonly file: C.SourceFileId;
  readonly register: string;
  readonly part: string;
  readonly data: number;
  readonly covers: C.FileCovers;
  readonly confirmed: C.SourceFile["confirmed"];
  readonly dated: C.FileDate;
  readonly datedBy: C.FileDate | null;
  readonly standing: C.FileStanding;
  readonly standingBy: C.FileStanding | null;
  readonly why: Exclude<C.WhyLesser, string> | null;
  readonly from: C.FileReadFrom;
  readonly sha256: string;
  readonly whole: C.SourceFile["of"];
};
const orNull = <T>(value: Row[string] | undefined): T | null =>
  value === null || value === undefined ? null : parsed<T>(value);
const fileOf = (row: Row): FileRow => ({
  n: Number(row.n),
  file: String(row.file) as C.SourceFileId,
  register: String(row.register),
  part: String(row.part),
  data: Number(row.data),
  covers: parsed(row.covers),
  confirmed: orNull(row.confirmed),
  dated: parsed(row.dated),
  datedBy: orNull(row.dated_by),
  standing: parsed(row.standing),
  standingBy: orNull(row.standing_by),
  why: orNull(row.why),
  sha256: String(row.sha256),
  whole: String(row.whole) as C.SourceFile["of"],
  from: {
    document: textOrNull(row.document) as C.FileReadFrom["document"],
    arrival: textOrNull(row.arrival) as C.FileReadFrom["arrival"],
    address: textOrNull(row.address),
    came: String(row.came) as C.FileReadFrom["came"],
    at: String(row.at) as C.FileReadFrom["at"],
    changed: textOrNull(row.changed),
    inside: textOrNull(row.inside),
    bytes: Number(row.bytes),
    sha256: String(row.sha256) as C.FileReadFrom["sha256"],
    of: String(row.whole) as C.SourceFile["of"],
  },
});
export function fileAt(state: State, n: number): FileRow | null {
  const row = state.one(sql`SELECT f.*, d.covers FROM ${FILE} f JOIN ${DATA} d ON d.data = f.data WHERE f.n = ${n}`);
  return row === null ? null : fileOf(row);
}
export const filesHeld = (state: State, register: string, part: string | null): readonly FileRow[] =>
  state
    .rows(
      sql`SELECT f.*, d.covers FROM ${FILE} f JOIN ${DATA} d ON d.data = f.data WHERE f.register = ${register} AND (${part} IS NULL OR f.part = ${part}) ORDER BY f.n`,
    )
    .map(fileOf);
export const filesOf = (state: State, data: number): readonly FileRow[] =>
  state
    .rows(
      sql`SELECT f.*, d.covers FROM ${FILE} f JOIN ${DATA} d ON d.data = f.data WHERE f.data = ${data} ORDER BY f.n`,
    )
    .map(fileOf);

/** Whether this program read a file at its source itself, so that when it was given is its date. */
const isGiven = (from: Pick<C.FileReadFrom, "arrival">): boolean => from.arrival === null;
/** What tells a file among those of its part: the file within its archive and its bytes; of one this program read at its
 *  source when that gave it too; and of a document when its source last changed it. */
const sameAs = (from: C.FileReadFrom): string =>
  digestOf([from.inside, from.sha256, isGiven(from) ? ["given", from.at] : ["changed", from.changed]]);
export function fileHeld(state: State, register: string, part: string, from: C.FileReadFrom): FileRow | null {
  const row = state.one(
    sql`SELECT f.*, d.covers FROM ${FILE} f JOIN ${DATA} d ON d.data = f.data WHERE f.register = ${register} AND f.part = ${part} AND f.same = ${sameAs(from)}`,
  );
  return row === null ? null : fileOf(row);
}

export const datedNow = (file: Pick<FileRow, "dated" | "datedBy">): C.FileDate => file.datedBy ?? file.dated;
export const standingNow = (file: Pick<FileRow, "standing" | "standingBy">): C.FileStanding =>
  file.standingBy ?? file.standing;
export const dateOf = (file: Pick<FileRow, "dated" | "datedBy" | "from">): When | null =>
  goesBy(datedNow(file), isGiven(file.from) ? file.from.at : null);

// ---- where a file stands ----

/** Where the files of one data stand now, as the table has it. */
export const worldOf = (state: State, data: number): World =>
  new Map(
    state
      .rows(sql`SELECT p.file, p.place FROM ${PLACED} p JOIN ${FILE} f ON f.n = p.file WHERE f.data = ${data}`)
      .map(({ file, place }) => [Number(file), place === null ? null : Number(place)]),
  );
/** Where they would stand were these the files by which something goes. */
export const placedAs = (files: readonly Pick<FileRow, "n" | "dated" | "datedBy" | "from">[]): World =>
  placesOf(files.map((file) => ({ n: file.n, on: dateOf(file) })));
/** The files whose place another file's coming, going or date took or gave: all others keep their order. */
export const displaced = (before: World, after: World): readonly number[] =>
  [...after].flatMap(([file, place]) => {
    const was = before.get(file);
    return was !== undefined && (was === null) !== (place === null) ? [file] : [];
  });
export function writePlaces(tx: Transaction, before: World, after: World): void {
  for (const file of before.keys()) if (!after.has(file)) runIn(tx, sql`DELETE FROM ${PLACED} WHERE file = ${file}`);
  for (const [file, place] of after)
    if (before.get(file) !== place)
      runIn(
        tx,
        sql`INSERT INTO ${PLACED} (file, place) VALUES (${file}, ${place}) ON CONFLICT (file) DO UPDATE SET place = excluded.place`,
      );
}

/** Keeps which of the files of its data held now are the better, as a file comes in or is said otherwise. A file out of
 *  order has none by its date. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function judgeLesser(state: State, tx: Transaction, n: number, world: World): void {
  const all = filesOf(state, fileAt(state, n)?.data ?? 0);
  const judged = ({ n: file, ...one }: FileRow) => ({
    standing: standingNow(one).standing,
    on: world.get(file) === null ? null : dateOf(one),
  });
  const one = all.find((file) => file.n === n);
  if (one === undefined) return;
  runIn(tx, sql`DELETE FROM ${LESSER} WHERE file = ${n}`);
  for (const other of all)
    if (other.n !== n && isBetter(judged(other), judged(one)))
      runIn(tx, sql`INSERT INTO ${LESSER} (file, than) VALUES (${n}, ${other.n})`);
}

// ---- noting a file ----

/** Notes a file as it is first read, and answers its number; one held already is that one. */
export function noteFile(state: State, tx: Transaction, register: string, file: C.FileToPlace): number {
  const held = fileHeld(state, register, file.data.part, file.from);
  if (held !== null) {
    if (held.why === null && file.reason !== null)
      runIn(tx, sql`UPDATE ${FILE} SET why = ${jsonOf(file.reason)} WHERE n = ${held.n}`);
    return held.n;
  }
  const { from } = file;
  const data = dataNoted(state, tx, register, file.data);
  const isBy = file.dated.dated === "member";
  const standingBy = file.standing.by === null ? null : jsonOf(file.standing);
  const [made] = runIn(
    tx,
    sql`INSERT INTO ${FILE} (file, register, part, same, data, confirmed, dated, dated_by, standing, standing_by, why, came, at, address, changed, document, arrival, inside, bytes, sha256, whole)
      VALUES (${`file_${state.drawn().slice(0, 24)}`}, ${register}, ${file.data.part}, ${sameAs(from)}, ${data}, ${file.confirmed === null ? null : jsonOf(file.confirmed)},
        ${jsonOf(isBy ? readDate(from) : file.dated)}, ${isBy ? jsonOf(file.dated) : null},
        ${standingBy === null ? jsonOf(file.standing) : UNDETERMINED}, ${standingBy}, ${file.reason === null ? null : jsonOf(file.reason)},
        ${from.came}, ${from.at}, ${from.address}, ${from.changed}, ${from.document}, ${from.arrival}, ${from.inside}, ${from.bytes}, ${from.sha256}, ${from.of}) RETURNING n`,
  );
  return Number(made?.n);
}
const UNDETERMINED = jsonOf({ standing: "undetermined", words: null, passage: null, by: null });
/** The date of a file that a member dated before it was first noted, as it would be without their word: what is known of
 *  where it came from. */
const readDate = ({ arrival, at }: C.FileReadFrom): C.FileDate =>
  arrival === null ? { dated: "served", on: at } : { dated: "undetermined" };

// ---- what is told of a file ----

/** Whether a file is told to a call: something goes by it; or the call sees a reading of it, being the last of an
 *  import it sees, or one of an import that every member may see now. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function isTold(state: State, ctx: CallContext, file: FileRow, places: World): boolean {
  if (places.has(file.n)) return true;
  const readings = state
    .rows(sql`SELECT reading FROM ${PASS} WHERE file = ${file.n}`)
    .map(({ reading }) => String(reading));
  const seen = new Set(state.importsSeen(ctx, file.register).map(({ last }) => last?.reading as string | undefined));
  return readings.some((reading) => seen.has(reading) || state.askedOf(reading, file.sha256)?.open === true);
}

type Known = Pick<
  FileRow,
  "covers" | "part" | "confirmed" | "dated" | "datedBy" | "standing" | "standingBy" | "from" | "whole"
>;
/** The words and the page of a standing, and the words of a date, go with the document that has them. */
const without = (standing: C.FileStanding): C.FileStanding => ({ ...standing, words: null, passage: null });

/** The one place that says what a file is and where it came from. Its address is asked of capture for a document, as it
 *  stands there now; and its own words go once that document is expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function toldOf(state: State, known: Known, told: Pick<C.SourceFile, "file" | "order" | "why">): C.SourceFile {
  const { from } = known;
  const isDocument = from.arrival !== null;
  const facts = from.document === null ? null : (documentFacts(state.given.capturing, [from.document])[0] ?? null);
  const address = isDocument ? (facts?.address ?? null) : from.address;
  const isGone = isDocument && facts === null;
  const [dated, standing] = [datedNow(known), standingNow(known)];
  const page = standing.passage?.in === "document" ? standing.passage.document : null;
  const isPageGone = page !== null && documentFacts(state.given.capturing, [page as Id<string>])[0] === null;
  return {
    file: told.file,
    data: { part: known.part, covers: known.covers },
    confirmed: known.confirmed,
    dated: isGone && dated.dated === "stated" ? { ...dated, words: null } : dated,
    standing: isPageGone || (isGone && page === null) ? without(standing) : standing,
    order: told.order,
    why: told.why,
    origin:
      from.came === "served"
        ? { came: "served", address, at: from.at, changed: from.changed }
        : { came: "given", at: from.at, published: address },
    document: isGone ? null : from.document,
    inside: from.inside,
    bytes: from.bytes,
    sha256: from.sha256,
    of: known.whole,
  };
}
export function orderIn(places: World, n: number): C.FileOrder | null {
  const place = places.get(n);
  if (place === undefined) return null;
  if (place === null) return "out_of_order";
  return [...places.values()].some((other) => other !== null && other > place) ? "earlier" : "last";
}
/** Why a file came in beside a better one: the reason, or that none was given where one that every member may know was
 *  the better. */
function whyOf(state: State, file: FileRow): C.WhyLesser {
  if (file.why !== null) return file.why;
  const better = state.one(
    sql`SELECT 1 AS held FROM ${LESSER} l JOIN ${PLACED} p ON p.file = l.than WHERE l.file = ${file.n} LIMIT 1`,
  );
  return better === null ? "none_needed" : "none_given";
}
export const tellFile = (state: State, file: FileRow, places: World): C.SourceFile =>
  toldOf(state, file, { file: file.file, order: orderIn(places, file.n), why: whyOf(state, file) });
export const nameFile = (told: C.SourceFile): C.FileNamed => ({
  file: told.file,
  dated: told.dated,
  origin: told.origin,
});

export const documentsLimited = (state: State, document: string): boolean | null => {
  const facts = documentFacts(state.given.capturing, [document as Id<string>])[0] ?? null;
  return facts === null ? null : facts.limitedTo !== null;
};

/** A file as a reading knows it, as members are told it now: as it is held, or, before it is, as it would be, by an id
 *  that names no file yet. Two registers may have read one document as a part of one name; of these the last is told. */
export function sourceOf(state: State, file: C.FileToPlace): C.SourceFile {
  const same = sameAs(file.from);
  const row = state.one(
    sql`SELECT n FROM ${FILE} WHERE part = ${file.data.part} AND same = ${same} ORDER BY n DESC LIMIT 1`,
  );
  const held = row === null ? null : fileAt(state, Number(row.n));
  if (held !== null) return tellFile(state, held, worldOf(state, held.data));
  const known = {
    part: file.data.part,
    covers: file.data.covers,
    confirmed: file.confirmed,
    dated: file.dated,
    datedBy: null,
    standing: file.standing,
    standingBy: null,
    from: file.from,
    whole: file.from.of,
  };
  return toldOf(state, known, {
    file: `file_${same}` as C.SourceFileId,
    order: null,
    why: file.reason ?? "none_needed",
  });
}

/** Whether a document is a register's kept file, or one that rows were read from. */
export const isKeptOrSource = (state: State, document: string): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${KEPT_FILE} WHERE document = ${document} UNION ALL SELECT 1 AS held FROM ${FILE} WHERE document = ${document} LIMIT 1`,
  ) !== null || arrivalsOf(state.given.capturing, document as Id<string>).some(({ came }) => came === "register_part");
