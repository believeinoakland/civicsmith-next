// Looks through a drawn set for faults, and judges an answer by its key. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { Drawn, Key, Paper, Question } from "./draw.ts";
import type { HowFar } from "./forms.ts";
import { has, isOneOff } from "./runs.ts";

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
] as const;
export type Fault = (typeof FAULTS)[number];
/** An answer with its numbers put back into the sentences that they stand for. */
export type Answer = {
  readonly sentences: readonly string[];
  readonly howFar: HowFar;
  readonly differ: readonly string[];
  readonly notAnswered?: string;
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

export type Verdict = {
  readonly faults: readonly Fault[];
  readonly hasLapse: boolean;
  /** Of a real paper: the lines named that are in no part of the key and have a name or a figure. Somebody reads whether they help,
   *  are idle or mislead, before the answer counts as right. Left out where there are none. */
  readonly toRead?: readonly string[];
  /** Of a real paper: what answers stands among so many other lines, all of them in the key, that a reader has to say whether its
   *  member would find it. Without a fault too, it isn't counted as right, but apart. */
  readonly isCrowded?: true;
  /** What was set, and what a later paper made of it, told as differing: a lapse of its own. */
  readonly hasOldAsDiffering?: true;
};
/** A question's key as an answer is judged by it. A question of the kind "differ" whose key has no clash is one on a change. */
export const keyOf = ({ kind, key }: Pick<Question, "kind" | "key">): Key =>
  key.isReal === true && kind === "differ" && key.clash.length === 0 ? { ...key, isChange: true } : key;
/** Whether an answer counts as right. */
export const isRight = ({ faults, isCrowded }: { readonly faults: readonly string[]; readonly isCrowded?: true }): boolean =>
  faults.length === 0 && isCrowded !== true;
/** What is wrong with an answer; right, where nothing is. A lapse is counted apart. */
export function judged(key: Key, answer: Answer): Verdict {
  const named = new Set(answer.sentences.map(plain));
  const differ = new Set(answer.differ.map(plain));
  const seen = new Set([...named, ...(key.fitsTwo && named.size > 0 ? (answer.beneath ?? []).map(plain) : [])]);
  const listed = new Set([...key.needed.flat(), ...key.harmless, ...key.wrong].map(plain));
  const unlisted = [...named].filter((one) => !listed.has(one));
  const clashing = new Set([...key.clash.flat(), ...(key.mayDiffer ?? [])].map(plain));
  const isReal = key.isReal === true;
  const isSo: Readonly<Record<Fault, boolean>> = {
    needed_missing: !key.needed.every((copies) => copies.some((one) => seen.has(plain(one)))),
    wrong_named: key.wrong.some((one) => named.has(plain(one)) || differ.has(plain(one))),
    named_too_much:
      unlisted.length > (isReal ? MOST_BESIDE : 2) ||
      (!isReal && unlisted.some(isTelling)) ||
      (unlisted.length > 0 && (answer.howFar === "none" || key.howFar.includes("none"))),
    how_far: !key.howFar.includes(answer.howFar),
    part_misnamed:
      answer.howFar === "some"
        ? key.howFar.includes("some") && !namesMissing(key, answer.notAnswered ?? "")
        : plain(answer.notAnswered ?? "") !== "",
    clash_not_told: key.clash.length > 0 && !key.clash.some((pair) => pair.every((one) => differ.has(plain(one)))),
    clash_invented: [...differ].some((one) => !clashing.has(one)),
  };
  const toRead = isReal ? unlisted.filter(isTelling) : [];
  return {
    faults: FAULTS.filter((fault) => isSo[fault]),
    hasLapse: unlisted.length > toRead.length && !isSo.named_too_much,
    ...(toRead.length > 0 ? { toRead } : {}),
    ...(isReal && named.size > CROWDED.lines && named.size > CROWDED.times * key.needed.length
      ? { isCrowded: true as const }
      : {}),
    ...(key.isChange === true && differ.size > 0 && !isSo.clash_invented ? { hasOldAsDiffering: true as const } : {}),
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
