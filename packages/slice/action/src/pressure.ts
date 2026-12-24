// Pressure put on the team, wherever it came: a reply to an action, something recorded outside any, or something filed
// for a case's docket, which the docket marks and keeps.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type DocketPosition,
  docketMovedAfter,
  type FilingId,
  type FilingShown,
  type PressureKind,
  readFiling,
} from "@civicsmith/slice-docket";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { EntryId, PressureAt, PressureId, PressureListed, PressureShown } from "../contract.ts";
import { type ActRefused, act, type Barred } from "./acting.ts";
import { actionRead } from "./action.ts";
import { arisenOf, entrySeen, heldShown } from "./entry.ts";
import { PRESSURE_ID, pressureId } from "./ids.ts";
import { ACTION_PAGE_MAX, FEED_MOST } from "./limits.ts";
import { asShown, keepMark, type Mark, markShown, marksOf, pressureJudged } from "./marks.ts";
import { type Answer, accept, type Judged, must, refuse, refuseOf } from "./outcome.ts";
import { type Placed, pageOf } from "./positions.ts";
import { heldJudged, keepAccount } from "./recording.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, actRefused, positionRefused, runIn, setReached } from "./state.ts";
import { ACTION, ENTRY, FILED, HOLD, MARK, PRESSURE, UNNEEDED } from "./tables.ts";
import { bit, limitOf, plain, textOrNull } from "./values.ts";
import { isDayPast } from "./when.ts";
import { keepAct, newAct } from "./write.ts";

// ---- marking and recording it ----

type Outside = { readonly id: PressureId; readonly project: Id<string> | null };
/** Pressure recorded outside any action, where the call may see it: as its project's thinking is seen. */
export function outsideSeen(eyes: Eyes, id: unknown): Outside | null {
  const read = pressureId(id);
  if (read === null || !eyes.pressure(read)) return null;
  const row = eyes.state.row(sql`SELECT bundle FROM ${PRESSURE} WHERE pressure = ${read}`);
  return { id: read, project: textOrNull<Id<string>>(row?.bundle) };
}

// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:2ch1t7 — Pressure is evidence
export async function markRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly on: { readonly entry: string } | { readonly pressure: string };
    readonly pressure: C.PressureAsked | null;
  },
): Answer<{ readonly marked: PressureShown | null }, ActRefused | C.EntryUnknown | C.PressureUnknown> {
  type Codes = Barred | C.TextMalformed | C.EntryUnknown | C.PressureUnknown;
  const done = await act(state, ctx, (tx, eyes): Judged<{ came: string; project: Id<string> | null }, Codes> => {
    const barred = actRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const { on, pressure } = args;
    const seen = "entry" in on ? entrySeen(eyes, on.entry) : null;
    const outside = "pressure" in on ? outsideSeen(eyes, on.pressure) : null;
    if ("entry" in on && (seen === null || seen.entry.is !== "received" || seen.entry.taken !== null))
      return refuseOf("entry_unknown", [on.entry]);
    if ("pressure" in on && outside === null) return refuse("pressure_unknown");
    const project = seen?.action.project ?? outside?.project ?? null;
    const position = positionRefused(state, ctx, project);
    if (position !== null) return refuse(position);
    const read = pressure === null ? null : pressureJudged(pressure);
    if (read !== null && !read.ok) return read;
    const [came, bundle] = seen === null ? [outside?.id ?? "", project] : [seen.entry.id, seen.action.id];
    const [kept, at] = [newAct(state), state.instant()];
    const mark = pressure === null || read === null ? null : { kind: pressure.kind, note: read.value };
    keepMark(tx, { came, bundle, act: kept, by: ctx.caller, at }, mark);
    if (seen !== null)
      keepAct(state, tx, seen.action, {
        did: "pressure_marked",
        act: kept,
        by: ctx.caller,
        at,
        part: mark === null ? null : "pressure",
        on: seen.entry.id,
        entry: seen.entry.id,
      });
    return accept({ came, project });
  });
  if (!done.ok) return done;
  const { came, project } = done.value;
  return accept({ marked: markShown(new Sight(new Eyes(state, ctx), project), came) });
}

