// What bringing a register in would do, worked out before anything is brought in: at once, from the source's own figures
// and the front of its file; or, when a member asks, by a count that reads the whole and keeps nothing.

import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import type {
  Figure,
  ImportFor,
  ImportFrom,
  ImportPlan,
  ImportRefused,
  PlanCount,
  PlanId,
  ReadingCut,
  RegisterId,
  RowFilter,
} from "../contract.ts";
import { columnsOf, Taker } from "./arriving.ts";
import type { DelimitedRecord } from "./delimited.ts";
import {
  type Described,
  describe,
  isGone,
  keptColumns,
  officersWait,
  partsOf,
  together,
  toldOf,
} from "./describing.ts";
import { filterFault, filterKey, NO_FILTER, unanswerable } from "./filter.ts";
import { Cleaner } from "./keeping.ts";
import { digestsOf, heldRead, keyOf, looseOf } from "./matching.ts";
import { BY_CALLER, documentFault } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import { type Beginning, begin, type Counts, cutReading, isUnderWay, readingOf, readingRow } from "./reading.ts";
import { readOn } from "./reading-file.ts";
import { indexOf, passedIn, segmentsOf } from "./segments.ts";
import { mayJoinIn, seesHeldProject } from "./sight.ts";
import { fromAddress, fromDocument, type OpenFile } from "./source.ts";
import { asked, type RegistersState, runIn } from "./state.ts";
import { IMPORT, PLAN, READING } from "./tables.ts";
import { json, msOf, numberOrNull, PLAN_KEPT, RUN_MS, written } from "./values.ts";
import { notWatched, unwatchable } from "./watching.ts";

export type Asked = {
  readonly register: string;
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly from: ImportFrom;
  readonly for: ImportFor;
};
type Detail = { readonly field?: string; readonly part?: string; readonly packageCode?: string };
type Planned = { readonly described: Described; readonly files: Beginning["files"] };

/** The most addresses a filter's numbers are asked at, in place of the register's whole file. */
const ASKED_MOST = 20;

/** The files an import reads: the parts asked for; or, where the filter asks for numbers alone that the source answers
 *  one at a time, those answers. */
function filesFor(
  described: Described,
  { parts, filter, from }: Asked,
): Beginning["files"] | { readonly unknown: string } {
  const named =
    parts === null ? described.files : parts.map((part) => described.files.find((one) => one.part === part));
  const missing = named.findIndex((file) => file === undefined);
  if (missing !== -1) return { unknown: parts?.[missing] ?? "" };
  const files = named.filter((file) => file !== undefined);
  if (from.at === "document") {
    const [file] = files;
    if (file === undefined || files.length > 1) return { unknown: "" };
    return [{ part: file.part, address: null, inside: file.inside, document: from.document, answers: false }];
  }
  const { identifiers } = filter;
  if (identifiers !== null && identifiers.length <= ASKED_MOST && files.length === 1) {
    const answers = identifiers.map(({ is, space, value }) => {
      const one = described.rowsFor.find((held) => held.is === is && (space === null || held.space === space));
      return one?.address.replaceAll("{value}", encodeURIComponent(value.trim())) ?? null;
    });
    if (answers.every((address) => address !== null))
      return answers.map((address) => ({
        part: files[0]?.part ?? "",
        address,
        inside: null,
        document: null,
        answers: true,
      }));
  }
  return files.map(({ part, address, inside }) => ({ part, address, inside, document: null, answers: false }));
}

/** Judges whether an import may be planned, or begun, as asked, in the order its refusals are listed. */
export function judgeImport(
  state: RegistersState,
  ctx: CallContext,
  given: Asked,
): Outcome<Planned, Exclude<ImportRefused, "not_that_register">, Detail> {
  const described = toldOf(state, ctx, given.register);
  if (described === null) return refuse("register_unknown");
  if (isGone(described)) return refuse("no_longer_listed");
  // canon:6w0wxd — Public registers
  if (officersWait(described) !== null) return refuse("officers_wait");
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  if (described.access !== "open" && given.from.at === "source") return refuse("act_required");
  const kept = keptColumns(described);
  if (described.form === null || kept.length === 0 || described.files.length === 0) return refuse("columns_unsaid");
  const files = filesFor(described, given);
  if ("unknown" in files) return refuse("part_unknown", { part: files.unknown });
  const fault = filterFault(given.filter, true);
  if (fault !== null) return refuse(fault.code, { field: fault.field });
  const cannot = unanswerable(
    given.filter,
    kept.map(({ role }) => role),
  );
  if (cannot !== null) return refuse("filter_unanswerable", { field: cannot });
  if (given.from.at === "document") {
    const held = documentFault(state, ctx, given.from.document);
    if (held !== null) return refuse(held);
  }
  const project = given.for === "team" ? null : given.for.project;
  const joined = mayJoinIn(state, ctx, project);
  return joined === null ? accept({ described, files }) : refuse(joined);
}

