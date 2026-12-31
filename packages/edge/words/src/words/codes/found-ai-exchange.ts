// The words of `found/ai-exchange`'s codes: what is said of a part of an AI's answer that a member sees. None tells what the
// AI wrote.

import type * as AiExchange from "@civicsmith/found-ai-exchange";
import { type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

type Met = Codes<AiExchange.CodeName>;

/** What nobody meets: nothing is said of an answer that has no flaw. */
const UNMET = {
  says_it_directly: "between_programs",
  read_as_meant: "between_programs",
  no_check: "between_programs",
} as const satisfies Unworded<Met>;

export const aiExchange = vocabulary<Met, typeof UNMET>()({
  not_settled: "The AI says that the sources leave something open.",
  held: "The program found a clash, and the AI holds to its answer by a sentence that it names.",
  held_against_proof: "The AI holds to its answer, and what it names doesn't show it.",
  unclear: "It can be read in two ways.",
  not_offered: "It is none of the answers that could be given.",
  left_out: "The AI gave no answer that could be used.",
  contradicts_itself: "It doesn't agree with another answer.",
  source_unknown: "It names a sentence that isn't there.",
  figure_not_read: "A figure, a day or a name in it isn't in its source.",
});

export const aiExchangeUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
