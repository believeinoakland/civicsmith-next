// Taking rows out for good: one, by a member's act on one of four grounds, whose cells are emptied in every file that
// keeps it; or all of a kept file, as the file is expunged. Either way what they were known by stays as digests alone,
// so that no reading brings them in again. And the words members wrote here, by the same act.
//
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content

import { type InformationId } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { type DocumentForgetter, giveWayToCopy } from "@civicsmith/intake-withholding";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { bundleHistory, deleteBundle, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { forgetLookWords } from "@civicsmith/slice-looks";
import type { ImportId, RegisterWordsItem, RowId, RowRemoved } from "../contract.ts";
import { BEGINNING, RecordReader, recordWritten } from "./delimited.ts";
import { namedRow } from "./describing.ts";
import { hurry, letGo, readHeld } from "./files.ts";
import { filterDigest } from "./filter.ts";
import type { Place } from "./ids.ts";
import { seenImport } from "./importing.ts";
import { digestsOf, heldRead, keyOf, looseOf } from "./matching.ts";
import { accept, must, refuse } from "./outcome.ts";
import { cutReading, forgetCount, isUnderWay, markRow, readingRow, tellRows } from "./reading.ts";
import { findRow, type Missing, placesOfRow } from "./rows.ts";
import { type IndexParts, joined, KNOWN_BYTES, utf8 } from "./segment.ts";
import { cellsAt, indexOf, looseIn, passedIn, type Segment, segmentAt, segmentIn, segmentsOf } from "./segments.ts";
import { documentSeen, hasJoined } from "./sight.ts";
import { fromDocument } from "./source.ts";
import { add, RegistersState, runIn } from "./state.ts";
import {
  BARRED,
  BARRING,
  COUNTED,
  COUNTING_FILE,
  FILE,
  GONE,
  IMPORT,
  INDEX,
  LOOSE,
  MARK,
  PLAN,
  READING,
  REMOVED,
  SEGMENT,
  UNDER_HOLD,
  VERSION,
} from "./tables.ts";
import { base64, decoderOf } from "./text.ts";
import { json, REASON_MAX, REGISTER_LIMITS, said, written } from "./values.ts";

type GroundCode = "ground_incomplete" | "demand_kind_unlisted" | "reason_malformed";
/** Why an expunging is not even tried, or `null`. */
function groundFault(state: RegistersState, ground: ExpungeGround, reason: string): GroundCode | null {
  const isNamed = Object.entries(ground).every(
    ([key, value]) => key === "ground" || said(String(value), Number.MAX_SAFE_INTEGER),
  );
  if (!isNamed) return "ground_incomplete";
  if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind)) return "demand_kind_unlisted";
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  return said(reason, REASON_MAX) && !beginsWithAddress(reason) ? null : "reason_malformed";
}
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const holdFault = (ground: ExpungeGround, { stands }: HoldAnswer) =>
  ground.ground !== "confidential" || stands === false ? null : stands === null ? "hold_unknown" : "hold_in_place";

// ---- one row ----

const EMPTIED = { class: "other", reason: "A row was removed." } as const;

/** Every place a row has a version at, in files in use or not yet. */
function everyPlace(state: RegistersState, home: Place): readonly Place[] {
  const rows = state.rows(
    sql`SELECT seg, n FROM ${VERSION} WHERE home = ${home.seg} AND home_n = ${home.n} UNION SELECT seg, n FROM ${REMOVED} WHERE home = ${home.seg} AND home_n = ${home.n}`,
  );
  return rows.length === 0 ? [home] : rows.map(({ seg, n }) => ({ seg: Number(seg), n: Number(n) }));
}
/** The files a removal that was stopped left a removed row in. */
const unfinished = (state: RegistersState, home: Place): readonly Place[] =>
  everyPlace(state, home).filter(
    ({ seg }) => state.row(sql`SELECT seg FROM ${SEGMENT} WHERE seg = ${seg} AND changes = 'empty'`) !== null,
  );

/** A kept file with the cells of some of its rows empty, a piece at a time, `told` being given the size of its records
 *  as they end. It ends with so many blank lines, by which it differs from any other whose rows are all empty. */