/** The import of the same register, parts and filter for the same project, or for the team, that stands. */
export function sameImport(state: RegistersState, given: Asked): Row | null {
  const project = given.for === "team" ? null : given.for.project;
  const parts = given.parts === null ? null : written([...given.parts].sort());
  return state.row(
    sql`SELECT * FROM ${IMPORT} WHERE register = ${given.register} AND filter_key = ${filterKey(given.filter)} AND project IS ${project} AND parts IS ${parts} ORDER BY seq LIMIT 1`,
  );
}

// ---- figures ----

const NOTHING: Figure = { figure: null, why: "not_stated" };
/** What a plan says of an import, by each figure. */
type Figures = Pick<ImportPlan, "asks" | "keeps" | "adds" | "changes" | "holds" | "inStretches" | "leftOut">;
/** Up to so many kept files are looked through for the rows of a sample; beyond that a count tells. */
const LOOKED_THROUGH = 8;

type Sampled =
  | {
      readonly figures: Figures;
      readonly fault: null;
    }
  | { readonly fault: "not_that_register" | "source_unread"; readonly packageCode?: string };

/** Estimates one file from its front. */
async function sample(
  state: RegistersState,
  ctx: CallContext,
  described: Described,
  filter: RowFilter,
  file: Beginning["files"][number],
): Promise<Sampled> {
  const open: OpenFile =
    file.document === null
      ? fromAddress(state, ctx, String(file.address), BY_CALLER)
      : fromDocument(state, ctx, file.document);
  const { form } = described;
  if (form === null) return { fault: "not_that_register" };
  let headings: readonly string[] | null =
    form.as === "delimited" && form.headings.stand === "given" ? form.headings.headings : null;
  if (form.as === "delimited" && form.headings.stand === "at_address") {
    const comma = { ...form, delimiter: "comma", headings: { stand: "first_row" } } as const;
    await readOn(
      fromAddress(state, ctx, form.headings.address, BY_CALLER),
      { form: comma, inside: null },
      null,
      budgetOf(state, 1_000_000),
      async (some) => {
        for (const { cells } of some) headings ??= cells;
      },
    );
    if (headings === null) return { fault: "source_unread", packageCode: "no_rows" };
  }
  let taker: Taker | null = null;
  let columns = headings === null ? null : columnsOf(described, headings);
  let isOther = headings !== null && columns === null;
  const cleaner = new Cleaner(
    state.given.view(),
    keptColumns(described).map(({ role }) => role),
  );
  const makeTaker = (): Taker | null =>
    columns === null
      ? null
      : new Taker({
          described,
          columns,
          filter,
          cleaner,
          isHeld: () => false,
          // Nothing of a sample is kept.
          hold: async () => "" as Sha256Hex,
          keepsText: false,
        });
  const wanted: string[][] = [];
  const end = await readOn(open, { form, inside: file.inside }, null, budgetOf(state, 1_048_576), async (records) => {
    const each = [...records] as DelimitedRecord[];
    if (columns === null && !isOther) {
      const first = each.shift();
      if (first === undefined) return;
      columns = columnsOf(described, first.cells);
      isOther = columns === null;
    }
    taker ??= makeTaker();
    if (taker === null) return;
    for (const record of each) {
      const before = taker.tally.wanted;
      await taker.take([record]);
      if (taker.tally.wanted > before && wanted.length < 2_000 && columns !== null) {
        const at = columns.at;
        wanted.push([...cleaner.clean(at.map((n) => record.cells[n] ?? "")).cells]);
      }
    }
  });
  if (isOther) return { fault: "not_that_register" };
  if (end.end === "unread") return { fault: "source_unread", packageCode: end.unread.code };
  if (end.end === "cut") return wholeOnly(described, state, file);
  const done = taker as Taker | null;
  const kept = columns as ReturnType<typeof columnsOf>;
  if (end.end === "no_rows" || end.end === "unchanged" || done === null || kept === null)
    return { fault: file.document === null ? "source_unread" : "not_that_register", packageCode: "no_rows" };

  const isWhole = end.end === "whole";
  const facts = isWhole ? end.facts : end.from.facts;
  const at = state.instant();
  const counted = (figure: number): Figure => ({ figure, how: "counted", at });
  const packed = isWhole ? null : end.from.packed;
  const total = packed?.bytes ?? facts.bytes;
  const readBytes = isWhole ? 1 : end.from.at - (packed?.begins ?? 0);
  const scale = isWhole ? 1 : total === null ? null : total / Math.max(1, readBytes);
  const scaled = (figure: number): Figure =>
    isWhole ? counted(figure) : scale === null ? NOTHING : { figure: Math.round(figure * scale), how: "estimated", at };
  const { tally } = done;
  const met = await metOf(state, described.register, file.part, wanted, kept.keyed);
  return {
    fault: null,
    figures: {
      asks: total === null ? (isWhole ? counted(end.bytes) : NOTHING) : { figure: total, how: "stated", at },
      keeps: scaled(tally.bytes),
      ...(met === null
        ? {
            adds: { figure: null, why: "not_asked" },
            changes: { figure: null, why: "not_asked" },
            holds: { figure: null, why: "not_asked" },
          }
        : shares(met, tally.wanted, wanted.length, scaled)),
      inStretches: file.document !== null || facts.strong !== null || isWhole,
      leftOut: kept.leftOut,
    },
  };
}
const budgetOf = (state: RegistersState, bytes: number) => ({
  until: state.now() + RUN_MS,
  now: () => state.now(),
  bytes,
});

