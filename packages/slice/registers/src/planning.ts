// What bringing a register in would do, worked out before anything is brought in: at once, from the source's own figures
// and the front of its file; or, when a member asks, by a count that reads the whole and keeps nothing.

import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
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
import { type Columns, columnsOf, Taker } from "./arriving.ts";
import type { DelimitedRecord } from "./delimited.ts";
import {
  type Described,
  describe,
  isGone,
  isKeyLeftOut,
  keptColumns,
  officersWait,
  partsOf,
  together,
  toldOf,
} from "./describing.ts";
import { filterFault, filterKey, isEverything, NO_FILTER, unanswerable } from "./filter.ts";
import { Cleaner } from "./keeping.ts";
import { type Came, cameRead, type Held, heldRead, match } from "./matching.ts";
import { BY_CALLER, documentFault } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import {
  type Beginning,
  barredOf,
  begin,
  type Counts,
  cutReading,
  isUnderWay,
  readingOf,
  readingRow,
} from "./reading.ts";
import { readOn } from "./reading-file.ts";
import { indexOf, passedIn, segmentsOf } from "./segments.ts";
import { mayJoinIn, seesHeldProject, seesRow } from "./sight.ts";
import { fromAddress, fromDocument, type OpenFile } from "./source.ts";
import { asked, type RegistersState, runIn } from "./state.ts";
import { COUNTING, IMPORT, PLAN, READING } from "./tables.ts";
import { FILTER_LIMITS, json, msOf, numberOrNull, PLAN_KEPT, RUN_MS, written } from "./values.ts";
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

/** The files an import reads: the parts asked for; or, where the filter asks for numbers that the source answers one at a
 *  time, those answers. */
function filesFor(
  described: Described,
  { parts, filter, from }: Pick<Asked, "parts" | "filter" | "from">,
): Beginning["files"] | { readonly unknown: string } {
  const named =
    parts === null ? described.files : parts.map((part) => described.files.find((one) => one.part === part));
  const missing = named.findIndex((file) => file === undefined);
  if (missing !== -1) return { unknown: parts?.[missing] ?? "" };
  const files = named.filter((file) => file !== undefined);
  if (from.at === "document") {
    const [file] = files;
    if (file === undefined || files.length > 1) return { unknown: "" };
    return [
      { part: file.part, address: null, inside: file.inside, document: from.document, answers: false, asks: null },
    ];
  }
  const answers = files.length === 1 ? answersFor(described, filter) : null;
  if (answers !== null) return answers.map((one) => ({ part: files[0]?.part ?? "", ...one }));
  return files.map(({ part, address, inside }) => ({
    part,
    address,
    inside,
    document: null,
    answers: false,
    asks: null,
  }));
}

/** The addresses at which an import is read; none where the register no longer has a part it asks for. */
export function addressesOf(described: Described, asked: Pick<Asked, "parts" | "filter">): readonly string[] {
  const files = filesFor(described, { ...asked, from: { at: "source" } });
  return "unknown" in files ? [] : files.flatMap(({ address }) => (address === null ? [] : [address]));
}

/** The addresses that answer to a filter's numbers, each with the filter its answer is read by, since it tells nothing of
 *  the others' rows; `null` where they do not answer for all of them. */