async function* emptied(
  state: RegistersState,
  ctx: CallContext,
  segment: Segment,
  rows: ReadonlySet<number>,
  blank: number,
  told: (bytes: number) => void,
): AsyncGenerator<Uint8Array> {
  const open = await fromDocument(state, ctx, segment.document)(0, null);
  if (open.came !== "served") throw new TypeError("registers: a kept file could not be read");
  const records = new RecordReader("comma", REGISTER_LIMITS.rowBytes * 4, BEGINNING);
  const decoder = decoderOf();
  const nothing = recordWritten(segment.columns.map(() => ""));
  let n = -1;
  let size = 0;
  const take = (text: string, isLast: boolean): Uint8Array => {
    const out: string[] = [];
    for (const { cells } of records.read(text, isLast)) {
      out.push(rows.has(n) ? nothing : recordWritten(cells));
      n += 1;
    }
    const bytes = utf8(out.join(""));
    size += bytes.length;
    return bytes;
  };
  for (;;) {
    const piece = await open.stretch.next();
    if (piece === "broken") throw new TypeError("registers: a kept file broke off");
    if (piece === null) break;
    yield take(decoder.decode(piece, { stream: true }), false);
  }
  const last = take(decoder.decode(new Uint8Array(0)), true);
  told(size);
  if (last.length > 0) yield last;
  yield utf8("\n".repeat(blank));
}

/** How many blank lines tell the copy of a file from every kept one of as many rows. */
const blankOf = (state: RegistersState, { rows }: Segment): number =>
  Number(state.row(sql`SELECT MAX(blank) AS blank FROM ${SEGMENT} WHERE rows = ${rows}`)?.blank ?? 0) + 1;

/** What a row is known by, worked out from its cells. */
async function knownOf(state: RegistersState, ctx: CallContext, segment: Segment, n: number): Promise<Uint8Array> {
  const rows = (await indexOf(state, segment.seg)?.rows([n])) ?? [];
  const [cells = []] = await cellsAt(state, ctx, segment, rows);
  const digests = digestsOf(cells, segment.keyed);
  const turn = looseIn(state, segment.seg).get(n) ?? (digests.key === null ? 0 : null);
  if (turn !== null || digests.key === null) return looseOf(digests, turn ?? 0);
  return (await isShared(state, segment, n, digests.key)) ? looseOf(digests, 0) : digests.key;
}

/** Whether another row held has the key of this one, as after their register was given it: what bars the one by its key
 *  would bar both. */
async function isShared(state: RegistersState, segment: Segment, n: number, key: Uint8Array): Promise<boolean> {
  const first = key[0] ?? 0;
  for (const { seg } of segmentsOf(state, segment.register, segment.part)) {
    const passed = passedIn(state, seg);
    for (const row of heldRead((await indexOf(state, seg)?.known(first, first)) ?? new Uint8Array(0), seg))
      if (keyOf(row.known) === keyOf(key) && !passed.has(row.n) && (seg !== segment.seg || row.n !== n)) return true;
  }
  return false;
}

