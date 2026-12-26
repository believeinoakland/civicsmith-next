// Opening a plan, and changing one thing about it. Each judges and writes in one transaction, so that of two plans of a
// project that take one matter the second is refused by the row that holds the matter's key.
import { expandRecurrence, isCalendarDate } from "@civicsmith/found-civil-time";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { linkMatter, type Wording } from "@civicsmith/slice-action";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { actOn, type DoorRefused, type Working } from "./acting.ts";
import { type ArgsOf, MATTER_ID } from "./declare.ts";
import { lineBack } from "./done.ts";
import { judgeAbout } from "./matters.ts";
import { type MatterHeld, type PlanRows, type WordsAt } from "./rows.ts";
import { planShown } from "./shown.ts";
import { callRefused, doorOf, Eyes, mattersSeen } from "./sight.ts";
import { PLAN_MOVES, type PlanMove, runIn, type State } from "./state.ts";
import { beginPlan, move, tellRecord } from "./surface.ts";
import { MATTER, MATTER_KEY, PLAN } from "./tables.ts";
import {
  type AboutHeld,
  accept,
  matterKey,
  must,
  naming,
  PLAN_MAX,
  refuse,
  type Text,
  telling,
  textOf,
} from "./values.ts";

type OpenArgs = ArgsOf<typeof C.openPlan>;
type ChangeArgs = ArgsOf<typeof C.changePlan>;
type Change<K extends C.PlanChange["set"] = C.PlanChange["set"]> = Extract<C.PlanChange, { readonly set: K }>;
/** What refuses the opening, or the link with a reply as `slice/action` judges it. */
type OpenCode =
  | "arguments_malformed"
  | Exclude<DoorRefused, C.PlanUnknown | C.PlanClosed | C.PlanMoved>
  | "text_malformed"
  | C.MatterRefused;
type ChangeCode =
  | OpenCode
  | C.ReasonMissing
  | C.MatterUnknown
  | C.OutcomeSays
  | C.NotItsDetermination
  | C.RhythmMalformed
  | C.PauseNotSo
  | "day_malformed";

/** The plan as the caller reads it once an act of theirs has landed. */
export async function planAfter(state: State, ctx: CallContext, plan: string): Promise<{ readonly plan: C.PlanShown }> {
  const door = doorOf(state, ctx, plan);
  if (door === null) throw new TypeError("plans: a member may not see the plan they acted on");
  return { plan: await planShown(door) };
}

// ---- the key of a matter ----

/** Plans of no project count together as those of one. */
const focusOf = ({ project }: Pick<PlanRows, "project">): string => project ?? "";
/** Takes a matter's key for a plan, or refuses: another plan of the project has the matter, or this one has it. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
function takeKey(
  { tx, state }: Pick<Working, "tx" | "state">,
  rows: Pick<PlanRows, "plan" | "project">,
  matter: string,
  about: AboutHeld,
): Outcome<true, C.MatterPlanned | C.MattersMalformed, OffendingItems> {
  const focus = focusOf(rows);
  const key = matterKey(about);
  const [taken] = state.rows(sql`SELECT plan, matter FROM ${MATTER_KEY} WHERE focus = ${focus} AND key = ${key}`);
  if (taken !== undefined && taken.matter !== matter)
    return taken.plan === rows.plan
      ? refuse(
          "matters_malformed",
          naming(...("question" in about ? [about.question] : [about.determination, about.norm])),
        )
      : refuse("matter_planned", naming(String(taken.plan)));
  runIn(tx, sql`DELETE FROM ${MATTER_KEY} WHERE matter = ${matter}`);
  runIn(
    tx,
    sql`INSERT INTO ${MATTER_KEY} (focus, key, plan, matter) VALUES (${focus}, ${key}, ${rows.plan}, ${matter})`,
  );
  return accept(true);
}
/** Frees the keys of a plan's matters, or of one of them, so that another plan of the project may take them. */
export const freeKeys = (tx: Transaction, plan: string, matter: string | null = null): void =>
  void runIn(tx, sql`DELETE FROM ${MATTER_KEY} WHERE plan = ${plan} AND (${matter} IS NULL OR matter = ${matter})`);

// ---- adding a matter ----