// canon:wwwc20 — A "no" always says which kind it is
function answersFor(
  described: Described,
  filter: RowFilter,
): readonly Omit<Beginning["files"][number], "part">[] | null {
  const { identifiers } = filter;
  if (identifiers === null) return null;
  const answers = new Map<string, Omit<Beginning["files"][number], "part">>();
  for (const { is, space, value } of identifiers) {
    const columns = keptColumns(described).flatMap(({ role }) =>
      role.holds === "identifier" && role.is === is && (space === null || role.space === space) ? [role.space] : [],
    );
    // A number of no space may stand in any column of its kind, and each space has an address of its own.
    for (const asked of new Set(space === null ? columns : [space])) {
      const one = described.rowsFor.find((held) => held.is === is && held.space === asked);
      if (one === undefined) return null;
      const address = one.address.replaceAll("{value}", encodeURIComponent(value.trim()));
      const asks = { ...filter, identifiers: [{ is, space: asked, value }] };
      answers.set(written([address, asked]), { address, inside: null, document: null, answers: true, asks });
    }
  }
  return answers.size > 0 && answers.size <= ASKED_MOST ? [...answers.values()] : null;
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
  if (described.form === null || kept.length === 0 || described.files.length === 0 || isKeyLeftOut(described))
    return refuse("columns_unsaid");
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
/** Of a sample no more pieces are looked for once it has so many rows. */
const SAMPLED_MOST = 100_000;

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
  const came: Came[] = [];
  const takerFor = (given: Columns | null): Taker | null =>
    given === null
      ? null
      : new Taker({
          described,
          columns: given,
          filter,
          cleaner,
          isHeld: () => false,
          // Nothing of a sample is kept but what its rows are known by, until they are set against those held.
          hold: async (list) => {
            if (came.length < SAMPLED_MOST) for (const row of cameRead(list, given.keyed.length > 0)) came.push(row);
            return "" as Sha256Hex;
          },
          keepsText: false,
        });
  const end = await readOn(open, { form, inside: file.inside }, null, budgetOf(state, 1_048_576), async (records) => {
    const each = [...records] as DelimitedRecord[];
    if (columns === null && !isOther) {
      const first = each.shift();
      if (first === undefined) return;
      columns = columnsOf(described, first.cells);
      isOther = columns === null;
    }
    taker ??= takerFor(columns);
    await taker?.take(each);
  });
  if (isOther) return { fault: "not_that_register" };
  if (end.end === "unread") return { fault: "source_unread", packageCode: end.unread.code };
  if (end.end === "cut") return wholeOnly(described, state, file);
  const done = taker as Taker | null;
  await done?.flush();
  const kept = columns as Columns | null;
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
  const met = await metOf(state, described.register, file.part, came, kept.keyed);
  const { sampled } = met ?? { sampled: 0 };
  // Whether a row that the filter does not want is a held one amended takes a count to tell.
  const isSure = sampled === tally.wanted && (isEverything(filter) || met?.isNew === true);
  const share = (count: number): Figure => {
    const figure = scaled(sampled === 0 ? 0 : Math.round((count * tally.wanted) / sampled));
    return isSure || figure.figure === null ? figure : { ...figure, how: "estimated" };
  };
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
        : { adds: share(met.adds), changes: share(met.changes), holds: share(met.holds) }),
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

/** How the rows of a sample stand against those held, as an import would find them, and of how many it was asked, with
 *  whether none is held at all; `null` where that takes a count. */
type Met = {
  readonly adds: number;
  readonly changes: number;
  readonly holds: number;
  readonly sampled: number;
  readonly isNew: boolean;
};
async function metOf(
  state: RegistersState,
  register: string,
  part: string,
  came: readonly Came[],
  keyed: readonly number[],
): Promise<Met | null> {
  const segments = segmentsOf(state, register, part);
  if (segments.length > LOOKED_THROUGH) return null;
  const held: Held[] = [];
  for (const { seg } of segments) {
    const index = indexOf(state, seg);
    const passed = passedIn(state, seg);
    for (const row of index === null ? [] : heldRead(await index.known(0, 255), seg))
      if (!passed.has(row.n)) held.push(row);
  }
  const { added, changed, stand } = match({
    came: came.map((row) => ({ ...row, piece: 0 })),
    held,
    covers: () => false,
    isLoose: () => false,
    hasKey: keyed.length > 0,
    barred: barredOf(state, register, part),
    isWhole: false,
  });
  return {
    adds: added,
    changes: changed.length,
    holds: stand.length,
    sampled: came.length,
    isNew: segments.length === 0,
  };
}

