// How each question of a list reads, from all that was laid before it.
import type { Figure } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type {
  AnswerGiven,
  Day,
  NotReadCode,
  QuestionRead,
  ReadBy,
  RuleList,
  RuleQuestion,
  Shown,
  SumBeside,
} from "../contract.ts";
import { readDeed, spread } from "./deeds.ts";
import { type Read, readOne, unread } from "./passages.ts";
import { sameSum, sumsIn } from "./places.ts";
import type { Reader } from "./reader.ts";
import { byText, inOrder, merged } from "./told.ts";
import { readValue, type Tally, type World } from "./values.ts";

/** Whether ways differ in what they answer: a yes and a no, or two days. */
export const unlike = (all: readonly Shown[]): boolean =>
  new Set(all.map((s) => (s.reads === "day_only" ? s.day : s.reads))).size > 1;

/** Why ways that differ do: by the evidence, or only by which day or limit they are held against. */
function bothWays(q: RuleQuestion, shown: readonly Shown[], by: ReadBy): NotReadCode {
  const against = new Map<string, Shown[]>();
  for (const s of shown) {
    const key = JSON.stringify(s.against);
    against.set(key, [...(against.get(key) ?? []), s]);
  }
  const always = against.get("null") ?? [];
  const alike = [...against.values()].every((all) => !unlike([...all, ...always]));
  return alike && against.size > 1 ? spread("test" in q.takes ? q.takes.test : null, by) : "shown_both_ways";
}

/** What was read in a passage, where every other sum of money in its document is answered for; else why it isn't known
 *  (rule: every sum is answered for). What is said of a sum, or read of it, before the question holds wherever it stands
 *  in that document. */
function answeredFor(r: Read, all: readonly Read[], place: Jurisdiction): Read {
  if (r.why) return r;
  const { sums, of } = r.laid;
  const off = unread[sums?.through ?? "part"];
  if (off || sums === null) return { ...r, why: off ?? "read_in_part" };
  const same = all.filter((one) => one.laid.of.document === of.document);
  const read = same.flatMap((one) => one.figures);
  const each = same.flatMap((one) => one.laid.sums?.each ?? []).map((one) => ({ ...one, found: onlySum(one, place) }));
  const said = each.flatMap(({ found, said: what }) => (found && what?.trim() ? [found] : []));
  const isAnswered = (sum: Figure | null) => sum !== null && [...read, ...said].some((one) => sameSum(one, sum));
  const open = each.filter(({ found }) => !isAnswered(found));
  return open.length === 0 ? r : { ...r, why: "sum_unanswered", sentences: open.map((one) => one.read.words) };
}
/** The amount in the words of a sum, `null` where they don't give just one. */
function onlySum({ read }: SumBeside, place: Jurisdiction): Figure | null {
  const found = sumsIn(read.words, place);
  return found.length === 1 ? (found[0]?.figure ?? null) : null;
}

/** Reads one question. */
function readQuestion(q: RuleQuestion, given: AnswerGiven | undefined, w: World): QuestionRead {
  const t: Tally = {
    ways: [],
    why: new Set(),
    gave: new Map(),
    lacks: new Map(),
    sentences: new Map(),
    outranked: new Set(),
    missing: [],
  };
  const answer = given ?? { question: q.question, laid: [], looks: [], keeper: [], unread: [], removed: false };
  const { takes } = q;
  const beside = [...answer.looks.map((l) => l.looked), ...answer.keeper.map((k) => k.laid)];
  if (takes.kind === "judgment" || takes.kind === "open") {
    for (const id of [...beside, ...answer.laid.map((l) => l.laid)]) t.gave.set(id, "not_that_document");
    t.why.add(takes.kind === "judgment" ? "judgment" : "left_open");
    return told(q, t, answer);
  }
  const alone = answer.laid.map((l) => readOne(q, l, w.reader));
  const reads = takes.kind === "figure" ? alone.map((r) => answeredFor(r, alone, w.by.place)) : alone;
  for (const r of reads) t.sentences.set(r.laid.laid, r.sentences);
  if (takes.kind === "done" || takes.kind === "vote") readDeed(q, answer, reads, w, t);
  else {
    readValue(q, reads, w, t);
    for (const id of beside) {
      t.gave.set(id, "not_that_document");
      t.why.add("not_that_document");
    }
  }
  if (t.ways.length === 0 && t.why.size === 0) {
    for (const c of t.gave.values()) t.why.add(c);
    if (t.why.size === 0) t.why.add("nothing_laid");
  }
  if (unlike(t.ways) && !t.why.has("last_untold")) t.why.add(bothWays(q, t.ways, w.by));
  if (answer.unread.length > 0) t.why.add("held_unread");
  if (answer.removed) t.why.add("evidence_removed");
  return told(q, t, answer);
}

