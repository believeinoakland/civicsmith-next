// What a condition reads, and which sources it names: the instances of a flow that a need is of, and the documents that
// stand in them; and the documents that the evidence it asks for rests on. Everything here is read with the sight of the
// context given, and nothing here says whether a need is met.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { stancesNow, stancesTaken } from "@civicsmith/slice-project-stances";
import { chainOf } from "@civicsmith/slice-question-reading";
import { type Instance, instancesFor } from "@civicsmith/substrate-calendar";
import { type EntityId, entityOf, entitySeen, relationsOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { NeedHeld } from "./acts.ts";
import { needsHeld } from "./objective.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

export const INSTANCES_MAX: 1000 = 1000;
/** What `instancesFor` takes at once. */
const ENTITIES_AT_ONCE = 500;

export type FlowNeed = Extract<C.Need, { readonly needs: "flow" }>;
/** The entities whose instances a need is of: the one it names, or those that stand in the relation to it. A relation
 *  that has a direction leads to the one named; one that has none is read both ways. */
async function followed(state: State, ctx: CallContext, need: FlowNeed, by: CallContext): Promise<readonly EntityId[]> {
  const { of, through, ofKind } = need;
  const kindFits = (entity: EntityId): boolean => {
    if (ofKind === null) return true;
    const held = entityOf(state.given.entities, ctx, entity);
    return held.ok && held.value.kind === ofKind;
  };
  if (through === null) return [of].filter(kindFits);
  const relations = await state.ask(by, relationsOf, { entity: of });
  // One that the registry no longer knows has no relation to read.
  if (!relations.ok) return [];
  const held = entityOf(state.given.entities, ctx, of);
  // One merged since is related by the id it has now.
  const named = held.ok ? held.value.id : of;
  const ends = relations.value
    .filter(({ kind }) => kind === through)
    .flatMap(({ from, to }) => (to === of || to === named ? [from] : through === "overlaps" ? [to] : []));
  // No need names these, so one that the call may be told nothing of is as none, and is not said to be left out.
  return [...new Set(ends)].filter((end) => entitySeen(state.given.entities, ctx, end) && kindFits(end));
}

/** The instances a need on a flow reads, at most `INSTANCES_MAX`, and whether there are more. Whether one comes to the
 *  amount wanted is judged of it, and leaves none out here. `by` is the call that asks for the relations: the registry
 *  answers every member alike, and admits the scheduler's class to no read of them. */
export async function flowRead(
  state: State,
  ctx: CallContext,
  need: FlowNeed,
  by: CallContext = ctx,
): Promise<{ readonly instances: readonly Instance[]; readonly cut: boolean }> {
  const over = await followed(state, ctx, need, by);
  const instances: Instance[] = [];
  for (let i = 0; i < over.length; i += ENTITIES_AT_ONCE) {
    let after: string | null = null;
    do {
      const asked = { over: over.slice(i, i + ENTITIES_AT_ONCE), after, limit: 500 };
      const page: { readonly items: readonly Instance[]; readonly next: string | null } = must(
        await state.ask(ctx, instancesFor, asked),
        "the instances of a flow",
      );
      instances.push(...page.items.filter(({ progression }) => progression === need.progression));
      if (instances.length > INSTANCES_MAX) return { instances: instances.slice(0, INSTANCES_MAX), cut: true };
      after = page.next;
    } while (after !== null);
  }
  return { instances, cut: false };
}
const isDocument = (id: string): id is Id<"INFO"> => parseId(INFORMATION_ID, id).ok;
/** The documents that stand in the stages of an instance. An event that stands in one is no document. */
export const documentsIn = (instance: Instance): readonly Id<string>[] =>
  instance.stages.flatMap(({ placed }) => placed).filter(isDocument);

/** The question as the project reads it, with all that it comes to rest on: the version it stands on, or the live basis
 *  while it stands on none; `null` where that can't be read. */
export async function chainRead(state: State, ctx: CallContext, project: Id<string>, question: Id<string>) {
  const { stances, reading } = state.given;
  const taken = stancesTaken(stances, ctx, project);
  if (!taken.ok) return null;
  const [stance] = stancesNow(stances, project, [question]);
  const version = stance === undefined || stance.state === "left" ? null : (stance.stands?.version ?? null);
  const asked = { question, version, stands: taken.value, audience: "team", credits: [] } as const;
  const chain = await chainOf(reading, ctx, asked);
  return chain.ok ? chain.value : null;
}
async function evidenceOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  question: Id<string>,
): Promise<readonly Id<string>[]> {
  const chain = await chainRead(state, ctx, project, question);
  return [...(chain?.findings.values() ?? [])]
    .flatMap(({ legs }) => legs)
    .flatMap(({ target }) => (target.kind === "content" ? [target.document] : []));
}

/** Every document that the condition of a project names, each once: those placed in the instances its needs read, and
 *  those the evidence it asks for rests on. It takes the call it is asked in. It is given with sight of everything, so whoever shows it asks of each
 *  whether the reader may see it. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export async function sourcesNamed(
  state: State,
  by: CallContext,
  project: Id<string>,
  needs: readonly NeedHeld[] = needsHeld(state, project),
): Promise<readonly Id<string>[]> {
  const ctx = state.whole();
  const documents = new Set<Id<string>>();
  for (const need of needs) {
    const found =
      need.needs === "flow"
        ? (await flowRead(state, ctx, need, by)).instances.flatMap(documentsIn)
        : await evidenceOf(state, ctx, project, need.question);
    for (const document of found) documents.add(document);
  }
  return [...documents].sort();
}
