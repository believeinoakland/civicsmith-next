// What a search is told of a bias set.
import type { ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { Bias, BiasSetText, MachineDraft } from "../contract.ts";
import { BIAS_TYPE } from "./declare.ts";
import { anySet, wordsOf } from "./held.ts";
import { BiasState } from "./state.ts";

type Part = NonNullable<ReturnType<BiasSetText["read"]>>["parts"][number];

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:67za9c — A project the viewer may not see answers as a project with no lens
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function biasSetText(bias: Bias): BiasSetText {
  const state = BiasState.of(bias);
  return {
    type: BIAS_TYPE as ObjectTypeName,
    fields: [],
    awaitsReview: [],
    read: ({ id }) => {
      const held = anySet(state, id);
      // The bundle is written whenever the standing revision changes, and only then, so a search reads the set again
      // exactly when this answers something else.
      const words = held === null ? null : wordsOf(state, held.set, held.standing);
      if (words === null) return null;
      const parts: Part[] = [];
      const tell = (part: Part["part"], text: string | null, drafted: MachineDraft | null) => {
        if (text !== null && text !== "") parts.push({ part, text, machineWritten: drafted !== null });
      };
      tell("title", words.title, words.drafted.title);
      tell("opening", words.opening, words.drafted.opening);
      for (const { text, justification, drafted } of words.statements) {
        tell("statement", text, drafted.text);
        tell("justification", justification, drafted.justification);
      }
      tell("not_enforced", words.doesNotEnforce, words.drafted.doesNotEnforce);
      tell("source", words.source?.name ?? null, null);
      return { title: words.title, parts, about: [...new Set(words.statements.map((one) => one.subject))], values: {} };
    },
  };
}
