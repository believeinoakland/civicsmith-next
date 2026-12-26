// A project begun from another. That it is under way is noted first and that it is done last; between them the other two
// packages bring their parts, each passing over what it brought before, and the objective and the condition come with the
// note that ends it, in one commit. So whatever stands of those two as it ends was written by members meanwhile.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bringJournal, journalEmpty } from "@civicsmith/slice-project-journal";
import { bringStances, gate, type StayedBehind, stancesEmpty, TEXT_MAX } from "@civicsmith/slice-project-stances";
import { type Held, namedByNeed } from "./acts.ts";
import { bundleOf, isNameable, lastHeld, rewriteAct, writeAct } from "./documents.ts";
import { type Eyes, eyesOf, owningOf } from "./eyes.ts";
import { questionsIn } from "./needs.ts";
import { conditionHeld, objectiveHeld } from "./objective.ts";
import type { State } from "./state.ts";
import { accept, refuse, type Text, textOf } from "./values.ts";

type Start = Held<"begun_from_another">;
const startHeld = (state: State, project: Id<string>): Start | null =>
  lastHeld<"begun_from_another">(state, project, "start");

export type StartAsked = { readonly project: string; readonly from: string; readonly reason: string };
/** Whether the project may be begun from the other now: nothing was written in it, or this start is under way. */
function startable(state: State, ctx: CallContext, asked: StartAsked) {
  const eyes = owningOf(state, ctx, asked.project);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const other = gate(state.given.stances, ctx, asked.from);
  if (!other.ok || !other.value.acts.may) return refuse("thing_unknown", { items: [asked.from as Id<string>] });
  const start = startHeld(state, project);
  const isEmpty =
    bundleOf(state, project) === null &&
    stancesEmpty(state.given.stancesJoining, project) &&
    journalEmpty(state.given.journalJoining, project);
  const goesOn = start?.body.done === false && start.body.from === other.value.project;
  return isEmpty || goesOn ? accept({ project, from: other.value.project, start }) : refuse("not_empty");
}

/** Brings the objective and the condition, as far as the caller sees them and nobody wrote either meanwhile, and notes
 *  that the start is done. */
function bringWork(state: State, ctx: CallContext, eyes: Eyes, project: Id<string>, start: Start, why: Text) {
  const objective = objectiveHeld(state, eyes.project);
  const condition = conditionHeld(state, eyes.project);
  return state.transact(ctx, project, (tx) => {
    const owner = owningOf(state, ctx, project);
    if (!owner.ok) return owner;
    // The same start, asked for twice at once, was ended by the other: this one would take what that brought for what
    // members wrote.
    if (startHeld(state, project)?.body.done !== false) return refuse("not_empty");
    let noRoom = false;
    let isNeedLeft = false;
    if (objective !== null) {
      const { statement, about, from, to } = objective.body;
      const seen = about.filter((entity) => eyes.shows([entity]));
      if (objectiveHeld(state, project) !== null) noRoom = true;
      else
        writeAct<"objective_stated">(state, tx, ctx, project, {
          ...{ did: "objective_stated", statement, why: null, about: seen, from, to },
        });
    }
    if (condition !== null && condition.body.needs.length > 0) {
      const seen = condition.body.needs.filter((need) => eyes.shows([namedByNeed(need)]));
      const needs = seen.filter((need) => need.needs === "flow" || isNameable(state, ctx, project, need.question));
      if (conditionHeld(state, project) !== null) noRoom = true;
      else {
        isNeedLeft = needs.length < seen.length;
        if (needs.length > 0 && objectiveHeld(state, project) !== null)
          writeAct<"condition_set">(
            ...([state, tx, ctx, project] as const),
            { did: "condition_set", needs, why },
            { names: questionsIn(needs) },
          );
      }
    }
    rewriteAct<"begun_from_another">(state, tx, ctx, project, { n: start.n, did: "begun_from_another" }, (body) => ({
      ...body,
      done: true,
    }));
    const stayed: readonly StayedBehind[] = isNeedLeft ? ["need"] : [];
    return accept({ withheld: eyes.left.withheld || eyes.left.sourceWithheld, noRoom, stayed });
  });
}

// canon:5th8tp — Fork a project
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:18rb1g — The marker that says a piece of work is complete is written last
export async function startFromRun(state: State, ctx: CallContext, asked: StartAsked) {
  const { stancesJoining, journalJoining } = state.given;
  const owner = owningOf(state, ctx, asked.project);
  if (!owner.ok) return owner;
  if (asked.from === owner.value.project) return refuse("arguments_malformed");
  const why = textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  const { value: text } = why;
  const noted = state.transact(ctx, owner.value.project, (tx) => {
    const may = startable(state, ctx, asked);
    if (!may.ok) return may;
    const { project, from, start } = may.value;
    const body = { did: "begun_from_another", from, done: false, why: text } as const;
    return accept({ project, from, start: start ?? writeAct<"begun_from_another">(state, tx, ctx, project, body) });
  });
  if (!noted.ok) return noted;
  const { project, from, start } = noted.value;
  const reason = text.words ?? "";
  const stances = await bringStances(stancesJoining, ctx, project, from, reason);
  if (!stances.ok) return stances;
  const journal = await bringJournal(journalJoining, ctx, project, from, reason);
  if (!journal.ok) return journal;
  // Whether the caller still sees the other project is asked anew after what was waited for.
  const eyes = eyesOf(state, ctx, from);
  if (!eyes.ok) return refuse("thing_unknown", { items: [from] });
  const work = bringWork(state, ctx, eyes.value, project, start, text);
  if (!work.ok) return work;
  const parts = [stances.value, journal.value, work.value];
  return accept({
    brought: true as const,
    withheld: parts.some(({ withheld }) => withheld),
    noRoom: parts.some(({ noRoom }) => noRoom),
    stayed: parts.flatMap(({ stayed }) => stayed),
  });
}

/** The project this one's work was begun from, for whoever has that one in their sight too, in full or as one invited;
 *  `null` alike for none and for any other. */
// canon:8q1yq0 — A fork does not disclose the original
export function begunFrom({ state, ctx, project }: Eyes): Id<string> | null {
  const start = startHeld(state, project);
  if (start === null) return null;
  const other = gate(state.given.stances, ctx, start.body.from);
  const isInSight = other.ok ? other.value.reads !== "opened" : other.code === "not_joined";
  return isInSight ? start.body.from : null;
}
