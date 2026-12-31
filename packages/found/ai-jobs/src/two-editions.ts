// What changed between two editions of a text, sentence by sentence. The program finds every sentence that stands in both and
// tells the AI so; what was done to the others is the AI's to say, and which words differ, the program finds. The words are
// those that were tried (`hard_editions`, items 1326 and 1327): a change of one is a change of what was tested, and of
// `VERSION`.

import {
  type Element,
  type Finding,
  inLine,
  isFlaw,
  type Job,
  type JsonValue,
  type Repair,
  type Shape,
  standsIn,
  type Values,
} from "@civicsmith/found-ai-exchange";
import type { Document, Fault, Handed, Made, Quote, TwoEditions } from "../contract.ts";
import { asItStands, sharedBy, whatDiffers, wordsApart } from "./compare.ts";
import { aiWords, Findings, faultOf, faultsOf, textIn } from "./found.ts";
import { around, beyond, laidOut, lengthOf, type Paper } from "./laid.ts";
import { type Answer, AT_ONCE, answersOf, inOneList } from "./parts.ts";

const VERSION = "1";

const QUESTION = [
  "P1 and P2 are the first and the second edition of one text. Each has one sentence a line, with a mark before it: E and a number in the first, F and a number in the second. The numbers of the second are its own, and tell nothing of the first.",
  "Say for its readers what was done to each sentence. Give one label to every sentence of the first edition.",
  "same: the second has it word for word, among the same sentences.",
  "moved: the second has it word for word, but at another place in the text. A sentence isn't moved because one beside it was put in, taken out or moved away.",
  "reworded: the second says it in other words or in another order, and a reader learns exactly the same from both; so does an amount or a length of time that is written another way and is the same.",
  "changed: the second says something else in its place, by a value or by a word, however small the change.",
  "gone: nothing in the second stands for it.",
  "Of the second edition, say new of each sentence that stands for none of the first.",
  'For a sentence that is changed, "was" and "now" are the words that differ and nothing else: no word beside them that stands in both editions, but a day, an amount or a number always whole.',
].join(" ");
const FORM_FIRST =
  '{"label": "same", "moved", "reworded", "changed" or "gone", "as": the mark of the sentence of the second edition that stands for it, or null, "was" and "now": as said above where the label is "changed", or null}';
const FORM_SECOND = '"new", or the mark of the sentence of the first edition that it stands for';

type Label = NonNullable<TwoEditions["first"][number]["label"]>;
const LABELS: readonly Label[] = ["same", "moved", "reworded", "changed", "gone"];
/** The labels of a sentence that stands in the second edition word for word. */
const isAsItWas = (label: string | null): boolean => label === "same" || label === "moved";

/** The answer to a sentence of the first edition. */
type Done = {
  readonly label: Label | null;
  readonly as: string | null;
  readonly was: string | null;
  readonly now: string | null;
};
const doneOf = (value: JsonValue): Done => ({
  label: LABELS.find((one) => one === textIn(value, "label")) ?? null,
  as: textIn(value, "as"),
  was: textIn(value, "was") || null,
  now: textIn(value, "now") || null,
});