type Met = { readonly adds: number; readonly changes: number; readonly holds: number };
function shares(met: Met, wanted: number, sampled: number, scaled: (figure: number) => Figure) {
  const of = (count: number) => scaled(sampled === 0 ? 0 : Math.round((count * wanted) / sampled));
  return { adds: of(met.adds), changes: of(met.changes), holds: of(met.holds) };
}

/** A register whose source serves it only whole: nothing of its rows is told, but how large it is. */
function wholeOnly(described: Described, state: RegistersState, file: Beginning["files"][number]): Sampled {
  const part = partsOf(state, described).find((one) => one.part === file.part);
  return {
    fault: null,
    figures: {
      asks: part?.bytes ?? NOTHING,
      keeps: NOTHING,
      adds: NOTHING,
      changes: NOTHING,
      holds: NOTHING,
      inStretches: false,
      leftOut: [],
    },
  };
}

/** How rows of a sample stand against those held; `null` where that takes a count. */
async function metOf(
  state: RegistersState,
  register: string,
  part: string,
  rows: readonly (readonly string[])[],
  keyed: readonly number[],
): Promise<Met | null> {
  const segments = segmentsOf(state, register, part);
  if (segments.length === 0) return { adds: rows.length, changes: 0, holds: 0 };
  if (segments.length > LOOKED_THROUGH) return null;
  const held = new Map<string, string>();
  for (const { seg } of segments) {
    const index = indexOf(state, seg);
    const passed = passedIn(state, seg);
    for (const { known, cells, n } of index === null ? [] : heldRead(await index.known(0, 255), seg))
      if (!passed.has(n)) held.set(keyOf(known), keyOf(cells));
  }
  const met = { adds: 0, changes: 0, holds: 0 };
  for (const row of rows) {
    const digests = digestsOf(row, keyed);
    const cells = digests.key === null ? undefined : held.get(keyOf(digests.key));
    if (cells === keyOf(digests.cells.subarray(0, 8)) || held.has(keyOf(looseOf(digests, 0)))) met.holds += 1;
    else if (cells !== undefined) met.changes += 1;
    else met.adds += 1;
  }
  return met;
}

/** About how many minutes so many bytes take, by the pace of the readings made here before. */
function minutesFor(state: RegistersState, asks: Figure): number | null {
  if (asks.figure === null) return null;
  let bytes = 0;
  let took = 0;
  for (const row of state.rows(
    sql`SELECT bytes, began, ended FROM ${READING} WHERE doing = 'done' AND bytes > 0 ORDER BY reading DESC LIMIT 20`,
  )) {
    bytes += Number(row.bytes);
    took += Math.max(1_000, msOf(String(row.ended)) - msOf(String(row.began)));
  }
  return bytes === 0 ? null : Math.max(1, Math.ceil((asks.figure * took) / bytes / 60_000));
}