/** Writes a matter into a plan by an act, and links it with the reply it arose from, both ways, or refuses. The caller's
 *  act is written already, since the reply's side asks how the matter is seen. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
function linked(
  { tx, state, ctx, eyes }: Pick<Working, "tx" | "state" | "ctx" | "eyes">,
  arose: string | null,
  matter: C.MatterId,
): Outcome<true, OpenCode, OffendingItems> {
  if (arose === null) return accept(true);
  const reply = eyes.entry(arose);
  return reply === null
    ? refuse("entry_unknown", naming(arose))
    : linkMatter(state.given.actions, tx, ctx, reply.entry, matter);
}
function added(
  working: Pick<Working, "tx" | "state" | "eyes">,
  rows: Pick<PlanRows, "plan" | "project">,
  { about: asked, arose }: C.MatterAsked,
  act: C.PlanActId,
): Outcome<{ readonly matter: C.MatterId; readonly about: AboutHeld }, C.MatterRefused, OffendingItems> {
  const { tx, state, eyes } = working;
  const judged = judgeAbout(eyes, asked);
  if (!judged.ok) return judged;
  const about = judged.value;
  const matter = must(allocateId(tx, MATTER_ID, state.year(), null), "a matter's id") as C.MatterId;
  const taken = takeKey(working, rows, matter, about);
  if (!taken.ok) return taken;
  const { question, determination, norm, portion } = columnsOf(about);
  const infraction = "infraction" in asked && asked.infraction ? 1 : 0;
  runIn(
    tx,
    sql`INSERT INTO ${MATTER} (matter, plan, question, determination, norm, portion, infraction, arose, act) VALUES (${matter}, ${rows.plan}, ${question}, ${determination}, ${norm}, ${portion}, ${infraction}, ${arose}, ${act})`,
  );
  return accept({ matter, about });
}
const columnsOf = (about: AboutHeld) =>
  "question" in about
    ? { question: about.question, determination: null, norm: null, portion: null }
    : { question: null, ...about };
const tooMany = (size: number) => refuse("too_many", telling({ field: "matters", size, bound: PLAN_MAX.matters }));

// ---- opening ----

/** Whether the caller may open a plan for a project, by its gate; for none, whoever may contribute. */
function projectFor(state: State, ctx: CallContext, project: string | null): Outcome<Id<string> | null, OpenCode> {
  const refused = callRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (project === null) return accept(null);
  const let_in = gate(state.given.stances, ctx, project);
  if (!let_in.ok) return refuse(let_in.code);
  const { project: held, acts } = let_in.value;
  return acts.may ? accept(held) : refuse(acts.why);
}

// canon:rk59kw — A plan may open as soon as an inquiry does, and may also rest on a compliant or unclear determination
// canon:ep10xh — A plan is the team's, never a person's, and may name a project as its focus
export async function openRun(
  state: State,
  ctx: CallContext,
  { project: asked, title: words, matters }: OpenArgs,
): Promise<Outcome<{ readonly plan: C.PlanShown }, OpenCode, OffendingItems>> {
  // Drawn before the transaction, since drawing it is one.
  state.secret();
  const done = state.transact(ctx, (tx): Outcome<C.PlanId, OpenCode, OffendingItems> => {
    const project = projectFor(state, ctx, asked);
    if (!project.ok) return project;
    const title = textOf(words, PLAN_MAX.title, "title", "line");
    if (!title.ok) return title;
    if (matters.length === 0) return refuse("matters_malformed", telling({ field: "matters", size: 0 }));
    if (matters.length > PLAN_MAX.matters) return tooMany(matters.length);
    const act = beginPlan(tx, state, ctx, { project: project.value, title: title.value });
    act.done("opened", { on: null, said: {}, why: null });
    const working = { tx, state, ctx, eyes: new Eyes(state, ctx, null) };
    for (const one of matters) {
      const matter = added(working, { plan: act.plan, project: project.value }, one, act.act);
      if (!matter.ok) return matter;
      const link = linked(working, one.arose, matter.value.matter);
      if (!link.ok) return link;
    }
    tellRecord(tx, state, ctx, act.plan);
    return accept(act.plan);
  });
  return done.ok ? accept(await planAfter(state, ctx, done.value)) : done;
}

// ---- changing ----

/** What a change writes by: the act begun, and the reason given, already written. */
type Changing = Working & {
  readonly act: ReturnType<Working["begin"]>;
  readonly why: WordsAt | null;
};
type Changed = Outcome<true, ChangeCode, OffendingItems>;

