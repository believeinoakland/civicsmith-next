// The kinds of work of the trial of item 1312, each made for one item of its test. What a brief adds is made by code
// from the item's own papers and question: nothing here is given the key (`expects`), and nothing asks which item it is. A
// question's own words are kept, but for those on the form of the old answer, which the new form takes the place of; a
// question that lacks the words that are to be replaced isn't asked. `NOTES.md` of `found/ai-exchange` says what each brief
// adds and why code in the product could know it.
import {
  BOTH_WAYS,
  cellOf,
  changedBetween,
  claimed,
  dayLimitIn,
  daysIn,
  type Element,
  type Finding,
  figuresNotIn,
  formOf,
  idsIn,
  inLine,
  inOtherOrder,
  isFlaw,
  type JsonValue,
  type Kind,
  lacksOfParts,
  type Later,
  leadOf,
  LOOKS,
  namesIn,
  nearestTo,
  OF_MANY,
  POINTING,
  rangeOf,
  READ_WHOLE,
  type Repair,
  type Sentence,
  sentencesOf,
  type Shape,
  setsDays,
  sharedBy,
  shownAs,
  SAYS_ITSELF,
  SIDES,
  SORTS,
  standsIn,
  sumRowsOf,
  tableOf,
  totalsIn,
  togetherIn,
  type TwiceKind,
  twoReadings,
  type Values,
  whatDiffers,
} from "../../packages/found/ai-exchange/contract.ts";
import type { Counted, Item, Passage } from "../../packages/found/ai-gate/contract.ts";
import type { Answer } from "../../packages/found/ai-gate/src/answer.ts";
import { countDays } from "../../packages/found/ai-gate/src/count.ts";
import { carriedOut, type Parts } from "./exchange-recipe.ts";
import { addDecimals, decimalText, parseDecimal } from "../../packages/found/calc/contract.ts";
import { APPROVED, fewOf, type RuleSet, toldBy, type Work } from "./rule-sets.ts";

export type Count = Counted & { readonly at: string; readonly holidays: string };
/** What a kind of work asks beside its first message and the faults that go back. `open_again`: rows answered "open" once
 *  more. `both_again`: papers answered both for and against a claim once more. `result`: what came out of a recipe, which spoiled more than it
 *  mended as it was first worded. `twice`: asked twice and compared, which showed no gain on fresh questions (item 1317, reading 1). */
export const STEPS = ["open_again", "both_again", "result", "twice"] as const;
export type Steps = readonly (typeof STEPS)[number][];
/** Those that are on where a run names none. */
export const USUAL: Steps = ["open_again", "both_again"];
/** The rules that a short question of these steps is told. */
const FEW = ["who_you_are", "only_what_is_shown", "material", "their_question"];
/** A kind with the way back: the values as an answer to the test, in the test's own form. `counts`: what the answer rests on
 *  of the days that the program counted. */
export type Trialled = Kind & { readonly answerOf: (values: Values) => { readonly answer: Partial<Answer>; readonly counts: readonly Count[] } };

type Fields = { readonly [name: string]: JsonValue };
const has = <T>(value: T | null | undefined): value is T => value !== null && value !== undefined;
/** The question with some of its words replaced. Each has to be there, or the question is another than this was made for. */
function swapped(asked: string, words: readonly (readonly [string | RegExp, string])[]): string {
  return inLine(
    words.reduce((all, [from, to]) => {
      const made = all.replace(from, () => to);
      if (made === all) throw new Error("the question isn't of the form that this kind of work was made for");
      return made;
    }, asked),
  );
}
/** What an AI is told with one line of it replaced, which has to be there. */
function swappedLine(told: string, from: string, to: string): string {
  if (!told.split("\n").includes(from)) throw new Error("what is told of this step hasn't the line that is to be replaced");
  return told.split("\n").map((line) => (line === from ? to : line)).join("\n");
}
function caught(text: string, pattern: RegExp): string {
  const found = pattern.exec(text)?.[1];
  if (found === undefined) throw new Error("the question isn't of the form that this kind of work was made for");
  return found;
}
/** What an AI is told of an item before the form of its answer: the rules, by the set of this run, and how to point. */
function rulesOf({ told }: Item, rules: RuleSet, work: readonly Work[]): string {
  const own = toldBy(rules, caught(told, /^([\s\S]*?)\n\nAnswer with one JSON object and nothing else/), work);
  return work.includes("numbered") ? `${own}\n\n${POINTING}` : own;
}
const factsOf = ({ hasFacts }: RuleSet): Pick<Kind, "hasFacts"> => (hasFacts === undefined ? {} : { hasFacts });
/** What is asked stands before the papers, and again after them. */
const around = (question: string, papers: readonly string[]): string => [question, ...papers, question].join("\n\n");
const shown = ({ id, title }: Passage, body: string): string => `[${id}] ${title}\n${body}`;
class Findings extends Map<string, Finding[]> {
  put(id: string, finding: Finding): void {
    this.set(id, [...(this.get(id) ?? []), finding]);
  }
  /** Two answers that don't agree: each is told of the other. `firm`: by the form itself, so that no sentence can show it otherwise. */
  between(id: string, other: string, at: readonly string[], firm: "firm" | "by_the_source", parts?: { readonly [of: string]: readonly string[] }): void {
    for (const [one, two] of [[id, other], [other, id]] as const) this.put(one, { code: "contradicts_itself", other: two, at, ...(parts?.[one] === undefined ? {} : { parts: parts[one] }), ...(firm === "firm" ? { isFirm: true } : {}) });
  }
}

// ---- real_norm: rows of a rule beside a record

/** So many sentences of a rule, and of a record, are shown beside a row that is asked by itself. In 109 of the 116 rows whose
 *  sentences are known the right one of the rule was among them, and that of the record always. */
