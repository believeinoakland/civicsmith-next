// What lets a statement of Civicsmith's go on an action, for the cases that put one there.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { value, type World } from "@civicsmith/world";
import { arrivedAt } from "@civicsmith/world/intake-capture";
import { stateInCase } from "@civicsmith/world/stated-cases";
import type { OneOfEach } from "@civicsmith/world-actions/cases";
import { judgeStated, type StatesAsked } from "../../contract.ts";
import { actionsOf, states } from "./world.ts";

export const statementOn = ({ determination, norm }: Pick<OneOfEach, "determination" | "norm">): StatesAsked => ({
  ...{ determination, norm, portion: null },
});
export type Told = { readonly items?: readonly string[]; readonly facts?: readonly { name: string; code?: string }[] };
/** What a refusal tells beside its code: the reason, and what it names. */
export const told = (refused: object) => {
  const { items = [], facts = [] } = refused as Told;
  return [facts.find(({ name }) => name === "reason")?.code ?? null, items];
};
/** Lets the runtime write what was stored: it gives up a write that waits half a minute for the end of one event. */
export const rested = () => new Promise<void>((done) => setTimeout(done, 0));
/** Says of every paper that a statement rests on that no one gave it: of one that nobody said it of, it isn't known whether
 *  its giver may be told, and so it may not stand outside. And has a case state the rule, which what is returned takes back. */
export async function open(w: World, { office }: OneOfEach, of: StatesAsked) {
  const takenBack = stateInCase(w, of);
  const ann = await w.as("ann");
  const inTheWay = () => {
    const [refused] = value(judgeStated(actionsOf(w), ann, states(office, { states: [of] }))).refusedFor;
    return ((refused as Told | undefined)?.items ?? []).filter((one) => one.startsWith("INFO-"));
  };
  for (const document of inTheWay()) {
    await rested();
    const arrived = arrivedAt(w, document);
    await w.done("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay on the counter." });
  }
  assert.deepEqual(inTheWay(), []);
  return takenBack;
}
