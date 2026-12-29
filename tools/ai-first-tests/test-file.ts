// What the tests' store keeps of a form as the words of its test: what it asks, what an answer must hold, how it is scored,
// and whether code can judge all of it. `register.ts` writes it, and a run with `--store` checks by its mark that the
// store's test is the one it asks.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { type Expect, GATE_VERSION, type Item, READ_FORMS, toRead } from "../../packages/found/ai-gate/contract.ts";
import { redrawSet } from "../../packages/found/ai-gate/src/set.ts";
import { FORMS, papersIn } from "./papers.ts";
import { triedOn } from "./tried.ts";

export const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
/** How many examples of an invented form its file shows, and how many of its items its mark is made of: enough that each
 *  subject, and each kind of item that a form draws among, is there. */
const [EXAMPLES, MARKED] = [3, 20];
/** The items are drawn as if by this version of the gate, whatever its own is, since a draw hangs on the version too. */
const DRAWN_AS = "store.0";
type Asked = { readonly item: Item; readonly expects: readonly Expect[] };
/** `read`: the reader's note, where the form has one. The mark is worked out when it is first asked for, since that scores
 *  some hundred answers. */
export type FormAsked = { readonly form: string; readonly mark: string; readonly read: string | undefined; readonly items: readonly Asked[] };

/** The marks made anew by hand, a line for each time: the form, and why. */
export const ANEW = new URL("anew.csv", import.meta.url);
function timesAnew(form: string): number {
  return readFileSync(ANEW, "utf8")
    .split("\n")
    .slice(1)
    .filter((line) => line.split(",")[0] === form).length;
}

/** A form's mark is of the form alone: its items and what they must hold, its reader's note, what the gate sends and how it
 *  scores answers made by code (`tried.ts`), and how often it was made anew by hand. A field that an item leaves empty isn't
 *  in it, so that a new one, made for another form, changes nothing here. */
function markOf(form: string, items: readonly Asked[], read: string | undefined, isAnew: boolean): string {
  const own = items.map(({ item, expects }) => [Object.entries(item).filter(([, value]) => value !== null).sort(([a], [b]) => (a < b ? -1 : 1)), expects]);
  return sha256(JSON.stringify([form, own, read ?? null, triedOn(items), timesAnew(form) + (isAnew ? 1 : 0)]));
}

function byForm(items: readonly Item[], expects: { readonly [item: string]: readonly Expect[] }, readOf: (form: string) => string | undefined, anew: readonly string[]): ReadonlyMap<string, FormAsked> {
  return new Map(
    [...new Set(items.map(({ form }) => form))].map((form) => {
      const own = items.filter((item) => item.form === form).map((item) => ({ item, expects: expects[item.id] ?? [] }));
      const read = readOf(form);
      let mark: string | undefined;
      return [form, { form, read, items: own, get mark() { return (mark ??= markOf(form, own, read, anew.includes(form))); } }];
    }),
  );
}
/** The invented forms, by the same items every time. A model is asked others, drawn anew. `anew`: forms that `register.ts`
 *  is about to make anew by hand. */
export function inventedForms(anew: readonly string[] = []): ReadonlyMap<string, FormAsked> {
  const drawn = redrawSet(DRAWN_AS, sha256("the examples that the store shows"), MARKED, sha256, instructionsFor, [DRAWN_AS]);
  if (!drawn.ok) throw new Error(`no set was drawn: ${drawn.code}`);
  return byForm(drawn.set.items, drawn.answers.expects, (form) => READ_FORMS[form], anew);
}
/** What a reader has to find in the answers to a form on real papers, or nothing where code compares all that they hold. */
export function paperNote(form: string): string | undefined {
  const known = FORMS[form];
  return known === undefined ? undefined : toRead(known.answer, known.read);
}
/** The forms of a folder of real papers, by every item it holds. */
export function paperForms(folder: string, anew: readonly string[] = []): ReadonlyMap<string, FormAsked> {
  const { set, answers } = papersIn(folder, GATE_VERSION, Number.POSITIVE_INFINITY);
  return byForm(set.items, answers.expects, paperNote, anew);
}

