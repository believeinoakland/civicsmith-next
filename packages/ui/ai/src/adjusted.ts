// What a member changed of an answer that is made of the papers' own sentences, and how it stands by that. Nobody is asked and nothing
// is proved anew: a count and a sign of doubt only go. Every number is a place among the answer's lines, in the order of what was given.

import type { AnswerSearched, AnswerSentence } from "@civicsmith/slice-answer-check";

/** A line of an answer, by which it is found again: the places that have it, and its words. Never its number, which moves. */
export type LineAt = {
  readonly places: readonly { readonly paper: string; readonly address: string }[];
  readonly text: string;
};
/** What a member changed of an answer. `leave_out`: a line is no part of it. `put_in`: one that was named at first alone is. `same`,
 *  `differ`: these lines, all of a group of `differ` or of a pair of `twoAmounts`, don't give one thing differently, or do; of one line
 *  alone, that it gives a thing in two ways. `answered`: the part that the question's words `asked` ask for is answered by what stands,
 *  `null` for the parts whose words aren't known. `only`: of several contracts or cases the one with this number. Each is the member's
 *  word, and says nothing of whether an AI was wrong. */
export type MemberPick =
  | { readonly does: "leave_out" | "put_in"; readonly line: LineAt }
  | { readonly does: "same" | "differ"; readonly lines: readonly LineAt[] }
  | { readonly does: "answered"; readonly asked: string | null }
  | { readonly does: "only"; readonly number: string };
/** Of an answer what its member's picks bear on. */
export type PickedFrom = { readonly lines: readonly LineAt[] } & Pick<
  AnswerSearched,
  | ("answers" | "notAnswered" | "isOpenUntold" | "parts")
  | ("with" | "replaced" | "first")
  | ("differ" | "twoAmounts" | "heads" | "counted")
>;
/** How an answer stands by them. No line is taken away. */
export type Adjusted = {
  /** For each line how it stands. `left_out`: by a pick of its own (`byMember`) or since only another number's lines stay. `gone`: it was
   *  only to be read with lines that were left out, of which `goneWith` is the first. Who puts a line in does so by its own pick. */
  readonly lines: readonly {
    readonly stands: "as_it_came" | "left_out" | "gone" | "put_in";
    readonly byMember: boolean;
    readonly goneWith: number | null;
  }[];
  /** `null` and "none" as it came; "nothing_left": no line that answers stands. */
  readonly answers: "all" | "some" | "none" | "untold" | "nothing_left" | null;
  /** The parts that no line answers wholly, each once. `byMember`: it came whole, and all its lines were left out. */
  readonly open: readonly { readonly asked: string | null; readonly byMember: boolean }[];
  /** The parts that the member said are answered. */
  readonly answered: readonly (string | null)[];
  /** Of each of `differ`, in its order, whether the member said that it gives one thing. */
  readonly saidOfDiffer: readonly ("same" | null)[];
  /** The same of `twoAmounts`. `gone`: no line stands that gives the one, or the other, whatever was said. */
  readonly saidOfTwo: readonly ("same" | "differ" | "gone" | null)[];
  /** Whether the days that were counted still stand. */
  readonly isCounted: boolean;
};

/** What picks bear on, from an answer as the device holds it. `named` are its sentences, each without what comes next in its paper
 *  (`namedAlone`), in the order that the places in `searched` go by. */
export const pickedFrom = (named: readonly AnswerSentence[], searched: AnswerSearched): PickedFrom => ({
  ...searched,
  lines: named.map(({ words, rests }) => ({
    text: words,
    places: rests.flatMap((one) => (one.on === "words" ? [{ paper: String(one.document), address: one.address }] : [])),
  })),
});

/** Whether it is one line: of the same words, with one place at least that both have. */
const isOneLine = (one: LineAt, other: LineAt): boolean =>
  one.text === other.text &&
  one.places.some((its) => other.places.some(({ paper, address }) => paper === its.paper && address === its.address));
const areSameLines = (some: readonly LineAt[], others: readonly LineAt[]): boolean =>
  some.length === others.length && some.every((one) => others.some((other) => isOneLine(one, other)));
