// What was done, beside what a rule asks. The AI says of each point how the two stand and names every sentence that this rests
// on; the program counts the days, shows those counts, and holds the answer to them. The words are those that were tried
// (items 1312 to 1332), but for the lines on which sentences to give: the form that was tried asked for one of each side, and
// where an exception decides, two facts are needed (item 1334). A change of a word is a change of `VERSION`.

import {
  type Element,
  formOf,
  inLine,
  type Job,
  type JsonValue,
  type Later,
  type Shape,
} from "@civicsmith/found-ai-exchange";
import type { DayKind, DaysCounted, Document, Handed, Made, RuleBesideRecord, Stands } from "../contract.ts";
import { countsOtherwise, type DayLimit, dayLimitIn, setsDays } from "./day-limit.ts";
import { daysIn } from "./days.ts";
import { aiWords, Findings, faultsOf, listIn, textIn } from "./found.ts";
import { around, beyond, laidOut, lengthOf, type Paper, shownPaper, withPointing } from "./laid.ts";
import { listed } from "./names.ts";
import { type Near, nearestTo, stemsOf, withLeads } from "./nearest.ts";

const VERSION = "1";

const LABELS: readonly Stands[] = ["aligns", "diverges", "open"];
const SET_BESIDE = "Set the one beside the other, for a member to go on from: this is a comparison and no finding.";
/** Told in place of all the pages, where points left open are asked about by themselves. */
const NEAREST_SHOWN =
  "Of the rule and of what was done, the program shows the sentences that are nearest to these rows by their words.";
const ONE_LABEL =
  "Give each row one label. aligns: the record shows that what was done agrees with what the rule asks on this, and so too where the rule makes an exception, or lets its limit go, for just such a case as the record shows. diverges: the record shows that what was done differs from what the rule asks on this, and nothing in the rule excepts it. open: the record doesn't tell what was done on this.";
/** Not as tried: "give two sentences. One, in "rule", is the sentence of the rule that settles it, or the exception ... The
 *  other, in "record", is the sentence of the record that shows what was done". */
const SENTENCES =
  'For each row that isn\'t open give every sentence that its label rests on. In "rule" give each sentence of the rule that settles it, and the exception where it is that which settles it, with the time or the condition in it; of a sentence that runs over to the next page, the part that has the time or the condition is enough. In "record" give each sentence of the record that shows what was done, with its day where a day matters; where an exception settles it, give also each that shows that the case is one of the exception. Give nothing for a row that is open.';
const COUNTED =
  'Count no days yourself: the program has counted them. In "count" give, for each row whose label rests on how many days lie between two days, a count that shows it. Where the rule says days alone, they are calendar days.';
const FORM = `{"label": "aligns", "diverges" or "open", "rule": a list of the numbers of the rule's sentences, or an empty one, "record": the same of the record's, "count": the number of a count, or "none"}`;

/** So many sentences of the rule, and of the record, are shown beside a point that is asked by itself. Of 116 points whose
 *  sentences are known the right one of the rule was among them for 109, and that of the record always. */
const NEAREST = 24;

type Count = DaysCounted & { readonly at: string };
const lineOfCount = ({ from, to, days, kind }: Count): string => `from ${from} to ${to}: ${days} ${kind} days`;
type Row = {
  readonly label: string | null;
  readonly rule: readonly string[];
  readonly record: readonly string[];
  readonly count: string | null;
};
const rowOf = (value: JsonValue): Row => ({
  ...{ label: textIn(value, "label"), rule: listIn(value, "rule"), record: listIn(value, "record") },
  count: textIn(value, "count"),
});
/** Whether a label says how the two stand, which it can only by a sentence of each. */
const isSaid = (label: string | null): boolean => label === "aligns" || label === "diverges";
const unique = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;

