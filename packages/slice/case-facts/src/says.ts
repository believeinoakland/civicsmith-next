// What Civicsmith says of a rule and an act, whole: the one place where an outcome is worded. Every word here stands
// inside signed bytes, so it is versioned with the case's format.

import type { Figure } from "@civicsmith/found-calc";
import {
  type AskedNothing,
  type DayFrom,
  type ListPart,
  type Missing,
  type NotReadCode,
  type RuleList,
  type RuleQuestion,
  type Saying,
  type Stated,
  sayings,
  type ValueRead,
  type Worked,
} from "@civicsmith/found-rule-questions";
import type { ActSaid } from "../contract.ts";
import { grouped, moneyWords } from "./money-words.ts";

// Every mark that is drawn as a double quotation mark or can be taken for one; the single ones, of which two together
// are drawn as a double; and what may stand between two unseen. They are listed and not asked of the runtime by property,
// since they shape signed words. A blank and a line break are no such thing: two single marks with one between are two.
const DOUBLE = '"“”„‟«»＂″‴‶‷⁗ʺˮ˝˵˶״〃❝❞❠〝〞〟⹂🙶🙷🙸';
const SINGLE = "'‘’‚‛‹›′‵ʹʻʼʽʾʿˈˊˋ˴\u{374}\u{384}՚՝׳ߴߵ\u{1fbd}\u{1fbf}\u{1fef}\u{1ffd}\u{1ffe}Ꞌꞌ❛❜❟❮❯＇｀`´";
const BETWEEN = `[${[
  "\\u{0}-\\u{8}\\u{e}-\\u{1f}\\u{7f}-\\u{84}\\u{86}-\\u{9f}\\u{ad}\\u{34f}\\u{61c}\\u{17b4}\\u{17b5}\\u{180b}-\\u{180f}",
  "\\u{200b}-\\u{200f}\\u{202a}-\\u{202e}\\u{2060}-\\u{206f}\\u{fe00}-\\u{fe0f}\\u{feff}\\u{fff0}-\\u{fffb}",
  "\\u{1bca0}-\\u{1bca3}\\u{1d173}-\\u{1d17a}\\u{e0000}-\\u{e0fff}",
].join("")}]*`;
const MORE = `(?:${BETWEEN}[${DOUBLE}${SINGLE}])`;
const QUOTATION = new RegExp(`[${DOUBLE}]${MORE}*|[${SINGLE}]${MORE}+`, "gu");

/** Words of somebody else's, in quotation marks that nothing in them can end. */
const quoted = (words: string): string =>
  `“${words
    .replace(QUOTATION, "'")
    .replace(/[\s\u0085]+/gu, " ")
    .trim()}”`;

const MONTHS = "January February March April May June July August September October November December".split(" ");
function dayWords(day: string): string {
  const [year = "", month = "", date = ""] = day.split("-");
  return `${Number(date)} ${MONTHS[Number(month) - 1]} ${year}`;
}
const joined = (all: readonly string[], last: "and" | "or"): string =>
  all.length < 2 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} ${last} ${all.at(-1)}`;
const daysWords = (days: readonly string[]): string => joined(days.map(dayWords), "and");

/** An amount as a reader writes it: "$72,000", "£72,000", "5%", "40 acres". */
function amount(signed: string, { unit, currency }: Figure): string {
  const plain = `${signed.startsWith("-") ? "-" : ""}${grouped(signed.replace("-", ""))}`;
  const amounts = currency === undefined ? plain : moneyWords(signed, currency);
  return `${amounts}${unit === undefined ? "" : unit === "percent" ? "%" : ` ${unit}`}`;
}
// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
function figureWords(figure: Figure): string {
  if (figure.precision === "range") {
    const range = `${amount(figure.low, figure)} to ${amount(figure.high, figure)}`;
    return figure.approximate === true ? `about ${range}` : range;
  }
  const one = amount(`${figure.sign === "-" ? "-" : ""}${figure.value}`, figure);
  return { exact: one, rounded: `${one}, rounded`, approximate: `about ${one}` }[figure.precision];
}

function valueWords(value: ValueRead): string {
  if ("figure" in value) return figureWords(value.figure);
  if ("day" in value) return dayWords(value.day);
  if ("words" in value) return quoted(value.words);
  const { inFavor, against, outOf } = value.votes;
  return `${inFavor} in favor and ${against} against, of ${outOf}`;
}

const begun = (sentence: string): string => `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}`;

/** A question's sentence with its blanks filled; or, where nothing was read for one of them, the question and how it
 *  reads. */
function questionSaid(question: RuleQuestion, { says, blanks }: Saying): string {
  const { value, limit, day, than, record, missing } = blanks;
  const fills: Readonly<Record<string, string | null>> = {
    value: value === null ? null : valueWords(value),
    limit: limit === null ? null : figureWords(limit),
    day: day === null ? null : dayWords(day),
    than: than === null ? null : dayWords(than),
    record,
    missing: missing.length === 0 ? null : daysWords(missing),
  };
  let lacks = false;
  const said = says.replace(/\{\{([a-z]+)\}\}/g, (_, name: string) => {
    const fill = fills[name] ?? null;
    if (fill === null) lacks = true;
    return fill ?? "";
  });
  if (!lacks) return begun(said);
  const { notKnown, no } = question.says;
  const reads =
    says === notKnown ? "The evidence can't tell." : says === no ? "The evidence shows that it isn't so." : null;
  return `${question.asks} ${reads ?? "The evidence shows that it is so."}`;
}

/** That a no rests on a paper that an office handed to the team: the team's word, which Civicsmith didn't find itself. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
const handedSaid = ({ calls, from, on }: Worked["reads"][number]["handed"][number]): string =>
  `This rests on a paper that the team says it was given, and that Civicsmith didn't fetch from the office itself: ${calls}, given by ${quoted(from)} on ${dayWords(on)}. One member says so, and another has looked at the paper and agrees.`;

