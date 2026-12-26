// What a turn of a watched import tells it found: what the register's rows came to since its project was told last, by
// whichever reading. The evidence is the whole team's, so another import's reading may have brought in what is new, and
// this one then finds it held; and a turn that was cut had done part of its work and told of none.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { InterestRead } from "@civicsmith/slice-follow-readings";
import { registerRead } from "@civicsmith/slice-register-list";
import {
  keptOf,
  partStands,
  REGISTERS_PAGE_MAX,
  type ReadingId,
  type RegisterRow,
  type RowFilter,
  type RowId,
  type RowKnown,
  rowsMeeting,
  rowsOfReading,
  STRETCH_ROWS_MAX,
} from "@civicsmith/slice-registers";
import { dataOf, filterOf, type Run, summed } from "./runs.ts";
import { sameCovers } from "./settled.ts";
import { runIn, type State } from "./state.ts";
import { READING, READING_FILE, TURN, TURN_ROW } from "./tables.ts";
import { accept, must, orNothing } from "./values.ts";

type Rows = Extract<InterestRead, { readonly came: "read" }>["rows"];
const DID = ["added", "changed", "gone", "not_found"] as const;
export type Did = (typeof DID)[number];
/** A reading whose rows a turn tells of: `parts`, those of its parts that count, each with whether what it added there
 *  does, which it doesn't of a part that the import had never read whole before. */
type Reads = { readonly run: string; readonly parts: Readonly<Record<string, boolean>> };
/** Where the working out goes on: a reading and which of its rows, or, after the last, a file of the turn's own by which
 *  the filter's rows are listed. */
type Place = { readonly step: number; readonly after: string | null };
/** How many pages one call works out. */
const PAGES_A_CALL = 10;

/** The readings a turn tells of. A member's own reading of the import, which is no turn, was told to that member. */
function readsOf(state: State, turn: Run): readonly Reads[] {
  const nthOf = (run: string): number =>
    Number(state.rows(sql`SELECT nth FROM ${READING} WHERE run = ${run}`)[0]?.nth ?? 0);
  const last = nthOf(turn.run);
  const [told] = state.rows(
    sql`SELECT MAX(nth) AS nth FROM ${READING} WHERE owner = ${turn.owner} AND state = 'done' AND counted IS NOT NULL AND nth < ${last}`,
  );
  const found = new Map<string, { nth: number; parts: Record<string, boolean> }>();
  for (const part of new Set(turn.files.flatMap((file) => (file.data === null ? [] : [file.part])))) {
    // The first reading of the import that was through with the part: what that added is what was asked for.
    const [first] = state.rows(
      sql`SELECT MIN(r.nth) AS nth FROM ${READING} r WHERE r.owner = ${turn.owner} AND r.nth <= ${last} AND EXISTS (SELECT 1 FROM ${READING_FILE} f WHERE f.run = r.run AND f.part = ${part} AND f.covers IS NOT NULL) AND (r.state = 'done' OR NOT EXISTS (SELECT 1 FROM ${READING_FILE} f WHERE f.run = r.run AND f.part = ${part} AND f.n >= r.file))`,
    );
    const begins = Number(first?.nth ?? last);
    const after = Math.max(Number(told?.nth ?? 0), begins - 1);
    const rows = state.rows(
      sql`SELECT DISTINCT r.run, r.nth FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.register = ${turn.register} AND f.part = ${part} AND r.nth > ${after} AND r.nth <= ${last} AND (r.run = ${turn.run} OR r.state = 'cut' OR f.gone + f.not_found + f.kept_rows > 0) AND NOT (r.owner = ${turn.owner} AND r.because = 'member_asked' AND r.counted IS NULL)`,
    );
    for (const { run, nth } of rows) {
      const held = found.get(String(run)) ?? { nth: Number(nth), parts: {} };
      held.parts[part] = Number(nth) !== begins;
      found.set(String(run), held);
    }
  }
  return [...found].sort(([, a], [, b]) => a.nth - b.nth).map(([run, { parts }]) => ({ run, parts }));
}

