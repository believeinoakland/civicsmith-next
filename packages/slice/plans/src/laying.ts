// Laying a scenario out, new or again, setting one aside and restoring it, and judging a checkpoint. What the phases
// say of each other is judged first, by themselves; what they name of the plan and of duties, in the act's transaction.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Wording } from "@civicsmith/slice-action";
import { occurrenceAt } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { actAdding, actOn, type DoorRefused, type Working } from "./acting.ts";
import { forgetScenario, noteScenario } from "./compared.ts";
import { type ArgsOf, SCENARIO_ID } from "./declare.ts";
import { phaseOf, sameStart, seesDuty, standing, type Waited, waitFor, wantedOf } from "./phases.ts";
import { type PhaseHeld, type ScenarioHeld } from "./rows.ts";
import { scenarioShown } from "./scenario-shown.ts";
import { type Door, doorOf, marksStanding, wholeDoor } from "./sight.ts";
import { appendTo, runIn, SCENARIO_MOVES, type State } from "./state.ts";
import { JUDGMENT, LAYOUT, MARK, SCENARIO } from "./tables.ts";
import {
  accept,
  type Check,
  conditionSpelled,
  either,
  flag,
  isObject,
  listOf,
  must,
  naming,
  number,
  oneOf,
  orNull,
  PLAN_MAX,
  refuse,
  shaped,
  type Text,
  telling,
  text,
  textOf,
  wording,
} from "./values.ts";

// ---- what the phases say, judged by themselves ----

type LayRefused =
  | "text_malformed"
  | C.ScenarioUnknown
  | C.PhaseMalformed
  | C.PhaseOptionNotChosen
  | C.MatterUnknown
  | "obligation_unknown"
  | "occurrence_unknown"
  | "occurrence_unread"
  | "too_many";
type Judged<T, K extends string = LayRefused> = Outcome<T, K, OffendingItems>;

type Reaches = Extract<C.PhaseStart, { readonly on: "matter" }>["reaches"];
/** What a phase may wait for a matter to come to. */
const REACHES: Readonly<Record<Reaches, true>> = {
  ...{ documentation: true, notification: true, clock: true, response_evaluation: true, legal_tools: true },
  ...{ sustained_attention: true, political_accountability: true },
  ...{ acting: true, stopped: true, fixed: true, ended: true },
};
const starting: Check = either(
  shaped({ on: oneOf("start") }),
  shaped({ on: oneOf("after"), phase: text }),
  shaped({ on: oneOf("judged"), phase: text, met: flag }),
  shaped({ on: oneOf("matter"), matter: text, reaches: oneOf(...Object.keys(REACHES)) }),
  shaped({
    ...{ on: oneOf("occurrence"), obligation: text, occurrence: orNull(text) },
    state: oneOf("met", "met_late", "overdue", "undetermined"),
  }),
);
const keyed: Check = (value) => text(value) && String(value).trim() !== "" && String(value).length <= PLAN_MAX.title;
const PHASE: Readonly<Record<keyof C.PhaseAsked, Check>> = {
  key: keyed,
  name: wording,
  options: (value) => listOf(text)(value) && new Set(value as readonly string[]).size === (value as unknown[]).length,
  starts: orNull(starting),
  checkpoint: orNull(
    shaped({
      afterDays: (value) => number(value) && Number.isSafeInteger(value) && Number(value) >= 0,
      condition: wording,
    }),
  ),
  answersHostile: flag,
};
/** A start as it is held, its parts in one order. */
function startHeld(starts: C.PhaseStart): C.PhaseStart {
  switch (starts.on) {
    case "start":
      return { on: starts.on };
    case "after":
      return { on: starts.on, phase: starts.phase };
    case "judged":
      return { on: starts.on, phase: starts.phase, met: starts.met };
    case "matter":
      return { on: starts.on, matter: starts.matter, reaches: starts.reaches };
    case "occurrence": {
      const { on, obligation, occurrence, state } = starts;
      return { on, obligation, occurrence, state };
    }
  }
}

