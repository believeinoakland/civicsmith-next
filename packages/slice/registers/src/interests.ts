// What projects have said they are interested in, for the package that gives each its turns: which of the watched
// imports stand, and a reading of one begun or gone on with. And whom a reading may fetch for, and who sees it.
import { type Mandate, type MandateReader, readPublicAddress } from "@civicsmith/intake-fetch";
import type { PauseReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { InterestSource, StatedInterest } from "@civicsmith/slice-follow-readings";
import type { ReadingId, Registers, RowFilter } from "../contract.ts";
import { readingRows } from "./declare.ts";
import { describe, isGone } from "./describing.ts";
import { importRow, readingTold } from "./importing.ts";
import { addressesOf, judgeImport } from "./planning.ts";
import { begin, cutReading, goOn, isUnderWay, type Reading, readingOf, readingRow } from "./reading.ts";
import { seesRow } from "./sight.ts";
import { RegistersState, runIn } from "./state.ts";
import { ALERT, filesOf, IMPORT, PLAN, READING } from "./tables.ts";
import { json, jsonOrNull, msOf, RUN_MS, textOrNull, WEEK } from "./values.ts";
import { behindOf, hasEnded, notWatched } from "./watching.ts";

/** An import that is read by itself, as far as can be told with no call to ask by; `null` for one that isn't. */
function statedOf(state: RegistersState, row: Row): StatedInterest | null {
  if (row.project === null || Number(row.watched) !== 1 || hasEnded(state, row)) return null;
  if (Number(row.from_document) === 1 || Number(row.whole_only) === 1 || Number(row.by_name) === 1) return null;
  const filter = json<RowFilter>(row.filter);
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  if (filter.names !== null) return null;
  const described = describe(state, String(row.register));
  if (described === null || isGone(described) || described.access !== "open") return null;
  return {
    interest: String(row.import) as Id<string>,
    project: String(row.project) as Id<string>,
    behind: behindOf(state, row),
    every: "weekly",
    until: textOrNull(row.ended_day),
    addresses: addressesOf(described, { parts: jsonOrNull<string[]>(row.parts), filter }),
  } as StatedInterest;
}

// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export function interestSource(registers: Registers): InterestSource {
  const state = RegistersState.of(registers);
  return Object.freeze<InterestSource>({
    standing: (after, limit) => {
      const found: StatedInterest[] = [];
      for (const row of state.rows(
        sql`SELECT * FROM ${IMPORT} WHERE import > ${after ?? ""} AND project IS NOT NULL AND watched = 1 ORDER BY import`,
      )) {
        if (found.length >= Math.max(1, limit)) break;
        const stated = statedOf(state, row);
        if (stated !== null) found.push(stated);
      }
      return found;
    },
    read: (ctx, interest, counted) => readInterest(state, ctx, interest, counted),
    covers: (interest, ...asked) => {
      const reading = underWay(state, interest);
      return reading?.because === "watched" && coversOf(state, reading)(...asked);
    },
    rowsOf: readingRows as InterestSource["rowsOf"],
  });
}

const underWay = (state: RegistersState, id: string): Reading | null => {
  const last = readingRow(state, Number(importRow(state, id)?.last ?? 0));
  return last === null || !isUnderWay(String(last.doing)) ? null : readingOf(last);
};

type Read = Awaited<ReturnType<InterestSource["read"]>>;
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function readInterest(state: RegistersState, ctx: CallContext, id: string, counted: Instant): Promise<Read> {
  const row = importRow(state, id);
  const reading = row === null ? null : readingUnder(state, ctx, row, counted);
  if (reading === null) return { came: "unchanged" };
  if (isUnderWay(String(readingRow(state, reading)?.doing)))
    await goOn(state, ctx, reading, state.now() + RUN_MS, true);
  const now = readingRow(state, reading);
  if (now === null || isUnderWay(String(now.doing))) return { came: "going_on" };
  // One that a member asked for is told to them besides, and is this turn's reading as much as one a watch began.
  return ended(state, now);
}

/** The reading that a turn is: the one counted under its instant already; else the one under way, whoever began it, or
 *  one that a watch began and that ended unread by whoever gives the turns; else one begun now. A member's own serves
 *  the turn for a week and no longer, as where the member behind the import left before the turn was told of. `null`
 *  where the import is not to be read. */
function readingUnder(state: RegistersState, ctx: CallContext, row: Row, counted: Instant): number | null {
  const known = state.row(
    sql`SELECT * FROM ${READING} WHERE import = ${row.import ?? null} AND counted = ${counted} ORDER BY reading DESC LIMIT 1`,
  );
  const ended = known === null || known.because === "watched" ? null : textOrNull(known.ended);
  const isOld = ended !== null && msOf(ended) <= state.now() - WEEK;
  if (known !== null && !isOld) return Number(known.reading);
  const count = (tx: Transaction, reading: number): number => {
    runIn(tx, sql`UPDATE ${READING} SET counted = ${counted} WHERE reading = ${reading}`);
    return reading;
  };
  const last = readingRow(state, Number(row.last));
  const isLast = last !== null && (isUnderWay(String(last.doing)) || (last.because === "watched" && last.told === 0));
  if (isLast) return state.write(null, (tx) => count(tx, Number(last.reading)));
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  const why = notWatched(state, ctx, row);
  if (why === "asks_by_name")
    state.write(null, (tx) => runIn(tx, sql`UPDATE ${IMPORT} SET by_name = 1 WHERE import = ${row.import ?? null}`));
  return why === null ? beginWatched(state, ctx, row, count) : null;
}

