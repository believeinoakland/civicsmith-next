// The files read of a register: which file this is, what is told of one, where each stands, and which was the better as
// it came in.
import { type When } from "@civicsmith/found-civil-time";
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isOpenly, noteCarrier } from "./carriers.ts";
import type { World } from "./history.ts";
import { fileTold } from "./kept.ts";
import { goesBy, isBetter, placesOf } from "./order.ts";
import { barKey, digestHeld, goneAs, hiddenBy, parsed, runIn, type State, tell, textOrNull } from "./state.ts";
import { CUT_TOLD, DATA, DATA_ALONE, FILE, FILE_ALONE, KEPT_FILE, LESSER, PASS, PLACED } from "./tables.ts";
import { digestOf, jsonOf } from "./values.ts";

// ---- the data a file holds ----

/** The one form of what is covered: two periods are one where their first and last days are, whatever each is called. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export const spanOf = (covers: C.FileCovers): string =>
  covers.covers === "as_it_stands" ? "as_it_stands" : `${covers.period.start}/${covers.period.end}`;
export function dataHeld(state: State, register: string, of: C.DataOf): number | null {
  const [row] = [DATA, DATA_ALONE].flatMap((table) =>
    state.rows(
      sql`SELECT data FROM ${table} WHERE register = ${register} AND part = ${of.part} AND span = ${spanOf(of.covers)}`,
    ),
  );
  return row === undefined ? null : Number(row.data);
}
/** The data, noted where it is new; `counts` where something goes by the file it is noted for. */
export function dataNoted(state: State, tx: Transaction, register: string, of: C.DataOf, counts: boolean): number {
  const held = dataHeld(state, register, of);
  if (held !== null) {
    if (counts) dataCounts(tx, held);
    return held;
  }
  const data = numberDrawn(state);
  runIn(
    tx,
    sql`INSERT INTO ${counts ? DATA : DATA_ALONE} (data, register, part, span, covers) VALUES (${data}, ${register}, ${of.part}, ${spanOf(of.covers)}, ${jsonOf(of.covers)})`,
  );
  return data;
}
/** Data that something goes by from now on stands where every member may know of it. */
function dataCounts(tx: Transaction, data: number): void {
  runIn(tx, sql`INSERT INTO ${DATA} SELECT * FROM ${DATA_ALONE} WHERE data = ${data}`);
  runIn(tx, sql`DELETE FROM ${DATA_ALONE} WHERE data = ${data}`);
}
/** A number that tells nothing of those given before it, and below any that `src/comparing.ts` sets aside. */
const numberDrawn = (state: State): number => Number.parseInt(state.drawn().slice(0, 12), 16);

// ---- a file ----

/** From where a file came, as it is held: with no digest once the documents that had it are gone. */
type FromHeld = Omit<C.FileReadFrom, "sha256"> & Pick<C.SourceFile, "sha256">;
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
  readonly from: FromHeld;
  readonly sha256: Sha256Hex | null;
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
  sha256: digestHeld(row.sha256),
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
    sha256: digestHeld(row.sha256),
    of: String(row.whole) as C.SourceFile["of"],
    cut: Number(row.cut) === 1,
  },
});
const TABLES_OF = [
  [FILE, DATA],
  // The data may be held by a file that counts too, and then stands among those.
  [FILE_ALONE, DATA],
  [FILE_ALONE, DATA_ALONE],
] as const;
/** Files, whether or not something goes by them, in the order something came to; then those by which nothing does, as
 *  they were read. */
function filesWhere(
  state: State,
  statement: (file: TableDeclaration, data: TableDeclaration, placed: TableDeclaration) => Statement,
): readonly FileRow[] {
  const nth = (row: Row): number => (row.nth === null || row.nth === undefined ? Number.MAX_VALUE : Number(row.nth));
  return TABLES_OF.flatMap(([file, data]) => state.rows(statement(file, data, PLACED)))
    .sort((a, b) => Math.sign(nth(a) - nth(b)) || (String(a.at) < String(b.at) ? -1 : 1))
    .map(fileOf);
}
export const fileAt = (state: State, n: number): FileRow | null =>
  filesWhere(
    state,
    (file, data) =>
      sql`SELECT f.*, d.covers, NULL AS nth FROM ${file} f JOIN ${data} d ON d.data = f.data WHERE f.n = ${n}`,
  )[0] ?? null;
