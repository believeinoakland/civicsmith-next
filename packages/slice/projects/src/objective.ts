// The objective and the condition: what stands of each, the two acts that write them, and their history.
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { personsNamedIn, questionOf } from "@civicsmith/slice-inquiry";
import { TEXT_MAX, type Wording } from "@civicsmith/slice-project-stances";
import { readProgression } from "@civicsmith/substrate-calendar";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type BodyOf, type Held, type NeedHeld, namedByNeed } from "./acts.ts";
import { actsOn, heldAt, isNameable, lastHeld, lastOn, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf } from "./eyes.ts";
import { inOrder, keyed, needOf, questionsIn } from "./needs.ts";
import { type Asked, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, dayAtFault, facts, refuse, textOf, twiceIn } from "./values.ts";
import { fitWatches, sourcesTold } from "./watching.ts";

export const OBJECTIVE_MAX: { readonly about: 50; readonly needs: 20 } = Object.freeze({ about: 50, needs: 20 });

// ---- what stands ----

export const objectiveHeld = (state: State, project: Id<string>) =>
  lastHeld<"objective_stated">(state, project, "objective");
/** The last act on the condition, one that took it away among them. */
export const conditionHeld = (state: State, project: Id<string>) =>
  lastHeld<"condition_set">(state, project, "condition");
/** The needs that stand, none for a project with no condition. */
export const needsHeld = (state: State, project: Id<string>): readonly NeedHeld[] =>
  conditionHeld(state, project)?.body.needs ?? [];

/** The objective as a reader is given it: what it is about that they may not see is left out. */
export const objectiveShown = (eyes: Eyes, { act, by, at, body }: Held<"objective_stated">): C.Objective => ({
  statement: eyes.written(act, body.statement),
  scope: { about: body.about.filter((entity) => eyes.shows([entity])), from: body.from, to: body.to },
  by,
  at,
  why: eyes.writtenOrNone(act, body.why),
});
/** A condition as a reader is given it, or `null` where the act took it away. */
export function conditionShown(eyes: Eyes, { act, by, at, body }: Held<"condition_set">): C.Condition | null {
  if (body.needs.length === 0) return null;
  const needs = body.needs.filter((need) => eyes.shows([namedByNeed(need)]));
  return { needs, withheld: needs.length < body.needs.length, by, at, why: eyes.written(act, body.why) };
}

// ---- the acts ----

/** Judges who acts and what they saw last there, before anything is waited for and again in the transaction. */
function standing(state: State, ctx: CallContext, project: string, on: "objective" | "condition", was: string | null) {
  const eyes = actingIn(state, ctx, project);
  if (!eyes.ok) return eyes;
  const last = lastOn(state, eyes.value.project, on)?.act ?? null;
  return last === was ? eyes : refuse("moved", facts({ act: last }));
}
/** The persons in no public role whom the member would name and has not said they mean to. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
async function unacknowledged(
  state: State,
  ctx: CallContext,
  text: string,
  about: readonly string[],
  acknowledged: readonly string[],
) {
  const subjects = about.map((entity) => ({ entity }));
  const { persons } = await personsNamedIn(state.given.inquiries, ctx, text, subjects);
  const items = persons.map(({ person }) => person).filter((person) => !acknowledged.includes(person));
  return items.length === 0 ? null : refuse("person_unacknowledged", { items });
}
/** The entities that the member may not name: one that isn't held, and one that nothing they may see names, which they
 *  could not be shown again. */
const unknownOf = (eyes: Eyes, entities: readonly string[]): readonly Id<string>[] =>
  (entities as readonly Id<string>[]).filter(
    (entity) => !entityOf(eyes.state.given.entities, eyes.ctx, entity).ok || eyes.of(entity) !== "seen",
  );
/** Whether a revision leaves standing what the member didn't give: what they may not see they can't have meant to take
 *  out. What nobody may be told of any more goes, since nobody could take it out else. */
const stays = (eyes: Eyes, thing: Id<string>): boolean => !eyes.shows([thing]) && !eyes.isUntold(thing);

export type ObjectiveAsked = {
  readonly project: string;
  readonly statement: Wording;
  readonly scope: { readonly about: readonly string[]; readonly from: string | null; readonly to: string | null };
  readonly reason: string | null;
  readonly acknowledged: readonly string[];
  readonly was: string | null;
};
export async function stateObjectiveRun(state: State, ctx: CallContext, asked: ObjectiveAsked) {
  const { scope, was } = asked;
  const first = standing(state, ctx, asked.project, "objective", was);
  if (!first.ok) return first;
  const { project } = first.value;
  const statement = textOf("statement", asked.statement, TEXT_MAX.objective);
  if (!statement.ok) return statement;
  if (asked.reason === null && was !== null) return refuse("reason_missing", facts({ field: { code: "reason" } }));
  const why = asked.reason === null ? accept(null) : textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  if (scope.about.length > OBJECTIVE_MAX.about) return refuse("too_many", facts({ bound: OBJECTIVE_MAX.about }));
  const twice = twiceIn(scope.about) as readonly Id<string>[];
  if (twice.length > 0) return refuse("too_many", { items: twice });
  const day = dayAtFault(scope.from, scope.to);
  if (day !== null) return refuse("day_malformed", facts({ field: { code: day } }));
  const unknown = unknownOf(first.value, scope.about);
  if (unknown.length > 0) return refuse("entity_unknown", { items: unknown });
  const named = statement.value.words ?? "";
  const persons = await unacknowledged(state, ctx, named, scope.about, asked.acknowledged);
  if (persons !== null) return persons;
  return state.transact(ctx, project, (tx) => {
    const eyes = standing(state, ctx, project, "objective", was);
    if (!eyes.ok) return eyes;
    // One may have been hidden from them since it was judged.
    const over = unknownOf(eyes.value, scope.about);
    if (over.length > 0) return refuse("entity_unknown", { items: over });
    const before = objectiveHeld(state, project)?.body.about ?? [];
    const kept = before.filter((entity) => stays(eyes.value, entity));
    const about = [...new Set([...scope.about, ...kept])] as EntityId[];
    const body: BodyOf<"objective_stated"> = {
      did: "objective_stated",
      statement: statement.value,
      why: why.value,
      about,
      from: scope.from,
      to: scope.to,
    };
    const held = writeAct<"objective_stated">(state, tx, ctx, project, body);
    return accept({ objective: objectiveShown(eyes.value, held) });
  });
}

