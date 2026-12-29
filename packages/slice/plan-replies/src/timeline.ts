// A plan's one line of time, put together at each read from what its owners tell the call. Nothing of it is kept.
import { localDay } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { ActionId } from "@civicsmith/slice-action";
import { type ActionAct, actionHistory, type ClockShown, courseOf } from "@civicsmith/slice-action-dates";
import {
  type EscalationAct,
  type EscalationId,
  escalationHistory,
  readEscalation,
  type Stage,
} from "@civicsmith/slice-escalation";
import { PLANS_PAGE_MAX, type PlanShown, planWhole } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import type { CodesOf } from "./declare.ts";
import { placeAfter, positionAt, type State } from "./state.ts";
import { accept, limitOf, refuse, refuseOf } from "./values.ts";

/** A moment, and by what it is ordered: its day or whatever is known of it, then the instant it was recorded at. */
type Placed = { readonly moment: C.PlanMoment; readonly by: string; readonly then: string };
type Is = C.PlanMoment["is"];

/** After every day that is told. */
const UNTOLD = "~";
const isDay = (value: string): boolean => /^\d{4}-\d{2}-\d{2}/.test(value);

/** The team's own day on which something was recorded; `null` where no zone is held to tell it by. */
function dayOf(state: State, at: string): string | null {
  const zone = state.given.zone();
  if (zone === null) return null;
  const day = localDay(`${at.slice(0, 19)}Z`, zone);
  return typeof day === "string" ? day : null;
}
const recorded = (state: State, at: string, is: Is): Placed => {
  const when = dayOf(state, at);
  return { moment: { when, ahead: false, is }, by: when ?? at.slice(0, 10), then: at };
};
const onDay = (when: string | null, ahead: boolean, is: Is): Placed => ({
  moment: { when, ahead, is },
  by: when ?? UNTOLD,
  then: "",
});

/** The day of something that happened or falls due, as it was stated: a day, or a moment in its own zone. A band of
 *  days, such as a month, tells none, and is placed by where it begins. */
function statedDay(state: State, value: unknown): { readonly when: string | null; readonly by: string } {
  if (typeof value === "string") {
    const when = dayOf(state, value);
    return { when, by: when ?? value.slice(0, 10) };
  }
  const written = value as Written | null | undefined;
  if (typeof written?.value !== "string") return { when: null, by: UNTOLD };
  const { value: said, precision } = written;
  if (precision === "edtf") return { when: null, by: /^\d/.test(said) ? said : UNTOLD };
  return isDay(said) ? { when: said.slice(0, 10), by: said.slice(0, 10) } : { when: null, by: UNTOLD };
}
type Written = { readonly value?: unknown; readonly precision?: unknown };

/** The day that a date under an action falls due; `null` where it isn't told, or may be one of several. */
function dueDay(state: State, due: ClockShown["due"]): { readonly when: string | null; readonly by: string } {
  const falls = (due as { readonly due?: unknown } | null)?.due as
    | (Written & { readonly candidates?: readonly unknown[] })
    | undefined;
  if (falls?.candidates !== undefined) return { when: null, by: statedDay(state, falls.candidates[0]).by };
  return statedDay(state, falls);
}

/** Everything a history holds, the oldest first, or `null` where it could not be read. */
async function historyOf<A, R extends string>(
  read: (
    after: string | null,
  ) => Promise<Outcome<{ readonly items: readonly A[]; readonly next: string | null }, R, object>>,
): Promise<readonly A[] | null> {
  const found: A[] = [];
  let after: string | null = null;
  try {
    do {
      const page = await read(after);
      if (!page.ok) return null;
      found.push(...page.value.items);
      after = page.value.next;
    } while (after !== null);
  } catch {
    return null;
  }
  return found.reverse();
}