/** Why a paper is none that was brought as what the question asks for: no evidence, not shown to be of its kind, or of
 *  another day. */
const NOT_BROUGHT: ReadonlySet<NotReadCode> = new Set([
  "no_copy",
  "not_that_document",
  "kind_not_shown",
  "not_from_body",
  "handing_unsaid",
  "handing_unagreed",
  "other_day",
] as const);
/** What the list calls each kind laid by which the question still isn't known, in its order. */
function broughtFor({ takes, settledBy }: RuleQuestion, { laid, keeper }: AnswerGiven, t: Tally): readonly string[] {
  const counting = (all: AnswerGiven["laid"]) =>
    new Set(
      all.flatMap(({ laid: id, of }) => {
        const why = t.gave.get(id);
        return why !== undefined && NOT_BROUGHT.has(why) ? [] : [of.as];
      }),
    );
  const by = "absence" in takes ? (takes.absence?.keeper?.by ?? null) : null;
  const [papers, writings] = [counting(laid), counting(keeper)];
  const calls = settledBy.filter(({ document }) => papers.has(document)).map((one) => one.calls);
  return [...new Set([...calls, ...(by !== null && writings.has(by.document) ? [by.calls] : [])])];
}

/** By whom and when each writing of the keeper was handed to the team that shows one of the ways, where the list takes only
 *  what was had from the body itself: each once, in one order. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function handedFor({ takes }: RuleQuestion, { keeper }: AnswerGiven, shown: readonly Shown[]): QuestionRead["handed"] {
  const by = "absence" in takes ? (takes.absence?.keeper?.by ?? null) : null;
  if (by?.fromBody !== true) return [];
  const each = new Map<string, QuestionRead["handed"][number]>();
  for (const { laid, of } of keeper) {
    if (typeof of.had === "string" || !shown.some((one) => "keeper" in one.by && one.by.keeper === laid)) continue;
    const { from, on } = of.had.handed;
    each.set(JSON.stringify([on, from]), { calls: by.calls, from, on });
  }
  return [...each].sort(([one], [other]) => byText(one, other)).map(([, handed]) => handed);
}

function told(q: RuleQuestion, t: Tally, answer: AnswerGiven): QuestionRead {
  const why = inOrder(t.why);
  const shown = merged(t.ways);
  return {
    question: q.question,
    reads: why.length > 0 ? "not_known" : (shown[0]?.reads ?? "not_known"),
    shown,
    why,
    missing: why.length > 0 ? t.missing : [],
    gave: [...t.gave]
      .map(([by, code]) => {
        const lacks = t.lacks.get(by);
        const sentences = [...new Set(t.sentences.get(by))].sort(byText);
        return { by, why: code, sentences, ...(lacks !== undefined && { lacks }) };
      })
      .sort((a, b) => byText(a.by, b.by)),
    outranked: [...t.outranked].filter((x) => !t.gave.has(x)).sort(byText),
    brought: why.length > 0 ? broughtFor(q, answer, t) : [],
    handed: handedFor(q, answer, shown),
  };
}

/** Reads every question of a list, in its order. */
export function readAll(
  list: RuleList,
  answers: ReadonlyMap<string, AnswerGiven>,
  by: ReadBy,
  reader: Reader,
): readonly QuestionRead[] {
  const days = new Map<string, readonly Day[] | null>();
  /** The days read for a question that another counts from: known where nothing but two of them is in the way. */
  const daysOf = (key: string): readonly Day[] | null => {
    const known = days.get(key);
    if (known !== undefined) return known;
    days.set(key, null);
    const q = list.questions.find((x) => x.question === key);
    if (!q) return null;
    // A day is one to count from whether or not it stands as its own question asks.
    const bare = q.takes.kind === "day" ? { ...q, takes: { ...q.takes, test: null } } : q;
    const read = readQuestion(bare, answers.get(key), { by, reader, daysOf });
    const each = read.shown.flatMap((s) => s.day ?? []);
    const told = read.why.every((c) => c === "shown_both_ways") && each.length === read.shown.length && each.length > 0;
    const out = told ? [...new Set(each)].sort() : null;
    days.set(key, out);
    return out;
  };
  return list.questions.map((q) => readQuestion(q, answers.get(q.question), { by, reader, daysOf }));
}