/** The file of an id. */
export const fileNamed = (state: State, id: string): FileRow | null =>
  filesWhere(
    state,
    (file, data) =>
      sql`SELECT f.*, d.covers, NULL AS nth FROM ${file} f JOIN ${data} d ON d.data = f.data WHERE f.file = ${id}`,
  )[0] ?? null;
export const filesHeld = (state: State, register: string, part: string | null): readonly FileRow[] =>
  filesWhere(
    state,
    (file, data, placed) =>
      sql`SELECT f.*, d.covers, p.nth FROM ${file} f JOIN ${data} d ON d.data = f.data LEFT JOIN ${placed} p ON p.file = f.n WHERE f.register = ${register} AND (${part} IS NULL OR f.part = ${part})`,
  );
export const filesOf = (state: State, data: number): readonly FileRow[] =>
  filesWhere(
    state,
    (file, of, placed) =>
      sql`SELECT f.*, d.covers, p.nth FROM ${file} f JOIN ${of} d ON d.data = f.data LEFT JOIN ${placed} p ON p.file = f.n WHERE f.data = ${data}`,
  );
/** The files read from a document. */
export const filesFrom = (state: State, document: string): readonly FileRow[] =>
  filesWhere(
    state,
    (file, data) =>
      sql`SELECT f.*, d.covers, NULL AS nth FROM ${file} f JOIN ${data} d ON d.data = f.data WHERE f.document = ${document}`,
  );
/** Changes what is held of a file, wherever it stands. */
export function changeFile(tx: Transaction, statement: (file: TableDeclaration) => Statement): void {
  for (const table of [FILE, FILE_ALONE]) runIn(tx, statement(table));
}
/** Something goes by a file from now on. */
export function fileCounts(tx: Transaction, { n, data }: Pick<FileRow, "n" | "data">): void {
  dataCounts(tx, data);
  runIn(tx, sql`INSERT INTO ${FILE} SELECT * FROM ${FILE_ALONE} WHERE n = ${n}`);
  runIn(tx, sql`DELETE FROM ${FILE_ALONE} WHERE n = ${n}`);
}

/** Whether this program read a file at its source itself, so that when it was given is its date. */
const isGiven = (from: Pick<C.FileReadFrom, "arrival">): boolean => from.arrival === null;
/** What tells a file among those of its part: the file within its archive and its bytes; of one this program read at its
 *  source when that gave it too; and of a document when its source last changed it. */
const sameAs = (from: C.FileReadFrom): string =>
  digestOf([from.inside, from.sha256, isGiven(from) ? ["given", from.at] : ["changed", from.changed]]);
export function fileHeld(state: State, register: string, part: string, from: C.FileReadFrom): FileRow | null {
  const [same, secret] = [sameAs(from), barKey(state, register)];
  const gone = secret === null ? same : goneAs(secret, "same", same);
  const [held] = filesWhere(
    state,
    (file, data) =>
      sql`SELECT f.*, d.covers, NULL AS nth FROM ${file} f JOIN ${data} d ON d.data = f.data WHERE f.register = ${register} AND f.part = ${part} AND f.same IN (${same}, ${gone})`,
  );
  return held ?? null;
}

export const datedNow = (file: Pick<FileRow, "dated" | "datedBy">): C.FileDate => file.datedBy ?? file.dated;
export const standingNow = (file: Pick<FileRow, "standing" | "standingBy">): C.FileStanding =>
  file.standingBy ?? file.standing;
export const dateOf = (file: Pick<FileRow, "dated" | "datedBy" | "from">): When | null =>
  goesBy(datedNow(file), isGiven(file.from) ? file.from.at : null);

