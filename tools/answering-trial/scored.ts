// What a question came to, by its key: the AI's own first reply, and the answer that its member is shown. Neither asks an AI.
import { sentencesIn } from "../../packages/found/ai-jobs/src/sentences.ts";
import type { RunResult } from "../../packages/slice/answer-check/contract.ts";
import type { Key, Way } from "./draw.ts";
import { type Answer, type AskedPart, type Beside, besideOf, type Fault, isTelling, judged, type ToRead, type Verdict } from "./judge.ts";
import { standsFor } from "./runs.ts";

/** `wrong_way`: a request was asked as a question for the lines of papers, or a question went the way of before. */
type Told = Fault | "unreadable" | "no_answer" | "wrong_way";
type Judged = Omit<Verdict, "faults"> & { readonly faults: readonly Told[] };
/** Who made a fault of the answer shown: the AI, by its first reply or by a later one, or the product, by a line that it added, by
 *  one that its search didn't hand over, or by what it made of replies that hadn't the fault. */
export type Cause = "first_reply" | "later_reply" | "product";
export type Scored = {
  /** Whether a line of each needed group stood in some message: where not, the search missed it, and no AI could name it. */
  readonly isHanded: boolean;
  /** Of each such group that stood in none, its lines. */
  readonly missed: readonly (readonly string[])[];
  readonly first: (Judged & { readonly answer: Answer | null }) | null;
  /** The answer that its member is shown, without the filler. */
  readonly last: Judged & { readonly answer: Answer | null };
  /** Lines that the product set beside a named one, which have no name or figure and are in no key: a lapse of the product's. */
  readonly filler: readonly string[];
  /** Lines that stand below a named one, set apart from it as what comes next in its paper (item 1415): no part of the answer. */
  readonly apart: readonly string[];
  readonly causes: readonly { readonly fault: Told; readonly by: Cause }[];
  /** Told beside the marks of the first reply and of the answer shown, and in neither. */
  readonly beside: { readonly first: Beside | null; readonly last: Beside | null };
};

export const inLine = (text: string): string => text.replace(/\s+/g, " ").trim();
/** The lines of a message by their numbers. */
export const linesIn = (asked: string): ReadonlyMap<string, string> =>
  new Map([...asked.matchAll(/^(P\d+\.\d+) (.+)$/gm)].map(([, at = "", line = ""]) => [at, inLine(line)] as const));

const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);
const fieldsIn = (value: unknown): { readonly [name: string]: unknown } =>
  typeof value === "object" && value !== null ? (value as { readonly [name: string]: unknown }) : {};
/** The answer within a reply, however deep it stands; `null` where there is none. */
function answerIn(value: unknown): { readonly [name: string]: unknown } | null {
  if (typeof value !== "object" || value === null) return null;
  if ("parts" in value && Array.isArray(value.parts)) return value as { readonly [name: string]: unknown };
  return Object.values(value).reduce<ReturnType<typeof answerIn>>((found, one) => found ?? answerIn(one), null);
}
/** A reply as it came, before the product reads, mends or sends back anything; `null` where it holds no such answer, as one cut before
 *  its end. How far it goes is worked out of its parts, as the product does it; one said to be whole without a line is open. */