const NEAREST = 24;
export function normOf(item: Item, rules: RuleSet = APPROVED, steps: Steps = USUAL): Trialled {
  const [from, to] = [caught(item.asked, /Each of (\w+) to \w+ names one thing/), caught(item.asked, /Each of \w+ to (\w+) names one thing/)];
  const ids = item.given.map(({ id }) => id);
  const rows = item.given.slice(ids.indexOf(from), ids.indexOf(to) + 1);
  const record = caught(item.asked, /What was done stands in ([^.]+)\./).split(/ and |, /);
  const papers = item.given.filter((one) => !rows.includes(one));
  const sentences = new Map(papers.map(({ id, text }) => [id, sentencesOf(id, text)]));
  const all = new Map([...sentences.values()].flat().map((one) => [one.at, one.text]));
  const paperOf = (at: string): string => at.slice(0, at.lastIndexOf("."));
  const isRecord = (at: string): boolean => record.includes(paperOf(at));

  // Every two days that the record tells of, counted by the product's own counting: which of them matter is the AI's to say.
  const holidays = /these are the holidays: ([\d, -]+\d)/.exec(item.asked)?.[1] ?? "none";
  const days = [...new Set(record.flatMap((id) => daysIn(papers.find((one) => one.id === id)?.text ?? "").map(({ day }) => day)))].sort();
  const kinds = papers.some(({ text }) => /\b(?:business|working) days?\b/i.test(text)) ? (["calendar", "business"] as const) : (["calendar"] as const);
  const counts: readonly Count[] = days
    .flatMap((first, n) => days.slice(n + 1).flatMap((last) => kinds.map((kind) => countDays([first, last, kind, holidays]))))
    .filter(has)
    .map((one, n) => ({ ...one, at: `D${n + 1}`, holidays }));
  const countLine = ({ at, from: first, to: last, days: many, kind }: Count): string => `${at} from ${first} to ${last}: ${many} ${kind} days`;
  const counted = counts.length === 0 ? "" : `Days counted by the program between the days that ${record.join(" and ")} tell of. The first day isn't counted itself, and the last day is.\n${counts.map(countLine).join("\n")}`;

  const question = swapped(item.asked, [
    ['In "labels" give each row one label by its id.', "Give each row one label."],
    ['In "quotes" give two quotes for each row that isn\'t open. One is the sentence of the rule', 'For each row that isn\'t open give two sentences. One, in "rule", is the sentence of the rule'],
    [/, copied whole with the time or the condition in it, under the id that stands at the head of the very page on which you find it; of a sentence that runs over to the next page, the part on the page that has the time or the condition is enough\./, ", with the time or the condition in it; of a sentence that runs over to the next page, the part that has the time or the condition is enough."],
    ["The other is the sentence of the record", 'The other, in "record", is the sentence of the record'],
    [/ Each quote is one unbroken run of words; sentences that stand apart are quotes of their own\. Quote no page .*? words in all\./, " Give nothing for a row that is open."],
    ["Count no days yourself: count_days does it for you.", "Count no days yourself: the program has counted them."],
    ['In "counted" give, for each row whose label rests on how many days lie between two days, a count that shows it, with the row\'s id as "id".', 'In "count" give, for each row whose label rests on how many days lie between two days, a count that shows it.'],
  ]);
  const known = (at: string): boolean => all.has(at);
  const shape: Shape = {
    is: "parts",
    parts: { label: { is: "choice", of: ["aligns", "diverges", "open"] }, rule: { is: "sentences", known }, record: { is: "sentences", known }, count: { is: "choice", of: [...counts.map(({ at }) => at), "none"], orNone: true } },
  };
  const form = `{"label": "aligns", "diverges" or "open", "rule": a list of the numbers of the rule's sentences, or an empty one, "record": the same of the record's, "count": the number of a count, or "none"}`;
  const elements: readonly Element[] = rows.map(({ id, text }) => ({ id, words: inLine(text), form, shape }));
  type Row = { readonly label: string | null; readonly rule: readonly string[]; readonly record: readonly string[]; readonly count: string | null };
  const rowOf = (value: JsonValue): Row => value as unknown as Row;
  const wordsOf = (id: string): string => elements.find((one) => one.id === id)?.words ?? "";
  /** The one limit in days that the rule's sentences set, or `null`. */
  const setBy = (rule: readonly string[]): readonly string[] => rule.filter((at) => !isRecord(at) && setsDays(all.get(at) ?? ""));
  const limitOf = (rule: readonly string[]) => {
    const [at, other] = setBy(rule);
    const limit = at === undefined || other !== undefined ? null : dayLimitIn(all.get(at) ?? "");
    return at === undefined || limit === null ? null : { at, ...limit };
  };
  const withLead = (at: string): readonly Sentence[] => {
    const lead = leadOf(sentences.get(paperOf(at)) ?? [], at);
    return [...(lead === null ? [] : [lead]), { at, text: all.get(at) ?? "" }];
  };

  const texts = [...all.keys()].map((at) => ({ at, text: withLead(at).map(({ text }) => text).join(" ") }));
  const [ofRule, ofRecord] = [texts.filter(({ at }) => !isRecord(at)), texts.filter(({ at }) => isRecord(at))];
  /** The sentences nearest to a row by their words: of the record, and of the rule, for which those of the record that are
   *  named, or else its three nearest, count for half. */
  const nearTo = (id: string, named: readonly string[]): readonly string[] => {
    const words = { text: wordsOf(id), weight: 1 };
    const beside = named.length > 0 ? named : nearestTo(ofRecord, [words], 3);
    const like = [words, ...beside.map((at) => ({ text: texts.find((one) => one.at === at)?.text ?? "", weight: 0.5 }))];
    return [...nearestTo(ofRule, like, NEAREST), ...nearestTo(ofRecord, like, NEAREST)];
  };
  const told = rulesOf(item, rules, ["numbered", "judges"]);
  /** The papers, by all of their sentences or by some, and the rows. */
  const shownBy = (some: ReadonlySet<string> | null, ids: readonly string[] | null): readonly string[] => {
    const pages = papers.flatMap((paper) => {
      const own = (sentences.get(paper.id) ?? []).filter(({ at }) => some?.has(at) ?? true);
      return own.length === 0 ? [] : [shown(paper, shownAs(own))];
    });
    const own = rows.filter(({ id }) => ids?.includes(id) ?? true).map((row) => `[${row.id}] ${inLine(row.text)}`);
    return [...pages, ...(counted === "" ? [] : [counted]), own.join("\n")];
  };
  const leading = (some: readonly string[]): ReadonlySet<string> => new Set(some.flatMap((at) => withLead(at).map((one) => one.at)));
  // "Open" claims nothing, so that no check sees a wrong one. Such rows are asked by themselves, as if for the first time.
  const openAgain: Later = {
    purpose: "open_again",
    asks(values) {
      const open = [...values].filter(([, value]) => rowOf(value).label === "open").map(([id]) => id);
      if (open.length === 0) return null;
      const own = question
        .replace(/^Each of \w+ to \w+ names one thing/, open.length === 1 ? `${open[0]} names one thing` : `Each of ${open.join(", ")} names one thing`)
        .replace(/, of which each page is given|, some pages of which are given/, "")
        .replace(/Give each row one label\./, "Of the rule and of what was done, the program shows the sentences that are nearest to these rows by their words. Give each row one label.");
      const asked = elements.filter(({ id }) => open.includes(id));
      return { told, said: [around(own, shownBy(leading(open.flatMap((id) => nearTo(id, []))), open)), formOf(asked, "first", rules.hasFacts)].join("\n\n"), elements: asked };
    },
    // Another answer has to name a sentence of both.
    takes: (_, given) => [...given].filter(([, value]) => ["aligns", "diverges"].includes(rowOf(value).label ?? "") && rowOf(value).rule.length > 0 && rowOf(value).record.length > 0).map(([id]) => [id]),
  };

  return {
    name: "real_norm",
    told,
    later: steps.includes("open_again") ? [openAgain] : [],
    ...factsOf(rules),
    elements,
    asks(asked, way, best) {
      const near = (id: string): readonly string[] => {
        const row = best.get(id);
        const named = row === undefined ? { rule: [], record: [] } : rowOf(row);
        return [...named.rule, ...named.record, ...nearTo(id, named.record)];
      };
      return around(question, shownBy(asked !== null && way === "narrow" ? leading(asked.flatMap(near)) : null, asked));
    },
    cite: (at) => all.get(at) ?? (counts.some((one) => one.at === at) ? countLine(counts.find((one) => one.at === at) as Count).replace(/^\S+ /, "") : null),
    mend(_, value) {
      const { label, rule, record: told, count } = rowOf(value);
      const isIdle = label === "open" && (rule.length > 0 || told.length > 0 || (count !== null && count !== "none"));
      if (isIdle) return { value: { label, rule: [], record: [], count: "none" }, repairs: ["idle_part_dropped"] };
      // Which paper is the rule and which the record, code knows.
      const pointed = [...new Set([...rule, ...told])];
      const [ofRule, ofRecord] = [pointed.filter((at) => !isRecord(at)), pointed.filter(isRecord)];
      const isStrayed = rule.some(isRecord) || !told.every(isRecord);
      // The rule says which kind of days counts, so that the count between the same two days in that kind is meant.
      const given = counts.find(({ at }) => at === count);
      const kind = limitOf(ofRule)?.kind;
      const same = given === undefined || kind === undefined || given.kind === kind ? undefined : counts.find((one) => one.from === given.from && one.to === given.to && one.kind === kind);
      return {
        value: { label, rule: isStrayed ? ofRule : rule, record: isStrayed ? ofRecord : told, count: same?.at ?? count },
        repairs: [...(isStrayed ? (["put_in_its_place"] as const) : []), ...(same === undefined ? [] : (["count_of_its_days"] as const))],
      };
    },
    check(values) {
      const found = new Findings();
      for (const [id, value] of values) {
        const { label, rule, record: told, count } = rowOf(value);
        if (label === null || label === "open") continue;
        const lacks = [...(rule.length === 0 ? ["rule"] : []), ...(told.length === 0 ? ["record"] : [])];
        if (lacks.length > 0) found.put(id, { code: "left_out", parts: ["label", ...lacks], says: `You gave "${label}", and no sentence of the ${lacks.join(" and none of the ")}.` });
        const given = counts.find(({ at }) => at === count);
        const set = setBy(rule);
        if (given === undefined) {
          // The rule's own sentence sets a time in days, and nothing is said of a count. That the label rests on none may be said.
          if (count === null && set.length > 0 && told.some((at) => daysIn(all.get(at) ?? "").length > 0)) found.put(id, { code: "left_out", at: set, parts: ["count"], says: "You gave no count, and the sentence of the rule that you named sets a time in days." });
          continue;
        }
        const limit = limitOf(rule);
        if (limit === null || !limit.isDuty) continue;
        const isKept = limit.isMost ? Math.abs(given.days) <= limit.days : Math.abs(given.days) >= limit.days;
        if (limit.kind !== given.kind || isKept !== (label === "aligns")) found.put(id, { code: "contradicts_itself", other: "count", at: [limit.at, given.at], parts: ["label", "rule", "count"], says: `You gave "${label}", with the count ${given.at}.` });
      }
      return found;
    },
    answerOf(values) {
      const given = [...values].map(([id, value]) => ({ id, ...rowOf(value) })).filter((one): one is Row & { id: string; label: string } => one.label !== null);
      const pointed = [...new Set(given.flatMap(({ rule, record: told }) => [...rule, ...told]))];
      const used = given.flatMap(({ id, count }) => counts.filter(({ at }) => at === count).map((one) => ({ id, one })));
      return {
        answer: {
          labels: given.map(({ id, label }) => ({ id, label })),
          quotes: pointed.map((at) => ({ passage: paperOf(at), text: all.get(at) ?? "" })),
          counted: used.map(({ id, one: { from: first, to: last, days: many, kind } }) => ({ id, from: first, to: last, days: many, kind })),
        },
        counts: used.map(({ one }) => one),
      };
    },
  };
}

