// What members are told: a day of a plan's own that came, a reminder one asked for, which days and milestones were those
// of a member who left, and that a source which phases wait on has ended. Each item is worked out at each reading, as the caller sees the plan; what a member wrote
// is named by the act that wrote it, and a title is read as the item is.
import type { ProjectId } from "@civicsmith/kernel-authority";
import { ownProjects, participants, projectHistory } from "@civicsmith/kernel-authority";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type MilestoneKey, remindersLeft, remindMeOfMilestone } from "@civicsmith/slice-project-journal";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { PhaseStood } from "./answers.ts";
import { checkpointClaim, type DayHeld, daysOf, isDue } from "./days.ts";
import {
  changePlan,
  closePlan,
  judgeCheckpoint,
  layOutScenario,
  PACKAGE_NAME,
  prepareOption,
  recordReview,
  remindMeOfOption,
  takeUpItem,
} from "./declare.ts";
import { certainDay, dateNow, dateOf, isByUnfound, reminderStands } from "./option-dates.ts";
import { normBehind, phasesOf } from "./phases.ts";
import type { ScenarioHeld } from "./rows.ts";
import { type Door, doorOf, inSession } from "./sight.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { ACT, PLAN, REMINDER } from "./tables.ts";
import { toldOf, wouldGoTo } from "./told.ts";
import { accept, must, refuse } from "./values.ts";
import { heldAt } from "./words.ts";

// ---- the kinds ----

const KIND = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
const DAY_DUE: ItemKind<C.PlanDueCode> = must(
  declareItemKind<C.PlanDueCode>({
    ...KIND,
    ...{ name: "plan_day_due", id: "plans-1", class: "to_do" },
    says: ["checkpoint_due", "review_due", "look_again", "preparation_due"],
    resolves: [judgeCheckpoint, recordReview, changePlan, prepareOption],
  }),
  "the kind of item for a day of a plan's own",
);
const REMINDED: ItemKind<C.OptionReminderCode> = must(
  declareItemKind<C.OptionReminderCode>({
    ...KIND,
    ...{ name: "option_reminder", id: "plans-2", class: "to_do" },
    says: ["reminder"],
    resolves: [remindMeOfOption],
  }),
  "the kind of item for a reminder",
);
const LEFT: ItemKind<C.PlanMemberLeftCode> = must(
  declareItemKind<C.PlanMemberLeftCode>({
    ...KIND,
    ...{ name: "plan_member_left", id: "plans-3", class: "status" },
    says: ["plan_days_of_one_who_left", "milestones_of_one_who_left"],
  }),
  "the kind of item for a member who left",
);
const ENDED: ItemKind<C.PlanSourceEndedCode> = must(
  declareItemKind<C.PlanSourceEndedCode>({
    ...KIND,
    ...{ name: "plan_source_ended", id: "plans-4", class: "status" },
    says: ["source_ended", "source_ended_by", "portion_ended", "portion_ended_by"],
  }),
  "the kind of item for a source that ended",
);
export const PLAN_ITEMS: typeof C.PLAN_ITEMS = Object.freeze([DAY_DUE, REMINDED, LEFT, ENDED] as const);

/** The same thing on the same day has the same key, whatever it holds. */
const keyOf = (...parts: readonly (string | null)[]): string => sha256(JSON.stringify(parts));
const planRef = ({ rows }: Door) => ({ kind: "plan", id: rows.plan }) as const;
const planSubject = (door: Door): ItemSubject => ({ ...planRef(door), title: heldAt(door.rows, door.rows.title) });
const caseOf = ({ rows: { project } }: Door): Item["case"] =>
  project === null ? null : { kind: "project", id: project };

// ---- a day of a plan's own ----