export function repliedIn(text: string, asked: string): Answer | null {
  const lines = linesIn(asked);
  // A number that no line has stays as it is, and is in no key.
  const named = (all: unknown): readonly string[] =>
    Array.isArray(all) ? all.map((at) => lines.get(String(at)) ?? String(at)) : [];
  try {
    const said = answerIn(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
    const parts = listOf(said?.parts).map((one): AskedPart => {
      const { asked, lines: its, whole } = fieldsIn(one);
      return { asked: inLine(String(asked ?? "")), lines: named(its), isWhole: whole === true && named(its).length > 0 };
    });
    if (said === null || parts.length === 0) return null;
    const howFar = parts.every((one) => one.lines.length === 0) ? "none" : parts.every((one) => one.isWhole) ? "all" : "some";
    const open = howFar === "some" ? parts.filter((one) => !one.isWhole).map(({ asked }) => asked ?? "") : [];
    const needs = listOf(said.with).flatMap((one) => named(fieldsIn(one).needs));
    // Numbers that stand in no group of their own are one group.
    const differ = listOf(said.differ);
    const groups = [...differ.filter(Array.isArray), differ.filter((one) => !Array.isArray(one))];
    return {
      ...{ sentences: [...new Set([...parts.flatMap((one) => one.lines), ...needs])], howFar, parts, needs },
      differ: groups.map(named).filter((set) => set.length > 0),
      ...{ notAnswered: open.join(" ... "), isOpenUntold: open.includes("") },
    };
  } catch {
    return null;
  }
}

/** Whether a member is told that nothing was found, as `searchedShown` of `ui/ai` tells it: no page was read and no AI asked, though
 *  something was searched for, and none is told of as found. It stands for an answer that says "none". Where a page was found and not
 *  read, or nothing was searched for, a member is told that no page was read, which is no answer. */
export function foundNothing(result: RunResult | null): boolean {
  if (result?.is !== "answer" || result.searched === undefined || "withheld" in result.searched) return false;
  const { answers, read, words, notRead } = result.searched;
  return answers === null && read.pages === 0 && words.length > 0 && notRead.pages === 0 && !notRead.isMore;
}
type Shown = { readonly answer: Answer; readonly added: readonly string[]; readonly apart: readonly string[] };
/** Where the named line of each sentence ends, where what comes next is set apart from it. Read by its form, so that it works with a
 *  product from before item 1415 too, whose notes have no such place. */
const endsIn = (notes: readonly { readonly at: number }[]): ReadonlyMap<number, number> =>
  new Map(
    notes.flatMap((note) =>
      "ends" in note && typeof note.ends === "number" ? [[note.at, note.ends] as const] : [],
    ),
  );
/** The answer as its member is shown it, and the lines in it that no AI named: a sentence that the program shows together with the
 *  next one is the two lines that it is made of, and where it says at which place the one ends, the other is no part of the answer.
 *  One that was only named at first is none either, with all that it was shown with.
 *  `null` where there is none, or where nothing says how far it goes. */
function shownIn(result: RunResult | null, lines: ReadonlySet<string>): Shown | null {
  if (result?.is !== "answer" || result.searched === undefined || "withheld" in result.searched) return null;
  const { answers, differ, with: needing = [], first = [], notAnswered, isOpenUntold = false, notes, also } = result.searched;
  if (foundNothing(result)) return { answer: { sentences: [], howFar: "none", differ: [] }, added: [], apart: [] };
  if (answers === null) return null;
  const ends = endsIn(notes);
  const pieces = result.sentences.map(({ words }, at) => {
    const own = words.slice(0, ends.get(at));
    return lines.has(inLine(own)) || ends.has(at)
      ? [inLine(own)]
      : sentencesIn(own).map(({ line }) => inLine(line));
  });
  const apart = result.sentences.flatMap(({ words }, at) =>
    ends.has(at) ? sentencesIn(words.slice(ends.get(at))).map(({ line }) => inLine(line)) : [],
  );
  const isFirst = new Set(first);
  // By their places in the result, and then those of the answer alone.
  const placed = pieces.map(([one = ""]) => one);
  // In the order of the screen (`asRead` of `ui/ai`): each that answers, with those behind it that stand beneath it.
  const isNeeded = new Set(needing.flatMap((one) => one.needs));
  const answering = [...placed.keys()].filter((at) => !isNeeded.has(at) && !isFirst.has(at));
  const needsOf = (at: number): readonly number[] => needing.flatMap((one) => (one.at === at ? one.needs : []));
  const order = [...new Set([...answering.flatMap((at) => [at, ...needsOf(at)]), ...isNeeded])].filter((at) => !isFirst.has(at));
  const named = order.map((at) => placed[at] ?? "");
  const linesAt = (places: readonly number[]): readonly string[] => places.map((at) => placed[at] ?? "");
  return {
    answer: {
      ...{ sentences: named, howFar: answers, notAnswered: notAnswered.join(" ... ") },
      ...{ differ: differ.map(linesAt), needs: needing.flatMap((one) => linesAt(one.needs)), isOpenUntold },
      // The same words may stand twice, once for each of two papers: as long as one of them is in the answer, they are.
      namedAtFirst: first.flatMap((at) => pieces[at] ?? []).filter((line) => !named.includes(line)),
      beneath: also.flatMap(({ sentences }) => sentences.map(({ words }) => inLine(words))),
    },
    added: pieces.flatMap(([, ...more], at) => (isFirst.has(at) ? [] : more)).filter((line) => !named.includes(line)),
    apart: apart.filter((line) => !named.includes(line)),
  };
}

/** What says of itself, or of what stands under it, that it is only asked for or planned; and what says that it was decided. */
const PROPOSED = /\b(?:recommend(?:s|ed|ation|ations)?|draft|propos(?:es|ed|al)|requests? (?:that|approval|authori[sz]ation|your))\b/i;
const DECIDED = /\b(?:approved|adopted|resolved|awarded|voted|ordained|executed|paid|completed)\b/i;
const ASKS_FOR_PLANS = /\b(?:recommend|propos|draft|plan|want|ask|request|suggest|budget)/i;
/** So many lines before one may be the heading of its item. */
const NEAR = 8;
/** Whether a line looks like a heading: a few words that begin like one, with no end of a sentence and no figure behind them. */
const isHeading = (line: string): boolean =>
  /^[\p{Lu}\p{N}]/u.test(line) && /\p{L}/u.test(line) && line.split(" ").length <= 12 && !/[.,;?!\d]["”')]*$/.test(line);
/** Lines named that may be only recommended, asked for or planned, where the heading of their own item says so, which is the last one
 *  before them, and neither they, another line named of that paper nor its title does. Whether the item was then decided, only a reader
 *  can tell. */
function onlyProposed({ asks }: Key, { sentences }: Answer, asked: readonly string[]): readonly ToRead[] {
  if (ASKS_FOR_PLANS.test(asks)) return [];
  const named = new Set(sentences.map(inLine));
  const blocks = asked.flatMap((message) => message.split(/^(?=\[P\d+\] )/m).slice(1));
  const found = blocks.flatMap((block) => {
    const [title = ""] = block.split("\n", 1);
    const lines = [...linesIn(block).values()];
    const own = lines.filter((line) => named.has(line));
    if (own.length === 0 || [title, ...own].some((line) => PROPOSED.test(line))) return [];
    return own.flatMap((line) => {
      const at = lines.indexOf(line);
      const says = DECIDED.test(line) ? undefined : lines.slice(Math.max(0, at - NEAR), at).findLast(isHeading);
      return says === undefined || !PROPOSED.test(says) ? [] : [{ line, why: `may be only proposed, and the line that says so isn't named: "${says.slice(0, 120)}"` }];
    });
  });
  return [...new Map(found.map((one) => [one.line, one])).values()];
}
/** The paper of a place in a key: the second set writes "p07:3", the third `{ paper, page, words }`. */
function paperAt(place: unknown): string {
  if (typeof place === "string") return place.split(":")[0] ?? "";
  return String((place as { readonly paper?: unknown }).paper ?? "");
}
/** Needed lines that are shown of papers in which the key hasn't them: the same row stands in another table too. */
function ofOtherPaper({ needed, places }: Key, result: RunResult | null, paperOf: (document: string) => string | null): readonly ToRead[] {
  if (result?.is !== "answer" || places === undefined) return [];
  return result.sentences.flatMap(({ words, rests }) => {
    const line = inLine(words);
    const papers = rests.flatMap((one) => (one.on === "words" ? [paperOf(String(one.document))] : []));
    const groups = needed.flatMap((copies, n) => (copies.some((one) => inLine(one) === line) ? [places.needed[n] ?? []] : []));
    const theirs = new Set(groups.flat().map((place: unknown) => paperAt(place)));
    if (theirs.size === 0 || papers.length === 0 || papers.some((one) => one === null || theirs.has(one))) return [];
    return [{ line, why: `the key has it of ${[...theirs].join(", ")}, and it is shown of ${papers.join(", ")}` }];
  });
}

/** Whether a line ends with a figure, as a row of a table does. */
const endsInFigure = (line: string): boolean => /\d[)\]%]*$/.test(line);
/** Sentences shown that are several lines of their page, each beginning anew and with a figure at its end: rows that
 *  the product left joined, as it does those with one plain number there. That is known of the product, and no fault of the AI's, which
 *  could name no row alone. */
