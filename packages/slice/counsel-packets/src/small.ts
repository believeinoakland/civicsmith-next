// Whether what a member says in a packet, in words of their own, says a small number of people by race, ethnicity, sex, age
// or the like, out of a list that isn't known to have been public. A packet's documents go to the lawyer whole, and its own
// words by the rule of a letter's (`smallCounts` of `slice/filing-facts`). A sentence of a packet names nothing that bears
// it out, so each is held to everything that the packet is about, and to what each statement challenged rests on.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ActionId } from "@civicsmith/slice-action";
import type { DeterminationId, FindingPin } from "@civicsmith/slice-determinations";
import { sightOn, sightOnNone, smallCounts } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import type { Said } from "./accusing.ts";
import type { Eyes, Named } from "./eyes.ts";
import { type Refusal, refuse } from "./values.ts";

/** What a version is about, and the findings on which what it defends rests, out of all that it names. */
export function aboutIn(named: readonly Named[]) {
  const determinations: DeterminationId[] = [];
  const questions: Id<string>[] = [];
  const findings: FindingPin[] = [];
  for (const one of named) {
    if (one.is === "determination") determinations.push(one.determination);
    if (one.is === "question") questions.push(one.question);
    if (one.is === "finding") findings.push(one.pin);
  }
  return { determinations, questions, findings } as const;
}

/** The refusal of the first text that says such a number, naming its field and the number; or `null`, also where only what
 *  the call doesn't see beneath may be such a count. It waits, so whoever writes or answers on it asks it before. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function smallIn(
  { state, ctx }: Eyes,
  action: ActionId | null,
  { determinations, questions, findings }: ReturnType<typeof aboutIn>,
  said: readonly Said[],
): Promise<Refusal<C.SentenceSmallCount> | null> {
  const { facts } = state.given;
  const sight = (action === null ? null : sightOn(facts, ctx, action)) ?? sightOnNone(facts, ctx);
  const texts = said.flatMap(([field, words]) => (words == null ? [] : [{ field, words }]));
  const found = await smallCounts(
    sight,
    texts.map(({ words }) => words),
    {
      cites: [
        ...determinations.map((determination) => ({ determination })),
        ...findings.map((finding) => ({ finding })),
      ],
      questions,
    },
  );
  for (const [at, number] of found.entries()) {
    const field = texts[at]?.field;
    if (number === null || field === undefined) continue;
    return refuse("sentence_small_count", {
      facts: [
        { name: "field", code: field },
        { name: "number", value: number },
      ],
    });
  }
  return null;
}
