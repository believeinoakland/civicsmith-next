// What members are told: a step whose day has passed, a reminder whose day has come, something looked for in vain that
// is there now, and what projects share the cost of a step.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { FoundLaterCode, SharedCostCode, StepOverdueCode, StepReminderCode } from "../contract.ts";
import { type Told, tellingRows, toldTo } from "./costs.ts";
import { dayNow, edgesOf } from "./days.ts";
import * as D from "./declare.ts";
import { chosen, follows } from "./following.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isHeldByAction } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { isSession, type StepsState } from "./state.ts";
import { type Step, servedBy, stepRead, written } from "./step.ts";
import { LOOK, MESSAGE, REMINDER, STEP, TELLING } from "./tables.ts";
import { json, textOrNull } from "./values.ts";

const op = (one: unknown): AnyOp => one as AnyOp;

// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const OVERDUE_ITEM: ItemKind<StepOverdueCode> = must(
  declareItemKind<StepOverdueCode>({
    owner: PACKAGE_NAME,
    name: "step_overdue",
    id: "step-1",
    aboutBody: false,
    machineWork: false,
    says: ["overdue"],
    class: "status",
  }),
  "the kind of item for an overdue step",
);
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
const REMINDER_ITEM: ItemKind<StepReminderCode> = must(
  declareItemKind<StepReminderCode>({
    owner: PACKAGE_NAME,
    name: "step_reminder",
    id: "step-2",
    aboutBody: false,
    machineWork: false,
    says: ["reminder"],
    class: "to_do",
    resolves: [op(D.remindMeOfStep)],
  }),
  "the kind of item for a reminder",
);
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
const FOUND_ITEM: ItemKind<FoundLaterCode> = must(
  declareItemKind<FoundLaterCode>({
    owner: PACKAGE_NAME,
    name: "step_found_later",
    id: "step-3",
    aboutBody: false,
    machineWork: true,
    says: ["found_later", "same_subject"],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a later find",
);
// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
const SHARED_ITEM: ItemKind<SharedCostCode> = must(
  declareItemKind<SharedCostCode>({
    owner: PACKAGE_NAME,
    name: "step_cost_shared",
    id: "step-4",
    aboutBody: false,
    machineWork: false,
    says: ["shared", "message"],
    class: "status",
  }),
  "the kind of item for a shared cost",
);
export const STEPS_ITEMS = Object.freeze([OVERDUE_ITEM, REMINDER_ITEM, FOUND_ITEM, SHARED_ITEM] as const);

const onStep = (one: unknown, id: string): ItemAct<AnyOp> => ({ op: op(one), on: { kind: "step", id } });
const toMember = (member: Actor) => ({ to: "member", member }) as const;

/** What every item about a step says of it: itself, by its words, and the question or project it is filed under. */
function about(eyes: Eyes, step: Step) {
  const title = written(eyes.state, step.workAct).words;
  const [question] = eyes.questions(step.id);
  const under =
    step.bundle !== null
      ? ({ kind: "project", id: step.bundle } as const)
      : question === undefined
        ? null
        : ({ kind: "question", id: question } as const);
  return { subject: { kind: "step", id: step.id, title }, case: under, title };
}

/** Whether a member can still be told of a step: they are on the team, and in the project, where it is seen in projects
 *  alone. */
function canBeTold(state: StepsState, step: Step, member: Actor): boolean {
  const { activeMember, joined, record } = state.given;
  if (!activeMember(member)) return false;
  if (step.place === "team") return true;
  if (step.bundle !== null) return joined(step.bundle, member);
  const limits = servedBy(state, step.id).map((question) => wholeRestriction(record, question));
  return limits.some((projects) => projects === null || projects.some((project) => joined(project, member)));
}

/** One item for each day set that has passed, to who set it and who does the step, or, where neither is left to tell,
 *  to all who see the step. */
// canon:xenz0n — One date gives one reminder
function overdueItem(eyes: Eyes, row: Row): Item<StepOverdueCode> | null {
  const { state, ctx } = eyes;
  const step = stepRead(row);
  if (step.day === null || !eyes.sees(step) || isHeldByAction(eyes, step.id, step.day.day)) return null;
  const doer = step.doer?.by === "member" ? [step.doer.member] : [];
  const told = [...new Set([step.day.by, ...doer])].filter((member) => canBeTold(state, step, member));
  if (told.length > 0 && !told.includes(ctx.caller)) return null;
  const { day } = step.day;
  const { subject, case: under, title } = about(eyes, step);
  const values = { words: title, day };
  const [first, ...others] = told.map(toMember);
  return {
    kind: OVERDUE_ITEM,
    key: `overdue:${step.id}:${step.day.act}`,
    subject,
    instances: [],
    case: under,
    summary: { code: "overdue", values },
    detail: { code: "overdue", values },
    basis: { rests: [{ kind: "step", id: step.id }], derivation: null },
    door: step.state === "planned" ? [onStep(D.setStepDay, step.id)] : [onStep(D.endStep, step.id)],
    options:
      step.state === "planned"
        ? [onStep(D.setStepAside, step.id)]
        : [onStep(D.setStepDay, step.id), onStep(D.setStepAside, step.id)],
    raised: { at: edgesOf(state, day).to },
    deadline: { day },
    addressed: first === undefined ? "all_who_see" : [first, ...others],
  };
}

// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
function reminderItem(eyes: Eyes, row: Row): Item<StepReminderCode> | null {
  const step = eyes.step(String(row.step));
  if (step === null) return null;
  const day = String(row.on_day);
  const { subject, case: under, title } = about(eyes, step);
  const values = { words: title, day };
  return {
    kind: REMINDER_ITEM,
    key: `reminder:${step.id}:${day}`,
    subject,
    instances: [],
    case: under,
    summary: { code: "reminder", values },
    detail: { code: "reminder", values },
    basis: { rests: [{ kind: "step", id: step.id }], derivation: null },
    door: [onStep(D.remindMeOfStep, step.id)],
    options: [],
    raised: { at: edgesOf(eyes.state, day).from },
    deadline: { day },
    addressed: [toMember(eyes.ctx.caller)],
  };
}

/** Whether a later find for a step is told to the caller: to those who joined a project, of its own step; of any other,
 *  to whoever follows one of its questions, and to who did it, unless they stopped following every one they see. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:0ffgc0 — Each member may stop following a question, or start following one
function isToldOf({ state, ctx }: Eyes, step: Step, questions: readonly Id<string>[]): boolean {
  if (step.bundle !== null) return state.given.joined(step.bundle, ctx.caller);
  if (questions.some((question) => follows(state, ctx, question))) return true;
  if (step.doer?.by !== "member" || step.doer.member !== ctx.caller) return false;
  return questions.length === 0 || questions.some((question) => chosen(state, ctx, question) !== false);
}

/** One item for each find, whatever it answers: its instances are the steps that looked for it. */
function foundItem(eyes: Eyes, row: Row): Item<FoundLaterCode> | null {
  const { state, ctx } = eyes;
  const found = eyes.look(String(row.found));
  if (found === null) return null;
  const steps = new Map<string, { readonly step: Step; readonly judges: boolean }>();
  let raised: string | null = null;
  for (const one of state.rows(sql`SELECT * FROM ${LOOK} WHERE found = ${found.id} ORDER BY found_n`)) {
    const step = eyes.step(String(one.step));
    if (step === null || eyes.look(String(one.logged)) === null) continue;
    const questions = eyes.questions(step.id);
    if (!isToldOf(eyes, step, questions)) continue;
    steps.set(step.id, { step, judges: questions.length > 0 });
    raised ??= String(one.told_at);
  }
  const [first] = steps.values();
  if (first === undefined || raised === null) return null;
  const { subject, case: under, title } = about(eyes, first.step);
  const values = { words: title, found: String(row.found_at) };
  const [door, ...others] = [...steps.values()]
    .filter(({ judges }) => judges)
    .map(({ step }) => onStep(D.judgeOutcome, step.id));
  return {
    kind: FOUND_ITEM,
    key: `found:${found.id}`,
    subject,
    instances: [...steps.values()].map(({ step }) => about(eyes, step).subject),
    case: under,
    summary: { code: "found_later", values },
    detail: { code: "found_later", values },
    basis: {
      rests: [
        { kind: "look", id: found.id },
        { kind: "step", id: first.step.id },
      ],
      derivation: { shown: true, how: { code: "same_subject", values } },
    },
    door: door === undefined ? null : [door, ...others],
    options: [],
    raised: { at: raised as Instant },
    deadline: null,
    addressed: [toMember(ctx.caller)],
  };
}

type Shared = Pick<Item<SharedCostCode>, "key" | "summary" | "detail" | "raised">;
/** An item about a step's shared cost, to the caller as an owner of the projects of theirs it is told for. */
function sharedItem(eyes: Eyes, { step, mine }: Told, said: Shared): Item<SharedCostCode> | null {
  const [first, ...others] = mine.map((project) => ({ to: "owners", project }) as const);
  if (first === undefined) return null;
  const { subject, case: under } = about(eyes, step);
  return {
    kind: SHARED_ITEM,
    subject,
    instances: [],
    case: under,
    basis: { rests: [{ kind: "step", id: step.id }], derivation: null },
    door: [onStep(D.writeToSharers, step.id)],
    options: [],
    deadline: null,
    addressed: [first, ...others],
    ...said,
  };
}
const sums = (totals: C.CostTotals): string => totals.map(({ currency, amount }) => `${currency} ${amount}`).join(", ");

function costItem(eyes: Eyes, row: Row): Item<SharedCostCode> | null {
  const told = toldTo(eyes, String(row.step));
  if (told === null || told.row.telling !== row.telling) return null;
  const values = {
    words: about(eyes, told.step).title,
    totals: sums(json(row.totals)),
    projects: json<readonly string[]>(row.projects).length,
  };
  const words = { code: "shared", values } as const;
  const raised = { at: String(row.at) as Instant };
  return sharedItem(eyes, told, { key: `shared:${row.telling}`, summary: words, detail: words, raised });
}

function messageItem(eyes: Eyes, row: Row): Item<SharedCostCode> | null {
  if (row.by_actor === eyes.ctx.caller) return null;
  const told = toldTo(eyes, String(row.step));
  if (told === null || !told.messages.some((one) => one.message === row.message)) return null;
  const words = { code: "message", values: { words: about(eyes, told.step).title, by: String(row.by_actor) } } as const;
  const raised = { at: String(row.at) as Instant };
  return sharedItem(eyes, told, { key: `message:${row.message}`, summary: words, detail: words, raised });
}

// ---- the lists a page goes through in turn ----

type List = {
  /** What a position in the list is told by, and the order the thing of that mark has. */
  readonly markOf: (row: Row) => string;
  readonly orderOf: (state: StepsState, mark: string, me: string) => Row | null;
  readonly rows: (state: StepsState, me: string, from: number) => readonly Row[];
  readonly item: (eyes: Eyes, row: Row) => Item<never> | null;
};
const BATCH = 50;
const LISTS: readonly List[] = [
  {
    markOf: (row) => String(row.step),
    orderOf: (state, mark) => state.row(sql`SELECT n FROM ${STEP} WHERE step = ${mark}`),
    rows: (state, _me, from) =>
      state.rows(
        sql`SELECT * FROM ${STEP} WHERE state IN ('planned', 'under_way') AND day < ${dayNow(state)} AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
      ),
    item: overdueItem as List["item"],
  },
  {
    markOf: (row) => String(row.step),
    orderOf: (state, mark, me) => state.row(sql`SELECT n FROM ${REMINDER} WHERE step = ${mark} AND member = ${me}`),
    rows: (state, me, from) =>
      state.rows(
        sql`SELECT * FROM ${REMINDER} WHERE member = ${me} AND on_day <= ${dayNow(state)} AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
      ),
    item: reminderItem as List["item"],
  },
  {
    markOf: (row) => String(row.found),
    orderOf: (state, mark) => state.row(sql`SELECT min(found_n) AS n FROM ${LOOK} WHERE found = ${mark}`),
    rows: (state, _me, from) =>
      state.rows(
        sql`SELECT found, max(found_at) AS found_at, min(found_n) AS n FROM ${LOOK} WHERE found IS NOT NULL GROUP BY found HAVING min(found_n) > ${from} ORDER BY n LIMIT ${BATCH}`,
      ),
    item: foundItem as List["item"],
  },
  {
    markOf: (row) => String(row.telling),
    orderOf: (state, mark) => state.row(sql`SELECT n FROM ${TELLING} WHERE telling = ${mark}`),
    rows: (state, _me, from) => [...tellingRows(state, null, from, true)],
    item: costItem as List["item"],
  },
  {
    markOf: (row) => String(row.message),
    orderOf: (state, mark) => state.row(sql`SELECT n FROM ${MESSAGE} WHERE message = ${mark}`),
    rows: (state, _me, from) => state.rows(sql`SELECT * FROM ${MESSAGE} WHERE n > ${from} ORDER BY n LIMIT ${BATCH}`),
    item: messageItem as List["item"],
  },
];

/** Where a page goes on from: the list, and the order in it; `null` for a text that is no position. */
function placeOf(
  state: StepsState,
  me: string,
  after: string | null,
): { readonly list: number; readonly from: number } | null {
  if (after === null) return { list: 0, from: 0 };
  const [index = "", mark = ""] = after.split(".", 2);
  const list = LISTS[Number(index)];
  const n = textOrNull(/^\d$/.test(index) ? list?.orderOf(state, mark, me)?.n : null);
  return n === null ? null : { list: Number(index), from: Number(n) };
}

export const producer = (state: StepsState): ItemProducerSpec => ({
  name: "steps",
  raises: STEPS_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    const place = placeOf(state, ctx.caller, after);
    if (place === null) return refuse("position_malformed" as ForeignCode);
    // Every item here is somebody's own, or an act a member takes in their session.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const items: Item[] = [];
    let { from } = place;
    for (const [index, list] of LISTS.entries()) {
      if (index < place.list) continue;
      for (let rows = list.rows(state, ctx.caller, from); rows.length > 0; rows = list.rows(state, ctx.caller, from))
        for (const row of rows) {
          from = Number(row.n);
          const item = list.item(eyes, row);
          if (item === null) continue;
          items.push(item as Item);
          if (items.length === limit) return accept({ items, next: `${index}.${list.markOf(row)}` });
        }
      from = 0;
    }
    return accept({ items, next: null });
  },
});