function joinedRows(result: RunResult | null): readonly ToRead[] {
  if (result?.is !== "answer" || result.searched === undefined) return [];
  const ends = endsIn(result.searched.notes);
  return result.sentences.flatMap(({ words }, at) => {
    const lines = words.slice(0, ends.get(at)).trim().split(/\s*\n\s*/);
    const isJoined = lines.length > 1 && lines.every((line) => /^["'“‘([]*[\p{Lu}\p{N}$]/u.test(line) && endsInFigure(line));
    return isJoined ? [{ line: inLine(lines.join(" ")), why: `may be ${lines.length} rows that the product left joined` }] : [];
  });
}

/** What a question came to that went another way than it should, or a request that went as it should: nobody was asked, or what was
 *  said isn't the matter. */
export function scoredByWay(way: Way, went: Way): Scored | null {
  if (way === went && way === "exchange") return null;
  const faults: readonly Told[] = way === went ? [] : ["wrong_way"];
  return {
    ...{ isHanded: true, missed: [], first: null, last: { faults, hasLapse: false, answer: null }, filler: [], apart: [] },
    ...{ causes: faults.map((fault) => ({ fault, by: "product" as const })), beside: { first: null, last: null } },
  };
}
export function scored(
  key: Key,
  messages: readonly { readonly asked: string; readonly reply: string | null }[],
  result: RunResult | null,
  /** Which paper of the set a document is, by its id there. */
  paperOf: (document: string) => string | null = () => null,
): Scored {
  const all = new Set(messages.flatMap(({ asked }) => [...linesIn(asked).values()]));
  const isIn = (line: string): boolean => !["piece", null].includes(standsFor(all, inLine(line)));
  const missed = key.needed.filter((copies) => !copies.some(isIn));
  const isHanded = missed.length === 0;
  const judge = (answer: Answer | null, why: "unreadable" | "no_answer"): Judged =>
    answer === null ? { faults: [why], hasLapse: false } : judged(key, answer);
  // A message without a line asks for words to search by, and its reply is no answer.
  const [one, ...others] = messages.filter(({ asked }) => linesIn(asked).size > 0);
  const replied = one === undefined || one.reply === null ? null : repliedIn(one.reply, one.asked);
  const withRead = (verdict: Judged, more: readonly ToRead[]): Judged =>
    more.length === 0 ? verdict : { ...verdict, toRead: [...(verdict.toRead ?? []), ...more] };
  const asked = messages.map((each) => each.asked);
  const proposals = (answer: Answer | null) => (key.isReal === true && answer !== null ? onlyProposed(key, answer, asked) : []);
  const first =
    one === undefined || one.reply === null
      ? null
      : { ...withRead(judge(replied, "unreadable"), proposals(replied)), answer: replied };
  // One that keeps its answer, gives other words to search by, or was cut holds none: the one before it stands. So it does where a
  // later one says that nothing answers.
  const later = others.map(({ reply, asked }) => (reply === null ? null : repliedIn(reply, asked)));
  const read = [replied, ...later].filter((answer) => answer !== null);
  const latest = read.findLast(({ sentences }) => sentences.length > 0) ?? read.at(-1) ?? null;

  const shown = shownIn(result, all);
  const keyed = new Set([...key.needed.flat(), ...key.harmless, ...key.wrong].map(inLine));
  const counts = (line: string): boolean => keyed.has(inLine(line)) || isTelling(line);
  const answer =
    shown === null
      ? null
      : { ...shown.answer, sentences: [...shown.answer.sentences, ...shown.added.filter(counts)] };
  const elsewhere = key.isReal === true ? [...ofOtherPaper(key, result, paperOf), ...joinedRows(result)] : [];
  const last = { ...withRead(judge(answer, "no_answer"), [...proposals(answer), ...elsewhere]), answer };
  const named = judge(shown?.answer ?? null, "no_answer").faults;
  const causeOf = (fault: Told): Cause => {
    if (!named.includes(fault) || (fault === "needed_missing" && !isHanded)) return "product";
    if (fault === "no_answer") return latest === null && first !== null ? "first_reply" : "product";
    if (first?.faults.includes(fault)) return "first_reply";
    // What a later reply left out stands folded, if it was named at first.
    const faults = judge(latest, "unreadable").faults;
    return faults.includes(fault === "needed_set_apart" ? "needed_missing" : fault) ? "later_reply" : "product";
  };
  return {
    ...{ isHanded, missed, first, last, filler: shown?.added.filter((line) => !counts(line)) ?? [], apart: shown?.apart ?? [] },
    causes: last.faults.map((fault) => ({ fault, by: causeOf(fault) })),
    beside: {
      first: replied === null ? null : besideOf(key, replied),
      // What is shown doesn't say which line answers which part: that is taken of the reply that it was made of.
      last: answer === null ? null : besideOf(key, { ...answer, parts: latest?.parts ?? [] }),
    },
  };
}