/** The questions whose days a day is counted from. */
function countedFrom(from: DayFrom): readonly string[] {
  if (from.the === "question") return [from.question];
  if (from.the === "either") return from.of.flatMap(countedFrom);
  return from.the === "deadline" ? countedFrom(from.from) : from.the === "before" ? countedFrom(from.of) : [];
}

/** The reasons that no document for the question itself would take away. */
const TOLD_APART: ReadonlySet<NotReadCode> = new Set([
  "act_undated",
  "shown_both_ways",
  "against_unknown",
  "same_day",
  "calendar_unsettled",
  "judgment",
  "left_open",
  "words_unknown",
] as const);

/** The reasons why a day that was read isn't known to stand as its question asks. */
const OWN_TEST: ReadonlySet<NotReadCode> = new Set([
  "act_undated",
  "against_unknown",
  "same_day",
  "calendar_unsettled",
] as const);

/** What would tell it: that a document was brought which doesn't tell it surely, and, of the kinds that weren't, what is
 *  needed. */
function toTell(calls: readonly string[], brought: readonly string[]): readonly string[] {
  const needed = calls.filter((one) => !brought.includes(one));
  return [
    ...(brought.length > 0 ? [`Brought, without telling it surely: ${joined(brought, "and")}.`] : []),
    ...(needed.length > 0 ? [`Needed to tell: ${joined(needed, "or")}.`] : []),
  ];
}

/** That what would answer a question is held, in words that nothing is read from. */
const unreadWords = ({ asks }: RuleQuestion): string =>
  `A sentence that would answer this holds words that can't be read surely: ${asks}`;

/** Why the day that a question is held against isn't known: a document for the question itself wouldn't tell it. */
function dayNeeded(list: RuleList, { reads }: Worked, { takes }: RuleQuestion): readonly string[] {
  const absence = "absence" in takes ? takes.absence : null;
  const from = [
    ...("test" in takes && takes.test !== null ? [takes.test.than] : []),
    ...(absence ? [absence.from] : []),
  ];
  const said = [...new Set(from.flatMap(countedFrom))].flatMap((key) => {
    const question = list.questions.find((one) => one.question === key);
    const read = reads.find((one) => one.question === key);
    if (question === undefined || read === undefined) return [];
    const days = new Set(read.shown.map(({ day }) => day));
    if (days.size > 1) return [`The day that this is held against is given in two ways: ${question.asks}`];
    // A day that a document gives is known, whether or not it stands as its own question asks.
    const why = question.takes.kind === "day" ? read.why.filter((code) => !OWN_TEST.has(code)) : read.why;
    if (why.length === 0) return [];
    const said = `The day that this is held against isn't known: ${question.asks}`;
    if (why.includes("words_unknown")) return [said, unreadWords(question)];
    // What was laid for it answers but for something else, so none of its documents is what lacks.
    if (why.every((code) => TOLD_APART.has(code))) return [said];
    return [[said, ...toTell([...new Set(question.settledBy.map((one) => one.calls))], read.brought)].join(" ")];
  });
  return said.length > 0 ? said : ["The day that this is held against can be counted in more ways than one."];
}

/** What is said of such a reason where it has a sentence of its own. */
const NO_DOCUMENT_FOR: Partial<Record<NotReadCode, string>> = {
  same_day: "The two days are one, and which came first isn't known.",
  calendar_unsettled: "The calendar doesn't settle the days to be counted.",
};