/** Two editions laid out, and what the program itself knows of their sentences. */
function compared({ papers: [one, two], lineOf }: { readonly papers: readonly Paper[]; lineOf: Job["cite"] }) {
  if (one === undefined || two === undefined) throw new Error("there aren't two editions");
  const [first, second] = [one.sentences, two.sentences];
  const shared = sharedBy(first, second);
  const { pairs, copies, labels } = shared;
  const marks = (all: Paper["sentences"]): readonly string[] => all.map(({ at }) => at);
  /** The sentence of the first edition that stands once in each, by its place in the second. */
  const owners = new Map([...pairs].map(([at, place]) => [place, at] as const));
  const inSecond = new Set([...copies.values()].flat());
  const open = {
    first: marks(first).filter((at) => !copies.has(at)),
    second: marks(second).filter((at) => !inSecond.has(at)),
  };
  /** Those that stand in both, and more than once in one of the two: which of them is which, the words don't settle. */
  const often = {
    first: [...copies.keys()].filter((at) => !pairs.has(at)),
    second: marks(second).filter((at) => inSecond.has(at) && !owners.has(at)),
  };
  return {
    ...{ ...shared, one, two, first, second, owners, open, often },
    isFirst: new Set(marks(first)),
    placeOf: new Map(second.map(({ at }, n) => [at, n] as const)),
    byMark: new Map([...first, ...second].map((each) => [each.at, each] as const)),
    wordsOf: (at: string | null): string => (at === null ? null : lineOf(at)) ?? "",
    /** Whether an AI can say anything that the program doesn't know. Where one edition has nothing that isn't in the other,
     *  what the other has beside it is gone, or new. */
    isAsked:
      (open.first.length > 0 && open.second.length > 0) ||
      often.first.length > 0 ||
      [...pairs.keys()].some((at) => !labels.has(at)),
  };
}
type Compared = ReturnType<typeof compared>;
/** Whether a sentence with this place in the second edition changed places with one that the program knows wasn't moved. */
function isAcross({ first, labels, pairs, placeOf }: Compared, id: string, as: string): boolean {
  const own = first.findIndex(({ at }) => at === id);
  const place = placeOf.get(as) ?? 0;
  return first.some(
    ({ at }, n) =>
      labels.get(at) === "same" && n < own !== (placeOf.get(pairs.get(at) ?? "") ?? 0) < place && n !== own,
  );
}

/** What the program tells the AI of its own comparing. */
function factsOf({ pairs, open, often }: Compared): string {
  const both = [...pairs].map(([at, place]) => `${at} as ${place}`);
  const lines = [
    ["These stand word for word in both", both],
    ["These don't stand word for word in the other edition", [...open.first, ...open.second]],
    [
      "These stand word for word in the other edition, and more than once in one of the two",
      [...often.first, ...often.second],
    ],
  ] as const;
  const told = lines.flatMap(([says, those]) => (those.length === 0 ? [] : [`${says}: ${those.join(", ")}.`]));
  return `Compared by the program. ${told.join("\n")}`;
}
/** Both editions with the question, whole, or only what stands about the sentences asked again and all that is open. */
function shownFor(from: Compared, ids: readonly string[] | null, best: Values): string {
  const { one, two, first, second, isFirst, pairs, copies, open } = from;
  const near = (all: Paper["sentences"], at: string | null): readonly string[] => {
    const place = all.findIndex((each) => each.at === at);
    return place < 0 ? [] : all.slice(Math.max(0, place - 1), place + 2).map((each) => each.at);
  };
  const wanted =
    ids === null
      ? null
      : new Set([
          ...ids.flatMap((id) =>
            isFirst.has(id)
              ? [
                  ...near(first, id),
                  ...near(second, pairs.get(id) ?? textIn(best.get(id) ?? null, "as")),
                  ...(copies.get(id) ?? []),
                ]
              : near(second, id),
          ),
          ...[...open.first, ...open.second],
        ]);
  const page = ({ number, document, sentences }: Paper): string =>
    [
      `[${number}] ${inLine(document.title)}`,
      ...sentences.filter(({ at }) => wanted?.has(at) ?? true).map(({ at, line }) => `${at}. ${line}`),
    ].join("\n");
  return around(QUESTION, [page(one), page(two), factsOf(from)]);
}