export function ruleBesideRecord(
  { rules, digest }: Handed,
  input: {
    readonly rule: readonly Document[];
    readonly record: readonly Document[];
    readonly points: readonly { readonly id: string; readonly words: string }[];
    readonly countDays: (from: string, to: string, kind: DayKind) => number | null;
    readonly holidays: readonly string[] | null;
  },
): Made<RuleBesideRecord> {
  if (!unique(input.points.map(({ id }) => id))) throw new Error("two points have one id");
  const points = input.points.map(({ id, words }, n) => ({ ...{ id, at: n + 1 }, words: inLine(words) }));
  const holidays = input.holidays?.map(inLine) ?? null;
  const tooMany = beyond("points", points.length);
  if (tooMany !== null) return tooMany;
  const laid = laidOut([...input.rule, ...input.record], [...points.map(({ words }) => words), ...(holidays ?? [])]);
  if (!laid.ok) return laid;
  const { papers, quoteOf } = laid;
  const numbered = papers.map((paper, n) => ({ ...paper, at: n + 1, isRecord: n >= input.rule.length }));
  const withWords = numbered.filter(({ sentences }) => sentences.length > 0);
  const [pages, record] = [withWords.filter((one) => !one.isRecord), withWords.filter((one) => one.isRecord)];
  const ofRecord = new Set(record.flatMap(({ sentences }) => sentences.map(({ at }) => at)));
  const isRecord = (at: string): boolean => ofRecord.has(at);

  // Every two days that the record tells of are counted: which of them matter is the AI's to say.
  const tellingOf = new Map<string, Set<string>>();
  for (const { at, line } of record.flatMap(({ sentences }) => sentences))
    for (const { day } of daysIn(line)) tellingOf.set(day, (tellingOf.get(day) ?? new Set()).add(at));
  const days = [...tellingOf.keys()].sort();
  const isOfBusiness =
    holidays !== null &&
    withWords.some(({ sentences }) => sentences.some(({ line }) => /\b(?:business|working) days?\b/i.test(line)));
  const kinds: readonly DayKind[] = isOfBusiness ? ["calendar", "business"] : ["calendar"];
  const tooManyDays = beyond("counts", ((days.length * (days.length - 1)) / 2) * kinds.length);
  if (tooManyDays !== null) return tooManyDays;
  const counts: readonly Count[] = days
    .flatMap((from, n) => days.slice(n + 1).flatMap((to) => kinds.map((kind) => ({ from, to, kind }))))
    .flatMap((one) => {
      const many = input.countDays(one.from, one.to, one.kind);
      return many === null ? [] : [{ ...one, days: many }];
    })
    .map((one, n) => ({ ...one, at: `D${n + 1}` }));
  const countLines = counts.map((one) => `${one.at} ${lineOfCount(one)}`);
  const isTooLong = beyond("text", laid.length + lengthOf(countLines));
  if (isTooLong !== null) return isTooLong;
  const countAt = new Map(counts.map((one) => [one.at, one] as const));

  /** What is asked, of all points or of those left open. */
  const questionOf = (which: string, isOpenAgain: boolean): string =>
    [
      `${which} one thing on which a rule lays something down.`,
      `The rule stands in ${listed(
        "P",
        pages.map(({ at }) => at),
      )}. What was done stands in ${listed(
        "P",
        record.map(({ at }) => at),
      )}.`,
      ...[SET_BESIDE, ...(isOpenAgain ? [NEAREST_SHOWN] : []), ONE_LABEL, SENTENCES, COUNTED],
      ...(counts.some(({ kind }) => kind === "business") && holidays !== null && holidays.length > 0
        ? [`For business days, these are the holidays: ${holidays.join(", ")}.`]
        : []),
    ].join(" ");
  // A point without a word can't be asked about, nor any where there is no rule or no record to read.
  const asked = pages.length === 0 || record.length === 0 ? [] : points.filter(({ words }) => words !== "");
  const question = questionOf(
    asked.length === 1
      ? `R${asked[0]?.at} names`
      : `Each of ${listed(
          "R",
          asked.map(({ at }) => at),
        )} names`,
    false,
  );
  const known = (at: string): boolean => quoteOf(at) !== null;
  const shape: Shape = {
    is: "parts",
    parts: {
      label: { is: "choice", of: LABELS },
      rule: { is: "sentences", known },
      record: { is: "sentences", known },
      count: { is: "choice", of: [...countAt.keys(), "none"], orNone: true },
    },
  };
  const elements = asked.map(({ at, words }): Element => ({ id: `R${at}`, words, form: FORM, shape }));

  const setting = new Set(
    pages.flatMap(({ sentences }) => sentences.filter(({ line }) => setsDays(line)).map(({ at }) => at)),
  );
  /** The sentences of the rule, among these, that set a time in days. */
  const setBy = (rule: readonly string[]): readonly string[] => rule.filter((at) => setting.has(at));
  /** Whether the rule itself says somewhere which days "days" are. */
  const isOtherwise = pages.some(({ sentences }) => sentences.some(({ line }) => countsOtherwise(line)));
  /** The one limit in days that the rule's sentences set, or `null`, also where it isn't sure which days it counts. */
  const limitOf = (rule: readonly string[]): (DayLimit & { readonly at: string }) | null => {
    const [at, other] = setBy(rule);
    const line = at === undefined || other !== undefined ? null : laid.lineOf(at);
    const limit = line === null ? null : dayLimitIn(line);
    if (at === undefined || line === null || limit === null) return null;
    const isUnsure = isOtherwise && limit.kind === "calendar" && !/\b(?:calendar|consecutive) days?\b/i.test(line);
    return isUnsure ? null : { at, ...limit };
  };

  /** Whether a label goes against its count, by the one time that the rule's sentences set, and whether that is a flaw: another
   *  sentence of the rule, or the end of this one, may be the exception that the label rests on. */
  const clashOf = ({ label, rule, count }: Row): { readonly at: string; readonly isFlaw: boolean } | null => {
    const [given, limit] = [countAt.get(count ?? ""), limitOf(rule)];
    if (!isSaid(label) || given === undefined || limit === null || !limit.isDuty) return null;
    if (limit.kind !== given.kind) return { at: limit.at, isFlaw: true };
    const isKept = limit.isMost ? given.days <= limit.days : given.days >= limit.days;
    return isKept === (label === "aligns") ? null : { at: limit.at, isFlaw: rule.length === 1 && !limit.isExcepted };
  };
  /** The days of a count that none of these sentences of the record tells of. */
  const untoldIn = (done: readonly string[], count: Count | undefined): readonly string[] =>
    count === undefined
      ? []
      : [count.from, count.to].filter((day) => !done.some((at) => tellingOf.get(day)?.has(at) === true));

  const nears = (some: readonly Paper[]): readonly Near[] => some.flatMap(({ sentences }) => withLeads(sentences));
  const [nearRule, nearRecord] = [nears(pages), nears(record)];
  const nearAt = new Map([...nearRule, ...nearRecord].map((one) => [one.at, one] as const));
  /** These sentences, each with the lead of its list. */
  const leading = (some: readonly string[]): ReadonlySet<string> =>
    new Set(some.flatMap((at) => [nearAt.get(at)?.lead?.at ?? at, at]));
  /** The sentences nearest to a point by its words: of the record, and of the rule, for which the words of those of the record
   *  that are named, or else of its three nearest, count for half. */
  const nearTo = (id: string, named: readonly string[]): readonly string[] => {
    const own = [...stemsOf(elements.find((one) => one.id === id)?.words ?? "")].map((stem) => [stem, 1] as const);
    const beside = leading(named.length > 0 ? named : nearestTo(nearRecord, new Map(own), 3));
    const others = [...beside].flatMap((at) => [...(nearAt.get(at)?.stems ?? [])].map((stem) => [stem, 0.5] as const));
    const like = new Map([...others, ...own]);
    return [...nearestTo(nearRule, like, NEAREST), ...nearestTo(nearRecord, like, NEAREST)];
  };
  /** The pages and the record, by all of their sentences or by some, the days counted, and the points. */
  const shown = (some: ReadonlySet<string> | null, ids: readonly string[] | null): readonly string[] => {
    const blocks = withWords.flatMap((paper) => {
      const sentences = paper.sentences.filter(({ at }) => some?.has(at) ?? true);
      return sentences.length === 0 ? [] : [shownPaper({ ...paper, sentences })];
    });
    const [only, ...others] = record;
    const tells = `${listed(
      "P",
      record.map(({ at }) => at),
    )} ${only !== undefined && others.length === 0 ? "tells" : "tell"} of`;
    const counted = [
      `Days counted by the program between the days that ${tells}. The first day isn't counted itself, and the last day is.`,
      ...countLines,
    ];
    const rows = elements.filter(({ id }) => ids?.includes(id) ?? true).map(({ id, words }) => `[${id}] ${words}`);
    return [...blocks, ...(counts.length === 0 ? [] : [counted.join("\n")]), rows.join("\n")];
  };

  const told = withPointing(rules.work);
  // "Open" claims nothing, so that no check sees a wrong one. Such points are asked about by themselves, as if for the first time.
  const openAgain: Later = {
    ...{ purpose: "open_again", told },
    asks(standing) {
      const open = elements.filter(({ id }) => textIn(standing.get(id) ?? null, "label") === "open");
      if (open.length === 0) return null;
      const ids = open.map(({ id }) => id);
      const which = questionOf(ids.length === 1 ? `${ids[0]} names` : `Each of ${ids.join(", ")} names`, true);
      const near = leading(ids.flatMap((id) => nearTo(id, [])));
      return { said: [around(which, shown(near, ids)), formOf(open, "first")].join("\n\n"), elements: open };
    },
    // Another answer has to name a sentence of both.
    takes: (_, given) =>
      [...given]
        .filter(([, value]) => {
          const { label, rule, record: done } = rowOf(value);
          return isSaid(label) && rule.length > 0 && done.length > 0;
        })
        .map(([id]) => [id]),
  };

  const job: Job = {
    ...{ name: "rule_beside_record", version: VERSION, digest, told, elements },
    asks(again) {
      if (again === null) return around(question, shown(null, null));
      const { ids, way, best } = again;
      const near = (id: string): readonly string[] => {
        const { rule, record: done } = rowOf(best.get(id) ?? null);
        return [...rule, ...done, ...nearTo(id, done)];
      };
      return around(question, shown(way === "narrow" ? leading(ids.flatMap(near)) : null, ids));
    },
    cite(at) {
      const count = countAt.get(at);
      return count === undefined ? laid.lineOf(at) : lineOfCount(count);
    },
    mend(_, value) {
      const { label, rule, record: done, count } = rowOf(value);
      if (label === "open") {
        const isIdle = rule.length > 0 || done.length > 0 || (count !== null && count !== "none");
        return isIdle
          ? { value: { label, rule: [], record: [], count: "none" }, repairs: ["idle_part_dropped"] }
          : { value, repairs: [] };
      }
      // Which paper is the rule and which the record, code knows.
      const pointed = [...new Set([...rule, ...done])];
      const isStrayed = rule.some(isRecord) || !done.every(isRecord);
      const ofRule = isStrayed ? pointed.filter((at) => !isRecord(at)) : rule;
      // The rule says which kind of days counts, so that the count between the same two days in that kind is meant.
      const given = countAt.get(count ?? "");
      const kind = limitOf(ofRule)?.kind;
      const same =
        given === undefined || kind === undefined || given.kind === kind
          ? undefined
          : counts.find((one) => one.from === given.from && one.to === given.to && one.kind === kind);
      const ofDone = isStrayed ? pointed.filter(isRecord) : done;
      // A day of the count that one sentence alone tells of: a member sees that sentence too.
      const filled = new Set(
        (ofDone.length === 0 ? [] : untoldIn(ofDone, same ?? given)).flatMap((day) => {
          const telling = [...(tellingOf.get(day) ?? [])];
          return telling.length === 1 ? telling : [];
        }),
      );
      return {
        value: { label, rule: ofRule, record: [...ofDone, ...filled], count: same?.at ?? count },
        repairs: [
          ...(filled.size > 0 ? (["filled_from_source"] as const) : []),
          ...(isStrayed ? (["put_in_its_place"] as const) : []),
          ...(same === undefined ? [] : (["count_of_its_days"] as const)),
        ],
      };
    },
    check(values) {
      const found = new Findings();
      for (const [id, value] of values) {
        const { label, rule, record: done, count } = rowOf(value);
        if (!isSaid(label)) continue;
        const lacks = [...(rule.length === 0 ? ["rule"] : []), ...(done.length === 0 ? ["record"] : [])];
        if (lacks.length > 0)
          found.put(id, {
            ...{ code: "left_out", parts: ["label", ...lacks] },
            says: `You gave "${label}", and no sentence of the ${lacks.join(" and none of the ")}.`,
          });
        const given = countAt.get(count ?? "");
        if (given === undefined) {
          // The rule's own sentence sets a time in days, and nothing is said of a count. That the label rests on none may be said.
          const set = setBy(rule);
          if (count === null && set.length > 0 && done.some((at) => daysIn(laid.lineOf(at) ?? "").length > 0))
            found.put(id, {
              ...{ code: "left_out", other: "count", at: set, parts: ["count"] },
              says: "You gave no count, and the sentence of the rule that you named sets a time in days.",
            });
          continue;
        }
        const untold = done.length === 0 ? [] : untoldIn(done, given);
        if (untold.length > 0)
          found.put(id, {
            ...{ code: "contradicts_itself", other: "record", at: [given.at], parts: ["record", "count"] },
            says: `You gave the count ${given.at}, and no sentence of the record that you named has the day ${untold.join(" or ")}.`,
          });
        const clash = clashOf(rowOf(value));
        if (clash?.isFlaw === true)
          found.put(id, {
            ...{ code: "contradicts_itself", other: "count", at: [clash.at, given.at] },
            // It touches the whole answer: what shows that the case is one of the exception may have to be named too.
            says: `You gave "${label}", with the count ${given.at}.`,
          });
      }
      return found;
    },
    later: openAgain,
  };
  return {
    ...{ ok: true, job },
    resultOf(outcome) {
      const came = new Map(outcome.elements.map((one) => [one.id, one] as const));
      const quotesOf = (named: readonly string[]) => {
        const all = new Set(named);
        return withWords.flatMap(({ sentences }) =>
          sentences.filter(({ at }) => all.has(at)).flatMap(({ at }) => quoteOf(at) ?? []),
        );
      };
      return {
        unread: papers
          .filter(({ sentences }) => asked.length === 0 || sentences.length === 0)
          .map(({ document }) => document.id),
        points: points.map(({ id, at }) => {
          const { value = null, open = null, findings = [] } = came.get(`R${at}`) ?? {};
          const { label, rule, record: done, count } = rowOf(value);
          const [ofRule, whatWasDone] = [quotesOf(rule), quotesOf(done)];
          const isUnshown = isSaid(label) && (ofRule.length === 0 || whatWasDone.length === 0);
          // Days are shown only beside the sentences that tell of them.
          const given = countAt.get(count ?? "");
          const isTold = given !== undefined && untoldIn(done, given).length === 0;
          const isAgainst = isTold && !isUnshown && clashOf(rowOf(value))?.isFlaw === false;
          return {
            point: id,
            label: isUnshown ? null : (LABELS.find((one) => one === label) ?? null),
            ...{ rule: ofRule, record: whatWasDone },
            count: isTold ? { from: given.from, to: given.to, days: given.days, kind: given.kind } : null,
            faults: [
              ...faultsOf(findings, quoteOf, (part) => part),
              // The count goes against the label, which rests on what else the rule says: a member is told of it.
              ...(isAgainst ? [{ code: "held", ways: null, other: "count", quotes: ofRule } as const] : []),
            ],
            open: aiWords(open),
          };
        }),
      };
    },
  };
}