type RemoveCode = Missing | GroundCode | "hold_in_place" | "hold_unknown";
export async function removeRow(
  state: RegistersState,
  ctx: CallContext,
  { row: id, ground, reason }: { readonly row: string; readonly ground: ExpungeGround; readonly reason: string },
): Promise<Outcome<RowRemoved, RemoveCode>> {
  const found = findRow(state, id);
  const place = homeNamed(state, id);
  const left = place === null ? [] : unfinished(state, place);
  if (!found.ok && left.length === 0) return found;
  const fault = groundFault(state, ground, reason);
  if (fault !== null) return refuse(fault);
  const home = place as Place;
  const places = left.length > 0 ? left : everyPlace(state, home);
  const segments = places.flatMap((one) => {
    const segment = segmentAt(state, one.seg);
    return segment === null ? [] : [{ segment, n: one.n }];
  });
  let hold: "in_place" | "unknown" | null = null;
  for (const { segment } of segments) {
    const over = { form: "bundle", bundle: segment.document } as const;
    const refused = await askHold(state.given.store, over, (asked) => {
      // One that stands is told before one that could not be asked.
      if (asked.stands === true) hold = "in_place";
      else if (asked.stands === null) hold ??= "unknown";
      const code = holdFault(ground, asked);
      return code === null ? accept(true as const) : refuse(code);
    });
    if (!refused.ok) return refused;
  }
  const stood = hold as "in_place" | "unknown" | null;
  const [latest] = left.length > 0 ? [] : placesOfRow(state, home);
  const of = segments.find(({ segment }) => segment.seg === latest?.seg);
  const known = of === undefined ? null : await knownOf(state, ctx, of.segment, of.n);
  const copies: InformationId[] = [];
  for (const [i, { segment, n }] of segments.entries()) {
    const already = state.rows(sql`SELECT n FROM ${REMOVED} WHERE seg = ${segment.seg}`).map((row) => Number(row.n));
    const blank = blankOf(state, segment);
    let bytes = 0;
    const text = emptied(state, ctx, segment, new Set([...already, n]), blank, (size) => {
      bytes = size;
    });
    const given = await giveWayToCopy(
      state.given.withholding,
      ctx,
      { document: segment.document, ground, reason, removed: EMPTIED },
      text,
      (open, copy) => {
        const tx = state.join(open);
        const [held = null] = heldDocuments(state.given.reviewing, ctx, [copy]);
        runIn(
          tx,
          sql`UPDATE ${SEGMENT} SET document = ${copy}, capture = ${String(held?.capture)}, state = 'filed', changes = 'again', bytes = ${bytes}, blank = ${blank} WHERE seg = ${segment.seg}`,
        );
        if (i > 0 || left.length > 0) return;
        for (const one of segments) {
          add(tx, REMOVED, {
            seg: one.segment.seg,
            n: one.n,
            home: home.seg,
            home_n: home.n,
            ground: written(ground),
            by: ctx.caller,
            at: state.instant(),
            reason,
          });
          if (one !== segments[0])
            runIn(tx, sql`UPDATE ${SEGMENT} SET changes = 'empty' WHERE seg = ${one.segment.seg}`);
        }
        if (known !== null) bar(tx, segment, known);
        forgetPlaces(tx, home);
        hurry(tx);
        tellRows(state, tx, { register: segment.register, reading: null }, "removed", [home]);
        if (stood !== null)
          add(tx, UNDER_HOLD, {
            position: RegistersState.next(tx, UNDER_HOLD, "position"),
            home: home.seg,
            home_n: home.n,
            ground: written(ground),
            by: ctx.caller,
            at: state.instant(),
            hold: stood,
          });
      },
    );
    if (!given.ok) {
      if (given.code === "document_unknown") continue;
      if (given.code === "files_unavailable") throw new TypeError("registers: the files cannot be reached");
      // A kept file is cut far below every kind's limit (`STRETCH_BYTES`), and its copy is no larger but for blank lines.
      if (given.code.startsWith("over_limit_")) throw new TypeError("registers: a copy is over its kind's limit");
      return refuse(given.code);
    }
    copies.push(given.value.copy);
  }
  await state.arm();
  const sources = new Set(segments.flatMap(({ segment }) => segment.fromDocument ?? []));
  const stillHeld = [...sources].filter((document) => documentSeen(state, ctx, document) !== null);
  return accept({
    row: id as RowId,
    ground,
    underHold: stood !== null,
    copies,
    stillHeld: stillHeld as InformationId[],
  });
}

/** The first place an id names, whether or not the row was removed. */
function homeNamed(state: RegistersState, id: string): Place | null {
  const found = findRow(state, id);
  if (found.ok) return found.value.home;
  const [, token = "", n = ""] = /^ROW-([0-9a-f]{32})-([0-9a-z]+)$/.exec(id) ?? [];
  const row = state.row(sql`SELECT seg FROM ${SEGMENT} WHERE token = ${token}`);
  return row === null ? null : { seg: Number(row.seg), n: Number.parseInt(n, 36) };
}

const forgetPlaces = (tx: Transaction, { seg, n }: Place): void => {
  runIn(tx, sql`DELETE FROM ${VERSION} WHERE home = ${seg} AND home_n = ${n}`);
  runIn(tx, sql`DELETE FROM ${MARK} WHERE home = ${seg} AND home_n = ${n}`);
};

/** Keeps what rows were known by, so that no reading brings them in again. */
const bar = (tx: Transaction, { register, part }: Pick<Segment, "register" | "part">, digests: Uint8Array): void =>
  add(tx, BARRED, { seq: RegistersState.next(tx, BARRED, "seq"), register, part, digests: base64(digests) });

// ---- a kept file, as it is expunged ----

/** How many digests one row of what is barred holds. */
const BARRED_AT_ONCE = 50_000;