// ---- where a file stands ----

/** Where the files of one data stand now, as the table has it, in the order something came to go by them. */
export const worldOf = (state: State, data: number): World =>
  new Map(
    state
      .rows(
        sql`SELECT p.file, p.place FROM ${PLACED} p JOIN ${FILE} f ON f.n = p.file WHERE f.data = ${data} ORDER BY p.nth`,
      )
      .map(({ file, place }) => [Number(file), place === null ? null : Number(place)]),
  );
/** Whether something goes by a file. */
export const isPlaced = (state: State, n: number): boolean =>
  state.one(sql`SELECT 1 AS held FROM ${PLACED} WHERE file = ${n}`) !== null;
/** Where they would stand were these the files by which something goes, given in the order it came to. */
export function placedAs(files: readonly Pick<FileRow, "n" | "dated" | "datedBy" | "from">[]): World {
  const places = placesOf(files.map((file, at) => ({ n: at, on: dateOf(file) })));
  return new Map(files.map(({ n }, at) => [n, places.get(at) ?? null]));
}
/** Where the files of some data would stand with one more, or stand with it. */
export function placedWith(
  state: State,
  data: number | null,
  world: World,
  file: Parameters<typeof placedAs>[0][number],
) {
  if (world.has(file.n)) return world;
  return placedAs([...(data === null ? [] : filesOf(state, data)).filter(({ n }) => world.has(n)), file]);
}
/** The files whose place another file's coming, going or date took or gave: all others keep their order. */
export const displaced = (before: World, after: World): readonly number[] =>
  [...after].flatMap(([file, place]) => {
    const was = before.get(file);
    return was !== undefined && (was === null) !== (place === null) ? [file] : [];
  });