// canon:z6r80t — Document pressure against supporters as evidence
export const recordRun = (
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly on: string;
    readonly pressure: C.PressureAsked;
    readonly held: C.HeldAsAsked;
  },
): Answer<
  { readonly pressure: PressureId },
  Exclude<Barred, C.ActionUnknown> | C.TextMalformed | C.DocumentUnknown | C.DayMalformed
> =>
  act(state, ctx, (tx, eyes) => {
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, args.project);
    if (refused !== null) return refuse(refused);
    if (!isDayPast(state, args.on)) return refuse("day_malformed");
    const note = pressureJudged(args.pressure);
    if (!note.ok) return note;
    const held = heldJudged(eyes, args.held);
    if (!held.ok) return held;
    const [kept, at] = [newAct(state), state.instant()];
    const id: PressureId = must(allocateId(tx, PRESSURE_ID, Number(at.slice(0, 4)), null), "an id of pressure");
    const account = keepAccount(tx, args.project, kept, held.value);
    runIn(
      tx,
      sql`INSERT INTO ${PRESSURE} (pressure, bundle, act, on_day, document, account, by_actor, at) VALUES (${id}, ${args.project}, ${kept}, ${args.on}, ${held.value.document}, ${account}, ${ctx.caller}, ${at})`,
    );
    const mark = { came: id, bundle: args.project, act: kept, by: ctx.caller, at };
    keepMark(tx, mark, { kind: args.pressure.kind, note: note.value });
    return accept({ pressure: id });
  });

// ---- what the docket marked ----

export type Filed = {
  readonly filing: FilingId;
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly kind: PressureKind | null;
  readonly at: Instant;
};
const READ = "docket";
const readOn = (state: ActionState, after: DocketPosition | null) => {
  const { moved, next } = docketMovedAfter(state.given.docket, after, FEED_MOST);
  const filed = moved.flatMap((one): Filed[] =>
    one.happened === "pressure"
      ? [{ filing: one.filing, case: one.case, project: one.project, kind: one.kind, at: one.at }]
      : [],
  );
  return { filed, next, isDone: moved.length === 0 };
};
const reachedDocket = (state: ActionState): DocketPosition | null => {
  const at = state.reached(READ);
  return at === null ? null : (Number(at) as DocketPosition);
};
export const docketWaits = (state: ActionState): boolean =>
  docketMovedAfter(state.given.docket, reachedDocket(state), 1).moved.length > 0;
/** Reads on in the docket's feed, and says whether there was anything. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export function takeDocket(state: ActionState, ctx: CallContext): boolean {
  const { filed, next, isDone } = readOn(state, reachedDocket(state));
  if (isDone || next === null) return false;
  state.write(ctx, (tx) => {
    for (const one of filed) keepFiled(tx, one);
    setReached(tx, READ, String(next));
  });
  return true;
}
const keepFiled = (tx: Transaction, one: Filed): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${FILED} (filing, in_case, project, kind, at) VALUES (${one.filing}, ${one.case}, ${one.project}, ${one.kind}, ${one.at}) ON CONFLICT (filing) DO UPDATE SET kind = excluded.kind, at = excluded.at`,
  );

/** The filings marked as pressure now, those the feed tells of and nobody has taken in yet among them. */
export function filedNow(state: ActionState): readonly (Filed & { readonly n: number })[] {
  const held = new Map<string, Filed & { n: number }>();
  for (const row of state.rows(sql`SELECT * FROM ${FILED} ORDER BY n`))
    held.set(String(row.filing), {
      n: Number(row.n),
      filing: String(row.filing) as FilingId,
      case: String(row.in_case) as Id<"CASE">,
      project: String(row.project) as Id<string>,
      kind: textOrNull<PressureKind>(row.kind),
      at: String(row.at) as Instant,
    });
  let after = reachedDocket(state);
  for (let read = readOn(state, after); !read.isDone; read = readOn(state, after)) {
    for (const one of read.filed) held.set(one.filing, { ...one, n: held.get(one.filing)?.n ?? held.size + 1 });
    after = read.next;
  }
  return [...held.values()].filter(({ kind }) => kind !== null);
}
/** A filing marked as pressure as the call may read it, `null` where it may not, or it is marked no more. */
export async function filingRead(
  state: ActionState,
  ctx: CallContext,
  filing: string,
): Promise<{ readonly shown: FilingShown; readonly pressure: NonNullable<FilingShown["pressure"]> } | null> {
  const read = await call(state.given.ops, ctx, readFiling, { filing });
  return read.ok && read.value.pressure !== null
    ? { shown: read.value as unknown as FilingShown, pressure: read.value.pressure }
    : null;
}

