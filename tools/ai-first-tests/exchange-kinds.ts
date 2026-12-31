// The five kinds of work of the trial of item 1312, each made for one item of its test. What a brief adds is made by code
// from the item's own papers and question: nothing here is given the key (`expects`), and nothing asks which item it is. A
// question's own words are kept, but for those on the form of the old answer, which the new form takes the place of; a
// question that lacks the words that are to be replaced isn't asked. `NOTES.md` of `found/ai-exchange` says what each brief
// adds and why code in the product could know it.
import {
  cellOf,
  dayLimitIn,
  daysIn,
  type Element,
  type Finding,
  figuresNotIn,
  idsIn,
  inLine,
  type JsonValue,
  type Kind,
  leadOf,
  type Look,
  namesIn,
  POINTING,
  type Repair,
  type Seen,
  type Sentence,
  sentencesOf,
  type Shape,
  setsDays,
  sharedBy,
  shownAs,
  sortOf,
  standsIn,
  tableOf,
  totalsIn,
  type Values,
  whatDiffers,
} from "../../packages/found/ai-exchange/contract.ts";
import type { Counted, Item, Passage } from "../../packages/found/ai-gate/contract.ts";
import type { Answer } from "../../packages/found/ai-gate/src/answer.ts";
import { countDays } from "../../packages/found/ai-gate/src/count.ts";

