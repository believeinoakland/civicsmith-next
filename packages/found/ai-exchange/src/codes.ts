// The codes of an answer, their order, and which of two answers is the better. They are data, with the version that every
// result names.

import type { CodeName, Finding } from "../contract.ts";

// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
export const EXCHANGE_VERSION = "1";

/** The order: the higher, the worse. */
export const ORDER = {
  says_it_directly: 0,
  read_as_meant: 1,
  no_check: 2,
  // These two stand beside an answer, and are no flaw of it.
  not_settled: 3,
  held: 4,
  // Beside the flaw that the AI holds to.
  held_against_proof: 5,
  unclear: 6,
  not_offered: 7,
  left_out: 8,
  contradicts_itself: 9,
  source_unknown: 10,
  figure_not_read: 11,
} as const satisfies { readonly [C in CodeName]: number };

export const orderOf = ({ code }: Finding): number => ORDER[code];
export const isFlaw = (code: CodeName): boolean => ORDER[code] >= ORDER.held_against_proof;

/** How bad an answer is: by its worst code, and then by the number of its flaws, so that no merits outweigh one false figure. */
type Weight = readonly [worst: number, flaws: number];
export const weightOf = (findings: readonly Finding[]): Weight => [
  findings.reduce((worst, one) => Math.max(worst, orderOf(one)), 0),
  findings.filter(({ code }) => isFlaw(code)).length,
];
export const isBetter = (one: Weight, other: Weight): boolean =>
  one[0] < other[0] || (one[0] === other[0] && one[1] < other[1]);
