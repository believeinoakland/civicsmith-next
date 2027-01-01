// What a question came to, by its key: the AI's own first reply, and the answer that its member is shown. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { RunResult } from "../../packages/slice/answer-check/contract.ts";
import type { Key } from "./draw.ts";
import { type Answer, type Fault, judged } from "./judge.ts";

type Judged = { readonly faults: readonly (Fault | "unreadable" | "no_answer")[]; readonly hasLapse: boolean };
export type Scored = {
  /** Whether a line of each needed group stood in some message: where not, the search missed it, and no AI could name it. */
  readonly isHanded: boolean;
  readonly first: (Judged & { readonly answer: Answer | null }) | null;
  /** The answer that its member is shown. */
  readonly last: Judged & { readonly answer: Answer | null };
};

const inLine = (text: string): string => text.replace(/\s+/g, " ").trim();
/** The lines of a message by their numbers. */
export const linesIn = (asked: string): ReadonlyMap<string, string> =>
  new Map([...asked.matchAll(/^(P\d+\.\d+) (.+)$/gm)].map(([, at = "", line = ""]) => [at, inLine(line)] as const));

/** A reply as it came, before the product reads, mends or sends back anything; `null` where it holds no such answer. */
export function repliedIn(text: string, asked: string): Answer | null {
  const lines = linesIn(asked);
  try {
    const said = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const named = (all: unknown): readonly string[] => {
      if (!Array.isArray(all)) throw new Error("no list");
      // A number that no line has stays as it is, and is in no key.
      return all.map((at) => lines.get(String(at)) ?? String(at));
    };
    if (!["all", "some", "none"].includes(said.answers)) return null;
    return {
      ...{ sentences: named(said.sentences), howFar: said.answers, differ: named(said.differ ?? []) },
      notAnswered: String(said.not_answered ?? ""),
    };
  } catch {
    return null;
  }
}

/** The answer as its member is shown it; `null` where there is none, or where nothing says how far it goes. A sentence that the
 *  program shows together with the next one is the two lines that it is made of. */
export function shownIn(result: RunResult | null, lines: ReadonlySet<string>): Answer | null {
  if (result?.is !== "answer" || result.searched === undefined || "withheld" in result.searched) return null;
  const { answers, differ, notAnswered } = result.searched;
  if (answers === null) return null;
  const pieces = result.sentences.map(({ words }) =>
    lines.has(inLine(words)) ? [inLine(words)] : sentencesIn(words).map(({ line }) => inLine(line)),
  );
  return {
    ...{ sentences: pieces.flat(), howFar: answers, notAnswered: notAnswered.join(" ... ") },
    differ: differ.map((at) => pieces[at]?.[0] ?? ""),
  };
}

export function scored(
  key: Key,
  messages: readonly { readonly asked: string; readonly reply: string | null }[],
  result: RunResult | null,
): Scored {
  const all = new Set(messages.flatMap(({ asked }) => [...linesIn(asked).values()]));
  const [one] = messages;
  const judge = (answer: Answer | null, why: "unreadable" | "no_answer"): Judged & { answer: Answer | null } =>
    answer === null ? { faults: [why], hasLapse: false, answer } : { ...judged(key, answer), answer };
  return {
    isHanded: key.needed.every((copies) => copies.some((line) => all.has(inLine(line)))),
    first: one === undefined || one.reply === null ? null : judge(repliedIn(one.reply, one.asked), "unreadable"),
    last: judge(shownIn(result, all), "no_answer"),
  };
}