/** What a turn whose reading ended whole found, the same however often it is asked; `null` while it is being worked out,
 *  a few pages at each call. It asks nothing of a source. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export async function foundIn(state: State, ctx: CallContext, turn: Run): Promise<Rows | null> {
  const isHeld = () => state.rows(sql`SELECT 1 FROM ${TURN} WHERE reading = ${turn.run}`).length > 0;
  if (!isHeld()) {
    const reads = readsOf(state, turn);
    const adds = reads.flatMap(({ parts }) => Object.values(parts));
    const isAlone = reads.every(({ run }) => run === turn.run);
    // No other did anything, and what it added counts throughout or nowhere: its own figures say all.
    if (isAlone && new Set(adds).size <= 1) {
      const { added, changed } = keptOf(state.given.registers, turn.run as ReadingId);
      const { gone, notFound } = summed(turn);
      return { added: adds[0] === false ? 0 : added, changed, gone, notFound };
    }
    const from: Place = { step: 0, after: null };
    state.transact(ctx, (tx) =>
      accept(
        runIn(
          tx,
          sql`INSERT INTO ${TURN} (reading, reads, place) VALUES (${turn.run}, ${JSON.stringify(reads)}, ${JSON.stringify(from)}) ON CONFLICT (reading) DO NOTHING`,
        ),
      ),
    );
  }
  for (let page = 0; page < PAGES_A_CALL; page += 1) {
    const isMore = await worksOut(state, ctx, turn);
    if (isMore === null) return null;
    if (!isMore) return countOf(state, turn.run);
  }
  return null;
}
function countOf(state: State, turn: string): Rows {
  const rows = new Map(
    state
      .rows(sql`SELECT did, COUNT(*) AS n FROM ${TURN_ROW} WHERE reading = ${turn} GROUP BY did`)
      .map(({ did, n }) => [String(did), Number(n)]),
  );
  const n = (did: Did): number => rows.get(did) ?? 0;
  return { added: n("added"), changed: n("changed"), gone: n("gone"), notFound: n("not_found") };
}

/** Works out one page, and answers whether more is left; `null` where it can't go on now. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function worksOut(state: State, ctx: CallContext, turn: Run): Promise<boolean | null> {
  const [row] = state.rows(sql`SELECT reads, place FROM ${TURN} WHERE reading = ${turn.run}`);
  const place = orNothing<Place>(row?.place);
  if (place === null) return false;
  const reads = orNothing<readonly Reads[]>(row?.reads) ?? [];
  const { registers, list } = state.given;
  const isAll = Object.values(turn.filter).every((asked) => asked === null);
  const files = isAll ? [] : turn.files.filter((file) => dataOf(file) !== null);
  const steps = reads.flatMap((one) => DID.map((which) => ({ ...one, which })));
  const step = steps[place.step];
  const file = files[place.step - steps.length];
  let next: string | null = null;
  let rows: readonly RegisterRow[] = [];
  let met: readonly RowId[] = [];
  if (step !== undefined) {
    const { run, which } = step;
    const page = must(
      await rowsOfReading(registers, ctx, run as ReadingId, which, place.after, REGISTERS_PAGE_MAX),
      "the rows of a reading",
    );
    next = page.next;
    rows = page.items.map((item) => item.row).filter((one) => run === turn.run || isOfTurn(turn, one));
  } else if (file !== undefined) {
    const read = registerRead(list, turn.register);
    const data = dataOf(file);
    if (!read.ok || data === null || partStands(registers, read.value, file.part, null) === null) return null;
    const filter: RowFilter = filterOf(turn, file);
    const after = place.after as RowKnown | null;
    const page = await rowsMeeting(registers, read.value, data, filter, after, STRETCH_ROWS_MAX);
    next = page.next;
    met = page.rows.map((one) => one.row);
  }
  const isLast = next === null && place.step + 1 >= steps.length + files.length;
  const to: Place | null = isLast
    ? null
    : next === null
      ? { step: place.step + 1, after: null }
      : { ...place, after: next };
  const done = state.transact(ctx, (tx) => {
    const [moved] = runIn(
      tx,
      sql`UPDATE ${TURN} SET place = ${to === null ? null : JSON.stringify(to)} WHERE reading = ${turn.run} AND place = ${JSON.stringify(place)} RETURNING reading`,
    );
    // Another call was here meanwhile.
    if (moved === undefined) return accept(true);
    for (const one of rows) if (step !== undefined) notes(state, tx, turn, step, one, isAll);
    for (const one of met)
      runIn(tx, sql`UPDATE ${TURN_ROW} SET met = 1 WHERE reading = ${turn.run} AND row_id = ${one}`);
    if (isLast) runIn(tx, sql`DELETE FROM ${TURN_ROW} WHERE reading = ${turn.run} AND (met = 0 OR did = 'none')`);
    return accept(!isLast);
  });
  return done.ok ? done.value : null;
}
/** Whether a row is of the data that the turn read: what came in of another period is no change of this one. */
const isOfTurn = (turn: Run, { of }: RegisterRow): boolean =>
  turn.files.some((file) => {
    const data = dataOf(file);
    return data !== null && data.part === of.part && sameCovers(data.covers, of.covers);
  });
