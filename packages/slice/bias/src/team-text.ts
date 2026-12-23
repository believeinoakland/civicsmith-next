// What a search is told of a bias set's words.
import type { BundleView } from "@civicsmith/kernel-record";
import type { Bias, BiasSetText, MachineDraft } from "../contract.ts";
import { BIAS_TYPE } from "./declare.ts";
import { anySet, wordsOf } from "./held.ts";
import { BiasState } from "./state.ts";

type Part = NonNullable<ReturnType<BiasSetText["read"]>>["parts"][number];

/** One part, or none where nothing is written. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const part = (name: Part["part"], text: string | null, drafted: MachineDraft | null): readonly Part[] =>
  text === null || text === "" ? [] : [{ part: name, text, machineWritten: drafted !== null }];

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export function biasSetText(bias: Bias): BiasSetText {
  const state = BiasState.of(bias);
  return Object.freeze({
    type: BIAS_TYPE,
    fields: Object.freeze([]) as readonly [],
    awaitsReview: Object.freeze([]) as readonly [],
    read: ({ id }: BundleView) => {
      const held = anySet(state, id);
      const words = held === null ? null : wordsOf(state, id, held.standing);
      if (words === null) return null;
      const { title, opening, statements, doesNotEnforce, source, drafted } = words;
      return {
        title,
        parts: [
          ...part("title", title, drafted.title),
          ...part("opening", opening, drafted.opening),
          ...statements.flatMap((one) => [
            ...part("statement", one.text, one.drafted.text),
            ...part("justification", one.justification, one.drafted.justification),
          ]),
          ...part("not_enforced", doesNotEnforce, drafted.doesNotEnforce),
          ...part("source", source?.name ?? null, null),
        ],
        about: [...new Set(statements.map(({ subject }) => subject))],
        values: {},
      };
    },
  });
}