// ---- plans ----

export async function planImport(
  state: RegistersState,
  ctx: CallContext,
  { by, ...given }: Asked & { readonly by: "estimate" | "count" },
): Promise<Outcome<ImportPlan, ImportRefused | "source_unread", Detail>> {
  const judged = judgeImport(state, ctx, given);
  if (!judged.ok) return judged;
  const { described, files } = judged.value;
  const each: Figures[] = [];
  for (const file of files) {
    const sampled = await sample(state, ctx, described, given.filter, file);
    if (sampled.fault !== null)
      return refuse(sampled.fault, sampled.packageCode === undefined ? {} : { packageCode: sampled.packageCode });
    each.push(sampled.figures);
  }
  const all = (of: (figures: Figures) => Figure) => together(each.map(of));
  const figures: Figures = {
    asks: all(({ asks }) => asks),
    keeps: all(({ keeps }) => keeps),
    adds: all(({ adds }) => adds),
    changes: all(({ changes }) => changes),
    holds: all(({ holds }) => holds),
    inStretches: each.every(({ inStretches }) => inStretches === true),
    leftOut: each[0]?.leftOut ?? [],
  };
  const plan = state.newId("PLAN");
  state.write(ctx.caller, (tx) => {
    const beginning = {
      import: null,
      described,
      filter: given.filter,
      because: "member_asked",
      member: ctx.caller,
      files,
    } as const;
    const reading = by === "count" ? begin(state, tx, beginning) : null;
    // A count's own id is its plan's, by which fetch is directed.
    if (reading !== null) runIn(tx, sql`UPDATE ${READING} SET id = ${plan} WHERE reading = ${reading}`);
    runIn(
      tx,
      sql`INSERT INTO ${PLAN} (plan, by, made_ms, project, asked, figures, described, reading) VALUES (${plan}, ${ctx.caller}, ${state.now()}, ${given.for === "team" ? null : given.for.project}, ${written(given)}, ${written(figures)}, ${written(described)}, ${reading})`,
    );
  });
  if (by === "count") await state.arm();
  return accept(planTold(state, ctx, planRow(state, ctx, plan) as Row));
}

/** A plan of the caller's that is not over a week old. */
export function planRow(state: RegistersState, ctx: CallContext, plan: string): Row | null {
  const row = state.row(sql`SELECT * FROM ${PLAN} WHERE plan = ${plan} AND by = ${ctx.caller}`);
  return row === null || Number(row.made_ms) + PLAN_KEPT <= state.now() ? null : row;
}

export function countOf(state: RegistersState, row: Row): PlanCount {
  const reading = numberOrNull(row.reading);
  const held = reading === null ? null : readingRow(state, reading);
  if (held === null) return { count: "not_asked" };
  const doing = String(held.doing);
  const at = String(held.ended) as Instant;
  if (doing === "done") return { count: "done", at };
  if (doing === "cut") return { count: "ended", at, cut: json<ReadingCut | { readonly why: "member_gone" }>(held.cut) };
  return {
    count: "going_on",
    since: String(held.began) as Instant,
    bytesRead: Number(held.bytes),
    rowsRead: Number(held.rows_read),
  };
}

export function planTold(state: RegistersState, ctx: CallContext, row: Row): ImportPlan {
  const given = json<Asked>(row.asked);
  const count = countOf(state, row);
  const estimated = json<Figures>(row.figures);
  let figures = estimated;
  if (count.count === "done") {
    const { counts } = readingOf(readingRow(state, Number(row.reading)) as Row);
    const figure = (value: number): Figure => ({ figure: value, how: "counted", at: count.at });
    const { added, changed, held } = counts as Counts;
    figures = {
      ...estimated,
      keeps: figure((counts as { readonly bytesKept?: number }).bytesKept ?? 0),
      adds: figure(added),
      changes: figure(changed),
      holds: figure(held),
    };
  }
  const described = describe(state, given.register) ?? json<Described>(row.described);
  return {
    plan: String(row.plan) as PlanId,
    register: given.register as RegisterId,
    parts: given.parts,
    filter: given.filter,
    from: given.from,
    for: given.for,
    ...figures,
    minutes: minutesFor(state, figures.asks),
    watched: watchedTold(state, ctx, given, described, figures),
    counted: count,
  };
}