/** Why an import can't be read as it was asked for, where it could be once: what is said of its register changed. */
const CHANGED: ReadonlySet<string> = new Set(["columns_unsaid", "part_unknown", "filter_unanswerable"]);

/** Begins the reading a turn asks for, by the import's own filter, and counts it with it. */
function beginWatched(
  state: RegistersState,
  ctx: CallContext,
  row: Row,
  count: (tx: Transaction, reading: number) => number,
): number | null {
  const filter = json<RowFilter>(row.filter);
  const judged = judgeImport(state, ctx, {
    register: String(row.register),
    parts: jsonOrNull<string[]>(row.parts),
    filter,
    from: { at: "source" },
    // Whether its member takes part in the project is asked as the turn is given, not here.
    for: "team",
  });
  const { member } = behindOf(state, row);
  const beginning = { import: String(row.import), filter, because: "watched", member } as const;
  if (judged.ok) return state.write(null, (tx) => count(tx, begin(state, tx, { ...judged.value, ...beginning })));
  const described = describe(state, String(row.register));
  if (described === null || !CHANGED.has(judged.code)) return null;
  // The register is not what the filter was made for: the reading says so, and nothing is asked of the source.
  return state.write(null, (tx) => {
    const reading = begin(state, tx, { described, files: [], ...beginning });
    cutReading(state, tx, ctx, reading, { why: "register_changed" });
    return count(tx, reading);
  });
}

/** What a reading that a turn was came to, and that it was told. With no reading of the import that ended whole before
 *  it, there was nothing to compare with, so its rows are no change. */
function ended(state: RegistersState, row: Row): Read {
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${READING} SET told = 1 WHERE reading = ${row.reading ?? null}`));
  const { reading, cut, rows, files } = readingTold(state, row);
  if (cut !== null) return { came: "cut", reading: reading as ReadingId, cut } as Read;
  const [before] = state.rows(
    sql`SELECT reading FROM ${READING} WHERE import = ${row.import ?? null} AND reading < ${row.reading ?? null} AND doing = 'done' LIMIT 1`,
  );
  return files.length === 0 || before === undefined ? { came: "unchanged" } : ({ came: "read", reading, rows } as Read);
}

// ---- what a reading may fetch, and who sees it ----

/** The addresses a reading asks: those of its files, that of their headings, and, by a redirect, wherever these lead. */
const coversOf =
  (state: RegistersState, { reading, described }: Reading): Mandate["covers"] =>
  (address, reached) => {
    if (reached === "by_redirect") return true;
    const asked = state
      .rows(sql`SELECT address FROM ${filesOf(reading)} WHERE reading = ${reading}`)
      .map((row) => String(row.address));
    const { form } = described;
    if (form?.as === "delimited" && form.headings.stand === "at_address") asked.push(form.headings.address);
    // As fetch writes it, in whichever scheme.
    const plain = (one: string) => {
      const read = readPublicAddress(one);
      return (read.ok ? String(read.value) : one).replace(/^https?:/i, "");
    };
    return asked.some((one) => plain(one) === plain(String(address)));
  };
/** The import or the plan a reading under way is for, whatever began it. */
function readingFor(state: RegistersState, act: string): Reading | null {
  const plan = state.row(sql`SELECT reading FROM ${PLAN} WHERE plan = ${act}`);
  if (plan === null) return underWay(state, act);
  const row = plan.reading === null ? null : readingRow(state, Number(plan.reading));
  return row === null || !isUnderWay(String(row.doing)) ? null : readingOf(row);
}

/** What an import that a member began, or a plan's count, authorizes while it is under way. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const mandateOf =
  (state: RegistersState): MandateReader =>
  (ctx, act) => {
    if (ctx.class !== "scheduler" || ctx.away) return null;
    const reading = readingFor(state, act);
    if (reading === null || reading.because !== "member_asked") return null;
    return {
      member: reading.member,
      covers: coversOf(state, reading),
      // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
      finishes: true,
      directsLogin: () => false,
    };
  };

/** Whether a call may see an import, or the plan of a count, as the log of looks and provenance ask of whatever a fetch
 *  was for. */
export const seenBy =
  (state: RegistersState) =>
  (ctx: CallContext, act: Id<string>): boolean => {
    if (ctx.class === "scheduler" || ctx.class === "operator") return true;
    const row = importRow(state, act);
    if (row !== null) return seesRow(ctx, row);
    const plan = state.row(sql`SELECT by FROM ${PLAN} WHERE plan = ${act}`);
    return plan !== null && ctx.class === "interface" && plan.by === ctx.caller;
  };

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind = (registers: Registers): PauseReader => {
  const state = RegistersState.of(registers);
  return async (member) => {
    const held: { readonly ref: Id<string>; readonly project: Id<string> | null }[] = [];
    const hold = (id: unknown, row: Row) =>
      void held.push({ ref: String(id) as Id<string>, project: textOrNull(row.project) });
    for (const row of state.rows(sql`SELECT * FROM ${IMPORT} ORDER BY seq`)) {
      const last = readingRow(state, Number(row.last));
      const reads = last !== null && isUnderWay(String(last.doing)) && last.as_member === member;
      if (reads || (row.behind === member && statedOf(state, row) !== null)) hold(row.import, row);
    }
    for (const row of state.rows(
      sql`SELECT * FROM ${ALERT} WHERE behind = ${member} AND state = 'standing' ORDER BY seq`,
    ))
      if (!hasEnded(state, row)) hold(row.alert, row);
    return held;
  };
};