const OVER: readonly unknown[] = ["resolved", "abandoned"];
/** What an action's history says of its moves: that it was started, that it ended, and that it went on again. */
function actionMoves(state: State, action: ActionId, acts: readonly ActionAct[]): readonly Placed[] {
  const moves: Placed[] = [];
  let over = false;
  for (const { did, what, at } of acts) {
    if (did === "started") moves.push(recorded(state, at, { action, did: "started" }));
    if (did !== "moved") continue;
    const ends = OVER.includes(what);
    if (ends !== over) moves.push(recorded(state, at, { action, did: ends ? "ended" : "reopened" }));
    over = ends;
  }
  return moves;
}

const SETTLED: readonly ClockShown["stands"][] = ["met", "met_late"];
const GONE: readonly ClockShown["stands"][] = ["taken_back", "waived", "nothing_owed", "source_ended"];
async function actionMoments(state: State, ctx: CallContext, action: ActionId) {
  const { ops, dates } = state.given;
  const course = courseOf(dates, ctx, action);
  const entries = course.ok ? course.value.entries : [];
  const letters = entries
    .filter(({ stands }) => stands)
    .map(({ entry, at, recordedAt }): Placed => {
      const { when, by } = statedDay(state, at);
      return { moment: { when, ahead: false, is: { entry, action } }, by, then: recordedAt };
    });
  const days = (course.ok ? course.value.dates : [])
    .filter(({ stands }) => !GONE.includes(stands))
    .map(({ clock, due, stands }): Placed => {
      const { when, by } = dueDay(state, due);
      return { moment: { when, ahead: !SETTLED.includes(stands), is: { clock, action } }, by, then: "" };
    });
  const acts = await historyOf((after) => call(ops, ctx, actionHistory, { action, after, limit: PLANS_PAGE_MAX }));
  return {
    placed: [...letters, ...days, ...(acts === null ? [] : actionMoves(state, action, acts))],
    unread: acts === null || !course.ok,
  };
}

/** What moves an escalation, or changes whether it goes on. */
const MOVES = ["opened", "advanced", "suspend", "resume", "stop", "reopen", "ended"] as const;
type Moved = (typeof MOVES)[number];
const isMove = (did: EscalationAct["did"]): did is Moved => (MOVES as readonly string[]).includes(did);
async function escalationMoments(state: State, ctx: CallContext, escalation: EscalationId) {
  const { ops } = state.given;
  const acts = await historyOf((after) =>
    call(ops, ctx, escalationHistory, { escalation, after, limit: PLANS_PAGE_MAX }),
  );
  const page = await call(ops, ctx, readEscalation, { escalation });
  let stage: Stage = "documentation";
  const done = (acts ?? []).flatMap(({ did, stages, ending, at }) => {
    if (!isMove(did)) return [];
    stage = stages?.to ?? stage;
    return [recorded(state, at, { escalation, stage, did, ending })];
  });
  const next = page.ok
    ? page.value.escalation.edges
        .filter(({ proposed }) => proposed)
        .map(({ to, since }) => onDay(since, true, { escalation, stage: to, did: "proposed", ending: null }))
    : [];
  return {
    placed: [...done, ...next],
    unread: acts === null || !page.ok,
    withheld: page.ok && page.value.escalation.withheld,
  };
}

type Phases = PlanShown["scenarios"][number]["phases"];
/** Whether a phase that hasn't started can't any more, as things stand: it waits on one judgment of a checkpoint that was
 *  judged the other way, on an occurrence that its duty owes no more since the duty's source ended, or comes after a
 *  phase that can't start. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
function ruledOut(laid: Phases, { started, starts, sourceEnded }: Phases[number]): boolean {
  if (started !== true && sourceEnded !== null) return true;
  if (started === true || starts === null || (starts.on !== "judged" && starts.on !== "after")) return false;
  const before = laid.find(({ key }) => key === starts.phase);
  if (before === undefined) return false;
  const judged = before.checkpoint?.judged ?? null;
  return (starts.on === "judged" && judged !== null && judged.met !== starts.met) || ruledOut(laid, before);
}

/** The plan's own days: each phase that started or may still start, each checkpoint judged or still to be judged, and
 *  the next review. All that is still to come ends as the plan closes, and a scenario set aside has none. */