/** About how many minutes so many bytes take, by the pace of the readings made here before that the call may see. */
// canon:m3nb22 — A count is a disclosure
function minutesFor(state: RegistersState, ctx: CallContext, asks: Figure): number | null {
  if (asks.figure === null) return null;
  let bytes = 0;
  let took = 0;
  const seen = [
    ...state
      .rows(
        sql`SELECT r.bytes, r.began, r.ended, i.project FROM ${READING} r JOIN ${IMPORT} i ON i.import = r.import WHERE r.doing = 'done' AND r.bytes > 0 ORDER BY r.reading DESC LIMIT 200`,
      )
      .filter((row) => seesRow(ctx, row)),
    ...state.rows(
      sql`SELECT bytes, began, ended FROM ${COUNTING} WHERE doing = 'done' AND bytes > 0 AND as_member = ${ctx.caller} ORDER BY reading LIMIT 20`,
    ),
  ];
  for (const row of seen.sort((a, b) => (String(a.ended) < String(b.ended) ? 1 : -1)).slice(0, 20)) {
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
    const sampled = await sample(state, ctx, described, file.asks ?? given.filter, file);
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
    if (reading !== null) runIn(tx, sql`UPDATE ${COUNTING} SET id = ${plan} WHERE reading = ${reading}`);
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
    minutes: minutesFor(state, ctx, figures.asks),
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
  state.write(ctx.caller, (tx) => cutReading(state, tx, ctx, reading, { why: "stopped", by: ctx.caller as Actor }));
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
    {
      readonly filter: RowFilter;
      readonly filled: readonly (keyof RowFilter)[];
      readonly without: readonly EntityId[];
      readonly unread: boolean;
    },
    "register_unknown" | "project_unknown"
  >
> {
  const described = toldOf(state, ctx, register);
  if (described === null) return refuse("register_unknown");
  if (!seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  const reader = state.slots.facts;
  const facts = reader === null ? null : asked(() => reader(ctx, project as never));
  if (facts === null) return accept({ filter: NO_FILTER, filled: [], without: [], unread: reader !== null });
  const roles = keptColumns(described).map(({ role }) => role);
  const numbers = roles.flatMap((role) => (role.holds === "identifier" && role.space !== null ? [role] : []));
  const has = (holds: string) => roles.some((role) => role.holds === holds);
  type Known<T> = { readonly entity: EntityId; readonly by: readonly T[] };
  const identifiers: Known<NonNullable<RowFilter["identifiers"]>[number]>[] = [];
  const names: Known<string>[] = [];
  const organizations: Known<string>[] = [];
  for (const { entity } of facts.about) {
    const read = entityOf(state.given.entities, ctx, entity);
    if (!read.ok) continue;
    const { kind, label, identifiers: held } = read.value;
    const own = numbers.flatMap(({ is, space }) =>
      held.filter((one) => one.space === space).map(({ value }) => ({ is, space, value })),
    );
    if (own.length > 0) identifiers.push({ entity, by: own });
    else if (kind !== "person" && has("organization")) organizations.push({ entity, by: [label] });
    else if (has("name")) names.push({ entity, by: [label] });
  }
  const asksFor = new Set<EntityId>();
  /** As many as a list of a filter holds, `null` for none. */
  const list = <T>(known: readonly Known<T>[]): readonly T[] | null => {
    const values: T[] = [];
    for (const { entity, by } of known) {
      if (values.length + by.length > FILTER_LIMITS.entries) break;
      values.push(...by);
      asksFor.add(entity);
    }
    return values.length === 0 ? null : values;
  };
  const { days } = facts;
  const isBounded = days !== null && (days.from !== null || days.to !== null);
  const places = facts.places.slice(0, FILTER_LIMITS.entries);
  // A row is wanted that meets every field, so one the project knows only by name and another only by number can't be
  // asked for at once: the numbers, which are surer, are taken, and the answer names whoever is left.
  const isByNumber = identifiers.length > 0;
  const filter: RowFilter = {
    ...NO_FILTER,
    identifiers: list(identifiers),
    // An organization's name stands among the names too, so that people and organizations are asked for together.
    names: isByNumber || names.length === 0 ? null : list([...names, ...organizations]),
    organizations: isByNumber || names.length > 0 ? null : list(organizations),
    days: has("day") && isBounded ? days : null,
    places: (has("place") || has("address")) && places.length > 0 ? places : null,
  };
  const filled = (Object.keys(filter) as (keyof RowFilter)[]).filter((field) => filter[field] !== null);
  const without = facts.about.map(({ entity }) => entity).filter((entity) => !asksFor.has(entity));
  return accept({ filter, filled, without, unread: false });
}