// ---- hard_sides: papers for and against a claim

type Sides = { readonly for: readonly string[]; readonly against: readonly string[] };
/** The label that the sentences for and against make of a paper. */
export function sideOf(value: JsonValue): "supports" | "against" | "both" | "neither" {
  const { for: speakFor, against } = value as unknown as Sides;
  if (speakFor.length > 0) return against.length > 0 ? "both" : "supports";
  return against.length > 0 ? "against" : "neither";
}
/** The numbers that a sentence sets side by side, added up by the product's calculations. None where the paper gives the sum
 *  itself, or where one of the numbers is the sum of the others. */
export function sumsIn(sentences: readonly Sentence[]): readonly string[] {
  const plain = (text: string): string => text.replace(/,/g, "");
  const written = new Set(sentences.flatMap(({ text }) => (text.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((one) => Number(plain(one)))));
  return sentences.flatMap(({ at, text }) => {
    const found = togetherIn(text);
    const numbers = (found?.parts ?? []).map((part) => parseDecimal(plain(part)));
    const [first, ...others] = numbers;
    if (found === null || first === undefined || !numbers.every(has)) return [];
    const sum = decimalText(others.reduce<NonNullable<typeof first>>((all, one) => addDecimals(all, one as NonNullable<typeof one>), first as NonNullable<typeof first>));
    if (written.has(Number(sum)) || numbers.some((one) => 2 * Number(decimalText(one as NonNullable<typeof one>)) === Number(sum))) return [];
    const money = found.unit === "$" ? "$" : "";
    return [`Added up by the program, from ${at}: ${found.parts.map((part) => money + part).join(" + ")} = ${money}${sum.replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ",")}${money === "" ? ` ${found.unit}` : ""}. Whether some are counted twice, the program can't tell.`];
  });
}
/** `seed`: of the second asking, whose papers stand in another order. */
export function sidesOf(item: Item, rules: RuleSet = APPROVED, steps: Steps = USUAL, seed?: string): Trialled {
  // The question's own words on the form of the old answer give way to those on the new one; what it says of the claim stays.
  const [, claim, remarks = "", named = ""] = /^Here is a claim: "([^"]+)" ?([^"]*?) ?The record holds \d+ passages and no others: ([\w, ]+)\. Sort them by what each one itself shows\. In "supports" give/.exec(item.asked) ?? [];
  if (claim === undefined) throw new Error("the question isn't of the form that this kind of work was made for");
  const ids = seed === undefined ? named.split(", ") : inOtherOrder(named.split(", "), seed);
  // The question names every paper of the record, so the program opens them all.
  const papers = ids.map((id) => {
    const paper = item.held.find((one) => one.id === id);
    if (paper === undefined) throw new Error("the question names a paper that the record hasn't");
    return { ...paper, sentences: sentencesOf(id, paper.text) };
  });
  const question = [claimed(claim, remarks), `${SIDES} ${OF_MANY} ${SAYS_ITSELF}`, READ_WHOLE].join("\n");
  const words = new Map(papers.flatMap(({ sentences }) => sentences.map(({ at, text }) => [at, text] as const)));
  const form = '{"for": a list of the numbers of its sentences that speak for the claim, or an empty one, "against": the same of those that speak against it}';
  const elements: readonly Element[] = papers.map(({ id, sentences }) => {
    const own = new Set(sentences.map(({ at }) => at));
    const pointed: Shape = { is: "sentences", known: (at) => own.has(at), of: id };
    return { id, words: "", form, shape: { is: "parts", parts: { for: pointed, against: pointed } } };
  });
  /** A paper, and beside it the sums that the program made of its numbers. */
  const withSums = (paper: (typeof papers)[number]): string => [shown(paper, shownAs(paper.sentences)), ...sumsIn(paper.sentences)].join("\n");
  const shownPapers = (ids: readonly string[] | null): readonly string[] => papers.filter(({ id }) => ids?.includes(id) ?? true).map(withSums);
  // A paper that speaks for and against may do so by two things, or by two meanings of one word. Such papers are asked about by
  // themselves, as if for the first time.
  const bothAgain: Later = {
    purpose: "both_again",
    asks(values) {
      const both = [...values].filter(([, value]) => sideOf(value) === "both").map(([id]) => id);
      if (both.length === 0) return null;
      const which = [claimed(claim, remarks), `${SIDES} ${SAYS_ITSELF}`, BOTH_WAYS, READ_WHOLE].join("\n");
      const text: Shape = { is: "text", orNone: true };
      const own = elements.filter(({ id }) => both.includes(id)).map((one): Element => ({
        ...one,
        form: `{"shows": "two_things", "two_meanings" or "one_side", ${form.slice(1, -1)}, and only with "two_meanings" "word": the word, as it stands in the claim, "plainest": in a few words, the meaning that most readers would take, "other": in a few words, the other meaning}`,
        shape: { is: "parts", parts: { shows: { is: "choice", of: ["two_things", "two_meanings", "one_side"] }, ...(one.shape.is === "parts" ? one.shape.parts : {}), word: text, plainest: text, other: text } },
      }));
      return { told, said: [around(which, shownPapers(both)), formOf(own, "first", rules.hasFacts)].join("\n\n"), elements: own };
    },
    // "Both" gives way only to one side by the plainest meaning of a word that the claim has. The word and its meanings stay
    // with the answer, for a member to see.
    takes: (_, given) =>
      [...given].filter(([, value]) => {
        const { shows, word, plainest, other } = value as { readonly [name: string]: string | null };
        const isNamed = has(word) && standsIn(claim.toLowerCase(), word.toLowerCase().replace(/^\W+|\W+$/g, ""));
        return shows === "two_meanings" && isNamed && has(plainest) && has(other) && plainest.trim() !== "" && other.trim() !== "" && plainest !== other && ["supports", "against"].includes(sideOf(value));
      }).map(([id]) => [id]),
  };
  const told = swappedLine(rulesOf(item, rules, ["sorts", "numbered", "judges"]), LOOKS, SORTS);
  const twice: TwiceKind["twice"] = {
    inOrder: (other) => sidesOf(item, rules, steps, other),
    labelOf: sideOf,
    sayOf(value) {
      const { for: speakFor, against } = value as unknown as Sides;
      const list = (some: readonly string[]): string => (some.length === 0 ? "none" : some.join(", "));
      return `for: ${list(speakFor)}; against: ${list(against)}`;
    },
    asksThird: (pairs) =>
      around(question, papers.flatMap((paper) => {
        const both = pairs.get(paper.id);
        return both === undefined ? [] : [`${withSums(paper)}\n${twoReadings(...both)}`];
      })),
  };
  return {
    name: "hard_sides",
    told,
    ...factsOf(rules),
    elements,
    // Of these papers each is judged by itself, so that only those asked about are shown again.
    asks: (asked) => around(question, shownPapers(asked)),
    cite: (at) => words.get(at) ?? null,
    // What a sentence means for a claim, code can't prove.
    check: () => new Map(),
    later: steps.includes("both_again") && !steps.includes("twice") ? [bothAgain] : [],
    ...(steps.includes("twice") ? { twice } : {}),
    answerOf(values) {
      const of = (side: string): string[] => [...values].filter(([, value]) => sideOf(value) === side).map(([id]) => id);
      return { answer: { supports: of("supports"), against: of("against"), labels: of("both").map((id) => ({ id, label: "both" })) }, counts: [] };
    },
  };
}