/** The changes that need a reason. */
// canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
const NEEDS_REASON: ReadonlySet<C.PlanChange["set"]> = new Set<C.PlanChange["set"]>([
  "matter_suspected",
  "matter_removed",
  "paused",
  "resumed",
]);

/** A matter of the plan that the call sees. */
const matterOf = ({ rows, eyes }: Working, id: string): Outcome<MatterHeld, C.MatterUnknown, OffendingItems> => {
  const matter = rows.matters.find((one) => one.matter === id);
  return matter !== undefined && eyes.seesMatter(matter) ? accept(matter) : refuse("matter_unknown", naming(id));
};
/** Says what a matter is about from now on. The question it was suspected by stays, whatever it becomes. */
function becomes(working: Changing, { matter }: MatterHeld, about: AboutHeld): Changed {
  const { tx, rows } = working;
  const taken = takeKey(working, rows, matter, about);
  if (!taken.ok) return taken;
  const { determination, norm, portion } = columnsOf(about);
  runIn(
    tx,
    sql`UPDATE ${MATTER} SET determination = ${determination}, norm = ${norm}, portion = ${portion} WHERE matter = ${matter}`,
  );
  return accept(true);
}
const moved = (working: Changing, did: PlanMove & ("paused" | "resumed"), lookAgain: string | null): Changed => {
  const { act, why, rows, tx, state, ctx } = working;
  const from: readonly C.PlanState[] = PLAN_MOVES[did].from;
  if (!from.includes(rows.is)) return refuse("pause_not_so", telling({ state: rows.is }));
  if (did === "paused") act.done(did, { on: null, said: { lookAgain }, why });
  else act.done(did, { on: null, said: {}, why });
  move(tx, state, ctx, rows.plan, { did, act: act.act });
  return accept(true);
};

/** Whether a rule of recurrence is one that can be expanded from its first day. */
function judgeRhythm(state: State, { rule, from }: { readonly rule: string; readonly from: string }) {
  if (!isCalendarDate(from)) return refuse("day_malformed", telling({ field: "from" }));
  const zone = state.given.zone() ?? "UTC";
  const day = { value: from, precision: "day", zone } as const;
  const expanded = expandRecurrence({ rrule: rule, dtstart: day, zone, from: day, to: day });
  return "refused" in expanded ? refuse("rhythm_malformed", telling({ field: "rule" })) : accept(true as const);
}
/** The day to look again, which is ahead; where the team has stated no zone no day can be told from today. */
function judgeAhead(state: State, day: string | null) {
  const today = state.today();
  const ahead = day === null || (isCalendarDate(day) && (today === null || day > today));
  return ahead ? accept(true as const) : refuse("day_malformed", telling({ field: "lookAgain" }));
}

