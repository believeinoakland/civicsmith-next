// The codes that an answer gets, in place of points or a state (Bob, 31 December 2026, item 1311). They are data: a code's
// place in the order, who gives it, what the AI is told when its answer goes back, and what a member is told.

/** Counted up with every change of the list, of its order or of what a code is given for. */
export const CODES_VERSION = 4;

export type Rank = "exceptional" | "acceptable" | "not_judged" | "falls_short" | "unacceptable";
export type CodeName = keyof typeof CODES;
/** What the AI is told of a fault: what was found, without a judgment of it, and the smallest change. The names in braces are
 *  filled in by `words.ts`; where one can't be, or `exact` is `null`, the general line stands. A finding may have a more exact
 *  one of its own (`says`). */
type Told = {
  readonly exact: string | null;
  readonly general: string;
  readonly change: string;
  /** Whether the AI may hold to its answer by a sentence that it names: by any, by one that has the words in question, or not,
   *  since no sentence can show it. */
  readonly held: "by_any" | "by_its_words" | "never";
};
type Code = {
  readonly rank: Rank;
  /** The higher, the worse. An answer's worst code counts first. */
  readonly order: number;
  /** What goes back with it, or `null` where the answer doesn't go back for it. */
  readonly told: Told | null;
  readonly member: string;
};
const code = (rank: Rank, order: number, told: Code["told"], member: string): Code => ({ rank, order, told, member });

/** Each is given by code, for what code can prove. A doubt that it can't prove has no code, and changes nothing. */
const ADD = "Give only that, and leave the rest as it is.";
const CHANGE = "Change only that, and leave the rest as it is.";
export const CODES = {
  says_it_directly: code("exceptional", 0, null, "The source says it in so many words."),
  read_as_meant: code("acceptable", 11, null, "Its form was put right by the program."),
  no_check: code("not_judged", 20, null, "Nothing here can judge it."),
  // These two stand beside an answer, and are no flaw of it.
  not_settled: code("not_judged", 21, null, "The AI says that the sources leave something open."),
  held: code(
    "not_judged",
    22,
    null,
    "The program found a clash, and the AI holds to its answer by a sentence that it names.",
  ),
  // Of work that is asked twice.
  readings_differ: code("falls_short", 35, null, "It was read more than once, and the readings differ."),
  // Beside the flaw that it holds to.
  held_against_proof: code("falls_short", 36, null, "The AI holds to its answer, and what it names doesn't show it."),
  unclear: code(
    "falls_short",
    37,
    {
      ...{ exact: null, general: "It can be read in two ways: {one} or {two}." },
      ...{ change: "Say which of the two it is, and leave the rest as it is.", held: "never" },
    },
    "It can be read in two ways.",
  ),
  not_offered: code(
    "falls_short",
    38,
    {
      ...{
        exact: "You gave '{words}', and this can only have one of the answers named below.",
        change: ADD,
        held: "never",
      },
      general: "You gave no answer to this item.",
    },
    "It is none of the answers that could be given.",
  ),
  left_out: code(
    "falls_short",
    39,
    { exact: null, general: "You gave no answer to this item.", change: ADD, held: "never" },
    "No answer was given.",
  ),
  contradicts_itself: code(
    "unacceptable",
    41,
    {
      exact: 'You gave {value} here, and {otherValue} for "{other}". The two don\'t go together.',
      ...{ general: 'It doesn\'t agree with your answer to "{other}".', change: CHANGE, held: "by_any" },
    },
    "It doesn't agree with another answer.",
  ),
  source_unknown: code(
    "unacceptable",
    42,
    {
      exact: "You named the sentence '{words}', and this item has none of that number.",
      general: "This figure, day or name isn't in the source you gave: '{words}'.",
      ...{ change: CHANGE, held: "never" },
    },
    "It names a sentence that there is none of.",
  ),
  figure_not_read: code(
    "unacceptable",
    43,
    {
      ...{ exact: null, general: "This figure, day or name isn't in the source you gave: '{words}'." },
      ...{ change: CHANGE, held: "by_its_words" },
    },
    "A figure, a day or a name in it isn't in its source.",
  ),
} as const satisfies { readonly [name: string]: Code };

/** What was found in an answer. `words`: those at fault, or what is left open. `at`: the numbers of the source's sentences that show it. `other`:
 *  the item that it doesn't agree with. `ways`: the two readings. */
export type Finding = {
  readonly code: CodeName;
  readonly words?: string;
  readonly at?: readonly string[];
  readonly other?: string;
  readonly ways?: readonly [string, string];
  /** The fault in exact words, with both things that clash. */
  readonly says?: string;
  /** The parts of the answer that it touches. The others stand, and are kept. */
  readonly parts?: readonly string[];
  /** No sentence can show it otherwise, whatever its code allows. */
  readonly isFirm?: true;
};
export const orderOf = ({ code: name }: Finding): number => CODES[name].order;
/** Whether an answer with it doesn't meet the grade. */
export const isFlaw = (finding: Finding): boolean => orderOf(finding) >= CODES.readings_differ.order;

/** How bad an answer is: by its worst code, and then by the number of its flaws, so that no merits outweigh one false figure. */
export type Weight = readonly [worst: number, flaws: number];
export const weightOf = (findings: readonly Finding[]): Weight => [
  Math.max(CODES.says_it_directly.order, ...findings.map(orderOf)),
  findings.filter(isFlaw).length,
];
export const isBetter = (one: Weight, other: Weight): boolean =>
  one[0] < other[0] || (one[0] === other[0] && one[1] < other[1]);