/** The needs as they are kept, each found to name what the member may see, or why one is refused. */
async function needsAsked(eyes: Eyes, asked: readonly AsData<C.Need>[]) {
  const { state, ctx, project } = eyes;
  const needs: NeedHeld[] = [];
  for (const [i, one] of asked.entries()) {
    const position = i + 1;
    const need = needOf(one, position);
    if (!need.ok) return need;
    if (need.value.needs === "evidence") {
      const question = questionOf(state.given.inquiries, ctx, need.value.question);
      if (!question.ok || !isNameable(state, ctx, project, need.value.question))
        return refuse("question_unknown", { items: [need.value.question] });
      needs.push(keyed(need.value));
      continue;
    }
    const { progression, of, stages } = need.value;
    const flow = await state.ask(ctx, readProgression, { key: progression, version: null });
    if (!flow.ok) return refuse("progression_unknown", facts({ position, progression }));
    const defined = flow.value.stages.map(({ key }) => key);
    const stage = stages.find((one) => !defined.includes(one));
    if (stage !== undefined) return refuse("stage_unknown", facts({ position, progression, stage }));
    if (unknownOf(eyes, [of]).length > 0) return refuse("entity_unknown", { items: [of] });
    needs.push(keyed(inOrder(need.value, flow.value.key, of, defined)));
  }
  const twice = twiceIn(needs.map(({ key }) => key));
  const again = needs.findLastIndex(({ key }) => twice.includes(key));
  return again === -1 ? accept(needs) : refuse("too_many", facts({ position: again + 1 }));
}

export type ConditionAsked = {
  readonly project: string;
  readonly needs: readonly AsData<C.Need>[];
  readonly reason: string;
  readonly acknowledged: readonly string[];
  readonly was: string | null;
};
export async function setConditionRun(state: State, ctx: CallContext, asked: ConditionAsked) {
  const { was } = asked;
  const first = standing(state, ctx, asked.project, "condition", was);
  if (!first.ok) return first;
  const { project } = first.value;
  if (objectiveHeld(state, project) === null) return refuse("objective_missing");
  const why = textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  if (asked.needs.length > OBJECTIVE_MAX.needs) return refuse("too_many", facts({ bound: OBJECTIVE_MAX.needs }));
  const needs = await needsAsked(first.value, asked.needs);
  if (!needs.ok) return needs;
  const followed = needs.value.flatMap((need) => (need.needs === "flow" ? [need.of] : []));
  const persons = await unacknowledged(state, ctx, "", [...new Set(followed)], asked.acknowledged);
  if (persons !== null) return persons;
  const written = state.transact(ctx, project, (tx) => {
    const eyes = standing(state, ctx, project, "condition", was);
    if (!eyes.ok) return eyes;
    // One may have been dismissed for the team since it was judged, or hidden from them.
    const over = questionsIn(needs.value).filter((question) => !isNameable(state, ctx, project, question));
    if (over.length > 0) return refuse("question_unknown", { items: over });
    const unknown = unknownOf(eyes.value, followed);
    if (unknown.length > 0) return refuse("entity_unknown", { items: unknown });
    const kept = needsHeld(state, project).filter((need) => stays(eyes.value, namedByNeed(need)));
    const body: BodyOf<"condition_set"> = { did: "condition_set", needs: [...needs.value, ...kept], why: why.value };
    const also = { names: questionsIn(body.needs) };
    const held = writeAct<"condition_set">(state, tx, ctx, project, body, also);
    return accept({ condition: conditionShown(eyes.value, held), act: held.act });
  });
  if (!written.ok) return written;
  await fitWatches(state, ctx, project);
  return accept({ ...written.value, watched: await sourcesTold(first.value.anew()) });
}

// ---- the history ----

type Entry =
  | { readonly was: "objective"; readonly objective: C.Objective }
  | { readonly was: "condition"; readonly condition: C.Condition }
  | {
      readonly was: "no_condition";
      readonly by: C.Condition["by"];
      readonly at: C.Condition["at"];
      readonly why: C.Condition["why"];
    };
export function objectiveHistoryRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const eyes = eyesOf(state, ctx, asked.project);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const acts = [...actsOn(state, project, "objective"), ...actsOn(state, project, "condition")];
  return pageOf(eyes.value, acts, asked, (one): Entry => {
    if (one.did === "objective_stated")
      return {
        was: "objective",
        objective: objectiveShown(eyes.value, heldAt<"objective_stated">(state, project, one)),
      };
    const held = heldAt<"condition_set">(state, project, one);
    const condition = conditionShown(eyes.value, held);
    if (condition !== null) return { was: "condition", condition };
    return { was: "no_condition", by: held.by, at: held.at, why: eyes.value.written(held.act, held.body.why) };
  });
}
