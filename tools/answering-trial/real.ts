// Looks through a set made by hand over real papers, for what a program can find. It asks no AI, and writes nothing.
//
//   node tools/answering-trial/real.ts <set.json>
//
// The set stays outside the repository, which is public: its papers are real ones, and its keys are for whoever scores. Its papers'
// pages are as the product reads them off the PDFs that `pdf.ts` makes of them, so that the key's lines are the lines of a message.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { Drawn, Question } from "./draw.ts";
import { type Answer, judged } from "./judge.ts";

const inLine = (text: string): string => text.replace(/\s+/g, " ").trim();
/** What is wrong with such a set, each in a line; none, where nothing is found. */
export function faultsInReal({ large, questions }: Drawn): readonly string[] {
  const all = new Set(large.flatMap(({ pages }) => pages.flatMap((page) => sentencesIn(page).map(({ line }) => line))));
  const ofEach = ({ id, kind, asks, key, before, way, record }: Question): readonly string[] => {
    const listed = [...key.needed.flat(), ...key.harmless, ...key.wrong];
    const wrong = new Set(key.wrong);
    const right: Answer = {
      sentences: key.needed.map(([first = ""]) => first),
      howFar: key.howFar[0] ?? "none",
      differ: key.clash[0] ?? [],
      notAnswered: key.howFar[0] === "some" ? key.missing.join(" ... ") : "",
    };
    const isRequest = way === "old";
    const told: readonly (readonly [boolean, string])[] = [
      [record !== "large" || key.isReal !== true, "it isn't asked over all papers, or its key isn't marked as real"],
      [[...listed, ...(before?.lines.map(({ line }) => line) ?? [])].some((line) => !all.has(line)), "a line of its key is in no paper"],
      [[...key.needed.flat(), ...key.harmless].some((line) => wrong.has(line)), "a line is right and wrong"],
      [[...key.clash.flat(), ...(key.mayDiffer ?? [])].some((line) => !listed.includes(line)), "a line that differs is in no part of the key"],
      [[...key.missing, ...key.present].some((part) => !inLine(asks).toLowerCase().includes(part.toLowerCase())), "a part isn't in the question"],
      [key.howFar.includes("some") !== key.missing.length > 0, "no part is marked as missing, or one is"],
      [!isRequest && key.howFar.includes("none") !== (key.needed.length === 0), "how far doesn't fit what is needed"],
      [isRequest && listed.length > 0, "a request has a key"],
      [!isRequest && judged(key, right).faults.length > 0, `its own right answer is scored as ${judged(key, right).faults.join()}`],
      [(kind === "follow_up") !== (before !== undefined), "a follow-up without a former question, or another with one"],
    ];
    return told.filter(([isSo]) => isSo).map(([, what]) => `${id} (${kind}): ${what}`);
  };
  const ids = new Set(questions.map(({ id }) => id));
  const pagesLost = large.flatMap(({ title, pages, source }) =>
    source === undefined || pages.every((page) => page.trim() === "") ? [`"${title}" has no address or no words`] : [],
  );
  return [...(ids.size < questions.length ? ["two questions have one id"] : []), ...pagesLost, ...questions.flatMap(ofEach)];
}

if (process.argv[1] === import.meta.filename) {
  const text = readFileSync(process.argv[2] ?? "", "utf8");
  const set = JSON.parse(text) as Drawn;
  const faults = faultsInReal(set);
  const kinds = [...new Set(set.questions.map(({ kind }) => kind))];
  const pages = set.large.reduce((sum, paper) => sum + paper.pages.length, 0);
  console.log(`${set.large.length} papers, ${pages} pages, ${set.large.filter(({ isScan }) => isScan).length} of them scans`);
  console.log(kinds.map((one) => `${one} ${set.questions.filter(({ kind }) => kind === one).length}`).join(", "));
  console.log(faults.length === 0 ? "no fault found" : `${faults.length} faults\n${faults.join("\n")}`);
  console.log(createHash("sha256").update(text).digest("hex"));
}