// ---- where it came ----

/** Where pressure came, as a hold keeps it: by its own id, and for a filing with its case. */
export type From =
  | { readonly entry: EntryId }
  | { readonly filing: FilingId; readonly case: Id<"CASE"> }
  | { readonly pressure: PressureId };
export const cameOf = (from: From): string =>
  "entry" in from ? from.entry : "filing" in from ? from.filing : from.pressure;

/** Pressure named from outside, where it is recorded, still said to be some, and seen by the call; with its kind. */
export async function fromSeen(
  eyes: Eyes,
  asked: C.HoldFromAsked,
): Promise<{ readonly from: From; readonly kind: PressureKind; readonly bundle: string | null } | null> {
  const { state, ctx } = eyes;
  if ("filing" in asked) {
    const held = filedNow(state).find(({ filing }) => filing === asked.filing);
    const read = held === undefined ? null : await filingRead(state, ctx, held.filing);
    if (held === undefined || read === null) return null;
    return { from: { filing: held.filing, case: held.case }, kind: read.pressure.kind, bundle: held.project };
  }
  const seen = "entry" in asked ? entrySeen(eyes, asked.entry) : null;
  const outside = "pressure" in asked ? outsideSeen(eyes, asked.pressure) : null;
  const came = seen?.entry.id ?? outside?.id;
  const kind = came === undefined ? null : (marksOf(state, came)[0]?.kind ?? null);
  if (kind === null) return null;
  if (seen !== null) return { from: { entry: seen.entry.id }, kind, bundle: seen.action.id };
  return outside === null ? null : { from: { pressure: outside.id }, kind, bundle: outside.project };
}

/** Where pressure came as the call reads it, `null` where it may not see it. */
export function cameShown(eyes: Eyes, from: From): PressureAt | null {
  const { state } = eyes;
  if ("filing" in from) return from;
  if ("entry" in from) {
    const seen = entrySeen(eyes, from.entry);
    return seen === null ? null : { entry: seen.entry.id, action: seen.action.id };
  }
  const outside = outsideSeen(eyes, from.pressure);
  const row = state.row(sql`SELECT * FROM ${PRESSURE} WHERE pressure = ${from.pressure}`);
  if (outside === null || row === null) return null;
  const held = { document: textOrNull(row.document), account: bit(row.account) };
  const sight = new Sight(eyes, outside.project);
  return { pressure: outside.id, held: heldShown(sight, String(row.act) as C.ActionActId, held) };
}

/** What a member did about a litigation hold for a legal threat, the latest of it. */
// canon:7vkb7r — Litigation hold
export function holdSaid(state: ActionState, came: string): NonNullable<PressureListed["hold"]> {
  const holds = state.rows(
    sql`SELECT released_at FROM ${HOLD} WHERE json_extract(from_what, '$.came') = ${came} ORDER BY n DESC`,
  );
  if (holds.some((row) => row.released_at === null)) return "stands";
  const said = state.row(sql`SELECT at FROM ${UNNEEDED} WHERE came = ${came}`);
  const [released] = holds;
  if (said !== null && (released === undefined || String(said.at) > String(released.released_at))) return "not_needed";
  return released === undefined ? "nobody_said" : "released";
}