/** By which act each day ends, the one a screen leads with. */
const ENDS = {
  checkpoint_due: judgeCheckpoint,
  review_due: recordReview,
  look_again: changePlan,
  preparation_due: prepareOption,
} as const satisfies Record<C.PlanDueCode, unknown>;
/** What a day is on, by its id and never in its words. */
function onOf(day: DayHeld): Readonly<Record<string, string>> {
  if (day.code === "checkpoint_due") return { scenario: day.scenario, phase: day.phase, act: day.condition.act };
  return day.code === "preparation_due" ? { option: day.option, act: day.item } : {};
}
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function dayItem(door: Door, day: DayHeld): Item<C.PlanDueCode> {
  const { code } = day;
  const { with: member, addressed } = toldOf(door, day);
  const says = { code, values: { day: day.day, member, ...onOf(day) } };
  const on = planRef(door);
  return {
    kind: DAY_DUE,
    key: keyOf(door.rows.plan, code, day.day, ...day.same),
    subject: planSubject(door),
    instances: [],
    case: caseOf(door),
    summary: says,
    detail: says,
    basis: { rests: [on], derivation: null },
    door: [{ op: ENDS[code], on }],
    options: [{ op: takeUpItem, on }],
    raised: { at: door.rows.state.startOf(day.day) },
    deadline: { day: day.day },
    addressed,
  };
}
/** The plans not closed that a call sees by itself, from the one that a place is in. */
function* plansFrom(
  state: State,
  ctx: CallContext,
  after: number,
): Generator<{ readonly n: number; readonly door: Door }> {
  const rows = state.rows(
    sql`SELECT p.n, p.plan FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE a.did <> 'closed' AND p.n >= ${Math.floor(after / IN_PLAN)} ORDER BY p.n`,
  );
  for (const { n, plan } of rows) {
    const door = doorOf(state, ctx, plan);
    if (door?.reads === "sees") yield { n: Number(n), door };
  }
}
/** Every day due in the plans that a call sees by itself, each with its place: a plan's own, and the day's in it. */
async function* daysDue(state: State, ctx: CallContext, after: number): AsyncGenerator<Placed> {
  for (const { n, door } of plansFrom(state, ctx, after)) {
    const due = (await daysOf(door)).filter((day) => isDue(door.rows, day));
    for (const [i, day] of due.slice(0, IN_PLAN - 1).entries()) {
      const place = n * IN_PLAN + i + 1;
      if (place > after) yield { place, item: () => dayItem(door, day) };
    }
  }
}
/** More places than a plan has days. */
const IN_PLAN = 4096;
type Placed = { readonly place: number; readonly item: () => Item };

// ---- a reminder ----

/** The reminders the caller asked for here whose day has come. One that is still to move to the action's clock is told
 *  there alone, where they have one on that entry already. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:xenz0n — One date gives one reminder
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
function* reminded(state: State, ctx: CallContext, after: number): Generator<Placed> {
  const today = state.today();
  if (today === null) return;
  const rows = state.rows(
    sql`SELECT rowid AS n, * FROM ${REMINDER} WHERE member = ${ctx.caller} AND on_day <= ${today} AND rowid > ${after} ORDER BY rowid`,
  );
  for (const row of rows) {
    const door = doorOf(state, ctx, row.plan);
    const option = door?.reads === "sees" ? door.rows.option(String(row.option)) : null;
    const held = door && option && dateOf(door.rows, option, String(row.date));
    if (door === null || option === null || !held || !reminderStands(door.rows, row)) continue;
    const { due, clock, over } = dateNow(door, option, held.date);
    if (over !== null || (clock !== null && clock.reminder !== null)) continue;
    const day = String(row.on_day);
    const on = planRef(door);
    // A day that isn't in the words cited for it stands in nobody's queue as one that is due.
    const falls = isByUnfound(door, held.date) ? null : certainDay(due);
    const its = { option: option.option, date: held.date.date, act: held.date.says.act, due: falls };
    const says = { code: "reminder", values: { day, ...its } } as const;
    const item = (): Item<C.OptionReminderCode> => ({
      kind: REMINDED,
      key: keyOf(option.option, held.date.date, day),
      subject: planSubject(door),
      instances: [],
      case: caseOf(door),
      summary: says,
      detail: says,
      basis: { rests: [on, { kind: "option", id: option.option }], derivation: null },
      door: [{ op: remindMeOfOption, on }],
      options: [],
      raised: { at: state.startOf(day) },
      deadline: its.due === null ? null : { day: its.due },
      addressed: [{ to: "member", member: ctx.caller }],
    });
    yield { place: Number(row.n), item };
  }
}

// ---- a member who left ----

/** Who left a project, or the team, and when, `null` where nothing tells it. */
type Leaver = { readonly member: Actor; readonly at: Instant | null };
/** Who left a project, as its owner reads it: one who was removed, or left as an owner, and takes no part in it since;
 *  and one who takes part in it, as one deactivated goes on to, and is no longer of the team. */