function ownMoments(state: State, plan: PlanShown): readonly Placed[] {
  const open = plan.state !== "closed";
  const phases = plan.scenarios
    .filter(({ aside }) => aside === null)
    .flatMap(({ scenario, phases: laid }) =>
      laid.flatMap((one): readonly Placed[] => {
        if (ruledOut(laid, one)) return [];
        const { key: phase, started, on, checkpoint } = one;
        const judged = checkpoint?.judged ?? null;
        return [
          ...(started === true || open
            ? [onDay(started === true ? on : null, started !== true, { scenario, phase, at: "start" })]
            : []),
          ...(judged !== null ? [recorded(state, judged.at, { scenario, phase, at: "checkpoint" })] : []),
          ...(checkpoint !== null && judged === null && open
            ? [onDay(checkpoint.day, true, { scenario, phase, at: "checkpoint" })]
            : []),
        ];
      }),
    );
  const next = plan.rhythm?.next ?? null;
  return open && next !== null ? [...phases, onDay(next, true, { review: true })] : phases;
}

const compare = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0);
const distinct = <T>(all: readonly (T | null | undefined)[]): readonly T[] => [
  ...new Set(all.flatMap((one) => (one === null || one === undefined ? [] : [one]))),
];

// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export async function timelineRun(
  state: State,
  ctx: CallContext,
  asked: { readonly plan: string; readonly ahead: boolean; readonly after: string | null; readonly limit: number },
): Promise<
  Outcome<
    {
      readonly items: readonly C.PlanMoment[];
      readonly next: string | null;
      readonly unread: boolean;
      readonly withheld: boolean;
    },
    CodesOf<typeof C.planTimeline>,
    OffendingItems
  >
> {
  const read = await planWhole(state.given.plans, ctx, asked.plan as Parameters<typeof planWhole>[2]);
  if (!read.ok) return refuseOf("plan_unknown", [asked.plan]);
  const plan = read.value;
  const list = `${plan.plan}/${asked.ahead ? "ahead" : "all"}`;
  const from = asked.after === null ? null : placeAfter(state, list, asked.after);
  if (asked.after !== null && from === null) return refuse("position_malformed");

  const actions = [];
  for (const action of distinct(plan.options.map((option) => option.action)))
    actions.push(await actionMoments(state, ctx, action));
  const escalations = [];
  for (const id of distinct(plan.about.map(({ escalation }) => escalation?.escalation)))
    escalations.push(await escalationMoments(state, ctx, id));

  const placed = [...actions.flatMap((one) => one.placed), ...escalations.flatMap((one) => one.placed)]
    .concat(ownMoments(state, plan))
    .filter(({ moment }) => moment.ahead || !asked.ahead)
    // Each has a place of its own, the same at every read, by which a page goes on though something came between.
    .map((one) => ({ ...one, place: JSON.stringify([one.by, one.then, one.moment.is]) }))
    .sort(
      (one, other) => compare(one.by, other.by) || compare(one.then, other.then) || compare(one.place, other.place),
    );
  const start = from === null ? 0 : placed.findIndex((one) => afterPlace(one, from));
  const rest = start === -1 ? [] : placed.slice(start);
  const items = rest.slice(0, limitOf(asked.limit, PLANS_PAGE_MAX));
  const last = items.at(-1);
  return accept({
    items: items.map(({ moment }) => moment),
    next: rest.length > items.length && last !== undefined ? positionAt(state, list, last.place) : null,
    unread: [...actions, ...escalations].some(({ unread }) => unread),
    withheld: plan.withheld || escalations.some(({ withheld }) => withheld),
  });
}
function afterPlace({ by, then, place }: Omit<Placed, "moment"> & { readonly place: string }, from: string): boolean {
  const [fromBy, fromThen] = JSON.parse(from) as readonly [string, string];
  return (compare(by, fromBy) || compare(then, fromThen) || compare(place, from)) > 0;
}
