// Keeping a plan going: what an option needs prepared, who takes a thing up, and the notes: reviews, comments and reports.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { Wording } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { actAdding, actOn, type DoorRefused, type Working } from "./acting.ts";
import type { ArgsOf } from "./declare.ts";
import { isWithheld, pageOf, positionInHistory } from "./history.ts";
import { settleReviewed } from "./marks.ts";
import { NEEDED, preparationShown } from "./option-shown.ts";
import { phaseOf } from "./phases.ts";
import { type NoteHeld, rowsOf, thingTaken } from "./rows.ts";
import { type Door, doorOf, seesAct } from "./sight.ts";
import { appendTo, type Did, judgeAhead, orderAfter, runIn, type State } from "./state.ts";
import { NOTE, PREPARATION, TAKEN } from "./tables.ts";
import { accept, naming, PLAN_MAX, refuse, telling, textOf } from "./values.ts";
import { writtenAt } from "./words.ts";

type Refused = Exclude<DoorRefused, C.PlanMoved>;
type Answer<T, K extends string> = Promise<Outcome<T, K | Refused, OffendingItems>>;

/** The plan as whoever acted on it comes to it once their act has landed. */
function after(state: State, ctx: CallContext, plan: string): Door {
  const door = doorOf(state, ctx, plan);
  if (door === null) throw new TypeError("plans: a member may not see the plan they acted on");
  return door;
}
const optionOf = ({ rows }: Working, id: string): Outcome<true, C.OptionUnknown, OffendingItems> =>
  rows.option(id) === null ? refuse("option_unknown", naming(id)) : accept(true);

// ---- preparation ----

type PrepareRefused = "text_malformed" | C.OptionUnknown | C.PreparationUnknown;
export async function prepareRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.prepareOption>,
): Answer<{ readonly preparation: C.Preparation }, PrepareRefused> {
  const done = await actAdding<C.PlanActId, PrepareRefused>(state, ctx, {
    plan: args.plan,
    write: (working) => {
      const { tx, rows } = working;
      if ("item" in args) {
        const held = rows.preparation.find(({ item }) => item === args.item);
        if (held === undefined) return refuse("preparation_unknown", naming(args.item));
        const { item, option } = held;
        const act = working.begin();
        act.done("preparation", { on: option, said: { item, stands: args.stands }, why: null });
        runIn(tx, sql`UPDATE ${PREPARATION} SET stands = ${act.act} WHERE item = ${item}`);
        return accept(item);
      }
      const { option, says } = args;
      const its = optionOf(working, option);
      if (!its.ok) return its;
      const words = textOf(says, PLAN_MAX.note, "says");
      if (!words.ok) return words;
      const act = working.begin();
      const why = act.write(NEEDED, words.value);
      act.done("preparation", { on: option, said: { item: act.act, stands: "wanted" }, why });
      runIn(tx, sql`INSERT INTO ${PREPARATION} (item, plan, option) VALUES (${act.act}, ${rows.plan}, ${option})`);
      return accept(act.act);
    },
  });
  if (!done.ok) return done;
  const { rows, eyes } = after(state, ctx, args.plan);
  const held = rows.preparation.find(({ item }) => item === done.value);
  if (held === undefined) throw new TypeError("plans: an item of preparation just written isn't held");
  return accept({ preparation: preparationShown(rows, eyes, held) });
}

// ---- taken up ----

type TakeRefused = C.PreparationUnknown | C.ScenarioUnknown | C.CheckpointUnknown | C.PauseNotSo | "day_malformed";
type Item = ArgsOf<typeof C.takeUpItem>["item"];
/** What a thing taken up is on, or why it can't be. */
function takes({ rows }: Working, item: Item): Outcome<string | null, TakeRefused, OffendingItems> {
  if ("preparation" in item) {
    const held = rows.preparation.find((one) => one.item === item.preparation);
    return held === undefined ? refuse("preparation_unknown", naming(item.preparation)) : accept(held.option);
  }
  if ("scenario" in item) {
    const { scenario, phase } = item;
    const held = rows.scenario(scenario);
    if (held === null) return refuse("scenario_unknown", naming(scenario));
    const checkpoint = phaseOf(held, phase)?.checkpoint ?? null;
    return checkpoint === null
      ? refuse("checkpoint_unknown", { ...naming(scenario), ...telling({ phase }) })
      : accept(scenario);
  }
  if ("reviews" in item) return accept(null);
  const moved = rows.act(rows.moved);
  const isSet = moved.did === "paused" && moved.said.lookAgain !== null;
  return isSet ? accept(null) : refuse("pause_not_so", telling({ state: rows.is }));
}
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export async function takeUpRun(
  state: State,
  ctx: CallContext,
  { plan, item, by }: ArgsOf<typeof C.takeUpItem>,
): Answer<{ readonly taken: true }, TakeRefused> {
  return actAdding<{ readonly taken: true }, TakeRefused>(state, ctx, {
    plan,
    write: (working) => {
      const on = takes(working, item);
      if (!on.ok) return on;
      // A day is one's own for preparation alone: every other thing has its day already.
      if (by !== null && !("preparation" in item)) return refuse("day_malformed", telling({ field: "by" }));
      const ahead = judgeAhead(state, by, "by");
      if (!ahead.ok) return ahead;
      const thing = thingTaken(item);
      const act = working.begin();
      act.done("taken_up", { on: on.value, said: { thing }, why: null });
      appendTo(working.tx, TAKEN, { act: act.act, plan: working.rows.plan, thing, by_day: by });
      return accept({ taken: true });
    },
  });
}

// ---- notes ----

