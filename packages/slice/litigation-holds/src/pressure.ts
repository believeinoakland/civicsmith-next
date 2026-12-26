// Pressure: recorded here where it came outside any action, and read here wherever it came. What a reply's or a filing's
// mark says is asked of its keeper at every look, and kept nowhere here.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, sql } from "@civicsmith/kernel-store";
import {
  type ActionActId,
  type ActionDeed,
  deedsOf,
  entryOf,
  type PressureShown,
  repliesMarked,
  sightOf,
} from "@civicsmith/slice-action";
import { openFor } from "@civicsmith/slice-citing";
import { pressureOf } from "@civicsmith/slice-docket";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { gate, thingsSeen } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type ArgsOf, PAGE_MAX, PRESSURE_ID } from "./declare.ts";
import { type HeldPressure, idOf, type Mark, marksOf, pressureHeld } from "./held.ts";
import { filingsMarked } from "./marked.ts";
import { Eyes, pressureFor, pressureSeenHere, type Threatened } from "./sight.ts";
import {
  add,
  deed,
  type Order,
  orderAt,
  pageOf,
  partRefused,
  type Slot,
  State,
  tieOf,
  type Wrote,
  workRefused,
} from "./state.ts";
import { DEED, PRESSURE } from "./tables.ts";
import { concerning, dayPast, heldBy, worded } from "./texts.ts";
import { threatReads } from "./threats.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

// ---- pressure that came outside any action ----

export async function recordRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.recordPressure>) {
  return state.transact(ctx, (tx) => {
    const none = workRefused(state, ctx) ?? partRefused(state, ctx, args.project);
    if (none !== null) return refuse(none, args.project === null ? {} : concerning(args.project));
    const on = dayPast(state, args.on);
    if (!on.ok) return on;
    const note = worded(args.pressure.note, "note", "note");
    if (!note.ok) return note;
    const held = heldBy(state, ctx, args.held);
    if (!held.ok) return held;
    const { document, account } = held.value;
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const pressure: C.PressureId = must(allocateId(tx, PRESSURE_ID, year, null), "an id of pressure");
    add(tx, PRESSURE, { thing: pressure, project: args.project, on_day: on.value, document });
    const wrote: Partial<Record<Slot, Wrote>> = { note: note.value, ...(account === null ? {} : { account }) };
    deed(state, tx, ctx.caller, pressure, "recorded", { kind: args.pressure.kind }, wrote);
    return accept({ pressure });
  });
}

/** Pressure recorded here that a member may work on, or why they may not. */
function workable(state: State, ctx: CallContext, id: string): Outcome<HeldPressure, Unworkable, OffendingItems> {
  const none = workRefused(state, ctx);
  if (none !== null) return refuse(none);
  const held = pressureSeenHere(state, ctx, id);
  if (held === null) return refuse("pressure_unknown", concerning(id));
  const outside = partRefused(state, ctx, held.project);
  return outside === null ? accept(held) : refuse(outside, concerning(id));
}
type Unworkable = NonNullable<ReturnType<typeof workRefused> | ReturnType<typeof partRefused>> | "pressure_unknown";

export async function markRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.markRecordedPressure>) {
  return state.transact(ctx, (tx) => {
    const one = workable(state, ctx, args.recorded);
    if (!one.ok) return one;
    const { pressure, project } = one.value;
    const said = args.pressure;
    const note = said === null ? null : worded(said.note, "note", "note");
    if (note !== null && !note.ok) return note;
    deed(
      state,
      tx,
      ctx.caller,
      pressure,
      "marked",
      { kind: said?.kind ?? null },
      note === null ? {} : { note: note.value },
    );
    const { mark } = pressureHeld(state, pressure) ?? one.value;
    return accept({ marked: markShown(new Eyes(state, ctx, project), mark) });
  });
}