async function leftProject(state: State, ctx: CallContext, project: ProjectId): Promise<readonly Leaver[]> {
  const { ops, joined, activeMember, lastDeparture } = state.given;
  const [history, parts] = await Promise.all([
    call(ops, ctx, projectHistory, { project }),
    call(ops, ctx, participants, { project }),
  ]);
  const left = new Map<Actor, Instant | null>();
  const REMOVED: ReadonlySet<string> = new Set(["participant_removed", "owner_removed", "owner_left"]);
  // The oldest first, so that the last leaving is the one told.
  for (const entry of history.ok ? history.value : [])
    if (REMOVED.has(entry.kind) && "member" in entry) left.set(entry.member, entry.at);
  const still = new Set((parts.ok ? parts.value : []).filter((one) => one.joined).map(({ member }) => member));
  for (const member of still)
    if (activeMember(member)) left.delete(member);
    else left.set(member, lastDeparture(member));
  return [...left].filter(([member]) => !joined(project, member)).map(([member, at]) => ({ member, at }));
}

/** The plans of a project not closed, or those of none, as the call sees them. */
const plansOf = (state: State, ctx: CallContext, project: string | null): readonly Door[] =>
  state
    .rows(
      sql`SELECT p.plan FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE p.project IS ${project} AND a.did <> 'closed' ORDER BY p.n`,
    )
    .flatMap(({ plan }) => {
      const door = doorOf(state, ctx, plan);
      return door?.reads === "sees" ? [door] : [];
    });
type DayIn = { readonly door: Door; readonly day: DayHeld };
const daysIn = async (doors: readonly Door[]): Promise<readonly DayIn[]> =>
  (await Promise.all(doors.map(async (door) => (await daysOf(door)).map((day) => ({ door, day }))))).flat();