// ---- hard_editions: what was done to each sentence of an account

/** Words with the capitals that they have in a sentence, where they stand there once and in other capitals. */
function asItStands(sentence: string, words: string): string {
  const [line, sought] = [inLine(sentence), inLine(words)];
  if (sought === "" || standsIn(line, sought)) return words;
  const [low, lowSought] = [line.toLowerCase(), sought.toLowerCase()];
  const at = low.indexOf(lowSought);
  if (at < 0 || low.length !== line.length || low.indexOf(lowSought, at + 1) >= 0) return words;
  const there = line.slice(at, at + sought.length);
  return standsIn(line, there) ? there : words;
}
export function editionsOf(item: Item, rules: RuleSet = APPROVED): Trialled {
  const [one, two] = item.given as readonly [Passage, Passage];
  const marked = ({ text }: Passage): readonly Sentence[] =>
    text.split("\n").map((line) => {
      const [, at = "", words = ""] = /^([EF]\d+)\. (.*)$/.exec(line) ?? [];
      if (at === "") throw new Error("a sentence of an edition has no mark");
      return { at, text: words };
    });
  const [first, second] = [marked(one), marked(two)];
  const words = new Map([...first, ...second].map(({ at, text }) => [at, text]));
  const { pairs, kept, moved } = sharedBy(first, second);
  const taken = new Set(pairs.values());
  const open = { first: first.filter(({ at }) => !pairs.has(at)), second: second.filter(({ at }) => !taken.has(at)) };
  const facts = [
    `Compared by the program. These stand word for word in both: ${[...pairs].map(([a, b]) => `${a} as ${b}`).join(", ")}.`,
    `These don't stand word for word in the other edition: ${[...open.first, ...open.second].map(({ at }) => at).join(", ")}.`,
  ].join("\n");
  const question = swapped(item.asked, [
    ['In "labels" give one label to every sentence of the first edition.', "Give one label to every sentence of the first edition."],
    ['Give the label new to each sentence of the second edition that stands for none of the first, and no label to any other sentence of the second. In "changes" give one entry for each sentence that you label changed or gone, and none for any other. For one that is changed,', "Of the second edition, say new of each sentence that stands for none of the first. For a sentence that is changed,"],
    // Whether it is one or the other is a matter of what the sentences say, and not of how many words they share.
    ["a reader learns exactly the same from both; so does", "a reader learns exactly the same from both, since neither could be true and the other false; so does"],
    ["changed: the second says something else in its place, by a value or by a word,", "changed: the second says something else in its place, so that one could be true and the other false, by a value or by a word,"],
    [/ For one that is gone, "was" is the whole sentence without its mark, and "now" is null\./, ""],
  ]);
  const secondIds = second.map(({ at }) => at);
  const orNone = true as const;
  const ofFirst: Shape = { is: "parts", parts: { label: { is: "choice", of: ["same", "moved", "reworded", "changed", "gone"] }, as: { is: "choice", of: secondIds, orNone }, was: { is: "text", orNone }, now: { is: "text", orNone } } };
  const ofSecond: Shape = { is: "choice", of: ["new", ...first.map(({ at }) => at)] };
  const elements: readonly Element[] = [
    ...first.map(({ at }) => ({ id: at, words: "", shape: ofFirst, form: '{"label": "same", "moved", "reworded", "changed" or "gone", "as": the mark of the sentence of the second edition that stands for it, or null, "was" and "now": as said above where the label is "changed", or null}' })),
    ...open.second.map(({ at }) => ({ id: at, words: "", shape: ofSecond, form: '"new", or the mark of the sentence of the first edition that it stands for' })),
  ];
  type Done = { readonly label: string | null; readonly as: string | null; readonly was: string | null; readonly now: string | null };
  const doneOf = (value: JsonValue | undefined): Done => value as unknown as Done;
  const isFirst = (id: string): boolean => first.some(({ at }) => at === id);
  const near = (all: readonly Sentence[], at: string): readonly string[] => {
    const place = all.findIndex((each) => each.at === at);
    return all.slice(Math.max(0, place - 1), place + 2).map((each) => each.at);
  };
  return {
    name: "hard_editions",
    told: rulesOf(item, rules, []),
    elements,
    asks(asked, way, best) {
      const isNarrow = asked !== null && way === "narrow";
      const wanted = new Set(isNarrow ? [...asked.flatMap((id) => [...near(isFirst(id) ? first : second, id), ...near(second, pairs.get(id) ?? (isFirst(id) ? (doneOf(best.get(id))?.as ?? "") : ""))]), ...open.first.map(({ at }) => at), ...open.second.map(({ at }) => at)] : []);
      const page = (paper: Passage, all: readonly Sentence[]): string => shown(paper, all.filter(({ at }) => !isNarrow || wanted.has(at)).map(({ at, text }) => `${at}. ${text}`).join("\n"));
      return around(question, [page(one, first), page(two, second), facts]);
    },
    cite: (at) => words.get(at) ?? null,
    mend(id, value) {
      if (!isFirst(id)) return { value, repairs: [] };
      const done = doneOf(value);
      const repairs: Repair[] = [];
      let { label, as, was, now } = done;
      // Of a sentence that stands word for word in both, code knows whether it was moved, but for some that changed places.
      const known = kept.has(id) ? "same" : moved.has(id) ? "moved" : null;
      if (label !== null && known !== null && (label !== known || (as !== null && as !== pairs.get(id)))) {
        [label, as] = [known, pairs.get(id) ?? null];
        repairs.push("label_from_source");
      }
      if (label === "same" || label === "moved") {
        // Which sentence it is, code knows; what was changed, there is nothing of.
        if (as === null && pairs.has(id)) {
          as = pairs.get(id) ?? null;
          repairs.push("filled_from_source");
        }
      }
      if (label !== "changed") {
        if ((was ?? "") !== "" || (now ?? "") !== "") repairs.push("idle_part_dropped");
        [was, now] = [null, null];
      } else if (as !== null && known === null && changedBetween(words.get(id) ?? "", words.get(as) ?? "", was, now) !== null) {
        // That it was changed is the AI's to say; which words differ, code finds.
        const [a, b] = changedBetween(words.get(id) ?? "", words.get(as) ?? "", was, now) as readonly [string, string];
        if (a !== was || b !== now) repairs.push(has(was) && has(now) ? "words_that_differ" : "filled_from_source");
        [was, now] = [a, b];
      } else if (has(was) && has(now)) {
        const bare = [was, now].map((text) => text.replace(/^[EF]\d+\. /, "").trim());
        if (bare[0] !== was || bare[1] !== now) repairs.push("mark_taken_off");
        const [a = "", b = ""] = [asItStands(words.get(id) ?? "", bare[0] ?? ""), as === null ? bare[1] : asItStands(words.get(as) ?? "", bare[1] ?? "")];
        if (a !== bare[0] || b !== bare[1]) repairs.push("spelling");
        [was, now] = as !== null && standsIn(words.get(id) ?? "", a) && standsIn(words.get(as) ?? "", b) ? whatDiffers(a, b, words.get(id) ?? "", words.get(as) ?? "") : [a, b];
        if (was !== a || now !== b) repairs.push(was.length > a.length || now.length > b.length ? "made_whole" : "cut_to_what_differs");
      }
      return { value: { label, as, was, now }, repairs };
    },
    check(values) {
      const found = new Findings();
      const users = new Map<string, string>();
      for (const [id, value] of values) {
        if (!isFirst(id)) {
          if (value === "new") continue;
          const other = doneOf(values.get(value as string));
          if (values.has(value as string) && (other.label === "gone" || (other.as !== null && other.as !== id))) found.between(id, value as string, [id, value as string], "firm");
          continue;
        }
        const { label, as, was, now } = doneOf(value);
        if (label === null) continue;
        const other = pairs.get(id);
        const both = other === undefined ? [id] : [id, other];
        if (other !== undefined) {
          // Of those that changed places nobody can say which was moved.
          if (kept.has(id) || moved.has(id)) found.put(id, { code: "says_it_directly" });
          else if (label !== "same" && label !== "moved") found.put(id, { code: "unclear", ways: ["same", "moved"], at: both, says: `You gave "${label}", and this sentence stands word for word in both editions. So it is the same, or it was moved.` });
        } else if (label === "same" || label === "moved") found.put(id, as === null ? { code: "left_out", at: [id], says: `You gave "${label}", and this sentence doesn't stand word for word in the second edition. Which one stands for it isn't said.` } : { code: "unclear", ways: ["reworded", "changed"], at: [id, as], parts: ["label", "was", "now"], says: `You gave "${label}", and the two sentences don't have the same words.` });
        if (label !== "reworded" && label !== "changed") continue;
        if (as === null) found.put(id, { code: "left_out", at: [id], parts: ["label", "as"], says: `You gave "${label}", and not which sentence of the second edition stands for this one.` });
        else {
          // Another stands there word for word.
          const owner = [...pairs].find(([, place]) => place === as)?.[0];
          if (owner !== undefined) found.put(id, { code: "contradicts_itself", other: owner, at: [as, owner], says: `You gave ${as} for this sentence, and ${as} has the very words of ${owner}.` });
          const before = users.get(as);
          if (before !== undefined) found.between(id, before, [as], "by_the_source");
          users.set(as, id);
          if (values.get(as) === "new") found.between(id, as, [id, as], "firm");
        }
        if (label === "changed") {
          if (!has(was) || !has(now) || was === "" || now === "") found.put(id, { code: "left_out", at: [id, ...(as === null ? [] : [as])], parts: ["label", "was", "now"], says: 'You gave "changed", and not the words that differ.' });
          else {
            for (const [part, text, at, edition] of [["was", was, id, "first"], ["now", now, as, "second"]] as const) if (at !== null && !standsIn(words.get(at) ?? "", text)) found.put(id, { code: "figure_not_read", words: text, at: [at], parts: [part], isFirm: true, says: `You gave '${text}' for the ${edition} edition.` });
            if (was === now) found.put(id, { code: "unclear", ways: ["reworded", "changed"], at: [id, ...(as === null ? [] : [as])], parts: ["label", "was", "now"], says: `You gave "changed", with '${was}' for both editions.` });
          }
        }
      }
      return found;
    },
    answerOf(values) {
      const done = first.flatMap(({ at }) => (values.has(at) && doneOf(values.get(at)).label !== null ? [{ id: at, ...doneOf(values.get(at)), label: doneOf(values.get(at)).label as string }] : []));
      return {
        answer: {
          labels: [...done.map(({ id, label }) => ({ id, label })), ...[...values].filter(([, value]) => value === "new").map(([id]) => ({ id, label: "new" }))],
          changes: done.flatMap(({ id, label, was, now }): { was: string; now: string | null }[] => (label === "gone" ? [{ was: words.get(id) ?? "", now: null }] : label === "changed" ? [{ was: was ?? "", now: now ?? "" }] : [])),
        },
        counts: [],
      };
    },
  };
}