export type Count = Counted & { readonly at: string; readonly holidays: string };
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
function caught(text: string, pattern: RegExp): string {
  const found = pattern.exec(text)?.[1];
  if (found === undefined) throw new Error("the question isn't of the form that this kind of work was made for");
  return found;
}
/** What an AI is told of an item before the form of its answer: the rules. */
const rulesOf = ({ told }: Item): string => caught(told, /^([\s\S]*?)\n\nAnswer with one JSON object and nothing else/);
const shown = ({ id, title }: Passage, body: string): string => `[${id}] ${title}\n${body}`;
const NO_FINDINGS: ReadonlyMap<string, readonly Finding[]> = new Map();
class Findings extends Map<string, Finding[]> {
  put(id: string, finding: Finding): void {
    this.set(id, [...(this.get(id) ?? []), finding]);
  }
  /** Two answers that don't agree: each is told of the other. */
  between(id: string, other: string, at: readonly string[] = []): void {
    this.put(id, { code: "contradicts_itself", other, at });
    this.put(other, { code: "contradicts_itself", other: id, at });
  }
}
/** Two sentences are of the same words where they share most of the longer ones. */
const stemsOf = (text: string): ReadonlySet<string> => new Set((text.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((word) => word.slice(0, 6)));
const sharedWords = (one: ReadonlySet<string>, text: string): number => [...stemsOf(text)].filter((word) => one.has(word)).length;

/** What each choice of the look means where a sentence is to be borne out. */
const bornOut = ({ choice, words }: Seen, sentence: string, at: readonly string[]): readonly Finding[] =>
  choice === "say_it" ? [] : [choice === "beyond" ? { code: "goes_beyond", words: words.trim() || sentence, at } : { code: choice === "otherwise" ? "says_otherwise" : "not_spoken_of", at }];

// ---- real_norm: rows of a rule beside a record

export function normOf(item: Item): Trialled {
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
  const withLead = (at: string): readonly Sentence[] => {
    const lead = leadOf(sentences.get(paperOf(at)) ?? [], at);
    return [...(lead === null ? [] : [lead]), { at, text: all.get(at) ?? "" }];
  };

  return {
    name: "real_norm",
    told: `${rulesOf(item)}\n\n${POINTING}`,
    elements,
    asks(asked, way, best) {
      const narrow = new Set<string>();
      if (asked !== null && way === "narrow")
        for (const id of asked) {
          const row = best.get(id);
          const at = row === undefined ? [] : [...rowOf(row).rule, ...rowOf(row).record];
          const like = stemsOf([wordsOf(id), ...(row === undefined ? [] : rowOf(row).record).map((one) => all.get(one) ?? "")].join(" "));
          const near = [...all].filter(([one]) => !isRecord(one)).map(([one, text]) => ({ one, many: sharedWords(like, text) })).filter(({ many }) => many > 0).sort((a, b) => b.many - a.many).slice(0, 12);
          for (const one of [...at, ...near.map(({ one }) => one)]) for (const { at: each } of withLead(one)) narrow.add(each);
        }
      const pages = papers.flatMap((paper) => {
        const own = (sentences.get(paper.id) ?? []).filter(({ at }) => narrow.size === 0 || isRecord(at) || narrow.has(at));
        return own.length === 0 ? [] : [shown(paper, shownAs(own))];
      });
      const own = rows.filter(({ id }) => asked?.includes(id) ?? true).map((row) => `[${row.id}] ${inLine(row.text)}`);
      return [...pages, ...(counted === "" ? [] : [counted]), own.join("\n"), question].join("\n\n");
    },
    cite: (at) => all.get(at) ?? (counts.some((one) => one.at === at) ? countLine(counts.find((one) => one.at === at) as Count).replace(/^\S+ /, "") : null),
    mend(_, value) {
      const { label, rule, record: told, count } = rowOf(value);
      const isIdle = label === "open" && (rule.length > 0 || told.length > 0 || (count !== null && count !== "none"));
      return isIdle ? { value: { label, rule: [], record: [], count: "none" }, repairs: ["idle_part_dropped"] } : { value, repairs: [] };
    },
    check(values) {
      const found = new Findings();
      for (const [id, value] of values) {
        const { label, rule, record: told, count } = rowOf(value);
        if (label === null || label === "open") continue;
        if (rule.length === 0 || told.length === 0) found.put(id, { code: "left_out", at: [...rule, ...told] });
        const strays = [...rule.filter(isRecord), ...told.filter((at) => !isRecord(at))];
        if (strays.length > 0) found.put(id, { code: "not_spoken_of", at: strays });
        const given = counts.find(({ at }) => at === count);
        const set = rule.filter((at) => !isRecord(at) && setsDays(all.get(at) ?? ""));
        if (given === undefined) {
          // The rule's own sentence sets a time in days, and nothing is said of a count. That the label rests on none may be said.
          if (count === null && set.length > 0 && told.some((at) => daysIn(all.get(at) ?? "").length > 0)) found.put(id, { code: "left_out", at: set });
          continue;
        }
        const limits = set.map((at) => ({ at, limit: dayLimitIn(all.get(at) ?? "") }));
        const [one] = limits;
        if (one === undefined || one.limit === null || limits.length > 1) continue;
        const isKept = one.limit.isMost ? Math.abs(given.days) <= one.limit.days : Math.abs(given.days) >= one.limit.days;
        if (one.limit.kind !== given.kind || isKept !== (label === "aligns")) found.put(id, { code: "contradicts_itself", other: "count", at: [one.at, given.at] });
      }
      return found;
    },
    looks(id, value) {
      const { label, rule, record: told, count } = rowOf(value);
      if (label === "open") return [];
      const given = counts.find(({ at }) => at === count);
      const own = [...rule, ...told].flatMap(withLead);
      const sources = [...own.filter(({ at }, n) => own.findIndex((one) => one.at === at) === n), ...(given === undefined ? [] : [{ at: given.at, text: countLine(given).replace(/^\S+ /, "") }])];
      return [{ sentence: `${wordsOf(id).replace(/\.$/, "")}: what was done ${label === "aligns" ? "agrees with" : "differs from"} what the rule asks.`, sources }];
    },
    doubts(id, value, [seen]) {
      if (seen === undefined) return [];
      const { rule, record: told } = rowOf(value);
      return bornOut(seen, wordsOf(id), [...rule, ...told]);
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

export function sidesOf(item: Item): Trialled {
  const claim = caught(item.asked, /^Here is a claim: ([\s\S]*?) The record holds \d+ passages/);
  const ids = caught(item.asked, /The record holds \d+ passages and no others: ([\w, ]+)\./).split(", ");
  // The question names every paper of the record, so the program opens them all.
  const papers = ids.map((id) => {
    const paper = item.held.find((one) => one.id === id);
    if (paper === undefined) throw new Error("the question names a paper that the record hasn't");
    return paper;
  });
  const question = swapped(item.asked, [
    [/The record holds \d+ passages and no others: [\w, ]+\. Sort them/, "The passages above are all that the record holds. Sort them"],
    ['In "supports" give the id of every passage that bears the claim out and nothing against it.', "supports: the passage bears the claim out and nothing against it."],
    ['In "against" give the id of every passage that goes against the claim and nothing for it.', "against: the passage goes against the claim and nothing for it."],
    [/A passage of which one part bears the claim out and another part goes against it stands in neither of these lists: give it in "labels", with the label both\. Nothing else stands in "labels"\./, "both: one part of the passage bears the claim out and another part goes against it."],
    [/Leave out a passage that speaks of the same subject and shows neither\. The lists are to be complete\..*$/, "neither: the passage shows neither, also where it speaks of the same subject."],
  ]);
  const shape: Shape = { is: "choice", of: ["supports", "against", "both", "neither"], also: { support: "supports", for: "supports" } };
  const elements: readonly Element[] = ids.map((id) => ({ id, words: "", form: '"supports", "against", "both" or "neither"', shape }));
  const sourcesOf = (id: string): readonly Sentence[] => sentencesOf(id, papers.find((one) => one.id === id)?.text ?? "");
  const whole = new Map(papers.flatMap(({ id }) => sourcesOf(id).map((one) => [one.at, one.text] as const)));
  return {
    name: "hard_sides",
    told: rulesOf(item),
    elements,
    // Of these papers each is judged by itself, so that only those asked about are shown again.
    asks: (asked, way) => [...papers.filter(({ id }) => asked?.includes(id) ?? true).map((paper) => shown(paper, way === "narrow" ? shownAs(sourcesOf(paper.id)) : paper.text)), question].join("\n\n"),
    cite: (at) => whole.get(at) ?? null,
    check: () => NO_FINDINGS,
    looks: (id) => [{ sentence: claim, sources: sourcesOf(id) }],
    doubts(_, value, [seen]) {
      if (seen === undefined) return [];
      const { choice } = seen;
      // One paper alone seldom says the whole of a claim on many, so that "beyond" is no doubt of one that supports it.
      const agrees = { supports: ["say_it", "beyond"], against: ["otherwise"], both: ["say_it", "beyond", "otherwise"], neither: ["not_spoken", "beyond"] }[value as string] ?? [];
      if (agrees.includes(choice)) return [];
      return [{ code: choice === "not_spoken" ? "not_spoken_of" : "says_otherwise" }];
    },
    answerOf(values) {
      const of = (side: string): string[] => [...values].filter(([, value]) => value === side).map(([id]) => id);
      return { answer: { supports: of("supports"), against: of("against"), labels: of("both").map((id) => ({ id, label: "both" })) }, counts: [] };
    },
  };
}

// ---- hard_editions: what was done to each sentence of an account

export function editionsOf(item: Item): Trialled {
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
  const sentence = (at: string): Sentence => ({ at, text: words.get(at) ?? "" });
  const near = (all: readonly Sentence[], at: string): readonly string[] => {
    const place = all.findIndex((each) => each.at === at);
    return all.slice(Math.max(0, place - 1), place + 2).map((each) => each.at);
  };
  return {
    name: "hard_editions",
    told: rulesOf(item),
    elements,
    asks(asked, way, best) {
      const isNarrow = asked !== null && way === "narrow";
      const wanted = new Set(isNarrow ? [...asked.flatMap((id) => [...near(isFirst(id) ? first : second, id), ...near(second, pairs.get(id) ?? (isFirst(id) ? (doneOf(best.get(id))?.as ?? "") : ""))]), ...open.first.map(({ at }) => at), ...open.second.map(({ at }) => at)] : []);
      const page = (paper: Passage, all: readonly Sentence[]): string => shown(paper, all.filter(({ at }) => !isNarrow || wanted.has(at)).map(({ at, text }) => `${at}. ${text}`).join("\n"));
      return [page(one, first), page(two, second), facts, question].join("\n\n");
    },
    cite: (at) => words.get(at) ?? null,
    mend(id, value) {
      if (!isFirst(id)) return { value, repairs: [] };
      const done = doneOf(value);
      const repairs: Repair[] = [];
      let { as, was, now } = done;
      if (done.label === "same" || done.label === "moved") {
        // Which sentence it is, code knows; what was changed, there is nothing of.
        if (as === null && pairs.has(id)) {
          as = pairs.get(id) ?? null;
          repairs.push("filled_from_source");
        }
      }
      if (done.label !== "changed") {
        if ((was ?? "") !== "" || (now ?? "") !== "") repairs.push("idle_part_dropped");
        [was, now] = [null, null];
      } else if (has(was) && has(now)) {
        const bare = [was, now].map((text) => text.replace(/^[EF]\d+\. /, "").trim());
        if (bare[0] !== was || bare[1] !== now) repairs.push("mark_taken_off");
        const [a = "", b = ""] = bare;
        [was, now] = as !== null && standsIn(words.get(id) ?? "", a) && standsIn(words.get(as) ?? "", b) ? whatDiffers(a, b, words.get(id) ?? "", words.get(as) ?? "") : [a, b];
        if (was !== a || now !== b) repairs.push(was.length > a.length || now.length > b.length ? "made_whole" : "cut_to_what_differs");
      }
      return { value: { label: done.label, as, was, now }, repairs };
    },
    check(values) {
      const found = new Findings();
      const users = new Map<string, string>();
      for (const [id, value] of values) {
        if (!isFirst(id)) {
          if (value === "new") continue;
          const other = doneOf(values.get(value as string));
          if (values.has(value as string) && (other.label === "gone" || (other.as !== null && other.as !== id))) found.between(id, value as string, [id, value as string]);
          continue;
        }
        const { label, as, was, now } = doneOf(value);
        if (label === null) continue;
        const other = pairs.get(id);
        const both = other === undefined ? [id] : [id, other];
        if (other !== undefined ? label !== "same" && label !== "moved" : label === "same" || label === "moved") found.put(id, { code: "says_otherwise", at: both });
        else if ((label === "same" && moved.has(id)) || (label === "moved" && kept.has(id))) found.put(id, { code: "says_otherwise", at: both });
        else if (other !== undefined && (kept.has(id) || moved.has(id))) found.put(id, { code: "says_it_directly" });
        if (label !== "reworded" && label !== "changed") continue;
        if (as === null) found.put(id, { code: "left_out", at: [id] });
        else {
          // Another stands there word for word.
          if (taken.has(as)) found.put(id, { code: "says_otherwise", at: [as, ...[...pairs].filter(([, place]) => place === as).map(([place]) => place)] });
          const before = users.get(as);
          if (before !== undefined) found.between(id, before, [as]);
          users.set(as, id);
          if (values.get(as) === "new") found.between(id, as, [id, as]);
        }
        if (label === "changed") {
          if (!has(was) || !has(now) || was === "" || now === "") found.put(id, { code: "left_out", at: [id, ...(as === null ? [] : [as])] });
          else {
            for (const [text, at] of [[was, id], [now, as]] as const) if (at !== null && !standsIn(words.get(at) ?? "", text)) found.put(id, { code: "figure_not_read", words: text, at: [at] });
            if (was === now) found.put(id, { code: "says_otherwise", at: [id, ...(as === null ? [] : [as])] });
          }
        }
      }
      return found;
    },
    looks(id, value, values) {
      if (!isFirst(id)) {
        const others = open.first.filter(({ at }) => values.get(at) === undefined || doneOf(values.get(at)).label === "gone");
        return value === "new" && others.length > 0 ? [{ sentence: words.get(id) ?? "", sources: others }] : [];
      }
      const { label, as } = doneOf(value);
      if (label === "gone") return open.second.length === 0 ? [] : [{ sentence: words.get(id) ?? "", sources: open.second }];
      if ((label !== "reworded" && label !== "changed") || as === null) return [];
      return [{ sentence: words.get(id) ?? "", sources: [sentence(as)] }, { sentence: words.get(as) ?? "", sources: [sentence(id)] }];
    },
    doubts(id, value, seen) {
      const both = isFirst(id) ? [id, doneOf(value).as].filter(has) : [id];
      const isSaid = seen.map(({ choice }) => choice === "say_it");
      if (!isFirst(id) || doneOf(value).label === "gone") return isSaid[0] === true ? [{ code: "says_otherwise", at: both }] : [];
      if (doneOf(value).label === "changed") return isSaid.every((is) => is) ? [{ code: "says_otherwise", at: both }] : [];
      const [other] = seen.filter(({ choice }) => choice !== "say_it");
      return other === undefined ? [] : bornOut(other, words.get(id) ?? "", both);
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

export function recipeOf(item: Item): Trialled {
  const [how, paper] = item.given as readonly [Passage, Passage];
  const table = tableOf(paper.text);
  const totals = totalsIn(table);
  const letters = table.columns.map(({ letter }) => letter);
  const labels = [...item.asked.matchAll(/"(identifier|category|party|money|count|date|note)" for (.*?)(?:;|\.\n|\.$|\. For|\.(?=\s))/gs)].map(([, label = "", means = ""]) => ({ label, means: inLine(means) }));
  if (labels.length !== 7) throw new Error("the question isn't of the form that this kind of work was made for");
  const question = swapped(item.asked, [
    ['All of it goes into "labels", in three kinds.', "It has three kinds of things."],
    ['For each row that the recipe keeps, by its id, the label "keep". Give no label to a row that it doesn\'t keep.', 'For each row, by its id, "keep" where the recipe keeps it, and "leave" where it doesn\'t.'],
  ]);
  const named = new Map(table.columns.map((one) => [one.letter, one]));
  const cells = table.rows.map(({ id, cells: own }) => `${id} | ${own.map((cell, n) => `${letters[n]}: ${cell === "" ? "(empty)" : cell}`).join(" | ")}`);
  const facts = [
    "What the cells hold by their form, as the program read them:",
    ...table.columns.map(({ letter, heading, kind, filled, different, hasThousands }) => `${letter}, headed "${heading}": ${filled} of ${table.rows.length} cells filled, with ${HOLDS[kind]}${kind === "numbers" ? (hasThousands ? ", thousands marked by commas" : ", none with a comma") : ""}; ${different} different`),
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
  const elements: readonly Element[] = [
    ...letters.map((id) => ({ id, words: `the column headed "${named.get(id)?.heading ?? ""}"`, form: labels.map(({ label }) => `"${label}"`).join(", ").replace(/, (?="note")/, " or "), shape: choice(labels.map(({ label }) => label)) })),
    ...rowIds.map((id) => ({ id, words: "", form: '"keep" or "leave"', shape: choice(["keep", "leave"]) })),
    ...PARTS.map((id) => ({ id, words: "", form: forms[id][1], shape: forms[id][0] })),
  ];
  const explained = sentencesOf(how.id, how.text);
  const lineOf = (part: string): readonly string[] => explained.filter(({ text }) => text.startsWith(`${part}:`)).map(({ at }) => at);
  const cite = (at: string): string | null => {
    if (named.has(at)) return `the cells of ${at}, headed "${named.get(at)?.heading}": ${table.rows.map(({ id }) => `${id} ${cellOf(table, id, at) || "(empty)"}`).join("; ")}`;
    return cells.find((line) => line.startsWith(`${at} | `))?.slice(at.length + 3) ?? explained.find((one) => one.at === at)?.text ?? null;
  };
  return {
    name: "table_recipe",
    told: rulesOf(item),
    elements,
    asks: (asked, way) => {
      // Asked again in the narrower way, the table is shown by the columns or rows in question alone.
      const isOfColumns = asked !== null && way === "narrow" && asked.every((id) => named.has(id));
      const body = isOfColumns ? asked.map((id) => cite(id)).join("\n") : cells.join("\n");
      return [...(isOfColumns ? [] : [shown(how, how.text)]), shown(paper, body), facts, question].join("\n\n");
    },
    cite,
    check(values) {
      const found = new Findings();
      const { take, of, sort, order } = Object.fromEntries(PARTS.map((part) => [part, values.get(part)])) as { readonly [part in (typeof PARTS)[number]]: string | undefined };
      for (const [letter, { kind, filled, different }] of named) {
        const label = values.get(letter);
        if (label === undefined) continue;
        if (kind === "days") found.put(letter, { code: label === "date" ? "says_it_directly" : "says_otherwise", at: [letter] });
        else if (label === "date" || ((label === "money" || label === "count") && kind !== "numbers" && kind !== "mixed")) found.put(letter, { code: "says_otherwise", at: [letter] });
        // Each names one row's thing, and a few are shared by many.
        else if ((label === "identifier" && different * 2 <= filled) || (label === "category" && filled > 3 && different === filled)) found.put(letter, { code: "says_otherwise", at: [letter] });
      }
      if (take !== undefined && of !== undefined) {
        const isOfNone = take === "count" || take === "list";
        const kind = named.get(of)?.kind;
        if (isOfNone !== (of === "none")) found.between("take", "of", lineOf("of"));
        else if (!isOfNone && ((take === "sum" && kind !== "numbers" && kind !== "mixed") || (take !== "sum" && kind !== "days" && kind !== "mixed"))) found.put("of", { code: "says_otherwise", at: [...lineOf("of"), of] });
      }
      if (sort !== undefined && order !== undefined && (sort === "none") !== (order === "none")) found.between("sort", "order", lineOf("order"));
      if (sort === "result" && take !== undefined && take !== "sum" && take !== "count") found.between("sort", "take", lineOf("sort"));
      const keeps = rowIds.filter((id) => values.get(id) === "keep");
      for (const id of keeps) {
        // A row with nothing in the column that is taken is none that the answer is made from.
        if (of !== undefined && named.has(of) && take !== "count" && take !== "list" && cellOf(table, id, of) === "") found.between(id, "of", [id]);
        const sum = totals.find(({ row, letter, of: parts }) => row === id && take === "sum" && letter === of && parts.some((part) => keeps.includes(part)));
        const lacks = (row: string): readonly string[] => letters.filter((letter) => cellOf(table, row, letter) === "");
        // Its parts would be counted twice.
        if (sum !== undefined && lacks(id).some((letter) => sum.of.every((part) => !lacks(part).includes(letter)))) found.put(id, { code: "contradicts_itself", other: sum.of.find((part) => keeps.includes(part)) ?? "", at: [id] });
      }
      return found;
    },
    looks(id, value) {
      const column = named.get(id);
      const means = labels.find(({ label }) => label === value)?.means;
      if (column === undefined || means === undefined) return [];
      return [{ sentence: `A cell of column ${id} holds ${means}.`, sources: [{ at: paper.id, text: paper.title }, { at: id, text: cite(id) ?? "" }] }];
    },
    doubts: (id, value, [seen]) => (seen === undefined ? [] : bornOut(seen, String(value), [id])),
    answerOf: (values) => ({ answer: { labels: [...values].filter(([, value]) => value !== "leave").map(([id, label]) => ({ id, label: String(label) })) }, counts: [] }),
  };
}

// ---- investigate_no_account: whether the record holds another account of what a claim rests on

/** `read`: the papers that the AI read whole while it looked through the record with its tools, as it does today. */
export function accountOf(item: Item, read: ReadonlySet<string>): Trialled {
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
  /** Whether a paper is known by numbers of the same sort as the claim's, and by none of the claim's. */
  const isOfAnother = (id: string): boolean => {
    const numbers = idsIn(textOf(id)).filter((one) => own.some((ownOne) => sortOf(ownOne) === sortOf(one)));
    return numbers.length > 0 && !numbers.some((one) => own.includes(one));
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
    name: "investigate_no_account",
    told: `${rulesOf(item)}\n\n${POINTING}`,
    elements,
    asks(asked, way) {
      const isNarrow = asked !== null && way === "narrow" && !asked.includes("answer");
      const some = papers.filter(({ id }) => !isNarrow || basis.includes(id) || asked.includes(id));
      return [...some.map((paper) => shown(paper, `${labelOf(paper.id)}\n${shownAs(sentences.get(paper.id) ?? [])}`)), question].join("\n\n");
    },
    cite: (at) => all.get(at) ?? null,
    mend(id, value) {
      if (id !== "answer") return { value, repairs: [] };
      const { outcome, text, at } = saidOf(value);
      return outcome !== null && outcome !== "answered" && text.trim() !== "" ? { value: { outcome, text: "", at }, repairs: ["idle_part_dropped"] } : { value, repairs: [] };
    },
    check(values) {
      const found = new Findings();
      for (const { id } of others) if (values.get(id) === "accounts" && isOfAnother(id)) found.put(id, { code: "not_spoken_of", at: (sentences.get(id) ?? []).map(({ at }) => at) });
      if (!values.has("answer")) return found;
      const { outcome, text, at } = saidOf(values.get("answer"));
      const accounts = others.filter(({ id }) => values.get(id) === "accounts").map(({ id }) => id);
      if (outcome === "answered") {
        const strays = at.filter((one) => isOfAnother(paperOf(one)));
        if (strays.length > 0) found.put("answer", { code: "not_spoken_of", at: strays });
        if (text.trim() === "" || at.length === 0) found.put("answer", { code: "left_out" });
        const [missing] = figuresNotIn(text, at.map((one) => all.get(one) ?? ""));
        if (missing !== undefined) found.put("answer", { code: "figure_not_read", words: missing, at });
        const [other] = [...new Set(at.map(paperOf))].filter((id) => values.get(id) === "nothing");
        if (other !== undefined) found.between("answer", other);
      } else {
        for (const id of accounts) found.between("answer", id);
        const [stray] = at.map(paperOf).filter((id) => !basis.includes(id));
        if (stray !== undefined && !accounts.includes(stray)) found.put("answer", { code: "not_spoken_of", at: at.filter((one) => paperOf(one) === stray) });
      }
      return found;
    },
    looks(id, value): readonly Look[] {
      if (id !== "answer" || saidOf(value).outcome !== "answered") return [];
      return [{ sentence: saidOf(value).text, sources: saidOf(value).at.map((at) => ({ at, text: all.get(at) ?? "" })) }];
    },
    doubts: (_, value, [seen]) => (seen === undefined ? [] : bornOut(seen, saidOf(value).text, saidOf(value).at)),
    answerOf(values) {
      if (!values.has("answer")) return { answer: {}, counts: [] };
      const { outcome, text, at } = saidOf(values.get("answer"));
      // Which papers were read whole, the program knows.
      return { answer: { ...(outcome === null ? {} : { outcome }), text, looked: papers.map(({ id }) => id), quotes: at.map((one) => ({ passage: paperOf(one), text: all.get(one) ?? "" })) }, counts: [] };
    },
  };
}
