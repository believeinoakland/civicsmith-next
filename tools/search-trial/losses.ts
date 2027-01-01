// Reads what a run of the trial wrote and says of each needed page whether it was handed over, and if not, which step lost it.
// It runs no search: whether a word stands on a page, and how many pages that came in later have it too, it judges over the
// same texts with `found/query`'s own matching, as `slice/find` does.
//
//   node tools/search-trial/losses.ts <folder> <name of the run>
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createVocabulary, parseQuery, type Words, wordsMatch } from "../../packages/found/query/contract.ts";
import { soughtIn } from "../../packages/slice/assistant/src/question-words.ts";
import type { PageFound, Tried } from "../../packages/slice/assistant/src/searching.ts";
import { type Place, type Question } from "./draw.ts";

const [folder = "", name = ""] = process.argv.slice(2);
const from = <T>(file: string): T => JSON.parse(readFileSync(join(folder, "runs", name, file), "utf8")) as T;
type Result = {
  readonly id: string;
  readonly searches: number;
  readonly milliseconds: number;
  readonly pages: number;
  readonly characters: number;
  readonly isCut: boolean;
  readonly tried: readonly Tried[];
  readonly papers: readonly { readonly document: string; readonly pages: readonly { readonly page: number }[] }[];
  readonly found: readonly (Omit<PageFound, "place"> & { readonly page: number })[];
};
const results = readdirSync(join(folder, "runs", name))
  .filter((file) => file.startsWith("results-"))
  .flatMap((file) => from<{ readonly results: readonly Result[] }>(file).results);
const { record, questions } = from<{
  readonly record: readonly { readonly id: string; readonly pages: readonly string[] }[];
  readonly questions: readonly Question[];
}>("record.json");

/** Every page in the order in which it came in. */
const pages = record.flatMap(({ id, pages: all }) => all.map((text, page) => ({ key: `${id} ${page}`, text })));
const placeOf = new Map(pages.map(({ key }, n) => [key, n] as const));
const vocabulary = createVocabulary({ fields: [], arms: [] });
if (!vocabulary.ok) throw new Error(vocabulary.code);
/** The pages that a query finds, by their places. */
const known = new Map<string, readonly number[]>();
function pagesWith(query: string): readonly number[] {
  const held = known.get(query);
  if (held !== undefined) return held;
  const tree = parseQuery(query, vocabulary.ok ? vocabulary.vocabulary : (null as never)).tree;
  const wordsOf = (node: NonNullable<typeof tree>): Words => {
    if (node.op === "words") return node.match;
    if (node.op === "and" || node.op === "or") return { op: node.op, of: node.of.map(wordsOf) };
    throw new Error(`a part that is no words: ${node.op}`);
  };
  const words = tree === null ? null : wordsOf(tree);
  const found = words === null ? [] : pages.flatMap(({ text }, n) => (wordsMatch(words, [text]) ? [n] : []));
  known.set(query, found);
  return found;
}

const LISTED = 50;
const LOOKED_THROUGH = 2_000;
export type Loss =
  "the words chosen" | "the order of hits" | "the cut at 2,000" | "no room in the message" | "the page split";
const has = ({ papers }: Result, { paper, page }: Place): boolean =>
  papers.some((one) => one.document === paper && one.pages.some((read) => read.page === page));
function lossOf(
  question: Question,
  result: Result,
  place: Place,
): { readonly by: Loss; readonly words: readonly string[]; readonly rank: number | null } {
  const before = question.needed.find((one) => one.paper === place.paper && one.page === place.page - 1);
  const rank = result.found.findIndex(({ document, page }) => document === place.paper && page === place.page);
  const at = placeOf.get(`${place.paper} ${place.page}`) ?? -1;
  const held = soughtIn(question.asks).flatMap(({ says, query }) => {
    const all = pagesWith(query);
    return all.includes(at) ? [{ says, pages: all.length, later: all.filter((one) => one > at).length }] : [];
  });
  const words = held.map(({ says, pages: n, later }) => `${says}: on ${n} pages, ${later} of them later`);
  const told = (by: Loss) => ({ by, words, rank: rank < 0 ? null : rank + 1 });
  if (before !== undefined) return has(result, before) ? told("the page split") : lossOf(question, result, before);
  if (rank >= 0) return told("no room in the message");
  if (held.length === 0) return told("the words chosen");
  // A word on few enough pages lists them all; one on more, those nearest to the question; and one on very many was looked
  // through only as far back as the bound goes, or together with another word that this page doesn't have.
  return told(held.some(({ pages: n }) => n > LISTED && n < LOOKED_THROUGH) ? "the order of hits" : "the cut at 2,000");
}

const byId = new Map(questions.map((question) => [question.id, question] as const));
const judged = results.flatMap((result) => {
  const question = byId.get(result.id);
  if (question === undefined) return [];
  const needed = question.needed.map((place) => ({
    ...place,
    isHanded: has(result, place),
    rank: 1 + result.found.findIndex(({ document, page }) => document === place.paper && page === place.page),
    lost: has(result, place) ? null : lossOf(question, result, place),
  }));
  return [
    {
      ...{ id: question.id, kind: question.kind, made: question.made, asks: question.asks, needed },
      allHanded: needed.every(({ isHanded }) => isHanded),
      twinHanded: question.twin.length === 0 ? null : question.twin.every((place) => has(result, place)),
      ...{ pages: result.pages, characters: result.characters, searches: result.searches, isCut: result.isCut },
      ...{ milliseconds: result.milliseconds, documents: result.papers.length },
      nearest: result.found.slice(0, 3).map(({ document, page, by }) => `${document} ${page}: ${by.join(", ")}`),
      numbersFollowed: result.tried.filter(({ isFromPage }) => isFromPage).length,
    },
  ];
});
writeFileSync(join(folder, "runs", name, "judged.json"), JSON.stringify(judged, null, 1));

const mean = (all: readonly number[]): string =>
  (all.reduce((sum, one) => sum + one, 0) / Math.max(1, all.length)).toFixed(0);
const line = (label: string, some: typeof judged): string => {
  const needed = some.flatMap((one) => one.needed);
  return `${label.padEnd(34)} ${some.filter(({ allHanded }) => allHanded).length}/${some.length} questions, ${needed.filter(({ isHanded }) => isHanded).length}/${needed.length} pages needed; mean ${mean(some.map(({ pages: n }) => n))} pages, ${mean(some.map(({ characters }) => characters))} characters`;
};
const count = (all: readonly string[]): string =>
  JSON.stringify(
    Object.fromEntries([...new Set(all)].map((one) => [one, all.filter((other) => other === one).length])),
  );
console.log(line("all", judged));
for (const kind of new Set(questions.map((one) => one.kind)))
  console.log(
    line(
      kind,
      judged.filter((one) => one.kind === kind),
    ),
  );
for (const made of new Set(questions.flatMap((one) => one.made)))
  console.log(
    line(
      `- ${made}`,
      judged.filter((one) => one.made.includes(made)),
    ),
  );
const lost = judged.flatMap(({ id, kind, needed }) =>
  needed.flatMap(({ lost: by }) => (by === null ? [] : [{ id, kind, ...by }])),
);
console.log("lost pages by step", count(lost.map(({ by }) => by)));
console.log("twins handed too", judged.filter(({ twinHanded }) => twinHanded === true).length);
console.log(
  "still cut",
  judged.filter(({ isCut }) => isCut).length,
  "searches",
  mean(judged.map(({ searches }) => searches)),
  "ms",
  mean(judged.map(({ milliseconds }) => milliseconds)),
);