export async function askRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askFromPressure>) {
  return state.transact(ctx, (tx) => {
    const one = workable(state, ctx, args.pressure);
    if (!one.ok) return one;
    const { pressure, project } = one.value;
    const opened = openFor(state.given.opener, tx, ctx, {
      words: args.asks.words,
      drafted: args.asks.drafted,
      project,
      about: [],
      acknowledged: args.acknowledged,
      // Each act opens a question of its own, however many the pressure gave rise to.
      of: `${pressure}/${questionsOf(state, pressure).length + 1}`,
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (!opened.ok) {
      const { code } = opened;
      if (!isRefused(code)) throw new TypeError(`litigation-holds: a question was refused (${code})`);
      return { ...opened, code };
    }
    const { question } = opened.value;
    deed(state, tx, ctx.caller, pressure, "asked", { question });
    return accept({ question });
  });
}
/** What a question that names no subject and has no leg can be refused for. */
const REFUSED = [
  ...(["not_a_session", "capability_missing", "text_malformed", "person_unacknowledged"] as const),
  ...(["project_absent", "not_a_participant", "not_joined", "not_an_owner"] as const),
] as const;
const isRefused = (code: string): code is (typeof REFUSED)[number] => (REFUSED as readonly string[]).includes(code);
const questionsOf = (state: State, pressure: string): readonly QuestionId[] =>
  state
    .rows(sql`SELECT question FROM ${DEED} WHERE thing = ${pressure} AND did = 'asked' ORDER BY write_order`)
    .map(({ question }) => String(question) as QuestionId);

// ---- pressure as it is listed ----

const markShown = (eyes: Eyes, { act, by, at, kind }: Mark): PressureShown | null =>
  kind === null ? null : { kind, note: eyes.written(act, "note"), by, at };

type Marks = { readonly marks: readonly (PressureShown | null)[]; readonly opened: readonly QuestionId[] };
type Read = Marks & { readonly came: C.PressureAt; readonly withheld: boolean };

const EVERY = 200;
/** What was done to one reply, the newest first, out of its action's history. */
function* deedsOn(state: State, ctx: CallContext, { action, entry }: { action: Id<"ACTN">; entry: Id<"CORR"> }) {
  let before: Parameters<typeof deedsOf>[3] = null;
  for (;;) {
    const read = deedsOf(state.given.actions, ctx, action, before, EVERY);
    const deeds: readonly ActionDeed[] = read.ok ? read.value : [];
    yield* deeds.filter((one) => one.entry === entry);
    const last = deeds.at(-1);
    if (last === undefined || deeds.length < EVERY) return;
    before = { at: last.at, act: last.act };
  }
}
function ofReply(state: State, ctx: CallContext, origin: { action: Id<"ACTN">; entry: Id<"CORR"> }): Read | null {
  const entry = entryOf(state.given.actions, ctx, origin.entry);
  if (!entry.ok) return null;
  const { pressure, arisen, withheld } = entry.value;
  const deeds = [...deedsOn(state, ctx, origin)].filter(
    (one) => one.did === "pressure_marked" || (one.did === "recorded" && one.pressure !== null),
  );
  const earlier = deeds.slice(1);
  const before = earlier.map((one): PressureShown | null => {
    if (one.pressure === null) return null;
    // Of a mark made as the reply was recorded the history tells the kind, and not which words were its note.
    const note = one.did === "recorded" ? null : one.wrote;
    return { kind: one.pressure, note: note ?? gone(one.act), by: one.by, at: one.at };
  });
  return {
    came: origin,
    marks: [pressure, ...before],
    opened: arisen.flatMap((one) => ("question" in one ? one.question : [])),
    withheld: withheld || deeds.some((one) => one.withheld) || earlier.some(({ did }) => did === "recorded"),
  };
}
const gone = (act: ActionActId, words: string | null = null) => ({ act, words, drafted: null });

function ofFiling(state: State, ctx: CallContext, origin: { filing: Id<"DFIL">; case: Id<"CASE"> }): Read | null {
  const { docket, whole } = state.given;
  const [seen, held] = [pressureOf(docket, ctx, origin.filing), pressureOf(docket, whole(), origin.filing)];
  if (!seen.ok || !held.ok) return null;
  const { marks } = seen.value;
  return {
    came: origin,
    marks: marks.map((one, i) => {
      if (one.kind === null) return null;
      // The docket names a mark by its filing and its place, and gives it no id of its own.
      const act = `docket.${origin.filing}.${marks.length - i}` as ActionActId;
      return { kind: one.kind, note: gone(act, one.note), by: one.by, at: one.at };
    }),
    opened: [],
    withheld: marks.some((one, i) => one.note === null && (held.value.marks[i]?.note ?? null) !== null),
  };
}
function ofOurs(state: State, ctx: CallContext, held: HeldPressure): Read | null {
  const eyes = new Eyes(state, ctx, held.project);
  const came = eyes.origin({ pressure: held.pressure });
  if (came === null) return null;
  const marks = marksOf(state, held.pressure).map((mark) => markShown(eyes, mark));
  const asked = questionsOf(state, held.pressure);
  const how = thingsSeen(state.given.stances, ctx, asked);
  const opened = asked.filter((_question, i) => how[i] === "seen" || how[i] === "gone");
  return { came, marks, opened, withheld: eyes.withheld || opened.length < asked.length };
}

/** Pressure as the list shows it: what stands of it, and what it was marked as before. */
export function listedAs(state: State, ctx: CallContext, { origin, project }: Threatened): C.PressureListed | null {
  let read: Read | null;
  if ("entry" in origin) read = ofReply(state, ctx, origin);
  else if ("filing" in origin) read = ofFiling(state, ctx, origin);
  else {
    const held = pressureSeenHere(state, ctx, origin.pressure);
    read = held === null ? null : ofOurs(state, ctx, held);
  }
  const [mark, ...before] = read?.marks ?? [];
  if (read === null || mark === null || mark === undefined) return null;
  const seen = project === null || isKnown(state, ctx, project);
  return {
    ...mark,
    came: read.came,
    before,
    opened: read.opened,
    project: seen ? project : null,
    hold: mark.kind === "legal" ? threatReads(state, ctx, idOf(origin)) : null,
    withheld: read.withheld || !seen,
  };
}
/** A published case is everybody's to see, and what was filed for it, where its project is hidden too. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isKnown(state: State, ctx: CallContext, project: Id<string>): boolean {
  const let_in = gate(state.given.stances, ctx, project);
  return let_in.ok || let_in.code !== "project_absent";
}

export const pressureSeen: typeof C.pressureSeen = (handle, ctx, from) => {
  const state = State.of(handle);
  const one = pressureFor(state, ctx, from, "look");
  const listed = one === null || one.mark === null ? null : listedAs(state, ctx, one);
  return listed === null ? refuse("pressure_unknown", concerning(idOf(from))) : accept(listed);
};

// ---- the list ----

type Standing = Threatened & { readonly mark: NonNullable<Threatened["mark"]>; readonly order: Order };
/** Everything that may be pressure, wherever it came, asked for no caller. */
function* everyOrigin(state: State): Generator<C.HoldFromAsked> {
  for (let after: Id<"CORR"> | null = null; ; ) {
    const { marked, next }: ReturnType<typeof repliesMarked> = repliesMarked(state.given.actions, after, EVERY);
    for (const { entry } of marked) yield { entry };
    if (next === null) break;
    after = next;
  }
  for (const filing of filingsMarked(state)) yield { filing };
  for (const { thing } of state.rows(sql`SELECT thing FROM ${PRESSURE}`)) yield { pressure: String(thing) };
}
/** The pressure that stands and that a call may do this with, in no order. */
export const pressureStanding = (state: State, ctx: CallContext, doing: "look" | "act"): readonly Standing[] =>
  [...everyOrigin(state)].flatMap((from) => {
    const one = pressureFor(state, ctx, from, doing);
    if (one === null || one.mark === null) return [];
    return { ...one, mark: one.mark, order: { n: Date.parse(one.mark.at), tie: tieOf(state, idOf(from)) } };
  });
/** Whether it is a legal threat of which nobody has said anything, as the call may see. */
export const isUnsaid = (state: State, ctx: CallContext, { origin, mark }: Standing): boolean =>
  mark.kind === "legal" && threatReads(state, ctx, idOf(origin)) === "nobody_said";

export async function pressuresRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.pressures>) {
  const { project, action, holdUnsaid, after, limit } = args;
  if (project !== null) {
    const let_in = gate(state.given.stances, ctx, project);
    if (!let_in.ok) return refuse(let_in.code, concerning(project));
  }
  if (action !== null && sightOf(state.given.actions, ctx, action as Id<string>) === null)
    return refuse("action_unknown", concerning(action));
  const from = orderAt(state, "pressure", after);
  if (!from.ok) return from;
  const found = pressureStanding(state, ctx, "look").filter(
    (one) =>
      (project === null || one.project === project) &&
      (action === null || ("entry" in one.origin && one.origin.action === action)) &&
      (!holdUnsaid || isUnsaid(state, ctx, one)),
  );
  const { page, next } = pageOf(state, "pressure", found, {
    from: from.value,
    limit: limitOf(limit, PAGE_MAX),
    newest: true,
  });
  return accept({ items: page.flatMap((one) => listedAs(state, ctx, one) ?? []), next });
}