const malformed = (phase: string | null, field: string) => {
  const its = phase === null ? {} : { phase };
  // What no phase has is named as it was sent, being no code of ours.
  return field === "phases" || Object.hasOwn(PHASE, field)
    ? refuse("phase_malformed", telling({ ...its, field }))
    : refuse("phase_malformed", { facts: [...telling(its).facts, { name: "field", value: field }] });
};
/** A refusal, with the phase it is of. */
const within = <K extends string>(
  phase: string,
  { code, facts = [] }: { readonly code: K; readonly facts?: readonly RefusalFact[] },
) => refuse(code, { facts: [...facts, { name: "phase", value: phase }] });

/** A phase whose shape and texts are judged. `starts` is `null` where it is to stay as it was. */
type PhaseJudged = {
  readonly key: string;
  readonly name: Text;
  readonly options: readonly string[];
  readonly starts: C.PhaseStart | null;
  readonly checkpoint: { readonly afterDays: number; readonly condition: Text } | null;
  readonly answersHostile: boolean;
};
function judgePhase(given: unknown): Judged<PhaseJudged> {
  const key = isObject(given) && typeof given.key === "string" ? given.key : null;
  if (!isObject(given)) return malformed(key, "phases");
  const wrong =
    Object.entries(PHASE).find(([field, check]) => !(Object.hasOwn(given, field) && check(given[field])))?.[0] ??
    Object.keys(given).find((field) => !Object.hasOwn(PHASE, field));
  if (wrong !== undefined || key === null) return malformed(key, wrong ?? "key");
  const asked = given as C.PhaseAsked;
  const name = textOf(asked.name, PLAN_MAX.title, "name");
  if (!name.ok) return within(key, name);
  const { checkpoint, starts, options, answersHostile } = asked;
  const its = { key, name: name.value, options, starts: starts === null ? null : startHeld(starts), answersHostile };
  if (checkpoint === null) return accept({ ...its, checkpoint });
  const { afterDays } = checkpoint;
  if (afterDays > PLAN_MAX.checkpointDays)
    return within(key, {
      ...{ code: "too_many" },
      ...telling({ field: "afterDays", size: afterDays, bound: PLAN_MAX.checkpointDays }),
    });
  const condition = textOf(checkpoint.condition, PLAN_MAX.note, "condition");
  if (!condition.ok) return within(key, condition);
  return accept({ ...its, checkpoint: { afterDays, condition: condition.value } });
}
/** The key of the phase that another waits for, or `null`. */
const waitsFor = ({ starts }: PhaseJudged): string | null =>
  starts !== null && (starts.on === "after" || starts.on === "judged") ? starts.phase : null;
/** Whether a phase's start names a phase, and a judgment, that is there, and isn't its own by however many between. */
function followsWell(phase: PhaseJudged, all: ReadonlyMap<string, PhaseJudged>): boolean {
  const key = waitsFor(phase);
  if (key === null) return true;
  const other = all.get(key);
  if (other === undefined || (phase.starts?.on === "judged" && other.checkpoint === null)) return false;
  const passed = new Set([phase.key]);
  for (let at: string | null = key; at !== null; ) {
    if (passed.has(at)) return false;
    passed.add(at);
    const next = all.get(at);
    at = next === undefined ? null : waitsFor(next);
  }
  return true;
}
function judgePhases(given: readonly unknown[]): Judged<readonly PhaseJudged[]> {
  if (given.length > PLAN_MAX.phases)
    return refuse("too_many", telling({ field: "phases", size: given.length, bound: PLAN_MAX.phases }));
  const all = new Map<string, PhaseJudged>();
  for (const one of given) {
    const phase = judgePhase(one);
    if (!phase.ok) return phase;
    if (all.has(phase.value.key)) return malformed(phase.value.key, "key");
    all.set(phase.value.key, phase.value);
  }
  const phases = [...all.values()];
  const wrong = phases.find((phase) => !followsWell(phase, all));
  return wrong === undefined ? accept(phases) : malformed(wrong.key, "starts");
}

// ---- what they name, judged over what stood before ----

/** A scenario as it stood before it is laid out again, as the call was shown it. */
type Before = { readonly held: ScenarioHeld; readonly unseen: ReadonlySet<string> } | null;
const occurrenceNamed = (obligation: string, occurrence: string): string => JSON.stringify([obligation, occurrence]);