/** What each kind of note is as an act, the slot its words stand in, and how long they may be. */
const NOTES = {
  review: { did: "reviewed", slot: "decided", most: PLAN_MAX.long },
  comment: { did: "commented", slot: "says", most: PLAN_MAX.note },
  report: { did: "reported", slot: "says", most: PLAN_MAX.long },
} as const satisfies Record<C.PlanNote["is"], { readonly did: Did; readonly slot: string; readonly most: number }>;

/** Keeps a note on a plan, or on a thing of it, as an act of the caller's. A review stands in the plan's history at its
 *  own place, so that the next opens with what came after it. */
function keepNote(working: Working, is: C.PlanNote["is"], words: Wording, on: string | null = null) {
  const { tx, state, rows } = working;
  const { did, slot, most } = NOTES[is];
  const says = textOf(words, most, slot);
  if (!says.ok) return says;
  const act = working.begin();
  act.done(did, { on, said: {}, why: act.write(slot, says.value) });
  const at = is === "review" ? (rowsOf(state, rows.plan)?.lastAct ?? null) : null;
  appendTo(tx, NOTE, { act: act.act, plan: rows.plan, kind: is, on_id: on, history_at: at });
  return accept(act.act);
}
export function noteShown({ rows, eyes }: Door, { act, is, on, historyAt }: NoteHeld): C.PlanNote {
  const { by, at } = rows.act(act);
  return {
    is,
    on: on as C.PlanNote["on"],
    says: writtenAt(rows, eyes, { act, slot: NOTES[is].slot }),
    by: by as Actor,
    at,
    historyAt: historyAt === null ? null : positionInHistory(rows, historyAt),
  };
}
function noteAfter(state: State, ctx: CallContext, plan: string, act: C.PlanActId): C.PlanNote {
  const door = after(state, ctx, plan);
  const held = door.rows.notesBefore(Number.MAX_SAFE_INTEGER).find((one) => one.act === act);
  if (held === undefined) throw new TypeError("plans: a note just written isn't held");
  return noteShown(door, held);
}

export async function reviewRun(
  state: State,
  ctx: CallContext,
  { plan, seen, decided }: ArgsOf<typeof C.recordReview>,
): Answer<{ readonly review: C.PlanNote }, "text_malformed"> {
  const done = await actOn<C.PlanActId, "text_malformed">(state, ctx, {
    ...{ plan, seen, overStale: true },
    write: (working) => {
      const kept = keepNote(working, "review", decided);
      if (kept.ok && working.stillSo) settleReviewed(working.tx, working.door, kept.value);
      return kept;
    },
  });
  if (done.ok) return accept({ review: noteAfter(state, ctx, plan, done.value) });
  if (done.code === "plan_moved") throw new TypeError("plans: a review was refused for a plan that moved");
  return done as Outcome<never, "text_malformed" | Refused, OffendingItems>;
}

type CommentRefused = "text_malformed" | C.OptionUnknown | C.ScenarioUnknown | C.MatterUnknown;
/** What a comment is on, as the call sees it, or why it can't be. */
function commentsOn(working: Working, on: ArgsOf<typeof C.commentOnPlan>["on"]) {
  const { rows, eyes } = working;
  if (on === null) return accept(null);
  if ("option" in on) {
    const its = optionOf(working, on.option);
    return its.ok ? accept(on.option) : its;
  }
  if ("scenario" in on)
    return rows.scenario(on.scenario) === null ? refuse("scenario_unknown", naming(on.scenario)) : accept(on.scenario);
  const matter = rows.matters.find((one) => one.matter === on.matter);
  return matter !== undefined && eyes.seesMatter(matter)
    ? accept(on.matter)
    : refuse("matter_unknown", naming(on.matter));
}
// canon:vgdj5n — Notes and comments inside a plan are never published
export async function commentRun(
  state: State,
  ctx: CallContext,
  { plan, on, says }: ArgsOf<typeof C.commentOnPlan>,
): Answer<{ readonly comment: C.PlanNote }, CommentRefused> {
  const done = await actAdding<C.PlanActId, CommentRefused>(state, ctx, {
    plan,
    write: (working) => {
      const its = commentsOn(working, on);
      return its.ok ? keepNote(working, "comment", says, its.value) : its;
    },
  });
  return done.ok ? accept({ comment: noteAfter(state, ctx, plan, done.value) }) : done;
}
// canon:b63k4j — Status reports may be drafted from the record, and are never required and never published
export async function reportRun(
  state: State,
  ctx: CallContext,
  { plan, says }: ArgsOf<typeof C.saveReport>,
): Answer<{ readonly report: C.PlanNote }, "text_malformed"> {
  const done = await actAdding<C.PlanActId, "text_malformed">(state, ctx, {
    plan,
    write: (working) => keepNote(working, "report", says),
  });
  return done.ok ? accept({ report: noteAfter(state, ctx, plan, done.value) }) : done;
}

export async function notesRun(
  state: State,
  ctx: CallContext,
  { plan, is, after, limit }: ArgsOf<typeof C.planNotes>,
): Promise<Outcome<C.PlansPage<C.PlanNote> & { readonly withheld: boolean }, C.PlanUnknown | "position_malformed">> {
  const door = doorOf(state, ctx, plan);
  if (door === null) return refuse("plan_unknown", naming(plan));
  const { rows, eyes } = door;
  const list = `notes ${rows.plan}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const notes = rows
    .notesBefore(from.value)
    .filter((note) => (is === null || note.is === is) && seesAct(rows, eyes, rows.act(note.act)))
    .map((held) => ({ n: held.n, held }));
  return accept({
    ...pageOf(state, list, limit, notes, (note) => noteShown(door, note)),
    withheld: await isWithheld(door),
  });
}
