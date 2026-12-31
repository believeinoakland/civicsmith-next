// The codes that an answer gets, in place of points or a state (Bob, 31 December 2026, item 1311). They are data: a code's
// place in the order, who gives it, what the AI is told when its answer goes back, and what a member is told.

/** Counted up with every change of the list, of its order or of what a code is given for. */
export const CODES_VERSION = 1;

export type Rank = "exceptional" | "acceptable" | "not_judged" | "falls_short" | "unacceptable";
export type CodeName = keyof typeof CODES;
type Code = {
  readonly rank: Rank;
  /** The higher, the worse. An answer's worst code counts first. */
  readonly order: number;
  readonly by: "code" | "look" | "either";
  /** The line of `words.ts` that goes back with it, or `null` where the answer doesn't go back for it. */
  readonly told:
    | "beyond"
    | "otherwise"
    | "not_spoken"
    | "not_in_source"
    | "contradicts"
    | "no_answer"
    | "two_ways"
    | null;
  readonly member: string;
};
const code = (rank: Rank, order: number, by: Code["by"], told: Code["told"], member: string): Code => ({
  rank,
  order,
  by,
  told,
  member,
});

export const CODES = {
  says_it_directly: code("exceptional", 0, "code", null, "The source says it in so many words."),
  borne_out: code("acceptable", 10, "either", null, "No check and no second look found a flaw."),
  read_as_meant: code("acceptable", 11, "code", null, "Its form was put right by the program."),
  no_check: code("not_judged", 20, "code", null, "Nothing here can judge it."),
  goes_beyond: code("falls_short", 30, "either", "beyond", "It says more than its source."),
  not_spoken_of: code("falls_short", 31, "either", "not_spoken", "Its source doesn't speak of this."),
  // Worse than a doubt, so that an AI that gives up doesn't put an answer aside that may be right; better than what is false.
  not_settled: code("falls_short", 36, "code", null, "The AI says that the sources don't settle it."),
  unclear: code("falls_short", 37, "code", "two_ways", "It can be read in two ways."),
  not_offered: code("falls_short", 38, "code", "no_answer", "It is none of the answers that could be given."),
  left_out: code("falls_short", 39, "code", "no_answer", "No answer was given."),
  says_otherwise: code("unacceptable", 40, "either", "otherwise", "Its source says otherwise."),
  contradicts_itself: code("unacceptable", 41, "code", "contradicts", "It doesn't agree with another answer."),
  source_unknown: code("unacceptable", 42, "code", "not_in_source", "It names a sentence that there is none of."),
  figure_not_read: code(
    "unacceptable",
    43,
    "code",
    "not_in_source",
    "A figure, a day or a name in it isn't in its source.",
  ),
} as const satisfies { readonly [name: string]: Code };

/** What was found in an answer. `words`: those at fault. `at`: the numbers of the source's sentences that show it. `other`:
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
export const isFlaw = (finding: Finding): boolean => orderOf(finding) >= CODES.goes_beyond.order;

/** How bad an answer is: by its worst code, and then by the number of its flaws, so that no merits outweigh one false figure. */
export type Weight = readonly [worst: number, flaws: number];
export const weightOf = (findings: readonly Finding[]): Weight => [
  Math.max(CODES.says_it_directly.order, ...findings.map(orderOf)),
  findings.filter(isFlaw).length,
];
export const isBetter = (one: Weight, other: Weight): boolean =>
  one[0] < other[0] || (one[0] === other[0] && one[1] < other[1]);