/** What a phase starts by from now on. One left out, or given back as it was read, stays as it was and is judged for
 *  nothing; and of one that the call wasn't shown nothing is told. */
function judgeStart(
  { rows, eyes }: Door,
  { key, starts }: PhaseJudged,
  before: Before,
  occurrences: Prepared["occurrences"],
): Judged<C.PhaseStart> {
  const was = before === null ? null : phaseOf(before.held, key);
  const unseen = was !== null && before?.unseen.has(key) === true;
  if (starts === null) return unseen ? accept(was.starts) : malformed(key, "starts");
  if (was !== null && !unseen && sameStart(was.starts, starts)) return accept(starts);
  if (starts.on === "matter") {
    const matter = rows.matters.find((one) => one.matter === starts.matter);
    if (matter === undefined || !eyes.seesMatter(matter))
      return refuse("matter_unknown", { ...naming(starts.matter), ...telling({ phase: key }) });
  }
  if (starts.on === "occurrence") {
    const { obligation, occurrence } = starts;
    if (!seesDuty(rows, eyes, obligation))
      return refuse("obligation_unknown", { ...naming(obligation), ...telling({ phase: key }) });
    const wrong = occurrence === null ? null : occurrences.get(occurrenceNamed(obligation, occurrence));
    if (occurrence !== null && wrong !== null)
      return refuse(wrong ?? "occurrence_unknown", { ...naming(obligation), ...telling({ phase: key, occurrence }) });
  }
  return accept(starts);
}
/** The options of a phase: each stood in it before, or is chosen. */
function judgeOptions({ rows }: Door, { key, options }: PhaseJudged, before: Before): Judged<true> {
  const stood = before === null ? [] : (phaseOf(before.held, key)?.options ?? []);
  const wrong = options.filter((id) => {
    const option = rows.option(id);
    return !stood.includes(id) && (option === null || rows.dispositionOf(option) !== "chosen");
  });
  return wrong.length === 0
    ? accept(true)
    : refuse("phase_option_not_chosen", { ...naming(...wrong), ...telling({ phase: key }) });
}

// ---- laid out ----

/** What is waited for before a scenario is laid out: its phases as judged by themselves; what the call was shown of it as
 *  it stood; the occurrences named, each with why it can't be, or `null`; and what tells how it stands for the whole
 *  record. */
type Prepared = {
  readonly phases: readonly PhaseJudged[];
  readonly shown: Waited;
  readonly occurrences: ReadonlyMap<string, "occurrence_unknown" | "occurrence_unread" | null>;
  readonly whole: Waited;
};
async function prepareLayout(state: State, door: Door, id: string | null, given: readonly unknown[]) {
  const judged = judgePhases(given);
  if (!judged.ok) return judged;
  const phases = judged.value;
  const { rows, eyes } = door;
  const before = id === null ? null : rows.scenario(id);
  const wasSo = before === null ? [] : wantedOf(rows, before);
  const wanted = phases.map(({ key, starts }) => {
    const n = before === null ? -1 : before.phases.findIndex((one) => one.key === key);
    const was = wasSo[n];
    if (was !== undefined && (starts === null || sameStart(starts, was.starts))) return was;
    return { starts: starts ?? ({ on: "start" } as const), from: state.today() };
  });
  const occurrences = new Map<string, "occurrence_unknown" | "occurrence_unread" | null>();
  const asOf = state.asOf();
  const named = phases.map(async ({ starts }) => {
    if (starts?.on !== "occurrence" || starts.occurrence === null) return;
    const { obligation, occurrence } = starts;
    const read = await occurrenceAt(state.given.obligations, eyes.ctx, { obligation, occurrence, asOf });
    // What could not all be read can't be said to be none of the duty's.
    const wrong = read.ok ? null : read.code === "occurrence_unread" ? read.code : "occurrence_unknown";
    occurrences.set(occurrenceNamed(obligation, occurrence), wrong);
  });
  const whole = wholeDoor(state, rows.plan);
  if (whole === null) throw new TypeError("plans: a plan that the whole record doesn't hold");
  const [shown, all] = await Promise.all([waitFor(door, wasSo), waitFor(whole, wanted), ...named]);
  return accept<Prepared>({ phases, shown, occurrences, whole: all });
}

