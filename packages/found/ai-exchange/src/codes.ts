// The codes that an answer gets, in place of points or a state (Bob, 31 December 2026, item 1311). They are data: a code's
// place in the order, who gives it, what the AI is told when its answer goes back, and what a member is told.

/** Counted up with every change of the list, of its order or of what a code is given for. */
export const CODES_VERSION = 2;

export type Rank = "exceptional" | "acceptable" | "not_judged" | "falls_short" | "unacceptable";
export type CodeName = keyof typeof CODES;
type Code = {
  readonly rank: Rank;
  /** The higher, the worse. An answer's worst code counts first. */
  readonly order: number;
  /** The line of `words.ts` that goes back with it, or `null` where the answer doesn't go back for it. */
  readonly told: "not_in_source" | "contradicts" | "no_answer" | "two_ways" | null;
  readonly member: string;
};
const code = (rank: Rank, order: number, told: Code["told"], member: string): Code => ({ rank, order, told, member });

/** Each is given by code, for what code can prove. A doubt that it can't prove has no code, and changes nothing. */
export const CODES = {
  says_it_directly: code("exceptional", 0, null, "The source says it in so many words."),
  read_as_meant: code("acceptable", 11, null, "Its form was put right by the program."),
  no_check: code("not_judged", 20, null, "Nothing here can judge it."),
  // It stands beside an answer, and is no flaw of it.
  not_settled: code("not_judged", 21, null, "The AI says that the sources leave something open."),
  unclear: code("falls_short", 37, "two_ways", "It can be read in two ways."),
  not_offered: code("falls_short", 38, "no_answer", "It is none of the answers that could be given."),
  left_out: code("falls_short", 39, "no_answer", "No answer was given."),
  contradicts_itself: code("unacceptable", 41, "contradicts", "It doesn't agree with another answer."),
  source_unknown: code("unacceptable", 42, "not_in_source", "It names a sentence that there is none of."),
  figure_not_read: code("unacceptable", 43, "not_in_source", "A figure, a day or a name in it isn't in its source."),
} as const satisfies { readonly [name: string]: Code };

/** What was found in an answer. `words`: those at fault, or what is left open. `at`: the numbers of the source's sentences that show it. `other`:
 *  the item that it doesn't agree with. `ways`: the two readings. */
export type Finding = {
  readonly code: CodeName;
  readonly words?: string;
  readonly at?: readonly string[];
  readonly other?: string;
  readonly ways?: readonly [string, string];
};
export const orderOf = ({ code: name }: Finding): number => CODES[name].order;
/** Whether an answer with it doesn't meet the grade. */
export const isFlaw = (finding: Finding): boolean => orderOf(finding) >= CODES.unclear.order;

/** How bad an answer is: by its worst code, and then by the number of its flaws, so that no merits outweigh one false figure. */
export type Weight = readonly [worst: number, flaws: number];
export const weightOf = (findings: readonly Finding[]): Weight => [
  Math.max(CODES.says_it_directly.order, ...findings.map(orderOf)),
  findings.filter(isFlaw).length,
];
export const isBetter = (one: Weight, other: Weight): boolean =>
  one[0] < other[0] || (one[0] === other[0] && one[1] < other[1]);