/** Whether two picks are about one thing, so that only one of them can hold. */
function isOfSame(one: MemberPick, other: MemberPick): boolean {
  switch (one.does) {
    case "leave_out":
    case "put_in":
      return (other.does === "leave_out" || other.does === "put_in") && isOneLine(one.line, other.line);
    case "same":
    case "differ":
      return (other.does === "same" || other.does === "differ") && areSameLines(one.lines, other.lines);
    case "answered":
      return other.does === "answered" && one.asked === other.asked;
    case "only":
      return other.does === "only";
    // A newer release's own: nothing here can tell what it is about.
    default:
      return false;
  }
}
/** The picks without what was said of the thing that `pick` is about. */
export const unpicked = (picks: readonly MemberPick[], pick: MemberPick): readonly MemberPick[] =>
  picks.filter((one) => !isOfSame(one, pick));
/** One more pick, in place of an earlier one about the same thing. */
export const picked = (picks: readonly MemberPick[], pick: MemberPick): readonly MemberPick[] => [
  ...unpicked(picks, pick),
  pick,
];

const has = (places: readonly number[] | undefined, at: number): boolean => places?.includes(at) ?? false;
/** Where the lines stand that picks of one kind are about; one that isn't here is passed over. */
const placesOf = ({ lines }: PickedFrom, picks: readonly MemberPick[], does: "leave_out" | "put_in") =>
  new Set(
    picks
      .flatMap((pick) =>
        pick.does === does && "line" in pick ? [lines.findIndex((one) => isOneLine(one, pick.line))] : [],
      )
      .filter((at) => at >= 0),
  );
/** What was said last of all the lines at these places together. */
function saidOf({ lines }: PickedFrom, picks: readonly MemberPick[], places: readonly number[]) {
  const these = places.flatMap((at) => lines[at] ?? []);
  const last = picks.findLast(
    (pick) => (pick.does === "same" || pick.does === "differ") && areSameLines(these, pick.lines),
  );
  return last?.does === "same" || last?.does === "differ" ? last.does : null;
}
/** The lines under other numbers than the one that the member chose, and not under that one too. */
function notUnderChosen({ heads = [] }: PickedFrom, picks: readonly MemberPick[]): ReadonlySet<number> {
  const only = picks.findLast((pick) => pick.does === "only");
  const chosen = only?.does === "only" ? heads.find(({ number }) => number === only.number) : undefined;
  return new Set(chosen === undefined ? [] : heads.flatMap(({ at }) => at.filter((one) => !chosen.at.includes(one))));
}
const answersPart = ({ parts = [] }: PickedFrom, at: number): boolean => parts.some(({ lines }) => lines.includes(at));
/** Which lines go along with those left out, each with the first of these that it goes with: as `wentAlong` of `slice/answer-check` has
 *  it, whose lists of words no browser is to load for it. One that answers stays, and so does one that another line which stands needs;
 *  but one that was replaced is never there without all that may have replaced it. */
function goneWith(from: PickedFrom, left: ReadonlySet<number>): ReadonlyMap<number, number> {
  const went = new Map([...left].map((at) => [at, at]));
  const aboveOf = (at: number): readonly number[] => {
    const replacing = (from.replaced ?? []).flatMap((one) => (one.at === at ? [one.by] : []));
    const needing = (from.with ?? []).flatMap(({ at: above, needs }) => (needs.includes(at) ? [above] : []));
    const isOld = replacing.length > 0 && replacing.every((by) => by.some((one) => went.has(one)));
    const isAlone = needing.length > 0 && needing.every((one) => went.has(one));
    return [...(isOld ? replacing.flat() : []), ...(isAlone ? needing : [])].flatMap((one) => went.get(one) ?? []);
  };
  const others = [...from.lines.keys()].filter((at) => !left.has(at) && !answersPart(from, at));
  // Each that goes may take others along.
  for (let more = true; more; ) {
    const next = others.flatMap((at) => {
      const above = went.has(at) ? [] : aboveOf(at);
      return above.length === 0 ? [] : [[at, Math.min(...above)] as const];
    });
    for (const [at, above] of next) went.set(at, above);
    more = next.length > 0;
  }
  return went;
}