/** Puts right what the two texts settle: the label and the place of a sentence that stands in both, and the words that differ. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
function mended(from: Compared, id: string, value: JsonValue): ReturnType<Job["mend"]> {
  const { copies, pairs, labels, wordsOf } = from;
  let { label, as, was, now } = doneOf(value);
  const repairs = new Set<Repair>();
  const [known, pair] = [labels.get(id), pairs.get(id)];
  if (label !== null && known !== undefined && (label !== known || (as !== null && as !== pair))) {
    [label, as] = [known, pair ?? null];
    repairs.add("label_from_source");
  }
  const [only, ...others] = copies.get(id) ?? [];
  if (isAsItWas(label) && (pair !== undefined || others.length === 0) && (pair ?? only ?? as) !== as) {
    as = pair ?? only ?? null;
    repairs.add("filled_from_source");
  }
  if (label === "same" && as !== null && copies.get(id)?.includes(as) && isAcross(from, id, as)) {
    label = "moved";
    repairs.add("label_from_source");
  }
  if (label === "gone" && as !== null) {
    as = null;
    repairs.add("idle_part_dropped");
  }
  if (label !== null && label !== "changed" && (was !== null || now !== null)) {
    [was, now] = [null, null];
    repairs.add("idle_part_dropped");
  }
  if (label !== "changed") return { value: { label, as, was, now }, repairs: [...repairs] };

  const clean = (words: string | null, sentence: string): string | null => {
    if (words === null || standsIn(sentence, words)) return words === null ? null : inLine(words);
    const line = inLine(words);
    const bare = line.replace(/^(?:[EF]\d+\. )+/, "");
    if (bare !== line) repairs.add("mark_taken_off");
    const standing = asItStands(sentence, bare);
    if (standing !== bare) repairs.add("spelling");
    return standing || null;
  };
  const [first, second] = [wordsOf(id), wordsOf(as)];
  [was, now] = [clean(was, first), clean(now, second)];
  // That it was changed is the AI's to say; which words differ, the program finds.
  const differ = as === null || first === second ? ([was, now] as const) : whatDiffers(first, second, [was, now]);
  if (differ[0] !== was || differ[1] !== now)
    repairs.add(was === null || now === null ? "filled_from_source" : "words_that_differ");
  return { value: { label, as, was: differ[0], now: differ[1] }, repairs: [...repairs] };
}

/** What the two texts and the answers beside each other prove wrong of one sentence of the first edition. */
function faultsIn({ copies, bound, wordsOf }: Compared, id: string, done: Done): readonly Finding[] {
  const { label, as, was, now } = done;
  const own = copies.get(id) ?? [];
  const both = as === null ? [id] : [id, as];
  if (label === null) return [];
  if (isAsItWas(label)) {
    if (as !== null && own.includes(as)) return [];
    if (as !== null)
      return [
        {
          ...{ code: "unclear", ways: ["reworded", "changed"], at: both, parts: ["label", "was", "now"] },
          says: `You gave "${label}", and the two sentences don't have the same words.`,
        },
      ];
    return own.length > 0
      ? [
          {
            ...{ code: "left_out", at: [id], parts: ["as"] },
            says: `You gave "${label}", and this sentence stands word for word more than once in the second edition. Which of them stands for it isn't said.`,
          },
        ]
      : [
          {
            ...{ code: "left_out", at: [id] },
            says: `You gave "${label}", and this sentence doesn't stand word for word in the second edition. Which one stands for it isn't said.`,
          },
        ];
  }
  if (bound.has(id) || (as !== null && own.includes(as)))
    return [
      {
        ...{ code: "unclear", ways: ["same", "moved"], at: [id, ...own] },
        says: `You gave "${label}", and this sentence stands word for word in both editions. So it is the same, or it was moved.`,
      },
    ];
  if (label === "gone") return [];
  const found: Finding[] = [];
  if (as === null)
    found.push({
      ...{ code: "left_out", at: [id], parts: ["label", "as"] },
      says: `You gave "${label}", and not which sentence of the second edition stands for this one.`,
    });
  if (label === "reworded") return found;
  // Which words differ, the program shows by itself. So words that didn't come aren't asked for again.
  const sides = [
    ["was", was, id, "first"],
    ["now", now, as, "second"],
  ] as const;
  for (const [part, words, at, edition] of sides)
    if (at !== null && words !== null && !standsIn(wordsOf(at), words))
      found.push({
        ...{ code: "figure_not_read", words, at: [at], parts: [part], isFirm: true },
        says: `You gave '${inLine(words)}' for the ${edition} edition.`,
      });
  if (was !== null && now !== null && inLine(was) === inLine(now))
    found.push({
      ...{ code: "unclear", ways: ["reworded", "changed"], at: both, parts: ["label", "was", "now"] },
      says: `You gave "changed", with '${inLine(was)}' for both editions.`,
    });
  return found;
}
/** Every fault that code can prove, of each answer and between them. */
function checked(from: Compared, values: Values): Findings {
  const { isFirst, labels, pairs, owners, first, copies, fewer, placeOf } = from;
  const found = new Findings();
  const users = new Map<string, string>();
  for (const [id, value] of values) {
    if (!isFirst.has(id)) {
      if (typeof value !== "string" || !values.has(value)) continue;
      const { label, as } = doneOf(values.get(value) ?? null);
      if (label === "gone" || (as !== null && as !== id)) found.between([id, value], [id, value], { isFirm: true });
      continue;
    }
    if (labels.has(id)) {
      found.put(id, { code: "says_it_directly" });
      continue;
    }
    const done = doneOf(value);
    for (const one of faultsIn(from, id, done)) found.put(id, one);
    const { label, as } = done;
    // One that stands once in each edition has its place there by the program.
    if (label === null || label === "gone" || as === null || pairs.get(id) === as) continue;
    const owner = owners.get(as);
    if (owner !== undefined)
      found.put(id, {
        ...{ code: "contradicts_itself", other: owner, at: [as, owner] },
        says: `You gave ${as} for this sentence, and ${as} has the very words of ${owner}.`,
      });
    const before = users.get(as);
    if (before !== undefined) found.between([id, before], [as], { isFirm: false });
    users.set(as, id);
    if (values.get(as) === "new") found.between([id, as], [id, as], { isFirm: true });
  }
  const labelOf = (id: string): Label | null => doneOf(values.get(id) ?? null).label;
  for (const { marks, times } of fewer) {
    const others = marks.filter((id) => !isAsItWas(labelOf(id)));
    if (marks.length - others.length >= times || others.some((id) => labelOf(id) === null)) continue;
    const own = copies.get(marks[0] ?? "") ?? [];
    for (const id of others)
      found.put(id, {
        ...{ code: "unclear", ways: ["same", "moved"], at: [...marks, ...own] },
        says: `You gave "${labelOf(id)}". ${marks.join(", ")} have the same words, and the second edition has them ${times === 1 ? "once" : `${times} times`}. So as many of them are the same, or were moved.`,
      });
  }
  // Two that changed places can't both be where they were.
  let last: { readonly id: string; readonly as: string } | null = null;
  for (const { at: id } of first) {
    const { label, as } = doneOf(values.get(id) ?? null);
    if (label !== "same" || as === null || !copies.get(id)?.includes(as)) continue;
    if (last !== null && (placeOf.get(as) ?? 0) < (placeOf.get(last.as) ?? 0)) {
      const at = [last.id, id, as, last.as];
      const says = `You gave "same" for ${last.id} and for ${id}, and in the second edition they stand the other way round. So one of them was moved.`;
      found.put(id, { code: "contradicts_itself", other: last.id, at, parts: ["label"], says });
      found.put(last.id, { code: "contradicts_itself", other: id, at, parts: ["label"], says });
    } else last = { id, as };
  }
  return found;
}

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function twoEditions(
  { rules, digest }: Handed,
  input: { readonly first: Document; readonly second: Document },
): Made<TwoEditions> {
  const laid = laidOut([input.first, input.second], [], (paper, sentence) => `${paper === 1 ? "E" : "F"}${sentence}`);
  if (!laid.ok) return laid;
  const { papers, lineOf, quoteOf } = laid;
  // So many are asked about in one message, and there is no more than one yet.
  const longest = Math.max(...papers.map(({ sentences }) => sentences.length));
  const tooMany = beyond("parts", Math.ceil(longest / AT_ONCE.sentences), 1);
  if (tooMany !== null) return tooMany;
  const from = compared({ papers, lineOf });
  const tooLong = beyond("text", laid.length + lengthOf([factsOf(from)]));
  if (tooLong !== null) return tooLong;
  const { first, second, isFirst, copies, pairs, labels, owners, open, isAsked, byMark } = from;

  const text: Shape = { is: "text", orNone: true };
  const ofFirst: Shape = {
    is: "parts",
    parts: {
      label: { is: "choice", of: LABELS },
      as: { is: "choice", of: second.map(({ at }) => at), orNone: true },
      ...{ was: text, now: text },
    },
  };
  const ofSecond: Shape = { is: "choice", of: ["new", ...isFirst] };
  const elements = [
    ...first.map(({ at }): Element => ({ id: at, words: "", form: FORM_FIRST, shape: ofFirst })),
    ...open.second.map((at): Element => ({ id: at, words: "", form: FORM_SECOND, shape: ofSecond })),
  ];
  const job: Job = {
    ...{ name: "two_editions", version: VERSION, digest, told: rules.work, elements },
    asks: (again) => shownFor(from, again?.way === "narrow" ? again.ids : null, again?.best ?? new Map()),
    cite: lineOf,
    mend: (id, value) => (isFirst.has(id) ? mended(from, id, value) : { value, repairs: [] }),
    check: (values) => checked(from, values),
    later: null,
  };

  const own = (at: string): Quote => {
    const quote = quoteOf(at);
    if (quote === null) throw new Error("a sentence has no words");
    return quote;
  };
  /** The marks are the program's own, so that a fault has the sentence that an answer doesn't go with among its quotes. */
  const told = (findings: readonly Omit<Finding, "says">[]): readonly Fault[] =>
    faultsOf(
      findings.map((one) => (one.other === undefined ? one : { ...one, at: [...(one.at ?? []), one.other] })),
      quoteOf,
      (mark) => quoteOf(mark)?.document ?? mark,
    );
  const jobs = isAsked ? [job] : [];
  return inOneList(jobs, ([came]) => {
    const answerOf = answersOf(jobs[0], came);
    const besideIt = ({ open: left, findings, isReached }: Answer) => ({
      ...{ faults: isReached ? told(findings) : [faultOf("not_reached")], open: aiWords(left) },
    });
    /** What the program knows by itself has no fault, whatever an AI said of it. */
    // Of an edition without a word nothing is known, and it isn't said of the other's sentences that they are gone or new.
    const unread = papers.filter(({ sentences }) => sentences.length === 0).map(({ document }) => document.id);
    const settled = { differ: null, faults: [], open: null } as const;
    const done = first.map(({ at }) => {
      const known: Label | null = labels.get(at) ?? (isAsked || unread.length > 0 ? null : "gone");
      if (known !== null) return { ...settled, at, label: known, as: pairs.get(at) ?? null, isSure: true };
      const answer = answerOf(at);
      const { findings } = answer;
      const { label, as } = doneOf(answer.value);
      const isFaulty = findings.some(({ code }) => isFlaw(code));
      // A label that the two texts refute is none.
      const places = copies.get(at) ?? [];
      const isRefuted =
        findings.some(({ code, parts }) => code === "unclear" && (parts?.includes("label") ?? true)) ||
        (isAsItWas(label) && !(as === null ? places.length > 0 : places.includes(as)));
      const [a, b] = [byMark.get(at), as === null || places.includes(as) ? undefined : byMark.get(as)];
      return {
        ...{ at, label: isRefuted ? null : label, as, isSure: label !== null && !isFaulty },
        // Whatever the AI says of them: a sentence that is said to be only reworded has its other words shown too.
        differ: a === undefined || b === undefined ? null : wordsApart(a.line, b.line, a.isCut || b.isCut),
        ...besideIt(answer),
      };
    });
    const users = new Map(done.flatMap(({ at, label, as }) => (label !== null && as !== null ? [[as, at]] : [])));
    const isSure = new Set(done.flatMap((one) => (one.isSure ? [one.at] : [])));
    return {
      unread,
      first: done.map(({ at, isSure: _, as, ...one }) => ({
        quote: own(at),
        ...one,
        as: as === null ? null : own(as),
      })),
      second: second.map(({ at, line }) => {
        const answer = answerOf(at);
        const { value } = answer;
        const said = typeof value === "string" && !pairs.has(value) ? value : null;
        const stands = owners.get(at) ?? (said === "new" ? null : (said ?? users.get(at) ?? null));
        // Of one that nobody was asked about, since the first edition has its words: whether those stand elsewhere.
        const isLeft =
          unread.length === 0 &&
          first.every((one) => one.line !== line || isSure.has(one.at)) &&
          !(isAsked && open.second.includes(at));
        const isNew = said === "new" || (stands === null && isLeft);
        return {
          ...{ quote: own(at), label: isNew ? "new" : null, of: stands === null ? null : own(stands) },
          ...besideIt(answer),
        };
      }),
    };
  });
}