/** Writes where files stand; one that is new among them comes after all others in the order they were brought in. */
export function writePlaces(tx: Transaction, before: World, after: World): void {
  for (const [file, place] of after)
    if (!before.has(file) || before.get(file) !== place)
      runIn(
        tx,
        sql`INSERT INTO ${PLACED} (file, place, nth) SELECT ${file}, ${place}, coalesce(max(nth), 0) + 1 FROM ${PLACED} WHERE true ON CONFLICT (file) DO UPDATE SET place = excluded.place`,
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

// ---- from where a document came, as it was last told ----

export const isAddressCut = (state: State, document: string): boolean =>
  documentFacts(state.given.capturing, [document as Id<string>])[0]?.addressCut === true;
/** Notes whether a document's address is told as cut back. */
export const setCutTold = (tx: Transaction, document: string, isCut: boolean): void =>
  void runIn(
    tx,
    isCut
      ? sql`INSERT INTO ${CUT_TOLD} (document) VALUES (${document}) ON CONFLICT DO NOTHING`
      : sql`DELETE FROM ${CUT_TOLD} WHERE document = ${document}`,
  );

// ---- noting a file ----

/** The digest of a file as it is told: of one whose own document went, only while another that every member may read is
 *  held, or it would tell of one that a project alone sees. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function digestTold(state: State, file: FileRow | null): Sha256Hex | null {
  if (file === null || isGiven(file.from) || isHeldNow(state, file.from.document)) return file?.sha256 ?? null;
  return isOpenly(state, file.n) ? file.sha256 : null;
}
const isHeldNow = (state: State, document: Id<string> | null): boolean =>
  document !== null && documentFacts(state.given.capturing, [document])[0] !== null;
/** Gives a file its digests again, as a document that has it is held once more. */
function digestsBack(state: State, tx: Transaction, n: number, from: C.FileReadFrom): void {
  if (!isHeldNow(state, from.document)) return;
  changeFile(tx, (table) => sql`UPDATE ${table} SET same = ${sameAs(from)}, sha256 = ${from.sha256} WHERE n = ${n}`);
}
/** Notes a file as it is first read, and answers its number; one held already is that one. */
export function noteFile(state: State, tx: Transaction, register: string, file: C.FileToPlace): number {
  const held = fileHeld(state, register, file.data.part, file.from);
  if (held !== null) {
    const was = digestTold(state, held);
    noteCarrier(state, tx, held.n, file.from.document);
    if (held.sha256 === null) digestsBack(state, tx, held.n, file.from);
    // An extract of its rows states its fingerprint.
    if (digestTold(state, fileAt(state, held.n)) !== was && isPlaced(state, held.n))
      tell(tx, register, null, "origin_changed", state.instant());
    if (held.why === null && file.reason !== null)
      changeFile(tx, (table) => sql`UPDATE ${table} SET why = ${jsonOf(file.reason)} WHERE n = ${held.n}`);
    if (file.from.cut) changeFile(tx, (table) => sql`UPDATE ${table} SET cut = 1 WHERE n = ${held.n}`);
    return held.n;
  }
  const { from } = file;
  const data = dataNoted(state, tx, register, file.data, false);
  const n = numberDrawn(state);
  const isBy = file.dated.dated === "member";
  const standingBy = file.standing.by === null ? null : jsonOf(file.standing);
  // Of the first file of a document there is nothing to tell; what is still to be told of an earlier one stays so.
  if (from.document !== null && filesFrom(state, from.document).length === 0 && isAddressCut(state, from.document))
    setCutTold(tx, from.document, true);
  runIn(
    tx,
    sql`INSERT INTO ${FILE_ALONE} (n, file, register, part, same, data, confirmed, dated, dated_by, standing, standing_by, why, came, at, address, changed, document, arrival, inside, bytes, sha256, whole, cut)
      VALUES (${n}, ${`file_${state.drawn().slice(0, 24)}`}, ${register}, ${file.data.part}, ${sameAs(from)}, ${data}, ${file.confirmed === null ? null : jsonOf(file.confirmed)},
        ${jsonOf(isBy ? readDate(from) : file.dated)}, ${isBy ? jsonOf(file.dated) : null},
        ${standingBy === null ? jsonOf(file.standing) : UNDETERMINED}, ${standingBy}, ${file.reason === null ? null : jsonOf(file.reason)},
        ${from.came}, ${from.at}, ${from.address}, ${from.changed}, ${from.document}, ${from.arrival}, ${from.inside}, ${from.bytes}, ${from.sha256}, ${from.of}, ${from.cut ? 1 : 0})`,
  );
  noteCarrier(state, tx, n, from.document);
  return n;
}
const UNDETERMINED = jsonOf({ standing: "undetermined", words: null, passage: null, by: null });
/** The date of a file that a member dated before it was first noted, as it would be without their word: what is known of
 *  where it came from. */
const readDate = ({ arrival, at }: C.FileReadFrom): C.FileDate =>
  arrival === null ? { dated: "served", on: at } : { dated: "undetermined" };

// ---- what is told of a file ----

/** Whether a file is told to a call: something goes by it; or the call sees a reading of it, as one of an import it sees,
 *  or that every member may see now. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function isTold(state: State, ctx: CallContext, file: FileRow, places: World): boolean {
  if (places.has(file.n)) return true;
  const readings = state
    .rows(sql`SELECT reading FROM ${PASS} WHERE file = ${file.n}`)
    .map(({ reading }) => String(reading));
  const isSeen = state.readingsSeen(ctx, file.register);
  return readings.some((reading) => isSeen(reading) || state.askedOf(reading, file.sha256)?.open === true);
}

/** What is known of a file, held or not. */
type Known = Pick<
  FileRow,
  "covers" | "part" | "confirmed" | "dated" | "datedBy" | "standing" | "standingBy" | "from" | "whole"
>;
/** The words and the page of a standing, and the words of a date, go with the document that has them. */
const without = (standing: C.FileStanding): C.FileStanding => ({ ...standing, words: null, passage: null });

/** The one place that says what a file is and where it came from. Its address is asked of capture for a document, as it
 *  stands there now, and one cut back names no file; its own words go once that document is expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function toldOf(state: State, known: Known, told: Pick<C.SourceFile, "file" | "order" | "why">): C.SourceFile {
  const { from } = known;
  const isDocument = from.arrival !== null;
  const facts = from.document === null ? null : (documentFacts(state.given.capturing, [from.document])[0] ?? null);
  const address = isDocument ? (facts === null || facts.addressCut ? null : facts.address) : from.address;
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
/** Why a file came in beside a better one: the reason, or that none was given where a better one is told to this call. */
function whyOf(state: State, ctx: CallContext, file: FileRow, places: World): C.WhyLesser {
  if (file.why !== null) return file.why;
  const better = state.rows(sql`SELECT than FROM ${LESSER} WHERE file = ${file.n}`).map(({ than }) => Number(than));
  const isKnown = better.some((n) => {
    if (places.has(n)) return true;
    const other = fileAt(state, n);
    return other !== null && isTold(state, ctx, other, places);
  });
  return isKnown ? "none_given" : "none_needed";
}
export const tellFile = (state: State, ctx: CallContext, file: FileRow, places: World): C.SourceFile =>
  fileTold(
    state,
    ctx,
    file.from,
    state
      .rows(
        sql`SELECT document FROM ${KEPT_FILE} WHERE register = ${file.register} AND file = ${file.n} AND document IS NOT NULL`,
      )
      .map((kept) => String(kept.document)),
    toldOf(
      state,
      { ...file, from: { ...file.from, sha256: digestTold(state, file) } },
      { file: file.file, order: orderIn(places, file.n), why: whyOf(state, ctx, file, places) },
    ),
  );
export const nameFile = (told: C.SourceFile): C.FileNamed => ({
  file: told.file,
  dated: told.dated,
  origin: told.origin,
});

export const documentsLimited = (state: State, document: string): boolean | null => {
  const facts = documentFacts(state.given.capturing, [document as Id<string>])[0] ?? null;
  return facts === null ? null : facts.limitedTo !== null;
};

const plainId = (from: C.FileReadFrom) => `file_${sameAs(from)}` as C.SourceFileId;
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const hiddenId = (state: State, register: string, from: C.FileReadFrom) =>
  `file_${hiddenBy(barKey(state, register) ?? state.secret(), "same", sameAs(from))}` as C.SourceFileId;
/** The id a file is held by, or, of one that nothing holds, one that tells nothing of its bytes: it is drawn, since it is
 *  asked for within the commit of an expunging, where no secret can be drawn that isn't yet (`State.secret`). */
export const idOf = (state: State, register: string, part: string, from: C.FileReadFrom): C.SourceFileId =>
  fileHeld(state, register, part, from)?.file ?? (`file_${state.drawn().slice(0, 24)}` as C.SourceFileId);

/** A file of a register as a reading knows it, as a call is told it now: as it is held, or, before it is, as it would be,
 *  by an id that names no file yet. */
export function sourceOf(
  state: State,
  ctx: CallContext,
  register: string,
  file: C.FileToPlace | C.FileOnceGone,
): C.SourceFile {
  const { from } = file;
  const held = from.sha256 === null ? fileNamed(state, from.file) : fileHeld(state, register, file.data.part, from);
  if (held !== null) return tellFile(state, ctx, held, worldOf(state, held.data));
  const isGone = from.document !== null && !isHeldNow(state, from.document);
  const known = {
    part: file.data.part,
    covers: file.data.covers,
    confirmed: file.confirmed,
    dated: file.dated,
    datedBy: null,
    standing: file.standing,
    standingBy: null,
    from: isGone ? { ...from, sha256: null } : from,
    whole: from.of,
  };
  const told = toldOf(state, known, {
    file: from.sha256 === null ? from.file : isGone ? hiddenId(state, register, from) : plainId(from),
    order: null,
    why: file.reason ?? "none_needed",
  });
  return fileTold(state, ctx, known.from, [], told);
}