/** An answer as its member leaves it. Of a pick that isn't known, or whose line, lines, part or number aren't here, nothing comes. With
 *  no pick it says no more than what came, and whoever shows an answer without one shows that. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function adjusted(from: PickedFrom, picks: readonly MemberPick[]): Adjusted {
  const byOwn = placesOf(from, picks, "leave_out");
  const byNumber = notUnderChosen(from, picks);
  const left = new Set([...byOwn, ...byNumber]);
  const putIn = new Set([...placesOf(from, picks, "put_in")].filter((at) => has(from.first, at) && !left.has(at)));
  const along = goneWith(from, left);
  const lines = from.lines.map((_, at): Adjusted["lines"][number] => {
    if (left.has(at)) return { stands: "left_out", byMember: byOwn.has(at), goneWith: null };
    if (putIn.has(at)) return { stands: "put_in", byMember: true, goneWith: null };
    const gone = along.get(at) ?? null;
    return { stands: gone === null ? "as_it_came" : "gone", byMember: false, goneWith: gone };
  });
  const stands = (at: number): boolean => lines[at]?.stands === "as_it_came" || lines[at]?.stands === "put_in";
  const isNeeded = (at: number): boolean => (from.with ?? []).some(({ needs }) => needs.includes(at));
  const answers = (at: number): boolean =>
    putIn.has(at) || answersPart(from, at) || !(has(from.first, at) || isNeeded(at));
  const isAnyLeft = lines.some((_, at) => answers(at) && stands(at));

  const saidOfDiffer = from.differ.map((set) => (saidOf(from, picks, set) === "same" ? "same" : null));
  const pairs = (from.twoAmounts ?? []).map((two) => ({ two, said: saidOf(from, picks, two.flat()) }));
  /** The sets that stand as giving one thing differently. */
  const clashing = [
    ...from.differ.filter((_, n) => saidOfDiffer[n] === null),
    ...pairs.flatMap(({ two, said }) => (said === "differ" ? [two.flat()] : [])),
  ];

  const saidAnswered = new Set(picks.flatMap((pick) => (pick.does === "answered" && isAnyLeft ? [pick.asked] : [])));
  const parts = (from.parts ?? []).map(({ asked, lines: its, isWhole }) => {
    const stay = its.filter(stands);
    // One that gives the same thing as another which stays, or that is of another number, takes nothing of the part along.
    const isStillWhole = its.every(
      (at) =>
        stands(at) ||
        (byNumber.has(at) && !byOwn.has(at)) ||
        clashing.some((set) => set.includes(at) && stay.some((one) => set.includes(one))),
    );
    const far = !isWhole || stay.length === 0 ? "open" : isStillWhole ? "whole" : "untold";
    return { asked, byMember: isWhole, far: saidAnswered.has(asked) ? "whole" : far };
  });
  const answered = [...new Set(parts.map(({ asked }) => asked))].filter((asked) => saidAnswered.has(asked));
  // An older answer tells only what it leaves open.
  const cameOpen = [...from.notAnswered, ...(from.isOpenUntold === true ? [null] : [])];
  const open =
    from.parts === undefined
      ? cameOpen.map((asked) => ({ asked, byMember: false }))
      : parts.filter(({ far }) => far === "open");
  const isSomeLeftOut = [...left].some(answers);
  const isUntold = from.parts === undefined ? isSomeLeftOut : parts.some(({ far }) => far === "untold");
  const howFar = (): Adjusted["answers"] => {
    if (from.answers === null) return null;
    if (!isAnyLeft) return from.answers === "none" ? "none" : "nothing_left";
    if (open.length > 0 || (from.parts === undefined && from.answers !== "all")) return "some";
    return isUntold ? "untold" : "all";
  };

  const days = from.counted?.at?.every((some) => some.length > 0) === true ? from.counted.at : null;
  const areDaysThere = days === null ? lines.every((_, at) => stands(at)) : days.every((some) => some.some(stands));
  return {
    lines,
    answers: howFar(),
    open: [...new Set(open.map(({ asked }) => asked))].map((asked) => ({
      asked,
      byMember: open.every((one) => one.asked !== asked || one.byMember),
    })),
    answered,
    saidOfDiffer,
    saidOfTwo: pairs.map(({ two, said }) => (two.every((some) => some.some(stands)) ? said : "gone")),
    isCounted: from.counted !== null && putIn.size === 0 && areDaysThere,
  };
}