const scenarioSubject = ({ rows }: Door, { scenario, name }: ScenarioHeld): ItemSubject => ({
  ...{ kind: "scenario", id: scenario },
  title: heldAt(rows, name),
});
/** What a day is on, as one of the things an item names. */
function daySubject({ door, day }: DayIn): ItemSubject {
  const { rows } = door;
  if (day.code === "checkpoint_due") {
    const held = rows.scenario(day.scenario);
    return held === null ? { kind: "scenario", id: day.scenario, title: null } : scenarioSubject(door, held);
  }
  if (day.code !== "preparation_due") return planSubject(door);
  const option = rows.option(day.option);
  return { kind: "option", id: day.option, title: option === null ? null : heldAt(rows, option.states.summary) };
}
const once = (all: readonly ItemSubject[]): readonly ItemSubject[] => [
  ...new Map(all.map((one) => [`${one.kind} ${one.id}`, one])).values(),
];
type Leaving = Leaver & {
  readonly project: { readonly id: ProjectId; readonly name: string } | null;
  readonly days: readonly DayIn[];
  readonly milestones: readonly MilestoneKey[];
};
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
function leftItem({ member, at, project, days, milestones }: Leaving): Item<C.PlanMemberLeftCode> {
  const values = { member, days: days.length, milestones: milestones.length };
  const says = (code: C.PlanMemberLeftCode) => ({ code, values });
  const main = days.length > 0 ? "plan_days_of_one_who_left" : "milestones_of_one_who_left";
  const plans = once(days.map(({ door }) => planSubject(door)));
  const projectRef = project && ({ kind: "project", id: project.id } as const);
  return {
    kind: LEFT,
    key: keyOf(project?.id ?? null, member, at),
    subject: { kind: "member", id: member, title: member },
    instances: [
      ...once(days.map(daySubject)),
      ...milestones.map((key) => ({ kind: "milestone", id: key, title: key }) as const),
    ],
    case: project === null ? "installation" : { kind: "project", id: project.id },
    summary: says(main),
    detail: says(milestones.length > 0 ? "milestones_of_one_who_left" : main),
    basis: { rests: [...plans, ...(projectRef === null ? [] : [projectRef])], derivation: null },
    door: null,
    options: [
      ...plans.map(({ kind, id }) => ({ op: takeUpItem, on: { kind, id } })),
      ...(milestones.length > 0 && projectRef !== null ? [{ op: remindMeOfMilestone, on: projectRef }] : []),
    ],
    // Where nothing tells when, the code says that they left, and no more.
    raised: at === null ? { at, why: main } : { at },
    deadline: null,
    addressed: project === null ? [{ to: "administrators" }] : [{ to: "owners", project: project.id }],
  };
}
/** Every member who left a project the caller owns, or the team where the caller administers it, with the days and the
 *  milestones that were theirs to be told of. */
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
async function everyLeaving(state: State, ctx: CallContext): Promise<readonly Leaving[]> {
  if (!inSession(ctx)) return [];
  const { ops, journal, activeMember, lastDeparture } = state.given;
  const own = await call(ops, ctx, ownProjects, {});
  const owned = (own.ok ? own.value : []).filter(({ position }) => position === "owner");
  const ofProjects = await Promise.all(
    owned.map(async ({ project: id, name }) => {
      const leavers = await leftProject(state, ctx, id);
      const days = leavers.length === 0 ? [] : await daysIn(plansOf(state, ctx, id));
      return leavers.map((left) => ({
        ...{ ...left, project: { id, name } },
        days: days.filter(({ door, day }) => wouldGoTo(door, day, left.member)),
        milestones: remindersLeft(journal, id, left.member),
      }));
    }),
  );
  const teams = ctx.sight.administers ? await daysIn(plansOf(state, ctx, null)) : [];
  const gone = [...new Set(teams.flatMap(({ day }) => day.first))].filter((member) => !activeMember(member));
  const ofTeam = gone.map((member) => ({
    ...{ member, at: lastDeparture(member), project: null, milestones: [] },
    days: teams.filter(({ door, day }) => wouldGoTo(door, day, member)),
  }));
  return [...ofProjects.flat(), ...ofTeam].filter(({ days, milestones }) => days.length + milestones.length > 0);
}
async function* leavings(state: State, ctx: CallContext, after: number): AsyncGenerator<Placed> {
  for (const [i, one] of (await everyLeaving(state, ctx)).entries())
    if (i + 1 > after) yield { place: i + 1, item: () => leftItem(one) };
}

// ---- a source that ended ----

type Waiting = { readonly scenario: ScenarioHeld; readonly stood: PhaseStood };
type Over = Pick<Item, "key"> & {
  readonly ended: NonNullable<PhaseStood["ended"]>;
  readonly norm: string;
  /** The portion that the duties waited on rest on, `null` for the whole. */
  readonly portion: string | null;
  readonly source: string;
  readonly phases: readonly Waiting[];
};
/** The norms and orders, or portions of them, that ended before what phases of a plan wait for was due, as the call sees it, each with those
 *  phases: `substrate/obligations` alone says that one ended. */
