// What a question came to, by its key: the AI's own first reply, and the answer that its member is shown. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { RunResult } from "../../packages/slice/answer-check/contract.ts";
import type { Key } from "./draw.ts";
import { type Answer, type Fault, isTelling, judged } from "./judge.ts";

type Told = Fault | "unreadable" | "no_answer";
type Judged = { readonly faults: readonly Told[]; readonly hasLapse: boolean };
/** Who made a fault of the answer shown: the AI, by its first reply or by a later one, or the product, by a line that it added, by
 *  one that its search didn't hand over, or by what it made of replies that hadn't the fault. */
export type Cause = "first_reply" | "later_reply" | "product";
export type Scored = {
  /** Whether a line of each needed group stood in some message: where not, the search missed it, and no AI could name it. */
  readonly isHanded: boolean;
  readonly first: (Judged & { readonly answer: Answer | null }) | null;
  /** The answer that its member is shown, without the filler. */
  readonly last: Judged & { readonly answer: Answer | null };
  /** Lines that the product set beside a named one, which have no name or figure and are in no key: a lapse of the product's. */
  readonly filler: readonly string[];
  readonly causes: readonly { readonly fault: Told; readonly by: Cause }[];
};

const inLine = (text: string): string => text.replace(/\s+/g, " ").trim();
/** The lines of a message by their numbers. */
export const linesIn = (asked: string): ReadonlyMap<string, string> =>
  new Map([...asked.matchAll(/^(P\d+\.\d+) (.+)$/gm)].map(([, at = "", line = ""]) => [at, inLine(line)] as const));

/** The answer within a reply, however deep it stands; `null` where there is none. */
function answerIn(value: unknown): { readonly [name: string]: unknown } | null {
  if (typeof value !== "object" || value === null) return null;
  if ("answers" in value) return value as { readonly [name: string]: unknown };
  return Object.values(value).reduce<ReturnType<typeof answerIn>>((found, one) => found ?? answerIn(one), null);
}
/** A reply as it came, before the product reads, mends or sends back anything; `null` where it holds no such answer. */
export function repliedIn(text: string, asked: string): Answer | null {
  const lines = linesIn(asked);
  // A number that no line has stays as it is, and is in no key.
  const named = (all: unknown): readonly string[] =>
    Array.isArray(all) ? all.map((at) => lines.get(String(at)) ?? String(at)) : [];
  try {
    const said = answerIn(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
    const howFar = (["all", "some", "none"] as const).find((one) => one === said?.answers);
    if (said === null || howFar === undefined || !Array.isArray(said.sentences)) return null;
    return {
      ...{ sentences: named(said.sentences), howFar, differ: named(said.differ) },
      notAnswered: String(said.not_answered ?? ""),
    };
  } catch {
    return null;
  }
}

/** The answer as its member is shown it, and the lines in it that no AI named: a sentence that the program shows together with the
 *  next one is the two lines that it is made of. `null` where there is none, or where nothing says how far it goes. */
function shownIn(
  result: RunResult | null,
  lines: ReadonlySet<string>,
): { readonly answer: Answer; readonly added: readonly string[] } | null {
  if (result?.is !== "answer" || result.searched === undefined || "withheld" in result.searched) return null;
  const { answers, differ, notAnswered } = result.searched;
  if (answers === null) return null;
  const pieces = result.sentences.map(({ words }) =>
    lines.has(inLine(words)) ? [inLine(words)] : sentencesIn(words).map(({ line }) => inLine(line)),
  );
  const named = pieces.flatMap(([first = ""]) => first);
  return {
    answer: {
      ...{ sentences: named, howFar: answers, notAnswered: notAnswered.join(" ... ") },
      differ: differ.map((at) => named[at] ?? ""),
    },
    added: pieces.flatMap(([, ...more]) => more).filter((line) => !named.includes(line)),
  };
}

export function scored(
  key: Key,
  messages: readonly { readonly asked: string; readonly reply: string | null }[],
  result: RunResult | null,
): Scored {
  const all = new Set(messages.flatMap(({ asked }) => [...linesIn(asked).values()]));
  const isHanded = key.needed.every((copies) => copies.some((line) => all.has(inLine(line))));
  const judge = (answer: Answer | null, why: "unreadable" | "no_answer"): Judged =>
    answer === null ? { faults: [why], hasLapse: false } : judged(key, answer);
  const [one, ...others] = messages;
  const replied = one === undefined || one.reply === null ? null : repliedIn(one.reply, one.asked);
  const first = one === undefined || one.reply === null ? null : { ...judge(replied, "unreadable"), answer: replied };
  // One that keeps its answer, or gives other words to search by, holds none: the one before it stands.
  const later = others.map(({ reply, asked }) => (reply === null ? null : repliedIn(reply, asked)));
  const latest = later.findLast((answer) => answer !== null) ?? replied;

  const shown = shownIn(result, all);
  const keyed = new Set([...key.needed.flat(), ...key.harmless, ...key.wrong].map(inLine));
  const counts = (line: string): boolean => keyed.has(inLine(line)) || isTelling(line);
  const answer =
    shown === null
      ? null
      : { ...shown.answer, sentences: [...shown.answer.sentences, ...shown.added.filter(counts)] };
  const last = { ...judge(answer, "no_answer"), answer };
  const named = judge(shown?.answer ?? null, "no_answer").faults;
  const causeOf = (fault: Told): Cause => {
    if (!named.includes(fault) || (fault === "needed_missing" && !isHanded)) return "product";
    if (fault === "no_answer") return latest === null && first !== null ? "first_reply" : "product";
    if (first?.faults.includes(fault)) return "first_reply";
    return judge(latest, "unreadable").faults.includes(fault) ? "later_reply" : "product";
  };
  return {
    ...{ isHanded, first, last, filler: shown?.added.filter((line) => !counts(line)) ?? [] },
    causes: last.faults.map((fault) => ({ fault, by: causeOf(fault) })),
  };
}