/** Settles the marks on the phases of a scenario that the member was shown. */
function settle(tx: Transaction, { rows, eyes }: Door, scenario: string, act: string): void {
  for (const { marks: is, which, act: mark } of marksStanding(rows, eyes))
    if (is === "phase_opened" && (JSON.parse(which) as readonly string[])[0] === scenario)
      runIn(tx, sql`UPDATE ${MARK} SET settled = ${act} WHERE act = ${mark}`);
}

function putScenario(
  working: Working,
  before: ScenarioHeld | null,
  given: { readonly name: Text; readonly phases: readonly (PhaseJudged & { readonly starts: C.PhaseStart })[] },
  whole: Waited,
): C.ScenarioId {
  const { tx, state, rows, door } = working;
  const act = working.begin();
  const scenario =
    before?.scenario ?? (must(allocateId(tx, SCENARIO_ID, state.year(), null), "a scenario's id") as C.ScenarioId);
  const version = (before?.version ?? 0) + 1;
  const name = act.replace("name", given.name, before?.name ?? null, rows);
  const phases = given.phases.map((phase, n): PhaseHeld => {
    const was = before === null ? null : phaseOf(before, phase.key);
    const { key, options, starts, answersHostile, checkpoint } = phase;
    const condition =
      checkpoint &&
      act.replace(`condition_${n}`, checkpoint.condition, was?.checkpoint?.condition ?? null, rows, conditionSpelled);
    return {
      ...{ key, options, starts, answersHostile },
      name: act.replace(`phase_${n}`, phase.name, was?.name ?? null, rows),
      checkpoint: checkpoint && condition && { afterDays: checkpoint.afterDays, condition },
    };
  });
  act.done("scenario_laid_out", { on: scenario, said: { version }, why: name });
  const row = { scenario, version, plan: rows.plan, act: act.act };
  appendTo(tx, LAYOUT, { ...row, name: JSON.stringify(name), phases: JSON.stringify(phases) });
  if (before === null)
    runIn(
      tx,
      sql`INSERT INTO ${SCENARIO} (scenario, plan, version, act) VALUES (${scenario}, ${rows.plan}, ${version}, ${act.act})`,
    );
  else {
    runIn(tx, sql`UPDATE ${SCENARIO} SET version = ${version} WHERE scenario = ${scenario}`);
    settle(tx, door, scenario, act.act);
    forgetScenario(tx, rows.plan, before);
  }
  noteScenario(tx, state, rows.plan, scenario, whole);
  return scenario;
}

/** A scenario as the caller reads it once an act of theirs has landed. */
async function scenarioAfter(state: State, ctx: CallContext, plan: string, id: string) {
  const door = doorOf(state, ctx, plan);
  const held = door?.rows.scenario(id) ?? null;
  if (door === null || held === null) throw new TypeError("plans: a scenario just written isn't read by who wrote it");
  return { scenario: await scenarioShown(door, held) };
}
const scenarioOf = ({ rows }: Pick<Door, "rows">, id: string) => {
  const scenario = rows.scenario(id);
  return scenario === null ? refuse("scenario_unknown", naming(id)) : accept(scenario);
};
type Shown = { readonly scenario: C.ScenarioShown };

// canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
export async function layRun(
  state: State,
  ctx: CallContext,
  { plan, seen, scenario: id, name: words, phases: given }: ArgsOf<typeof C.layOutScenario>,
): Promise<Judged<Shown, LayRefused | DoorRefused>> {
  const done = await actOn<C.ScenarioId, LayRefused, Prepared>(state, ctx, {
    ...{ plan, seen },
    prepare: (door) => prepareLayout(state, door, id, given),
    write: (working, { phases, shown, occurrences, whole }) => {
      const { door } = working;
      const its = id === null ? accept(null) : scenarioOf(working, id);
      if (!its.ok) return its;
      const held = its.value;
      const name = textOf(words, PLAN_MAX.title, "name");
      if (!name.ok) return name;
      const unseen = held === null ? [] : standing(door, held, shown).filter((one) => one.unseen);
      const before = held && { held, unseen: new Set(unseen.map(({ phase }) => phase.key)) };
      const judged: (PhaseJudged & { readonly starts: C.PhaseStart })[] = [];
      for (const phase of phases) {
        const options = judgeOptions(door, phase, before);
        if (!options.ok) return options;
        const starts = judgeStart(door, phase, before, occurrences);
        if (!starts.ok) return starts;
        judged.push({ ...phase, starts: starts.value });
      }
      return accept(putScenario(working, held, { name: name.value, phases: judged }, whole));
    },
  });
  return done.ok ? accept(await scenarioAfter(state, ctx, plan, done.value)) : done;
}

