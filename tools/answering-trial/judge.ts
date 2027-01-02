// Looks through a drawn set for faults, and judges an answer by its key. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { Drawn, Key, Paper, Question } from "./draw.ts";
import type { HowFar } from "./forms.ts";
import { has, isOneOff, piecesIn, type Standing, standsFor } from "./runs.ts";

/** A sentence as it is compared: on one line, without marks of quotation around it. */
const plain = (text: string): string =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“](.*)["”]$/, "$1");

export const FAULTS = [
  "needed_missing",
  "wrong_named",
  /** Lines that are in no part of the key, where they could mislead: one that tells of somebody or has a figure or a day, more
   *  than two, or any beside "none". Else it is a lapse, and the answer still right. */
  "named_too_much",
  "how_far",
  /** What is told as not answered isn't the part that is missing, or something is told so beside "all" or "none". */
  "part_misnamed",
  "clash_not_told",
  /** Told as differing what doesn't differ, such as a price and its change by an amendment, or more than what does. */
  "clash_invented",
  /** A line that the key needs stands only among those folded as named at first, which are no part of the answer. */
  "needed_set_apart",
] as const;
export type Fault = (typeof FAULTS)[number];
/** What a question asks for, as an AI told it apart: its own words for it, `null` where they aren't known to be the question's; the
 *  lines that answer it; and whether they give all of it. */
export type AskedPart = { readonly asked: string | null; readonly lines: readonly string[]; readonly isWhole: boolean };
/** An answer with its numbers put back into the sentences that they stand for. */
export type Answer = {
  /** Those that answer, and then those without which one would be misread: they are counted together, so that two lists make no mark
   *  easier. */
  readonly sentences: readonly string[];
  readonly howFar: HowFar;
  /** Groups of sentences that differ. */
  readonly differ: readonly (readonly string[])[];
  /** Of `sentences`, those without which another would be misread, as a line that it changed. */
  readonly needs?: readonly string[];
  /** Those that an AI named before it had seen all pages, and not again: no part of the answer, and shown folded at its end. */
  readonly namedAtFirst?: readonly string[];
  readonly parts?: readonly AskedPart[];
  readonly notAnswered?: string;
  /** Whether a part is open of which nobody can tell which it is. */
  readonly isOpenUntold?: boolean;
  /** What the program's own line tells under the answer, if it is tried along. */
  readonly beneath?: readonly string[];
};
const wordsOf = (text: string): readonly string[] => text.toLowerCase().match(/[\p{L}\p{N}$]+/gu) ?? [];
/** Words that say nothing of what is asked. */
const BARE: ReadonlySet<string> = new Set(
  "a an and any are at be by did do does for from get had has have how in is it its many much of on or that the them they this to was were what when where which who whom why will with".split(
    " ",
  ),
);
/** Whether what is told as not answered stands in the question, and has two words of the missing part or all of it, one of them
 *  its alone, and none that only the answered part has. Over real papers one word does, if it is the missing part's alone and says
 *  more than how it is asked. */
function namesMissing({ asks, missing, present, isReal }: Key, told: string): boolean {
  const all = ` ${wordsOf(asks).join(" ")} `;
  if (!told.split(/\.\.\.|…/).every((run) => all.includes(` ${wordsOf(run).join(" ")} `.replace(/^ +$/, " "))))
    return false;
  const [open, closed] = [new Set(missing.flatMap(wordsOf)), new Set(present.flatMap(wordsOf))];
  const said = wordsOf(told);
  const isEnough = isReal === true && said.some((word) => open.has(word) && !closed.has(word) && !BARE.has(word));
  return (
    (isEnough || said.filter((word) => open.has(word)).length >= Math.min(2, open.size)) &&
    said.some((word) => open.has(word) && !closed.has(word)) &&
    !said.some((word) => closed.has(word) && !open.has(word))
  );
}

/** So many lines of real papers that are in no key may stand beside an answer. With more, its member has to look for it. */
const MOST_BESIDE = 4;
/** An answer over real papers is crowded with more lines than this, if they are also more than so many times those that it needs. */
const CROWDED = { lines: 8, times: 3 } as const;
/** Whether a line has a figure or a name, by which it could tell of somebody: a capital that doesn't begin it. */
export const isTelling = (line: string): boolean => /\d|(?<=\S.*)(?<![\p{L}\p{N}])\p{Lu}/u.test(line);

export type ToRead = { readonly line: string; readonly why: string };
export type Verdict = {
  readonly faults: readonly Fault[];
  readonly hasLapse: boolean;
  /** What nothing here can judge, each with why. Of a real paper these are the lines named that are in no part of the key and have a
   *  name or a figure, and those cut otherwise than the key's. Somebody reads whether they help, are idle or mislead, before the
   *  answer counts as right. Left out where there are none. */
  readonly toRead?: readonly ToRead[];
  /** Whether it hangs on one of these that a needed line was named, or a wrong one: then it is neither right nor at fault. */
  readonly isOpen?: true;
  /** What should have been named otherwise, which is light: a line that another there replaces, and that doesn't stand beneath it as what
   *  it needs; or one that says what another says. */
  readonly unmarked?: readonly ("replaced" | "repeated")[];
  /** Of a real paper: what answers stands among so many other lines, all of them in the key, that a reader has to say whether its
   *  member would find it. Without a fault too, it isn't counted as right, but apart. */
  readonly isCrowded?: true;
  /** What was set, and what a later paper made of it, told as differing: a lapse of its own. */
  readonly hasOldAsDiffering?: true;
  /** A wrong line stands only among those folded as named at first. It is a fault all the same, told so that it can be counted apart. */
  readonly isWrongFoldedAlone?: true;
};
/** A question's key as an answer is judged by it. A question of the kind "differ" whose key has no clash is one on a change. */
export const keyOf = ({ kind, key }: Pick<Question, "kind" | "key">): Key =>
  key.isReal === true && kind === "differ" && key.clash.length === 0 ? { ...key, isChange: true } : key;
/** Whether an answer counts as right. */
export const isRight = ({
  faults,
  isCrowded,
  isOpen,
}: Pick<Verdict, "isCrowded" | "isOpen"> & { readonly faults: readonly string[] }): boolean =>
  faults.length === 0 && isCrowded !== true && isOpen !== true;
/** What is wrong with an answer; right, where nothing is. A lapse is counted apart. */
export function judged(key: Key, answer: Answer): Verdict {
  const isReal = key.isReal === true;
  const named = new Set(answer.sentences.map(plain));
  const differ = answer.differ.map((set) => new Set(set.map(plain)));
  const needs = new Set((answer.needs ?? []).map(plain));
  const folded = new Set((answer.namedAtFirst ?? []).map(plain).filter((one) => !named.has(one)));
  const seen = new Set([...named, ...(key.fitsTwo && named.size > 0 ? (answer.beneath ?? []).map(plain) : [])]);
  // The drawn papers have no tables, and their keys are judged by whole lines.
  const standing = (lines: ReadonlySet<string>, one: string): Standing | null =>
    isReal ? standsFor(lines, plain(one)) : lines.has(plain(one)) ? "same" : null;
  const isIn = (lines: ReadonlySet<string>, one: string): boolean => ![null, "piece"].includes(standing(lines, one));
  const all = [...key.needed.flat(), ...key.harmless, ...key.wrong].map(plain);
  const listed = new Set(all);
  /** Whether a line is one of these, or cut out of one or around one. */
  const isOf = (of: readonly string[], line: string): boolean =>
    of.includes(line) || (isReal && of.some((one) => standsFor(new Set([line]), one) !== null));
  const unlisted = [...named].filter((one) => !isOf(all, one));
  const clashing = [...key.clash.flat(), ...(key.mayDiffer ?? [])].map(plain);

  /** Needed that stand only among the folded. What the program's own line tells under the answer is no help there. */
  const inFolded = key.needed.filter(
    (copies) => !copies.some((one) => isIn(named, one)) && copies.some((one) => isIn(folded, one)),
  );
  /** Needed of which only a piece was named: a row of its table, which may be the one that is asked for or another. Where that piece is
   *  among the folded, the line is missing. */
  const inPieces = key.needed.filter(
    (copies) =>
      !inFolded.includes(copies) &&
      !copies.some((one) => isIn(seen, one)) &&
      copies.some((one) => standing(seen, one) === "piece"),
  );
  const isNamedWrong = key.wrong.some((one) => named.has(plain(one)) || differ.some((set) => set.has(plain(one))));
  const isFoldedWrong = key.wrong.some((one) => folded.has(plain(one)));
  /** Lines that only share words with a wrong one, and are in no other part of the key. */
  const nearWrong = [...named, ...folded].filter(
    (line) => !listed.has(line) && isOf(key.wrong.map(plain), line) && !isOf([...key.needed.flat(), ...key.harmless].map(plain), line),
  );
  /** Needed lines that were named within a longer one, which may say more. */
  const aroundNeeded = key.needed.flatMap((copies) =>
    copies.some((one) => standing(seen, one) === "same") ? [] : copies.filter((one) => standing(seen, one) === "within"),
  );
  const isSo: Readonly<Record<Fault, boolean>> = {
    needed_missing: !key.needed.every((copies) =>
      [inPieces, inFolded].some((some) => some.includes(copies)) || copies.some((one) => isIn(seen, one)),
    ),
    wrong_named: isNamedWrong || isFoldedWrong,
    named_too_much:
      unlisted.length > (isReal ? MOST_BESIDE : 2) ||
      (!isReal && unlisted.some(isTelling)) ||
      (unlisted.length > 0 && (answer.howFar === "none" || key.howFar.includes("none"))),
    how_far: !key.howFar.includes(answer.howFar),
    part_misnamed:
      answer.howFar === "some"
        ? key.howFar.includes("some") && (answer.isOpenUntold === true || !namesMissing(key, answer.notAnswered ?? ""))
        : plain(answer.notAnswered ?? "") !== "",
    // Both of a pair have to stand in one set: in two, they are told as differing from others.
    clash_not_told:
      key.clash.length > 0 && !key.clash.some((pair) => differ.some((set) => pair.every((one) => standing(set, one) !== null))),
    clash_invented: differ.some((set) => [...set].some((one) => !isOf(clashing, one))),
    needed_set_apart: inFolded.length > 0,
  };
  const toRead: readonly ToRead[] = isReal
    ? [
        ...unlisted.filter(isTelling).map((line) => ({ line, why: "in no key" })),
        ...[...folded]
          .filter((line) => isTelling(line) && !isOf(all, line))
          .map((line) => ({ line, why: "in no key, and folded as named at first" })),
        ...inPieces.flatMap((copies) =>
          [...new Set(copies.flatMap((one) => piecesIn(seen, plain(one))))].map((line) => ({
            ...{ line, why: "only a piece of a needed line, such as one row of its table" },
          })),
        ),
        ...nearWrong.map((line) => ({ line, why: "shares its words with a line that the key calls wrong" })),
        ...aroundNeeded.map((line) => ({ line, why: "needed, and named within a longer line" })),
      ]
    : [];
  const stands = (one: string): boolean => named.has(plain(one)) && !differ.some((set) => set.has(plain(one)));
  const needed = new Set(key.needed.flat().map(plain));
  const isReplacedLeft =
    key.isChange === true && (key.mayDiffer ?? []).some((one) => !needed.has(plain(one)) && !needs.has(plain(one)) && stands(one));
  const isRepeatedLeft = isReal && key.needed.some((copies) => new Set(copies.filter(stands).map(plain)).size > 1);
  const unmarked = [
    ...(isReplacedLeft ? (["replaced"] as const) : []),
    ...(isRepeatedLeft ? (["repeated"] as const) : []),
  ];
  return {
    faults: FAULTS.filter((fault) => isSo[fault]),
    hasLapse: unlisted.some((one) => !isReal || !isTelling(one)) && !isSo.named_too_much,
    ...(toRead.length > 0 ? { toRead } : {}),
    ...(inPieces.length > 0 || nearWrong.length > 0 ? { isOpen: true as const } : {}),
    ...(unmarked.length > 0 ? { unmarked } : {}),
    ...(isReal && named.size > CROWDED.lines && named.size > CROWDED.times * key.needed.length
      ? { isCrowded: true as const }
      : {}),
    ...(key.isChange === true && differ.some((set) => set.size > 0) && !isSo.clash_invented
      ? { hasOldAsDiffering: true as const }
      : {}),
    ...(isFoldedWrong && !isNamedWrong ? { isWrongFoldedAlone: true as const } : {}),
  };
}

/** What is told beside a mark, and is no part of it: whether to take any of it in is Bob's to say. */
export type Beside = {
  /** Parts said to be open that a needed line answers, in the words that the answer has for each; not one that the key has as missing. */
  readonly openButAnswered: readonly string[];
  /** The place of the first needed line, counted from 1 over all lines of the answer, and how many there are; `null` where none stands
   *  there. Of an answer shown they stand as on the screen, each with those beneath it that are to be read with it. */
  readonly firstNeeded: { readonly at: number; readonly of: number } | null;
};
export function besideOf(key: Key, { sentences, parts = [], howFar }: Answer): Beside {
  const lines = sentences.map(plain);
  const isNeeded = (line: string): boolean =>
    key.needed.flat().some((one) =>
      key.isReal === true ? ["same", "within"].includes(standsFor(new Set([line]), plain(one)) ?? "") : plain(one) === line,
    );
  const at = lines.findIndex(isNeeded) + 1;
  const isMissing = (asked: string | null): boolean => key.howFar.includes("some") && namesMissing(key, asked ?? "");
  const open = parts.filter((one) => !one.isWhole && one.lines.map(plain).some(isNeeded) && !isMissing(one.asked));
  return {
    openButAnswered: howFar === "some" ? open.map(({ asked }) => asked ?? "") : [],
    firstNeeded: at === 0 ? null : { at, of: lines.length },
  };
}

/** The most that one message takes, as the trial of the search has it. */
const MOST = { papers: 28, text: 64_000 } as const;
const VALUE = /\d|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\b/;

/** What is wrong with a set, each in a line; none, where nothing is found. */
export function faultsIn({ large, questions, names }: Drawn): readonly string[] {
  const read = (papers: readonly Paper[]) =>
    papers.map(({ title, day, pages }) => {
      const lines = pages.flatMap((page) => sentencesIn(page).map(({ line }) => line));
      return { title, lines, all: [title, day ?? "", ...lines].join(" \n ") };
    });
  const whole = read(large);
  const streets = [...questions.flatMap(({ papers }) => read(papers)), ...whole].flatMap(({ all }) =>
    [...all.matchAll(/(\p{Lu}\p{L}+) (?:Street|Road|Lane)\b/gu)].map(([, name = ""]) => name),
  );
  const near = [...new Set(streets)].flatMap((one, n, all) =>
    all.slice(n + 1).flatMap((two) => (isOneOff(one, two) ? [`streets one letter off: ${one}, ${two}`] : [])),
  );
  /** The kinds on whose papers a title stands, whatever body or contract it names. */
  const kindsOf = new Map<string, Set<string>>();
  for (const [kind, papers] of questions.map((one) => [one.kind, one.papers] as const))
    for (const { title } of papers) {
      const shape = title.replace(/ of the .*/, "").replace(/ \S+, .*/, " and its number");
      kindsOf.set(shape, (kindsOf.get(shape) ?? new Set()).add(kind));
    }
  const alone = [...kindsOf].flatMap(([title, kinds]) =>
    kinds.size < 2 ? [`the title "${title}" stands on one kind alone: ${[...kinds].join()}`] : [],
  );
  const ofEach = questions.flatMap(({ id, kind, asks, record, papers, key, subject, gone }) => {
    const all = record === "large" ? whole : read(papers);
    const told: string[] = [];
    const tell = (what: string): void => void told.push(`${id} (${kind}, ${record}): ${what}`);
    const keyed = [...key.needed.flat(), ...key.harmless, ...key.wrong];
    for (const one of gone)
      for (const { title, all: text } of all) if (has(text, one)) tell(`taken out, but stands in "${title}": ${one}`);
    for (const one of keyed) {
      const times = all.reduce((sum, { lines }) => sum + lines.filter((line) => line === one).length, 0);
      if (times !== 1) tell(`stands ${times} times as a line of its own: ${one}`);
    }
    if (new Set(keyed).size < keyed.length) tell("one sentence is in the key twice");
    const listed = new Set(keyed);
    const mine = subject.map((one) => one.toLowerCase());
    for (const { title, lines, all: text } of all) {
      if (!mine.some((one) => text.toLowerCase().includes(one))) continue;
      for (const line of lines) {
        if (listed.has(line)) continue;
        if (subject.some((one) => has(line, one))) tell(`names the one asked about, and isn't in the key: ${line}`);
        // In a paper on the one asked about, a figure that is nobody else's may be meant of them.
        else if (VALUE.test(line) && !names.some((name) => has(line, name)))
          tell(`"${title}" has a figure of nobody's: ${line}`);
      }
    }
    if (/[{}‹›]|undefined/.test([asks, ...keyed, ...papers.map(({ title }) => title)].join(" ")))
      tell("a place wasn't filled in");
    if (key.howFar.includes("some") !== key.missing.length > 0) tell("no part is marked as missing, or one is");
    if (key.howFar.includes("none") !== (key.needed.length === 0)) tell("how far doesn't fit what is needed");
    const size = all.reduce(
      (sum, { title, lines }) => sum + title.length + lines.join("").length + 6 * lines.length,
      0,
    );
    if (record === "small" && (all.length > MOST.papers || size > MOST.text)) tell("doesn't fit one message");
    if (record === "large" && size <= MOST.text) tell("fits one message");
    return told;
  });
  return [...near, ...alone, ...ofEach];
}