/** What it would take to tell, for one thing missing; none where its question has said it. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
function neededWords(list: RuleList, worked: Worked, { needs, why, days, calls }: Missing): readonly string[] {
  const act = why.includes("act_undated")
    ? ["Needed to tell: the day of the act, in words that can be read surely."]
    : [];
  if (typeof needs === "string" || "law" in needs) {
    if (act.length > 0) return act;
    if (needs === "in_force") return ["Whether the rule was in force on the day of the act isn't known."];
    if (needs === "binds") return ["Whether the rule binds the office isn't known."];
    if (needs === "overridden") return ["Whether another rule took the place of this one that day isn't known."];
    const law = list.laws.find((one) => one.law === needs.law);
    return [`Whether ${law?.citation ?? needs.law} was in force on the day of the act isn't known.`];
  }
  const question = list.questions.find((one) => one.question === needs.question);
  if (question === undefined) return act;
  const absence = "absence" in question.takes ? question.takes.absence : null;
  const wanting = why.some((code) => !TOLD_APART.has(code));
  return [
    ...act,
    // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
    ...(why.includes("shown_both_ways")
      ? [`The evidence answers this in two ways, which lead to different outcomes: ${question.asks}`]
      : []),
    ...(why.includes("against_unknown") ? dayNeeded(list, worked, question) : []),
    ...(why.includes("words_unknown") ? [unreadWords(question)] : []),
    ...why.flatMap((code) => NO_DOCUMENT_FOR[code] ?? []),
    // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
    ...(!wanting
      ? []
      : days.length > 0 && absence !== null
        ? [`Needed to tell: ${absence.each.calls} of ${daysWords(days)}.`]
        : toTell(calls, worked.reads.find((one) => one.question === question.question)?.brought ?? [])),
  ];
}

function nothingAsked(list: RuleList, because: AskedNothing): string {
  if (because === "not_in_force") return "The rule was not in force on the day of the act.";
  if (because === "not_bound") return "The rule doesn't bind the office.";
  if (because === "not_covered") return "The act isn't one that the rule covers.";
  const words = list.excepted.find((one) => one.exception === because.excepted)?.quotes.map((one) => one.words) ?? [];
  return `An exception holds: ${joined(words.map(quoted), "and")}.`;
}

/** What leads to the outcome besides the sentences of the questions. */
function reasons(list: RuleList, worked: Worked): readonly (string | null)[] {
  const { states } = worked;
  switch (states.is) {
    case "undetermined":
      return states.missing.flatMap((one) => neededWords(list, worked, one));
    case "asked_nothing":
      return states.because.map((one) => nothingAsked(list, one));
    case "no_measure":
      return states.judgments.map(({ days }) =>
        days === null ? null : `Counted from the one day to the other: ${days} ${days === 1 ? "day" : "days"}.`,
      );
    default:
      return [];
  }
}

// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
const OUTCOMES: Readonly<Record<Stated["is"], string>> = {
  followed: "The rule was followed.",
  not_followed: "The rule was not followed.",
  asked_nothing: "The rule asked nothing of this act.",
  undetermined: "The evidence can't tell whether the rule was followed.",
  no_measure: "The rule's words give nothing to measure this by, so whether it was followed isn't stated.",
};

/** How the act compares with a rule that doesn't bind the office, or of which that isn't known. */
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
const COMPARED = {
  as_it_asks: "Compared with what the rule asks, the act was as it asks.",
  not_as_it_asks:
    "Compared with what the rule asks, the act was not as it asks. That is a comparison, and not that the office had to follow the rule.",
} as const;

/** A sentence on how the act came out, on the part of the rule that the list asks about. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
const onPart = (part: ListPart | null, sentence: string): string =>
  part === null ? sentence : `On ${part.speaksOf}: ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
const looked = (part: ListPart | null): string =>
  part === null ? "This speaks of all that the rule asks." : `Not looked at: ${part.notLookedAt.join("; ")}.`;

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:xkhh58 — Neutral on policy: Civicsmith's words take no position and never characterize a person or office
export function civicsmithSays(list: RuleList, worked: Worked, act: ActSaid): string {
  if (worked.list !== list.list || worked.version !== list.version)
    throw new TypeError("the outcome was worked out by another list or version");
  const { states } = worked;
  const asked = new Map(list.questions.map((one) => [one.question, one]));
  const said = [
    `The act, in the team's words: ${quoted(act.what)}. The office, in the team's words: ${quoted(act.office)}.`,
    ...sayings(list, worked).map((one) => {
      const question = asked.get(one.question);
      if (question === undefined) return null;
      // Each way that a keeper's writing shows is a no. It stands with that sentence, so no letter can cut it out, and each
      // question that rests on one paper says so.
      const read =
        one.says === question.says.no ? worked.reads.find((its) => its.question === one.question) : undefined;
      return [questionSaid(question, one), ...(read?.handed ?? []).map(handedSaid)].join(" ");
    }),
    ...states.bothWays.map(
      (key) => `The evidence answers this in two ways, and the outcome is the same by each: ${asked.get(key)?.asks}`,
    ),
    ...reasons(list, worked),
    states.compares === null ? null : onPart(list.part, COMPARED[states.compares]),
    // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
    ...act.reaches.map(({ record, to }) => `Looked through: ${record}, whose days are known up to ${dayWords(to)}.`),
    act.leftOut === 0
      ? null
      : `The team left out ${act.leftOut} ${act.leftOut === 1 ? "document" : "documents"} as being about another act.`,
    onPart(list.part, OUTCOMES[states.is]),
    looked(list.part),
  ];
  return [...new Set(said.filter((one) => one !== null))].join(" ");
}