// ---- set aside, and restored ----

const reasonOf = (given: Wording, field: string) => textOf(given, PLAN_MAX.note, field);
export async function asideRun(
  state: State,
  ctx: CallContext,
  { plan, scenario: id, aside, reason: given }: ArgsOf<typeof C.setScenarioAside>,
): Promise<Judged<Shown, "text_malformed" | C.ScenarioUnknown | C.AsideNotSo | Exclude<DoorRefused, C.PlanMoved>>> {
  const done = await actAdding<true, "text_malformed" | C.ScenarioUnknown | C.AsideNotSo>(state, ctx, {
    plan,
    // One restored in a copy put back was never compared there.
    ...(aside ? {} : { arms: true as const }),
    write: (working) => {
      const { tx, door } = working;
      const held = scenarioOf(working, id);
      if (!held.ok) return held;
      const did = aside ? "scenario_aside" : "scenario_restored";
      const is = held.value.aside === null ? "in_use" : "aside";
      if (SCENARIO_MOVES[did].from !== is) return refuse("aside_not_so", { ...naming(id), ...telling({ state: is }) });
      const reason = reasonOf(given, "reason");
      if (!reason.ok) return reason;
      const act = working.begin();
      act.done(did, { on: id, said: {}, why: act.write("reason", reason.value) });
      runIn(tx, sql`UPDATE ${SCENARIO} SET aside = ${aside ? act.act : null} WHERE scenario = ${id}`);
      if (aside) settle(tx, door, id, act.act);
      return accept(true);
    },
  });
  return done.ok ? accept(await scenarioAfter(state, ctx, plan, id)) : done;
}

// ---- judged ----

type JudgeRefused = "text_malformed" | C.ScenarioUnknown | C.CheckpointUnknown | C.CheckpointNotDue | C.ReasonMissing;
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
export async function judgeRun(
  state: State,
  ctx: CallContext,
  { plan, seen, scenario: id, phase: key, met, note: given }: ArgsOf<typeof C.judgeCheckpoint>,
): Promise<Judged<Shown, JudgeRefused | DoorRefused>> {
  const done = await actOn<true, JudgeRefused, Waited>(state, ctx, {
    ...{ plan, seen },
    prepare: async (door) => {
      const held = scenarioOf(door, id);
      return held.ok ? accept(await waitFor(door, wantedOf(door.rows, held.value))) : held;
    },
    write: (working, waited) => {
      const { tx, rows, door } = working;
      const held = scenarioOf(working, id);
      if (!held.ok) return held;
      const stood = standing(door, held.value, waited).find(({ phase }) => phase.key === key);
      const checkpoint = stood?.phase.checkpoint ?? null;
      const its = { ...naming(id), ...telling({ phase: key }) };
      if (stood === undefined || checkpoint === null) return refuse("checkpoint_unknown", its);
      const today = state.today();
      if (stood.due === null || today === null || stood.due > today) return refuse("checkpoint_not_due", its);
      if (stood.judged !== null && given === null)
        return refuse("reason_missing", { ...naming(id), ...telling({ phase: key, field: "note" }) });
      const note = given === null ? null : reasonOf(given, "note");
      if (note !== null && !note.ok) return note;
      const act = working.begin();
      const why = note === null ? null : act.write("note", note.value);
      act.done("checkpoint_judged", { on: id, said: { phase: key, met }, why });
      const row = { act: act.act, plan: rows.plan, scenario: id, phase: key, met: met ? 1 : 0 };
      const turnedOn = JSON.stringify(stood.turnedOn);
      appendTo(tx, JUDGMENT, { ...row, condition: JSON.stringify(checkpoint.condition), turned_on: turnedOn });
      return accept(true);
    },
  });
  return done.ok ? accept(await scenarioAfter(state, ctx, plan, id)) : done;
}