/** Removes the rows a kept file held, in the transaction that expunges it. A row kept in another file too keeps those
 *  versions, and is looked for no longer. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: RegistersState): DocumentForgetter =>
  (open, document, ground, by, hold) => {
    const tx = state.join(open);
    for (const table of [FILE, COUNTING_FILE])
      runIn(tx, sql`UPDATE ${table} SET document = NULL WHERE document = ${document}`);
    for (const taken of runIn(tx, sql`SELECT seg, source FROM ${SEGMENT} WHERE from_document = ${document}`))
      runIn(
        tx,
        sql`UPDATE ${SEGMENT} SET from_document = NULL, source = ${written({ ...json<object>(taken.source), document: null })} WHERE seg = ${taken.seg ?? null}`,
      );
    const segment = segmentIn(state, document);
    if (segment === null) return;
    const { seg, register, token } = segment;
    const versions = runIn(tx, sql`SELECT * FROM ${VERSION} WHERE seg = ${seg}`);
    const others: Place[] = [];
    const alone = new Set<string>();
    for (const row of versions) {
      const home = { seg: Number(row.home), n: Number(row.home_n) };
      runIn(tx, sql`DELETE FROM ${VERSION} WHERE seg = ${seg} AND n = ${row.n ?? null}`);
      const [last] = runIn(
        tx,
        sql`SELECT seg, n FROM ${VERSION} WHERE home = ${home.seg} AND home_n = ${home.n} ORDER BY turn DESC LIMIT 1`,
      );
      if (last === undefined) {
        alone.add(`${row.n}`);
        runIn(tx, sql`DELETE FROM ${MARK} WHERE home = ${home.seg} AND home_n = ${home.n}`);
        continue;
      }
      runIn(tx, sql`UPDATE ${VERSION} SET latest = 1 WHERE seg = ${last.seg ?? null} AND n = ${last.n ?? null}`);
      markRow(state, tx, home, "not_read", null);
      others.push(home);
    }
    const kept = new Set(versions.map(({ n }) => Number(n)));
    const removed = new Set(runIn(tx, sql`SELECT n FROM ${REMOVED} WHERE seg = ${seg}`).map(({ n }) => Number(n)));
    if (segment.isReady) {
      const gone = Array.from({ length: segment.rows }, (_, n) => ({ seg, n })).filter(
        ({ n }) => !removed.has(n) && (!kept.has(n) || alone.has(`${n}`)),
      );
      tellRows(state, tx, { register, reading: null }, "removed", gone);
      tellRows(state, tx, { register, reading: null }, "not_read", others);
    }
    runIn(
      tx,
      sql`DELETE FROM ${MARK} WHERE home = ${seg} AND NOT EXISTS (SELECT 1 FROM ${VERSION} v WHERE v.home = ${seg} AND v.home_n = ${MARK}.home_n)`,
    );
    const [index] = runIn(tx, sql`SELECT * FROM ${INDEX} WHERE seg = ${seg}`);
    if (index !== undefined) {
      runIn(
        tx,
        sql`INSERT INTO ${BARRING} (seg, register, part, digest, parts) VALUES (${seg}, ${register}, ${segment.part}, ${index.digest ?? null}, ${index.parts ?? null})`,
      );
      runIn(tx, sql`DELETE FROM ${INDEX} WHERE seg = ${seg}`);
    }
    add(tx, GONE, { seg, token, register, ground: written(ground), at: state.instant() });
    runIn(tx, sql`DELETE FROM ${LOOSE} WHERE seg = ${seg}`);
    must(expunge(tx, SEGMENT, { seg }, ground, by, hold), "the expunging of what is kept of a file");
    hurry(tx);
  };

/** Takes what the rows of expunged files were known by out of their indexes, and lets the indexes go. */
export async function barGone(state: RegistersState): Promise<boolean> {
  const rows = state.rows(sql`SELECT * FROM ${BARRING} ORDER BY seg`);
  for (const row of rows) {
    const { known, fence } = json<IndexParts>(row.parts);
    const count = fence[256] ?? 0;
    const digests: Uint8Array[] = [];
    for (let at = 0; at < count; at += BARRED_AT_ONCE) {
      const some = Math.min(BARRED_AT_ONCE, count - at);
      const bytes = await readHeld(state, String(row.digest), known + at * KNOWN_BYTES, some * KNOWN_BYTES);
      digests.push(
        joined(Array.from({ length: some }, (_, i) => bytes.subarray(i * KNOWN_BYTES, i * KNOWN_BYTES + 16))),
      );
    }
    state.write(null, (tx) => {
      if (runIn(tx, sql`DELETE FROM ${BARRING} WHERE seg = ${row.seg ?? null} RETURNING seg`).length === 0) return;
      for (const some of digests) bar(tx, { register: String(row.register), part: String(row.part) }, some);
      letGo(state, tx, String(row.digest));
    });
  }
  return rows.length > 0;
}
export const isBarring = (state: RegistersState): boolean =>
  state.row(sql`SELECT seg FROM ${BARRING} LIMIT 1`) !== null;

// ---- the words members wrote ----