/** Whether an import would then be watched: one that stands is told as it is. */
function watchedTold(
  state: RegistersState,
  ctx: CallContext,
  given: Asked,
  described: Described,
  { asks, inStretches }: Figures,
): ImportPlan["watched"] {
  const stands = sameImport(state, given);
  const why =
    stands !== null
      ? notWatched(state, ctx, stands)
      : unwatchable(state, ctx, {
          described,
          filter: given.filter,
          project: given.for === "team" ? null : given.for.project,
          fromDocument: given.from.at === "document",
          wholeOnly: inStretches === false,
        });
  return why === null ? { watched: true, every: "weekly", asks } : { watched: false, why };
}

export async function readPlan(
  state: RegistersState,
  ctx: CallContext,
  { plan }: { readonly plan: string },
): Promise<Outcome<ImportPlan, "plan_unknown">> {
  const row = planRow(state, ctx, plan);
  return row === null ? refuse("plan_unknown") : accept(planTold(state, ctx, row));
}

export async function stopCounting(
  state: RegistersState,
  ctx: CallContext,
  { plan }: { readonly plan: string },
): Promise<Outcome<ImportPlan, "plan_unknown" | "nothing_under_way">> {
  const row = planRow(state, ctx, plan);
  if (row === null) return refuse("plan_unknown");
  const reading = numberOrNull(row.reading);
  const held = reading === null ? null : readingRow(state, reading);
  if (reading === null || held === null || !isUnderWay(String(held.doing))) return refuse("nothing_under_way");
  state.write(ctx.caller, (tx) => cutReading(state, tx, reading, { why: "stopped", by: ctx.caller as Actor }));
  return accept(planTold(state, ctx, row));
}

// ---- a filter to begin from ----

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export async function prefillFilter(
  state: RegistersState,
  ctx: CallContext,
  { register, project }: { readonly register: string; readonly project: string },
): Promise<
  Outcome<
    { readonly filter: RowFilter; readonly filled: readonly (keyof RowFilter)[]; readonly unread: boolean },
    "register_unknown" | "project_unknown"
  >
> {
  const described = toldOf(state, ctx, register);
  if (described === null) return refuse("register_unknown");
  if (!seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  const reader = state.slots.facts;
  const facts = reader === null ? null : asked(() => reader(ctx, project as never));
  if (facts === null) return accept({ filter: NO_FILTER, filled: [], unread: reader !== null });
  const roles = keptColumns(described).map(({ role }) => role);
  const numbers = roles.flatMap((role) => (role.holds === "identifier" && role.space !== null ? [role] : []));
  const identifiers: NonNullable<RowFilter["identifiers"]>[number][] = [];
  const names: string[] = [];
  const organizations: string[] = [];
  const has = (holds: string) => roles.some((role) => role.holds === holds);
  for (const { entity } of facts.about) {
    const read = entityOf(state.given.entities, ctx, entity);
    if (!read.ok) continue;
    const { kind, label, identifiers: held } = read.value;
    const by = numbers.flatMap(({ is, space }) =>
      held.filter((one) => one.space === space).map(({ value }) => ({ is, space, value })),
    );
    if (by.length > 0) identifiers.push(...by);
    else if (kind === "person") {
      if (has("name")) names.push(label);
    } else if (has("organization")) organizations.push(label);
    else if (has("name")) names.push(label);
  }
  const list = <T>(values: readonly T[]): readonly T[] | null => (values.length === 0 ? null : values.slice(0, 200));
  const { days } = facts;
  const isBounded = days !== null && (days.from !== null || days.to !== null);
  // A row is wanted that meets every field, so one the project knows only by name and another only by number can't be
  // asked for at once: the numbers, which are surer, are taken.
  const filter: RowFilter = {
    ...NO_FILTER,
    identifiers: list(identifiers),
    // An organization's name stands among the names too, so that people and organizations are asked for together.
    names: identifiers.length > 0 || names.length === 0 ? null : list([...names, ...organizations]),
    organizations: identifiers.length > 0 || names.length > 0 ? null : list(organizations),
    days: has("day") && isBounded ? days : null,
    places: has("place") || has("address") ? list(facts.places) : null,
  };
  const filled = (Object.keys(filter) as (keyof RowFilter)[]).filter((field) => filter[field] !== null);
  return accept({ filter, filled, unread: false });
}