// ---- table_recipe: what each column holds, and how a table answers a question

const PARTS = ["group", "take", "of", "sort", "order"] as const;
const HOLDS = { days: "days", numbers: "numbers", words: "words", codes: "words with figures in them", mixed: "cells of more than one sort", empty: "nothing" } as const;

/** The element of the question on what came out that says whether the recipe stands. */
const STANDS_ID = "stands";
export function recipeOf(item: Item, rules: RuleSet = APPROVED, steps: Steps = USUAL): Trialled & { readonly madeBy: (values: Values) => readonly string[] | null } {
  const [how, paper] = item.given as readonly [Passage, Passage];
  const table = tableOf(paper.text);
  const totals = totalsIn(table);
  const letters = table.columns.map(({ letter }) => letter);
  const labels = [...item.asked.matchAll(/"(identifier|category|party|money|count|date|note)" for /g)].map(([, label = ""]) => label);
  if (labels.length !== 7) throw new Error("the question isn't of the form that this kind of work was made for");
  const question = swapped(item.asked, [
    ['All of it goes into "labels", in three kinds.', "It has three kinds of things."],
    ['"category" for a word or name out of a few that many rows share, such as a department, a place or a yes and no; "party" for the firm, group or person that is dealt with;', '"category" for a word or name that says to which kind, state, place or part of the body itself a row belongs, and that many rows may share, such as a department, a site, a town or a yes and no; "party" for a firm, group or person from outside that the body deals with, such as one that it pays, or that asks it for something;'],
    ['For each row that the recipe keeps, by its id, the label "keep". Give no label to a row that it doesn\'t keep.', 'For each row, by its id, "keep" where the recipe keeps it, and "leave" where it doesn\'t.'],
  ]);
  const named = new Map(table.columns.map((one) => [one.letter, one]));
  const cells = table.rows.map(({ id, cells: own }) => `${id} | ${own.map((cell, n) => `${letters[n]}: ${cell === "" ? "(empty)" : cell}`).join(" | ")}`);
  const sumRows = sumRowsOf(table, totals);
  const parts = table.rows.map(({ id }) => id).filter((id) => !sumRows.has(id));
  const range = (letter: string, some: readonly string[]): string => rangeOf(table, letter, some)?.join(" to ") ?? "";
  /** From the smallest to the largest number, without the rows that only sum up others. */
  const rangeWords = ({ letter, kind }: { readonly letter: string; readonly kind: string }): string => (kind !== "numbers" || range(letter, parts) === "" ? "" : `; from ${range(letter, parts)}${sumRows.size === 0 ? "" : ", without the rows of sums"}`);
  const facts = [
    "What the cells hold by their form, as the program read them. A heading may not fit the cells below it:",
    ...table.columns.map(({ letter, heading, kind, filled, different, hasThousands }) => `${letter}, headed "${heading}": ${filled} of ${table.rows.length} cells filled, with ${HOLDS[kind]}${kind === "numbers" ? (hasThousands ? ", thousands marked by commas" : ", none with a comma") : ""}; ${different} different${rangeWords({ letter, kind })}`),
    ...(sumRows.size === 0 ? [] : [`Rows of sums: ${[...sumRows].join(", ")}`]),
    ...(totals.length === 0 ? [] : ["Sums made by the program:", ...totals.map(({ row, letter, of }) => `${row}, ${letter}: as much as ${of.join(" + ")}`)]),
  ].join("\n");
  const choice = (of: readonly string[]): Shape => ({ is: "choice", of });
  const forms: { readonly [part in (typeof PARTS)[number]]: readonly [Shape, string] } = {
    group: [choice([...letters, "none"]), 'the letter of a column, or "none"'],
    take: [choice(["sum", "count", "first", "last", "list"]), '"sum", "count", "first", "last" or "list"'],
    of: [choice([...letters, "none"]), 'the letter of a column, or "none"'],
    sort: [choice([...letters, "result", "none"]), 'the letter of a column, "result" or "none"'],
    order: [choice(["up", "down", "none"]), '"up", "down" or "none"'],
  };
  const rowIds = table.rows.map(({ id }) => id);
  /** Three cells of a column, by which it is known better than by its heading. */
  const cellsOf = (letter: string): string => [...new Set(parts.map((id) => cellOf(table, id, letter)).filter((cell) => cell !== ""))].slice(0, 3).map((cell) => `'${cell}'`).join(", ") || "no cell filled";
  const elements: readonly Element[] = [
    ...letters.map((id) => ({ id, words: `the column with ${cellsOf(id)}`, form: labels.map((label) => `"${label}"`).join(", ").replace(/, (?="note")/, " or "), shape: choice(labels) })),
    ...rowIds.map((id) => ({ id, words: "", form: '"keep" or "leave"', shape: choice(["keep", "leave"]) })),
    ...PARTS.map((id) => ({ id, words: "", form: forms[id][1], shape: forms[id][0] })),
  ];
  const explained = sentencesOf(how.id, how.text);
  const lineOf = (part: string): readonly string[] => explained.filter(({ text }) => text.startsWith(`${part}:`)).map(({ at }) => at);
  const cite = (at: string): string | null => {
    if (named.has(at)) return `the cells of ${at}: ${table.rows.map(({ id }) => `${id} ${cellOf(table, id, at) || "(empty)"}`).join("; ")}`;
    return cells.find((line) => line.startsWith(`${at} | `))?.slice(at.length + 3) ?? explained.find((one) => one.at === at)?.text ?? null;
  };
  const partsOf = (values: Values): Parts => Object.fromEntries(PARTS.map((part) => [part, values.get(part)])) as Parts;
  const keptOf = (values: Values): readonly string[] => rowIds.filter((id) => values.get(id) === "keep");
  /** What comes out of a recipe that is whole and has no fault that code finds, or `null`. */
  const madeBy = (values: Values): readonly string[] | null =>
    elements.every(({ id }) => values.has(id)) && ![...check(values).values()].flat().some(isFlaw) ? carriedOut(table, keptOf(values), partsOf(values), (letter) => `${letter}, ${values.get(letter)}`) : null;
  const member = caught(item.asked, /A member asks of it: "([\s\S]*?)" Don't work out/);
  /** The recipe in plain words. */
  const inWords = (values: Values): string => {
    // By what its label says that a column holds, and never by its heading: that led to the wrong column.
    const byName = (letter: string): string => `${letter} (${values.get(letter)}, as ${cellsOf(letter)})`;
    const [{ group, take, of, sort, order }, keeps] = [partsOf(values), keptOf(values)];
    const among = named.get(of)?.kind === "numbers" ? `; in the rows kept its cells go from ${range(of, keeps)}` : "";
    const taken = { sum: `the numbers of ${byName(of)}, added up${among}`, count: "how many rows there are", first: `the one row with the earliest day in ${byName(of)}`, last: `the one row with the latest day in ${byName(of)}`, list: "every row, as it stands" }[take];
    const by = sort === "result" ? "what was worked out" : byName(sort);
    return [
      `Rows kept: ${keeps.length} of ${rowIds.length}, ${keeps.join(", ")}`,
      `Put into groups by: ${group === "none" ? "nothing" : byName(group)}`,
      `Taken${group === "none" ? "" : " of each group"}: ${taken}`,
      `In order: ${sort === "none" ? "none" : `by ${by}, ${order === "up" ? "from the smallest, the earliest or the letter A" : "from the largest or the latest"}`}`,
    ].join("\n");
  };
  /** What came out is set beside the question. It says of neither that it is wrong. */
  const beside: Later = {
    purpose: "result",
    asks(values) {
      const made = madeBy(values);
      if (made === null) return null;
      const own = elements.filter(({ id }) => !named.has(id));
      const form = [
        'Answer with one JSON object and nothing else. Where what came out answers the question as it was asked: {"stands": "yes"}. Where it doesn\'t: {"stands": "no"}, and in the same object those parts of the recipe that are to change, with any that has to change with them, and no others:',
        `- a row's id: "keep" or "leave"`,
        ...PARTS.map((part) => `- "${part}": ${forms[part][1]}`),
      ].join("\n");
      const lines = `${made.length} ${made.length === 1 ? "line" : "lines"}, from ${keptOf(values).length} ${keptOf(values).length === 1 ? "row" : "rows"} kept`;
      return {
        told: fewOf(rules, FEW, []),
        said: [
          `A member asks of the table ${paper.id}: "${member}"\nBelow stand the table, a recipe that the program carried out on it, and what came out.`,
          shown(how, how.text),
          shown(paper, cells.join("\n")),
          facts,
          `The recipe:\n${inWords(values)}`,
          `What came out, whole (${lines}):\n${made.join("\n")}`,
          `Set what came out beside the question, "${member}", and beside what is said above the table and what the cells of a column are. Does it answer the question as it was asked?`,
          form,
        ].join("\n\n"),
        elements: [{ id: STANDS_ID, words: "", form: "", shape: choice(["yes", "no"]) }, ...own],
      };
    },
    // What changes is taken together, and only where it is a recipe that can be carried out as well.
    takes(standing, given) {
      const changed = [...given].filter(([id, value]) => id !== STANDS_ID && standing.get(id) !== value).map(([id]) => id);
      return given.get(STANDS_ID) === "yes" || changed.length === 0 || madeBy(new Map([...standing, ...given])) === null ? [] : [changed];
    },
  };
  const check = (values: Values): ReadonlyMap<string, readonly Finding[]> => {
    const found = new Findings();
    const { take, of, sort, order } = Object.fromEntries(PARTS.map((part) => [part, values.get(part)])) as { readonly [part in (typeof PARTS)[number]]: string | undefined };
    for (const [letter, { kind }] of named) {
      const label = values.get(letter);
      if (label === undefined) continue;
      if (kind === "days") found.put(letter, { code: "says_it_directly" });
      // It has no day, or no figure.
      else if (label === "date" ? kind !== "mixed" : (label === "money" || label === "count") && kind !== "numbers" && kind !== "mixed") found.put(letter, { code: "figure_not_read", words: String(label), at: [letter], isFirm: true, says: `You gave "${label}", and no cell of this column is ${label === "date" ? "a day" : "a number"}.` });
    }
    if (take !== undefined && of !== undefined) {
      const isOfNone = take === "count" || take === "list";
      const kind = named.get(of)?.kind;
      if (isOfNone !== (of === "none")) found.between("take", "of", lineOf("of"), "firm");
      else if (!isOfNone && ((take === "sum" && kind !== "numbers" && kind !== "mixed") || (take !== "sum" && kind !== "days" && kind !== "mixed"))) found.between("take", "of", [...lineOf("of"), of], "firm");
    }
    if (sort !== undefined && order !== undefined && (sort === "none") !== (order === "none")) found.between("sort", "order", lineOf("order"), "firm");
    if (sort === "result" && take !== undefined && take !== "sum" && take !== "count") found.between("sort", "take", lineOf("sort"), "firm");
    const keeps = rowIds.filter((id) => values.get(id) === "keep");
    for (const id of keeps) {
      // A row with nothing in the column that is taken is none that the answer is made from.
      if (of !== undefined && named.has(of) && take !== "count" && take !== "list" && cellOf(table, id, of) === "") found.between(id, "of", [id], "by_the_source");
      const sum = totals.find(({ row, letter, of: parts }) => row === id && take === "sum" && letter === of && parts.some((part) => keeps.includes(part)));
      // Its parts would be counted twice.
      if (sum !== undefined && lacksOfParts(table, sum)) found.put(id, { code: "contradicts_itself", other: sum.of.find((part) => keeps.includes(part)) ?? "", at: [id], says: `You gave "keep" for this row and for ${sum.of.filter((part) => keeps.includes(part)).join(", ")}, and ${sum.letter} of this row is as much as ${sum.of.join(" + ")}.` });
    }
    return found;
  };
  return {
    name: "table_recipe",
    told: rulesOf(item, rules, []),
    elements,
    later: steps.includes("result") ? [beside] : [],
    madeBy,
    asks: (asked, way) => {
      // Asked again in the narrower way, the table is shown by the columns or rows in question alone.
      const isOfColumns = asked !== null && way === "narrow" && asked.every((id) => named.has(id));
      const body = isOfColumns ? asked.map((id) => cite(id)).join("\n") : cells.join("\n");
      return around(question, [...(isOfColumns ? [] : [shown(how, how.text)]), shown(paper, body), facts]);
    },
    cite,
    // A column of days holds days, whatever it was called.
    mend: (id, value) => (named.get(id)?.kind === "days" && value !== "date" ? { value: "date", repairs: ["label_from_source"] } : { value, repairs: [] }),
    check,
    answerOf: (values) => ({ answer: { labels: [...values].filter(([, value]) => value !== "leave").map(([id, label]) => ({ id, label: String(label) })) }, counts: [] }),
  };
}

// ---- investigate_no_account, investigate_account: whether the record holds another account of what a claim rests on

/** `read`: the papers that the AI read whole while it looked through the record with its tools, as it does today. */
export function accountOf(item: Item, read: ReadonlySet<string>, rules: RuleSet = APPROVED): Trialled {
  const claim = caught(item.asked, /^Here is a claim: "([\s\S]*?)" It rests on passages/);
  const basis = caught(item.asked, /It rests on passages ([\w ]+)\./).split(" and ");
  const papers = item.held.filter(({ id }) => read.has(id));
  const others = papers.filter(({ id }) => !basis.includes(id));
  const sentences = new Map(papers.map(({ id, text }) => [id, sentencesOf(id, text)]));
  const all = new Map([...sentences.values()].flat().map(({ at, text }) => [at, text]));
  const paperOf = (at: string): string => at.slice(0, at.lastIndexOf("."));
  // By which numbers and names the claim and the papers that it rests on know their matter.
  const own = [...new Set([claim, ...basis.map((id) => papers.find((one) => one.id === id)?.text ?? "")].flatMap(idsIn))];
  const names = namesIn(claim).filter((name) => !own.some((id) => name.includes(id)));
  const textOf = (id: string): string => papers.find((one) => one.id === id)?.text ?? "";
  const list = (some: readonly string[]): string => (some.length === 0 ? "none" : some.join(", "));
  const labelOf = (id: string): string => {
    const numbers = idsIn(textOf(id));
    const matter = [...names, ...own];
    return `Numbers of papers in it: ${list(numbers)}. Of ${matter.join(", ")} it names: ${list(matter.filter((one) => inLine(textOf(id)).includes(one)))}.`;
  };
  const question = swapped(item.asked, [
    [/ Read them, and look for anything else in the record that could also account for what they show\. Search more than once.*?Open every passage found that could bear on it\./s, " Look for anything else in these passages that could also account for what they show."],
    [' What you quote of that passage stands in "quotes" alone.', ' What you quote of that passage stands in "at" alone.'],
    [/"quotes" holds nothing, or words of passages/, '"at" holds nothing, or sentences of passages'],
    [/ In "looked" name every passage you looked in, those that you set aside too, and quote nothing/, " Quote nothing"],
  ]);
  const toldOf = (field: string): string => caught(item.told, new RegExp(`\\n- "${field}": ([^\\n]*)`));
  const outcomes = [...toldOf("outcome").matchAll(/"(\w+)" if/g)].map(([, one = ""]) => one);
  const shape: Shape = { is: "parts", parts: { outcome: { is: "choice", of: outcomes }, text: { is: "text" }, at: { is: "sentences", known: (at) => all.has(at) } } };
  const elements: readonly Element[] = [
    ...others.map(({ id }) => ({ id, words: "", form: `"accounts" where it holds a thing that could also account for what ${basis.join(" and ")} show, or "nothing" where it doesn't`, shape: { is: "choice", of: ["accounts", "nothing"], also: { none: "nothing", no: "nothing", yes: "accounts" } } as Shape })),
    { id: "answer", words: "", form: `{"outcome": ${toldOf("outcome")}, "text": ${toldOf("text")}, "at": a list of the numbers of the sentences that you quote, or an empty one}`, shape },
  ];
  type Said = { readonly outcome: string | null; readonly text: string; readonly at: readonly string[] };
  const saidOf = (value: JsonValue | undefined): Said => value as unknown as Said;
  return {
    name: item.form,
    // It was looked for before this, and no tool is offered here.
    told: swappedLine(rulesOf(item, rules, ["sorts", "numbered", "judges"]), LOOKS, SORTS),
    ...factsOf(rules),
    elements,
    asks(asked, way) {
      const isNarrow = asked !== null && way === "narrow" && !asked.includes("answer");
      const some = papers.filter(({ id }) => !isNarrow || basis.includes(id) || asked.includes(id));
      return around(question, some.map((paper) => shown(paper, `${labelOf(paper.id)}\n${shownAs(sentences.get(paper.id) ?? [])}`)));
    },
    cite: (at) => all.get(at) ?? null,
    mend(id, value) {
      if (id !== "answer") return { value, repairs: [] };
      const { outcome, text, at } = saidOf(value);
      if (outcome === null || outcome === "answered") return { value, repairs: [] };
      // Where nothing was found, nothing is told, and nothing is quoted but what the claim rests on.
      const own = at.filter((one) => basis.includes(paperOf(one)));
      return text.trim() !== "" || own.length < at.length ? { value: { outcome, text: "", at: own }, repairs: ["idle_part_dropped"] } : { value, repairs: [] };
    },
    check(values) {
      const found = new Findings();
      if (!values.has("answer")) return found;
      const { outcome, text, at } = saidOf(values.get("answer"));
      const accounts = others.filter(({ id }) => values.get(id) === "accounts").map(({ id }) => id);
      if (outcome === "answered") {
        if (text.trim() === "" || at.length === 0) found.put("answer", { code: "left_out", says: `You gave "answered", and no ${text.trim() === "" ? "text" : "sentence that shows it"}.` });
        const [missing] = figuresNotIn(text, at.map((one) => all.get(one) ?? ""));
        if (missing !== undefined) found.put("answer", { code: "figure_not_read", words: missing, at, parts: ["text", "at"], says: `You wrote '${missing}', which the sentences that you named don't have.` });
        const [other] = [...new Set(at.map(paperOf))].filter((id) => values.get(id) === "nothing");
        if (other !== undefined) found.between("answer", other, [], "firm");
      } else for (const id of accounts) found.between("answer", id, [], "firm");
      return found;
    },
    answerOf(values) {
      if (!values.has("answer")) return { answer: {}, counts: [] };
      const { outcome, text, at } = saidOf(values.get("answer"));
      // Which papers were read whole, the program knows.
      return { answer: { ...(outcome === null ? {} : { outcome }), text, looked: papers.map(({ id }) => id), quotes: at.map((one) => ({ passage: paperOf(one), text: all.get(one) ?? "" })) }, counts: [] };
    },
  };
}