// ---- listing it ----

export type Pressed = {
  readonly from: From;
  readonly project: Id<string> | null;
  readonly kind: PressureKind;
  /** Who said that it is pressure, `null` for the docket's, which keeps it. */
  readonly by: Actor | null;
  readonly at: Instant;
  readonly n: number;
};
/** All that is said to be pressure now, whoever may see it. */
export function pressedNow(state: ActionState): readonly Pressed[] {
  const last = sql`SELECT m.*, e.action, p.bundle AS project, e.taken_at FROM ${MARK} m LEFT JOIN ${ENTRY} e ON e.entry = m.came LEFT JOIN ${PRESSURE} p ON p.pressure = m.came WHERE m.n = (SELECT max(o.n) FROM ${MARK} o WHERE o.came = m.came) AND m.kind IS NOT NULL ORDER BY m.n`;
  const marked = state.rows(last).flatMap((row): Pressed[] => {
    if (row.taken_at !== null) return [];
    const action =
      row.action === null ? null : state.row(sql`SELECT * FROM ${ACTION} WHERE action = ${String(row.action)}`);
    return [
      {
        from: action === null ? { pressure: String(row.came) as PressureId } : { entry: String(row.came) as EntryId },
        project: action === null ? textOrNull<Id<string>>(row.project) : actionRead(action).project,
        kind: String(row.kind) as PressureKind,
        by: String(row.by_actor) as Actor,
        at: String(row.at) as Instant,
        n: 2 * Number(row.n),
      },
    ];
  });
  const filed = filedNow(state).map(
    ({ filing, case: of, project, kind, at, n }): Pressed => ({
      from: { filing, case: of },
      project,
      kind: kind as PressureKind,
      by: null,
      at,
      n: 2 * n + 1,
    }),
  );
  return [...marked, ...filed];
}

export async function pressuresRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly action: string | null;
    readonly holdUnsaid: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.ActionPage<PressureListed>, C.ActionUnknown | "project_absent" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  if (args.project !== null && !eyes.project(args.project)) return refuse("project_absent");
  if (args.action !== null && eyes.action(args.action) === null) return refuse("action_unknown");
  const rows = pressedNow(state).flatMap((one): Placed<Pressed>[] => {
    if (args.project !== null && one.project !== args.project) return [];
    if (args.holdUnsaid && (one.kind !== "legal" || holdSaid(state, cameOf(one.from)) !== "nobody_said")) return [];
    return [{ row: one, order: [Date.parse(one.at), one.n] }];
  });
  const { after, limit, ...list } = args;
  const asked = { after, most: limitOf(limit, ACTION_PAGE_MAX), newestFirst: true };
  return pageOf(state, ["pressures", plain(list)], asked, rows, async (one): Promise<PressureListed | null> => {
    const came = cameShown(eyes, one.from);
    if (came === null || (args.action !== null && !("action" in came && came.action === args.action))) return null;
    const id = cameOf(one.from);
    const hold = one.kind === "legal" ? holdSaid(state, id) : null;
    const { project } = one;
    if ("filing" in came) {
      const read = await filingRead(state, ctx, came.filing);
      if (read === null) return null;
      const { kind, note, by, at } = read.pressure;
      // The docket keeps no act of its own for a note, so the filing stands for it.
      const written = { act: came.filing as string as C.ActionActId, words: note, drafted: null };
      return { kind, note: written, by, at, came, before: [], opened: [], project, hold };
    }
    const sight = new Sight(eyes, project);
    const [stands, ...before] = marksOf(state, id).map((mark: Mark) => asShown(sight, mark));
    if (stands == null) return null;
    const opened = arisenOf(eyes, id).flatMap((each): QuestionId[] => ("question" in each ? [each.question] : []));
    return { ...stands, came, before, opened, project, hold };
  });
}