async function endedUnder(door: Door): Promise<readonly Over[]> {
  const { rows, eyes } = door;
  const { state, ctx } = eyes;
  const found = new Map<string, Over>();
  for (const scenario of rows.scenarios) {
    if (scenario.aside !== null || !scenario.phases.some(({ starts }) => starts.on === "occurrence")) continue;
    for (const stood of await phasesOf(door, scenario)) {
      const { ended, phase } = stood;
      if (ended === null || phase.starts.on !== "occurrence") continue;
      const source = normBehind(eyes, phase.starts.obligation);
      const law = source === null ? null : normOf(state.given.norms, ctx, source.norm);
      if (source === null || !law?.ok) continue;
      const { norm, path: portion } = source;
      // Found to have ended on another day, it is another item, since what was told wasn't so.
      const key = keyOf(rows.plan, norm, ...(portion === null ? [] : [portion]), ended.lastDay);
      const phases = [...(found.get(key)?.phases ?? []), { scenario, stood }];
      found.set(key, { key, ended, norm, portion, source: law.value.citation, phases });
    }
  }
  return [...found.values()];
}
/** Whoever answers for the phases, as their checkpoints' days go to them, of those known to see that the source ended, so
 *  that nobody is named as told who isn't; where there is none, whoever sees it. */
function answering(door: Door, { norm, phases }: Over): Addressed {
  const each = phases.flatMap(({ scenario, stood }) => {
    if (stood.endedBy === null) return [];
    const { first, on } = checkpointClaim(door.rows, scenario, stood);
    const { addressed } = toldOf(door, { first, on: [...on, { kind: "norm", id: norm }, stood.endedBy] });
    return typeof addressed === "string" ? [] : addressed;
  });
  const [one, ...others] = new Map(each.map((to) => [JSON.stringify(to), to])).values();
  return one === undefined ? "all_who_see" : [one, ...others];
}
function endedItem(door: Door, over: Over): Item<C.PlanSourceEndedCode> {
  const { key, ended, norm, portion, source, phases } = over;
  const code = `${portion === null ? "source" : "portion"}_ended${ended.exact ? "" : "_by"}` as const;
  const says = {
    code,
    values: { source, ...(portion === null ? {} : { portion }), day: ended.lastDay, phases: phases.length },
  } as const;
  const on = planRef(door);
  return {
    kind: ENDED,
    key,
    subject: planSubject(door),
    instances: once(phases.map(({ scenario }) => scenarioSubject(door, scenario))),
    case: caseOf(door),
    summary: says,
    detail: says,
    basis: { rests: [on, { kind: "norm", id: norm }], derivation: null },
    door: null,
    // Going on, changing or stopping is the member's act.
    options: [layOutScenario, changePlan, closePlan].map((op) => ({ op, on })),
    raised: { at: null, why: code },
    deadline: null,
    addressed: answering(door, over),
  };
}
/** One for each plan not closed and each source that ended. Nothing keeps that it was told: its key does, by which a
 *  member's acknowledging is kept. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
async function* sourcesEnded(state: State, ctx: CallContext, after: number): AsyncGenerator<Placed> {
  for (const { n, door } of plansFrom(state, ctx, after))
    for (const [i, over] of (await endedUnder(door)).slice(0, IN_PLAN - 1).entries()) {
      const place = n * IN_PLAN + i + 1;
      if (place > after) yield { place, item: () => endedItem(door, over) };
    }
}

// ---- read ----

type Place = (state: State, ctx: CallContext, after: number) => AsyncGenerator<Placed> | Generator<Placed>;
/** What is told, one list after the other, each in an order that stays. */
const LISTS: readonly (readonly [string, Place])[] = [
  ["items: days", daysDue],
  ["items: reminders", reminded],
  ["items: who left", leavings],
  ["items: sources that ended", sourcesEnded],
];
export const producer = (state: State): ItemProducerSpec => ({
  name: "plans",
  raises: PLAN_ITEMS,
  async read(ctx, after, limit) {
    const given = LISTS.map(([list]) => orderAfter(state, list, after, 0));
    const start = after === null ? 0 : given.findIndex(({ ok }) => ok);
    if (start < 0) return refuse("position_malformed" as string as ForeignCode);
    const items: Item[] = [];
    for (const [n, [list, read]] of LISTS.entries()) {
      const from = given[n];
      if (n < start) continue;
      let last = n === start && from?.ok ? from.value : 0;
      for await (const { place, item } of read(state, ctx, last)) {
        if (items.length === limit) return accept({ items, next: positionAt(state, list, last) });
        items.push(item());
        last = place;
      }
    }
    return accept({ items, next: null });
  },
});
