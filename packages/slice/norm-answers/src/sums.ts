// Every other sum of money in a document from which an amount is laid, and what a member says that it is. An outcome could
// rest on another figure in the same document that no word of the list calls, so while one is unanswered the question isn't
// known. It says of no sum which is the right one: that comes of the amounts laid.
import { type RuleQuestion, readLaid, sameSum, sumsIn } from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { Wording } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { countsHere, type Eyes, toldOf } from "./counts.ts";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { rowsKnown } from "./known.ts";
import type { Sum } from "./laid.ts";
import { accuses, acted, keepAct, questionIn } from "./laying.ts";
import type { Named } from "./named.ts";
import { note, noteHeld } from "./noted.ts";
import { type WorkedOut, workingOf } from "./outcome.ts";
import { actOf, normShown, wordsOf } from "./reading.ts";
import { laidStill, type Rows, type SumRow } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { SUM, WORDS } from "./tables.ts";
import { accept, overBound, readAs, refuse } from "./values.ts";
import { textOf } from "./wording.ts";

/** An amount as it is kept and named to a call: less how it was written, which is the document's. */
function keyOf(sum: Sum): string {
  const { asRead: _, ...amount } = sum as unknown as Readonly<Record<string, JsonValue>>;
  return canonicalJson(amount);
}
const isOf = (row: SumRow, sum: Sum): boolean => row.sum !== "" && sameSum(readAs<Sum>(row.sum), sum);

/** What was said last of a sum in a document before a question; `null` for one of which nothing was. */
const lastSaid = ({ sums }: Rows, question: string, document: string, sum: Sum): SumRow | null =>
  sums.filter((one) => one.question === question && one.document === document && isOf(one, sum)).at(-1) ?? null;
/** What stands where a member answered for a sum and the words were removed for good since: it is answered for within the
 *  team still, and never outside it. It is shown to nobody, and no text that a member writes can be it. */
const REMOVED_SINCE = "\u0000removed";
/** What a member said that a sum is, as the outcome is worked out by it. */
export function saidOf(state: State, rows: Rows, question: string, document: string) {
  return (sum: Sum): string | null => {
    const last = lastSaid(rows, question, document, sum);
    if (last === null) return null;
    const row = state.row(sql`SELECT words FROM ${WORDS} WHERE act = ${last.act}`);
    return row !== null ? String(row.words) : state.mayGo === null ? REMOVED_SINCE : null;
  };
}

/** One sum of a document: its amount, `null` where that can't be read, and its words where it stands first. */
type Found = { readonly document: string; readonly sum: Sum | null; readonly words: string };
/** Every sum of money but those read in what is laid, of each document from which an amount is laid and that counts, each
 *  once. */
function othersIn(state: State, { pair, rows, list, asked }: WorkedOut, { question, takes }: RuleQuestion) {
  if (takes.kind !== "figure") return [];
  const rowsNow = laidStill(rows, question).filter(({ lays }) => lays === "passage");
  const documents = [...new Set(rowsNow.flatMap(({ slots }) => slots.map(({ document }) => document)))]
    .filter((document) => countsHere(state, null, pair.project, document))
    .sort();
  const laid = asked.answers.find((one) => one.question === question)?.laid ?? [];
  return documents.flatMap((document): readonly Found[] => {
    const own = laid.filter((one) => one.of.document === document);
    const read = own.flatMap((one): readonly Sum[] => {
      const its = readLaid(list.list, question, one, asked.by);
      return its.ok && "figure" in its.value ? [its.value.figure] : [];
    });
    const found: Found[] = [];
    // Each passage of a document has all the sums of it.
    for (const { words } of (own[0]?.sums?.each ?? []).map((one) => one.read)) {
      const [{ figure = null } = {}] = sumsIn(words, list.place);
      const isKnown =
        figure === null
          ? found.some((one) => one.sum === null && one.words === words)
          : [...read, ...found.flatMap(({ sum }) => sum ?? [])].some((one) => sameSum(one, figure));
      if (!isKnown) found.push({ document, sum: figure, words });
    }
    return found;
  });
}
/** The same, as a call reads them; none of a document of which it isn't told. */
export function sumsShown(state: State, eyes: Eyes, held: WorkedOut, question: RuleQuestion): readonly C.SumShown[] {
  const working = { ...held, rows: rowsKnown(state, eyes.ctx, held.pair, held.rows) };
  const all = othersIn(state, working, question);
  const told = toldOf(
    state,
    eyes,
    all.map(({ document }) => document),
  );
  return all
    .filter(({ document }) => told.has(document))
    .map(({ document, sum, words }) => {
      const last = sum === null ? null : lastSaid(working.rows, question.question, document, sum);
      const act = last === null ? null : actOf(state, last.act);
      return {
        document: idOf(document),
        sum: sum === null ? null : keyOf(sum),
        read: words,
        said: last === null ? null : wordsOf(state, eyes, last.act),
        by: act?.by ?? null,
        at: act?.at ?? null,
      };
    });
}

// ---- the op ----

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
export type SayAsked = C.QuestionOfNorm & {
  readonly document: string;
  readonly sums: readonly string[];
  readonly is: Wording;
};
/** The sums named, as they are kept, where each is one that stands before the question unlaid. */
function judged(
  state: State,
  { eyes, pair }: Named,
  { question: asked, document, sums, is }: SayAsked,
): Refusing<readonly string[], C.NothingAsked | C.NoSuchSum | C.WordsAccuse | "too_many"> {
  const working = workingOf(state, null, pair);
  const question = questionIn(working, asked);
  if (question === null || "none" in working || question.takes.kind !== "figure") return refuse("nothing_asked");
  const others = sumsShown(state, eyes, working, question).filter((one) => one.document === document);
  const named = [...new Set(sums)];
  if (named.length === 0 || !named.every((sum) => others.some((one) => one.sum === sum)))
    return refuse("no_such_sum", { items: [idOf(document)] });
  const accusing = accuses(state, working, "is", is.words, []);
  if (accusing !== null) return refuse("words_accuse", accusing);
  const said = new Set(others.flatMap((one) => (one.said === null || one.sum === null ? [] : [one.sum])));
  const size = new Set([...said, ...named]).size;
  return size > NORM_ANSWERS_MAX.sums
    ? refuse("too_many", overBound("sums", size, NORM_ANSWERS_MAX.sums))
    : accept(named);
}
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export async function runSayOfSums(state: State, ctx: CallContext, asked: SayAsked) {
  const first = acted(state, ctx, asked);
  if (!first.ok) return first;
  const text = textOf(asked.is, "is");
  if (!text.ok) return text;
  return state.transact(ctx, (tx) => {
    const at = acted(state, ctx, asked);
    if (!at.ok) return at;
    noteHeld(state, tx, at.value.pair);
    const now = judged(state, at.value, asked);
    if (!now.ok) return now;
    const { project, pair } = at.value.own;
    const act = keepAct(state, tx, at.value, "say_of_sums", text.value.drafted);
    runIn(tx, sql`INSERT INTO ${WORDS} (act, project, words) VALUES (${act}, ${project}, ${text.value.words})`);
    for (const sum of now.value)
      runIn(
        tx,
        sql`INSERT INTO ${SUM} (project, pair, question, act, document, sum) VALUES (${project}, ${pair}, ${asked.question}, ${act}, ${asked.document}, ${sum})`,
      );
    note(state, tx, at.value.pair, { by: ctx.caller, did: true });
    return accept({ norm: normShown(state, at.value.eyes, at.value.pair) });
  });
}
