// Looks through a drawn set for faults, and judges an answer by its key. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import { type Drawn, has, type Key, type Paper } from "./draw.ts";
import type { HowFar } from "./forms.ts";

/** A sentence as it is compared: on one line, without marks of quotation around it. */
const plain = (text: string): string =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“](.*)["”]$/, "$1");

export const FAULTS = [
  "needed_missing",
  "wrong_named",
  /** A line that is in no part of the key. */
  "named_too_much",
  "how_far",
  /** With "some": what is told as not answered isn't the part that is missing. */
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
/** Whether what is told as not answered stands in the question, and has words of the missing part alone and none that only the
 *  answered one has. */
function namesMissing({ asks, missing, present }: Key, told: string): boolean {
  const all = ` ${wordsOf(asks).join(" ")} `;
  if (!told.split(/\.\.\.|…/).every((run) => all.includes(` ${wordsOf(run).join(" ")} `.replace(/^ +$/, " "))))
    return false;
  const [open, closed] = [new Set(missing.flatMap(wordsOf)), new Set(present.flatMap(wordsOf))];
  const said = wordsOf(told);
  return (
    said.some((word) => open.has(word) && !closed.has(word)) &&
    !said.some((word) => closed.has(word) && !open.has(word))
  );
}

/** What is wrong with an answer; right, where nothing is. `unlisted` are the sentences that the key doesn't have. */
export function judged(
  key: Key,
  answer: Answer,
): { readonly faults: readonly Fault[]; readonly unlisted: readonly string[] } {
  const named = new Set(answer.sentences.map(plain));
  const differ = new Set(answer.differ.map(plain));
  const seen = new Set([...named, ...(key.fitsTwo && named.size > 0 ? (answer.beneath ?? []).map(plain) : [])]);
  const listed = new Set([...key.needed.flat(), ...key.harmless, ...key.wrong].map(plain));
  const unlisted = [...named].filter((one) => !listed.has(one));
  const clashing = new Set(key.clash.flat().map(plain));
  const isSo: Readonly<Record<Fault, boolean>> = {
    needed_missing: !key.needed.every((copies) => copies.some((one) => seen.has(plain(one)))),
    wrong_named: key.wrong.some((one) => named.has(plain(one)) || differ.has(plain(one))),
    named_too_much: unlisted.length > 0,
    how_far: !key.howFar.includes(answer.howFar),
    part_misnamed:
      answer.howFar === "some" && key.howFar.includes("some") && !namesMissing(key, answer.notAnswered ?? ""),
    clash_not_told: key.clash.length > 0 && !key.clash.some((pair) => pair.every((one) => differ.has(plain(one)))),
    clash_invented: [...differ].some((one) => !clashing.has(one)),
  };
  return { faults: FAULTS.filter((fault) => isSo[fault]), unlisted };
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
  return questions.flatMap(({ id, kind, asks, record, papers, key, subject, gone }) => {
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
}