/** Notes what one of the readings did to a row, with what the others did, and what the row came to: one new to the
 *  project and gone again is nothing to it. */
function notes(
  state: State,
  tx: Parameters<typeof runIn>[0],
  turn: Run,
  { run, parts, which }: Reads & { readonly which: Did },
  row: RegisterRow,
  isMet: boolean,
): void {
  const counts = parts[row.of.part];
  if (counts === undefined || (which === "added" && !counts)) return;
  const [held] = state.rows(
    sql`SELECT is_new, is_changed, own FROM ${TURN_ROW} WHERE reading = ${turn.run} AND row_id = ${row.row}`,
  );
  const isOwn = run === turn.run;
  const isNew = which === "added" || Number(held?.is_new ?? 0) === 1;
  const isChanged = which === "changed" || Number(held?.is_changed ?? 0) === 1;
  const { standing } = row.standing;
  const did =
    standing === "stands"
      ? isNew
        ? "added"
        : isChanged
          ? "changed"
          : "none"
      : isNew || standing === "not_read"
        ? "none"
        : standing;
  const own = isOwn ? which : (held?.own ?? null);
  runIn(
    tx,
    sql`INSERT INTO ${TURN_ROW} (reading, row_id, is_new, is_changed, did, own, met) VALUES (${turn.run}, ${row.row}, ${isNew ? 1 : 0}, ${isChanged ? 1 : 0}, ${did}, ${own === null ? null : String(own)}, ${isMet || isOwn ? 1 : 0}) ON CONFLICT (reading, row_id) DO UPDATE SET is_new = excluded.is_new, is_changed = excluded.is_changed, did = excluded.did, own = excluded.own, met = MAX(met, excluded.met)`,
  );
}

/** A page of the rows a turn tells of that its own reading doesn't have under that name, after one of them. */
export function besidesOwn(
  state: State,
  turn: string,
  which: Did,
  after: string,
  limit: number,
): { readonly rows: readonly string[]; readonly next: string | null } {
  const rows = state
    .rows(
      sql`SELECT row_id FROM ${TURN_ROW} t WHERE reading = ${turn} AND did = ${which} AND own IS NOT ${which} AND row_id > ${after} AND EXISTS (SELECT 1 FROM ${TURN} WHERE reading = ${turn} AND place IS NULL) ORDER BY row_id LIMIT ${limit + 1}`,
    )
    .map((row) => String(row.row_id));
  return { rows: rows.slice(0, limit), next: rows.length > limit ? (rows[limit - 1] ?? null) : null };
}