const CHANGE: { readonly [K in C.PlanChange["set"]]: (working: Changing, change: Change<K>) => Changed } = {
  title: ({ act, rows, tx, why }, { title }) => {
    const words = textOf(title, PLAN_MAX.title, "title", "line");
    if (!words.ok) return words;
    const at = act.replace("title", words.value, rows.title, rows);
    runIn(tx, sql`UPDATE ${PLAN} SET title = ${at.act} WHERE plan = ${rows.plan}`);
    act.done("title", { on: null, said: {}, why: why ?? at });
    return accept(true);
  },
  matter_added: (working, { matter: asked }) => {
    const { act, rows, eyes, why } = working;
    // As the call sees them, so that a refusal tells of no other.
    const size = mattersSeen(rows, eyes).length + 1;
    if (size > PLAN_MAX.matters) return tooMany(size);
    const made = added(working, rows, asked, act.act);
    if (!made.ok) return made;
    const { matter, about } = made.value;
    act.done("matter_added", { on: matter, said: { about }, why });
    return linked(working, asked.arose, matter);
  },
  // canon:99rc80 — How the parts of Action connect
  matter_determined: (working, { matter: id, ...asked }) => {
    const { act, eyes, why } = working;
    const matter = matterOf(working, id);
    if (!matter.ok) return matter;
    const judged = judgeAbout(eyes, asked);
    if (!judged.ok) return judged;
    const was = matter.value.about;
    if ("determination" in was) {
      const line = [...lineBack(eyes, asked.determination)].slice(1);
      if (!line.some(({ determination }) => determination === was.determination))
        return refuse("not_its_determination", naming(asked.determination));
    }
    act.done("matter_determined", { on: matter.value.matter, said: { was, is: judged.value }, why });
    return becomes(working, matter.value, judged.value);
  },
  matter_suspected: (working, { matter: id }) => {
    const { act, eyes, why } = working;
    const matter = matterOf(working, id);
    if (!matter.ok) return matter;
    const { about: was, was: question } = matter.value;
    // A question the call may not see reads as none, so to it the matter never was suspected.
    if (question === null || eyes.question(question) === null) return refuse("not_its_determination", naming(id));
    act.done("matter_suspected", { on: matter.value.matter, said: { was }, why });
    return becomes(working, matter.value, { question });
  },
  matter_removed: (working, { matter: id }) => {
    const { act, rows, tx, why } = working;
    const matter = matterOf(working, id);
    if (!matter.ok) return matter;
    act.done("matter_removed", { on: matter.value.matter, said: {}, why });
    runIn(tx, sql`UPDATE ${MATTER} SET taken_off = ${act.act} WHERE matter = ${matter.value.matter}`);
    freeKeys(tx, rows.plan, matter.value.matter);
    return accept(true);
  },
  infraction: (working, { matter: id, infraction }) => {
    const { act, tx, why } = working;
    const matter = matterOf(working, id);
    if (!matter.ok) return matter;
    if ("determination" in matter.value.about) return refuse("outcome_says", naming(id));
    act.done("infraction", { on: matter.value.matter, said: { infraction }, why });
    runIn(tx, sql`UPDATE ${MATTER} SET infraction = ${infraction ? 1 : 0} WHERE matter = ${matter.value.matter}`);
    return accept(true);
  },
  wants: (working, { matter: id, wants }) => {
    const { act, rows, tx, why } = working;
    const matter = matterOf(working, id);
    if (!matter.ok) return matter;
    const words = wants === null ? null : textOf(wants, PLAN_MAX.note, "wants");
    if (words !== null && !words.ok) return words;
    const at = words === null ? null : act.replace("wants", words.value, matter.value.wants, rows);
    act.done("wants", { on: matter.value.matter, said: {}, why: why ?? at });
    runIn(tx, sql`UPDATE ${MATTER} SET wants = ${at?.act ?? null} WHERE matter = ${matter.value.matter}`);
    return accept(true);
  },
  rhythm: ({ act, rows, state, tx, why }, { rhythm }) => {
    const judged = rhythm === null ? accept(true as const) : judgeRhythm(state, rhythm);
    if (!judged.ok) return judged;
    act.done("rhythm", { on: null, said: { rhythm }, why });
    runIn(tx, sql`UPDATE ${PLAN} SET rhythm = ${act.act} WHERE plan = ${rows.plan}`);
    return accept(true);
  },
  paused: (working, { lookAgain }) => {
    const judged = judgeAhead(working.state, lookAgain);
    return judged.ok ? moved(working, "paused", lookAgain) : judged;
  },
  resumed: (working) => moved(working, "resumed", null),
};

/** The reason, or why it is wanted. */
function reasonFor(
  set: C.PlanChange["set"],
  given: Wording | null,
): Outcome<Text | null, "text_malformed" | C.ReasonMissing, { readonly facts?: readonly RefusalFact[] }> {
  if (given === null) return NEEDS_REASON.has(set) ? refuse("reason_missing") : accept(null);
  return textOf(given, PLAN_MAX.note, "reason");
}

// canon:mqv3vn — What the team chose changes only by a member's act
export async function changeRun(
  state: State,
  ctx: CallContext,
  { plan, seen, change, reason: given }: ChangeArgs,
): Promise<Outcome<{ readonly plan: C.PlanShown }, ChangeCode | DoorRefused, OffendingItems>> {
  const done = await actOn<true, ChangeCode>(state, ctx, {
    ...{ plan, seen },
    write: (working) => {
      const reason = reasonFor(change.set, given);
      if (!reason.ok) return reason;
      const act = working.begin();
      const why = reason.value === null ? null : act.write("reason", reason.value);
      const by = CHANGE[change.set] as (working: Changing, change: C.PlanChange) => Changed;
      return by({ ...working, act, why }, change);
    },
  });
  return done.ok ? accept(await planAfter(state, ctx, plan)) : done;
}