/** Every version the record keeps of a bundle but the live one. */
function earlierOf(state: RegistersState, ctx: CallContext, id: string): readonly VersionKey[] {
  const { record } = state.given;
  const live = must(readBundle(record, ctx, id as Id<string>), "the reading of a bundle").version;
  const versions: VersionKey[] = [];
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, ctx, id as Id<string>, after, 200), "the history of a bundle");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    if (page.revisions.length === 0 || page.next === after) return versions;
    after = page.next;
  }
}

type WordsCode = "nothing_to_expunge" | "not_joined" | GroundCode | "hold_in_place" | "hold_unknown";
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
export async function expungeRegisterWords(
  state: RegistersState,
  ctx: CallContext,
  { of, ground, reason }: { readonly of: RegisterWordsItem; readonly ground: ExpungeGround; readonly reason: string },
): Promise<Outcome<{ readonly expunged: RegisterWordsItem; readonly underHold: boolean }, WordsCode>> {
  const id = "register" in of ? of.register : of.import;
  const row: Row | null = "register" in of ? namedRow(state, id) : seenImport(state, ctx, id);
  if (row === null) return refuse("nothing_to_expunge");
  if ("import" in of && hasJoined(state, ctx, row) !== null) return refuse("not_joined");
  if ("register" in of && earlierOf(state, ctx, id).length === 0) return refuse("nothing_to_expunge");
  const fault = groundFault(state, ground, reason);
  if (fault !== null) return refuse(fault);
  const bundle = id as Id<string>;
  // What was asked for an import was asked for the counts of its filter too, which belong to no bundle.
  const over = "register" in of ? ({ form: "bundle", bundle } as const) : ({ form: "whole" } as const);
  return await askHold(state.given.store, over, (hold) =>
    state.commit(ctx.caller, (tx) => {
      const held = holdFault(ground, hold);
      if (held !== null) return refuse(held);
      if ("register" in of) {
        const versions = earlierOf(state, ctx, id);
        must(expungeHistory(state.given.record, tx, ctx, { bundle, versions, ground, hold }), "earlier versions");
      } else forgetImport(state, tx, ctx, id as ImportId, ground, reason, hold);
      return accept({ expunged: of, underHold: hold.stands !== false });
    }),
  );
}

/** Removes an import with its filter and its history. The rows it brought in stay, and so does what its readings
 *  counted, without what was asked. */
function forgetImport(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  id: ImportId,
  ground: ExpungeGround,
  reason: string,
  hold: HoldAnswer,
): void {
  const { record } = state.given;
  const row = seenImport(state, ctx, id) as Row;
  const last = readingRow(state, Number(row.last));
  if (last !== null && isUnderWay(String(last.doing)))
    cutReading(state, tx, ctx, Number(row.last), { why: "stopped", by: ctx.caller });
  const view = must(readBundle(record, ctx, id), "the reading of an import's bundle");
  must(deleteBundle(record, tx, ctx, { bundle: id, base: view.version, reason }), "the deletion of an import");
  must(expungeHistory(record, tx, ctx, { bundle: id, versions: "every", ground, hold }), "the expunging of an import");
  must(expunge(tx, IMPORT, { import: id }, ground, ctx.caller, hold), "the expunging of an import's row");
  // A plan of the same rows says the filter too.
  for (const plan of runIn(tx, sql`SELECT plan, asked, reading FROM ${PLAN}`)) {
    if (written(json<{ readonly filter: object }>(plan.asked).filter) !== row.filter) continue;
    runIn(tx, sql`DELETE FROM ${PLAN} WHERE plan = ${plan.plan ?? null}`);
    if (plan.reading !== null) forgetCount(state, tx, ctx, Number(plan.reading));
  }
  // So does the address that answered to one number of it.
  runIn(
    tx,
    sql`UPDATE ${FILE} SET address = NULL, source = NULL, asks = NULL WHERE answers = 1 AND reading IN (SELECT reading FROM ${READING} WHERE import = ${id})`,
  );
  runIn(tx, sql`UPDATE ${READING} SET filter = '{}', import = NULL WHERE import = ${id}`);
  // And the log of looks, under the import and under each count of the same filter, whose plan may be gone by now.
  const counted = runIn(
    tx,
    sql`DELETE FROM ${COUNTED} WHERE filter_digest = ${filterDigest(String(row.filter_key))} RETURNING plan`,
  );
  for (const act of [id, ...counted.map(({ plan }) => String(plan))])
    must(
      forgetLookWords(state.given.looks, tx, act as Id<string>, ground, ctx.caller, hold),
      "the forgetting of what was asked of a source",
    );
}
