// Which sources a condition names: the documents that stand in the instances of a flow that a need asks for, and those
// that the evidence it asks for rests on.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { stancesNow, stancesTaken } from "@civicsmith/slice-project-stances";
import { chainOf } from "@civicsmith/slice-question-reading";
import type { Instance } from "@civicsmith/substrate-calendar";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type FlowNeed, flowRead } from "./flows.ts";
import { instancesRead } from "./instances.ts";
import { needsHeld } from "./objective.ts";
import type { State } from "./state.ts";

const isDocument = (id: string): id is Id<"INFO"> => parseId(INFORMATION_ID, id).ok;
/** The documents that stand in the stages of an instance. An event that stands in one is no document. */
export const documentsIn = (instance: Instance): readonly Id<string>[] =>
  instance.stages.flatMap(({ placed }) => placed).filter(isDocument);

/** What of the record a leg names. An imported finding is the other team's, held here as what was imported. */
export function namedByLeg(target: LegTarget): readonly Id<string>[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.from, target.to];
  }
}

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

/** The documents placed in the instances that a need asks for. Which stand in one is read with sight of everything;
 *  whether its amount leaves it out is what each of the sights given finds, and one that any of them takes in counts. */
async function placedFor(state: State, need: FlowNeed, sights: readonly CallContext[]): Promise<readonly Id<string>[]> {
  const { instances } = await flowRead(state, state.whole(), need);
  if (need.amount === null) return instances.flatMap(documentsIn);
  const asked = new Set<EntityId>();
  for (const sight of sights)
    for (const { read } of (await instancesRead(state, sight, need, () => true, false)).instances) asked.add(read.of);
  return instances.filter(({ entity }) => asked.has(entity)).flatMap(documentsIn);
}

/** Every document that the condition of a project names, each once: those placed in the instances its needs ask for, and
 *  those the evidence it asks for rests on. It takes by whose sight an instance's amount is judged: a reader's own alone
 *  for what they are shown, since an amount that they can't see all of would tell them of the rest by a source left out.
 *  The documents are given with sight of everything, so whoever shows one asks whether the reader may see it. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:m3nb22 — A count is a disclosure
export async function sourcesNamed(
  state: State,
  project: Id<string>,
  sights: readonly CallContext[],
): Promise<readonly Id<string>[]> {
  const documents = new Set<Id<string>>();
  for (const need of needsHeld(state, project)) {
    const found =
      need.needs === "flow"
        ? await placedFor(state, need, sights)
        : await evidenceOf(state, state.whole(), project, need.question);
    for (const document of found) documents.add(document);
  }
  return [...documents].sort();
}