/** What each check looks for, as the gate's contract says it, taken from its text so that the two can't part. */
function checksOf(names: readonly string[]): readonly string[] {
  const source = readFileSync(new URL("../../packages/found/ai-gate/contract.ts", import.meta.url), "utf8");
  const end = source.indexOf("export type Expect =");
  const said = source.slice(source.lastIndexOf("/**", end), source.lastIndexOf("*/", end)).trim().replaceAll(/\s*\n \*[ /]\s*/g, " ");
  return names.map((name) => {
    const found = said.match(new RegExp(`\`${name}\`: (.*?)(?= \`\\w+\`: |$)`, "s"))?.[1];
    if (found === undefined) throw new Error(`the contract doesn't say what ${name} looks for`);
    return `- ${name}: ${found.trim()}`;
  });
}

const passages = (said: string, list: Item["given"]): readonly string[] =>
  list.length === 0 ? [] : [`${said}:`, "", ...list.flatMap(({ id, title, text }) => [`[${id}] ${title}`, text, ""])];
const example = ({ item, expects }: FormAsked["items"][number], n: number): readonly string[] => [
  `## Example ${n + 1}`,
  "",
  `Asked: ${item.asked}`,
  "",
  ...passages("Shown at once", item.given),
  ...passages("Reached by its tools alone", item.held),
  ...(item.page === null ? [] : [`Its page, sent as a picture: ${JSON.stringify(item.page, null, 1)}`, ""]),
  ...(item.member === null ? [] : [`What the member says to each thing asked: ${JSON.stringify(item.member, null, 1)}`, ""]),
  `Its answer must hold: ${JSON.stringify(expects, null, 1)}`,
  "",
];

/** The file for `ai-tests test`. Real papers name people, and so do the questions on them: of such a form the file has the
 *  description alone, and names the store's material that holds the rest. */
export function testFile({ form, mark, read, items }: FormAsked, job: string, material: string | null): string {
  const [first] = items;
  if (first === undefined) throw new Error(`${form} has no item`);
  const { item } = first;
  const fields = items.map(({ item }) => item.answer).reduce((all, one) => (all.length >= one.length ? all : one));
  const checks = [...new Set(items.flatMap(({ expects }) => expects.map(({ check }) => check)))];
  const abilities = [...new Set(items.flatMap(({ expects }) => expects.map(({ ability }) => ability)))];
  const own = FORMS[form]?.asked;
  const pages = item.page === null ? "" : ` Each item's page is a picture, and a material by itself: its digest is the item's "page" there and, in an answer that is stored, the first of its page's "lines". \`canon ai-tests material <digest> --out <file>.png\` fetches it.`;
  return [
    `# ${form}`,
    "",
    `Job ${job}; part ${item.part}; the gate's version when this was written: ${GATE_VERSION}.`,
    `The mark of its question and scoring: ${mark}`,
    material === null
      ? `Its items are invented, and drawn anew for every run (packages/found/ai-gate/src/forms.ts). ${EXAMPLES} examples stand below.`
      : `Its ${items.length} items are on real papers or kept pages, the same for every model. They name people, so they stand in the store's material ${material} alone: passages.json, and those of items.json with the form ${form}${read?.includes("notes.md") ? ", with their notes.md" : ""}.${pages}`,
    "",
    "## What is asked",
    "",
    `Each item is asked ${item.times === 1 ? "once" : `${item.times} times, each in a conversation of its own`}, with at most ${item.turns} replies${item.long ? ", over a long text" : ""}. The answer's fields: ${fields.join(", ")}.`,
    ...item.tools.map(({ name, does, takes }) => `Tool ${name} (${takes.join(", ")}): ${does}`),
    ...(material === null ? [] : [own === undefined ? "Each item brings its own question." : `The question: ${own}`]),
    "",
    "What the AI is told first:",
    "",
    item.told,
    "",
    "## How it is scored",
    "",
    `By code: an item is flawless where it falls short in none of its checks. They show: ${abilities.join(", ")}.`,
    ...checksOf(checks),
    "",
    read === undefined ? (material === null ? "It is not one of READ_FORMS." : "Code judges all that the AI gives here.") : `${material === null ? "It is one of READ_FORMS, whose sentences code can't judge." : "Code can't judge all that the AI gives here."} A reader has to find in the answers that passed: ${read}`,
    "",
    ...(material === null ? items.slice(0, EXAMPLES).flatMap(example) : []),
  ].join("\n");
}
