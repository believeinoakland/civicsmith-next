// What changed between two editions of a text, sentence by sentence. The program finds every sentence that stands in both and
// tells the AI so; what was done to the others is the AI's to say, and which words differ, the program finds. The words are
// those that were tried (`hard_editions`, items 1326 and 1327): a change of one is a change of what was tested, and of
// `VERSION`. Of two editions that don't fit one message an AI is shown and asked only what the program doesn't settle, in parts
// (`editions-apart.ts`), and one line more says so. No AI was tried with that line.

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
import type { Came, Document, Fault, Handed, Made, Quote, TwoEditions } from "../contract.ts";
import {
  asItStands,
  type Differ,
  type LongApart,
  longApart,
  type Place,
  sharedBy,
  touching,
  whatDiffers,
  wordsApart,
} from "./compare.ts";
import { editionsApart, type View } from "./editions-apart.ts";
import { aiWords, Findings, faultOf, faultsOf, textIn } from "./found.ts";
import { around, beyond, handedIn, lengthOf, numbered, type Paper, readOf } from "./laid.ts";
import { type Answer, AT_ONCE, answersOf, haveEnded, OF_A_PART, TEXT_IN_PARTS } from "./parts.ts";
import type { Sentence } from "./sentences.ts";

const VERSION = "2";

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
/** Told behind the question wherever a matter is asked about in parts, though it be one. */
const ONLY_SOME =
  "Of both editions only some sentences are shown here, and more may differ than these. Answer for those that the form names, by what is shown.";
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
  const isFirst = new Set(marks(first));
  const inSecond = new Set([...new Set(copies.values())].flat());
  // How often the first edition has the words of each of these lists of places.
  const times = new Map<readonly string[], number>();
  for (const places of copies.values()) times.set(places, (times.get(places) ?? 0) + 1);
  /** Whether a sentence doesn't stand word for word in the other edition. */
  const isOpen = (at: string): boolean => (isFirst.has(at) ? !copies.has(at) : !inSecond.has(at));
  /** Whether one that does stands more than once in one of the two: which of them is which, the words don't settle. */
  const isOften = (at: string): boolean => !isOpen(at) && !(isFirst.has(at) ? pairs : owners).has(at);
  const open = { first: marks(first).filter(isOpen), second: marks(second).filter(isOpen) };
  return {
    ...{ ...shared, one, two, first, second, owners, open, isFirst, isOpen, isOften },
    /** What the program doesn't settle by itself. */
    asked: { first: marks(first).filter((at) => !labels.has(at)), second: open.second },
    spare: new Set([...times].flatMap(([places, many]) => (places.length > many ? places : []))),
    placeOf: new Map([first, second].flatMap((all) => all.map(({ at }, n) => [at, n] as const))),
    byMark: new Map([...first, ...second].map((each) => [each.at, each] as const)),
    wordsOf: (at: string | null): string => (at === null ? null : lineOf(at)) ?? "",
    /** Whether an AI can say anything that the program doesn't know. Where one edition has nothing that isn't in the other,
     *  what the other has beside it is gone, or new. */
    isAsked:
      (open.first.length > 0 && open.second.length > 0) ||
      marks(first).some(isOften) ||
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

/** What the program tells the AI of its own comparing, of the sentences that it is shown. Of two that stand word for word in both,
 *  one shown is enough. */
function factsOf(
  { pairs, owners, placeOf, isOpen, isOften }: Compared,
  { first, second }: Pick<View, "first" | "second">,
): string {
  const both = [...new Set([...first.filter((at) => pairs.has(at)), ...second.flatMap((at) => owners.get(at) ?? [])])]
    .sort((one, other) => (placeOf.get(one) ?? 0) - (placeOf.get(other) ?? 0))
    .map((at) => `${at} as ${pairs.get(at)}`);
  const shown = [...first, ...second];
  const lines = [
    ["These stand word for word in both", both],
    ["These don't stand word for word in the other edition", shown.filter(isOpen)],
    ["These stand word for word in the other edition, and more than once in one of the two", shown.filter(isOften)],
  ] as const;
  const told = lines.flatMap(([says, those]) => (those.length === 0 ? [] : [`${says}: ${those.join(", ")}.`]));
  return `Compared by the program. ${told.join("\n")}`;
}
/** What a message shows of both editions with the question: all of it, or only what stands about the sentences asked again and all
 *  that is open. `isPart`: a part of a matter that doesn't fit one message. */
function shownFor(from: Compared, view: View, isPart: boolean, ids: readonly string[] | null, best: Values): string {
  const { one, two, first, second, isFirst, pairs, copies, placeOf, isOpen, wordsOf } = from;
  const near = (all: Paper["sentences"], at: string | null): readonly string[] => {
    const place = at === null ? undefined : placeOf.get(at);
    return place === undefined ? [] : all.slice(Math.max(0, place - 1), place + 2).map((each) => each.at);
  };
  const wanted =
    ids === null
      ? null
      : new Set(
          ids.flatMap((id) =>
            isFirst.has(id)
              ? [
                  ...near(first, id),
                  ...near(second, pairs.get(id) ?? textIn(best.get(id) ?? null, "as")),
                  ...(copies.get(id) ?? []),
                ]
              : near(second, id),
          ),
        );
  const page = ({ number, document }: Paper, marks: readonly string[]): string =>
    [
      `[${number}] ${inLine(document.title)}`,
      ...marks.filter((at) => wanted === null || wanted.has(at) || isOpen(at)).map((at) => `${at}. ${wordsOf(at)}`),
    ].join("\n");
  const question = isPart ? `${QUESTION} ${ONLY_SOME}` : QUESTION;
  return around(question, [page(one, view.first), page(two, view.second), factsOf(from, view)]);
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

/** What the two texts prove wrong of the answer to one sentence of the first edition. */
function faultsIn({ copies, bound, wordsOf }: Compared, id: string, done: Done, view: View): readonly Finding[] {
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
        ...{ code: "unclear", ways: ["same", "moved"], at: [id, ...own.filter(view.has)] },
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
/** Every fault that code can prove, of each answer and between them. `sourceOf`: of the answers of several messages, from which
 *  each came. Then only what lies between answers of different ones is found, since each message was checked by itself. */
function checked(
  from: Compared,
  values: Values,
  view: View,
  sourceOf: ((id: string) => number | undefined) | null = null,
): Findings {
  const { isFirst, labels, pairs, owners, copies, fewer, placeOf, asked } = from;
  const found = new Findings();
  const isFound = ([id = "", ...others]: readonly string[]): boolean =>
    sourceOf === null || others.some((one) => sourceOf(one) !== sourceOf(id));
  const users = new Map<string, string>();
  for (const [id, value] of values) {
    if (!isFirst.has(id)) {
      if (typeof value !== "string") continue;
      const place = pairs.get(value);
      if (values.has(value)) {
        const { label, as } = doneOf(values.get(value) ?? null);
        if ((label === "gone" || (as !== null && as !== id)) && isFound([id, value]))
          found.between([id, value], [id, value], { isFirm: true });
      } else if (sourceOf === null && place !== undefined && !view.asked.has(value))
        // A part shows it, and asks nothing about it.
        found.put(id, {
          ...{ code: "contradicts_itself", other: value, at: [value, place], isFirm: true },
          says: `You gave ${value} for this sentence, and ${value} has the very words of ${place}.`,
        });
      continue;
    }
    if (labels.has(id)) {
      found.put(id, { code: "says_it_directly" });
      continue;
    }
    const done = doneOf(value);
    if (sourceOf === null) for (const one of faultsIn(from, id, done, view)) found.put(id, one);
    const { label, as } = done;
    // One that stands once in each edition has its place there by the program.
    if (label === null || label === "gone" || as === null || pairs.get(id) === as) continue;
    const owner = owners.get(as);
    if (owner !== undefined && sourceOf === null)
      found.put(id, {
        ...{ code: "contradicts_itself", other: owner, at: [as, owner] },
        says: `You gave ${as} for this sentence, and ${as} has the very words of ${owner}.`,
      });
    const before = users.get(as);
    if (before !== undefined && isFound([id, before])) found.between([id, before], [as], { isFirm: false });
    users.set(as, id);
    if (values.get(as) === "new" && isFound([id, as])) found.between([id, as], [id, as], { isFirm: true });
  }
  const labelOf = (id: string): Label | null => doneOf(values.get(id) ?? null).label;
  for (const { marks, times } of fewer) {
    const others = marks.filter((id) => !isAsItWas(labelOf(id)));
    if (marks.length - others.length >= times || others.some((id) => labelOf(id) === null)) continue;
    if (!isFound(marks)) continue;
    const own = copies.get(marks[0] ?? "") ?? [];
    const saysOf = (id: string): string =>
      `You gave "${labelOf(id)}". ${marks.join(", ")} have the same words, and the second edition has them ${times === 1 ? "once" : `${times} times`}. So as many of them are the same, or were moved.`;
    for (const id of others)
      found.put(id, {
        ...{ code: "unclear", ways: ["same", "moved"] },
        // Of thousands with the same words, those of different messages have only a few beside them.
        at: sourceOf === null ? [...marks, ...own.filter(view.has)] : [id, ...own.slice(0, 4)],
        // Said to an AI alone, so not of the answers of several.
        ...(sourceOf !== null ? {} : { says: saysOf(id) }),
      });
  }
  // Two that changed places can't both be where they were.
  let last: { readonly id: string; readonly as: string } | null = null;
  for (const id of asked.first) {
    const { label, as } = doneOf(values.get(id) ?? null);
    if (label !== "same" || as === null || !copies.get(id)?.includes(as)) continue;
    if (last !== null && (placeOf.get(as) ?? 0) < (placeOf.get(last.as) ?? 0)) {
      if (!isFound([last.id, id])) continue;
      const at = [last.id, id, as, last.as];
      const says = `You gave "same" for ${last.id} and for ${id}, and in the second edition they stand the other way round. So one of them was moved.`;
      found.put(id, { code: "contradicts_itself", other: last.id, at, parts: ["label"], says });
      found.put(last.id, { code: "contradicts_itself", other: id, at, parts: ["label"], says });
    } else last = { id, as };
  }
  return found;
}

/** The answer to a sentence, by which of the messages it came: those of the first list, and after them those of the second. */
type Standing = Answer & { readonly source: number };
/** A sentence that is a piece of a longer one, or is whole: where it stands in the line of all of it. */
type InWhole = { line: string; readonly pieces: Map<string, Place> };
/** Of every sentence that was cut, all its pieces, by the mark of each. */
function wholesOf({ document, sentences }: Paper): ReadonlyMap<string, InWhole> {
  const wholes = new Map<string, InWhole>();
  let before: Sentence | null = null;
  for (const one of sentences) {
    if (!one.isCut) continue;
    const known = before?.whole.from === one.whole.from ? wholes.get(before.at) : undefined;
    const whole = known ?? { line: "", pieces: new Map() };
    // A word that is too long is cut within itself.
    if (before !== null && known !== undefined && /\s/.test(document.text.slice(before.to, one.from)))
      whole.line += " ";
    const from = whole.line.length;
    whole.line += one.line;
    whole.pieces.set(one.at, { from, to: whole.line.length });
    wholes.set(one.at, whole);
    before = one;
  }
  return wholes;
}
/** Finds the words that differ between a sentence of the first edition and the one that stands for it. Of pieces the whole
 *  sentences are held against each other, once for all their pieces. */
function differing({ one, two, byMark }: Compared, asOf: (at: string) => string | null) {
  const [ofFirst, ofSecond] = [wholesOf(one), wholesOf(two)];
  const wholeOf = (wholes: ReadonlyMap<string, InWhole>, { at, line }: Sentence): InWhole =>
    wholes.get(at) ?? { line, pieces: new Map([[at, { from: 0, to: line.length }]]) };
  const found = new Map<string, LongApart>();
  return (id: string, as: string): readonly Differ[] | null => {
    const [a, b] = [byMark.get(id), byMark.get(as)];
    if (a === undefined || b === undefined) return null;
    if (!a.isCut && !b.isCut) return wordsApart(a.line, b.line);
    const [whole, other] = [wholeOf(ofFirst, a), wholeOf(ofSecond, b)];
    const key = `${a.whole.from} ${b.whole.from}`;
    const apart = found.get(key) ?? longApart(whole.line, other.line);
    found.set(key, apart);
    const pieces = [...whole.pieces].map(([at, own]) => ({ own, as: other.pieces.get(asOf(at) ?? "") ?? null }));
    return touching(apart, pieces, [...whole.pieces.keys()].indexOf(id));
  };
}

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function twoEditions(
  { rules, digest }: Handed,
  input: { readonly first: Document; readonly second: Document },
): Made<TwoEditions> {
  const documents = [input.first, input.second];
  const size = handedIn(documents, []);
  const tooLong = beyond("text", size, TEXT_IN_PARTS);
  if (tooLong !== null) return tooLong;
  const { papers, lineOf, quoteOf, length } = numbered(
    readOf(documents),
    [],
    (paper, sentence) => `${paper === 1 ? "E" : "F"}${sentence}`,
  );
  const from = compared({ papers, lineOf });
  const { one, two, first, second, isFirst, copies, pairs, labels, bound, owners, isOpen, isAsked, asked } = from;
  const marks = [first.map(({ at }) => at), second.map(({ at }) => at)] as const;
  const all: View = {
    ...{ first: marks[0], second: marks[1], asked: new Set([...marks[0], ...asked.second]) },
    has: (at) => lineOf(at) !== null,
  };
  const isWhole =
    Math.max(first.length, second.length) <= AT_ONCE.sentences &&
    beyond("text", size) === null &&
    beyond("text", length + lengthOf([factsOf(from, all)])) === null;
  const titles = documents.map(({ title }) => title);
  if (isAsked && !isWhole) {
    const most = Math.max(asked.first.length, asked.second.length);
    // Every part has both titles, and with them has to have room for any sentence and what is shown with it.
    const tooMuch =
      beyond("text", lengthOf(titles), OF_A_PART.text / 2) ?? beyond("parts", Math.ceil(most / OF_A_PART.sentences));
    if (tooMuch !== null) return tooMuch;
  }
  const apart =
    !isAsked || isWhole
      ? null
      : editionsApart(from, (some, others) =>
          lengthOf([
            ...titles,
            ...[...some, ...others].flatMap((at) => [at, lineOf(at) ?? ""]),
            factsOf(from, { first: some, second: others }),
          ]),
        );
  const views = !isAsked ? [] : (apart?.parts ?? [all]);
  const tooMany = beyond("parts", views.length);
  if (tooMany !== null) return tooMany;

  const text: Shape = { is: "text", orNone: true };
  function jobOf(view: View): Job {
    const ofFirst: Shape = {
      is: "parts",
      parts: {
        label: { is: "choice", of: LABELS },
        as: { is: "choice", of: view.second, orNone: true },
        ...{ was: text, now: text },
      },
    };
    const ofSecond: Shape = { is: "choice", of: ["new", ...view.first] };
    const isInIt = (at: string): boolean => view.asked.has(at);
    return {
      ...{ name: "two_editions", version: VERSION, digest, told: rules.work },
      elements: [
        ...view.first.filter(isInIt).map((at): Element => ({ id: at, words: "", form: FORM_FIRST, shape: ofFirst })),
        ...view.second.filter(isInIt).map((at): Element => ({ id: at, words: "", form: FORM_SECOND, shape: ofSecond })),
      ],
      asks: (again) =>
        shownFor(from, view, !isWhole, again?.way === "narrow" ? again.ids : null, again?.best ?? new Map()),
      cite: (at) => (view.has(at) ? lineOf(at) : null),
      mend: (id, value) => (isFirst.has(id) ? mended(from, id, value) : { value, repairs: [] }),
      check: (values) => checked(from, values, view),
      later: null,
    };
  }
  const jobs = views.map(jobOf);

  /** Whether the two texts refute a label, which is then none. */
  const isRefuted = (id: string, { label, as }: Done, findings: Answer["findings"]): boolean => {
    const places = copies.get(id) ?? [];
    return (
      findings.some(({ code, parts }) => code === "unclear" && (parts?.includes("label") ?? true)) ||
      (isAsItWas(label) && !(as === null ? places.length > 0 : places.includes(as)))
    );
  };
  /** What an answer says of a sentence: which of the other edition stands for it, `null` where none does, or `undefined` where it
   *  doesn't tell. */
  const saidIn = (id: string, { value, findings }: Answer): string | null | undefined => {
    // One that has its own place by the program can't be what an open one stands for.
    if (!isFirst.has(id))
      return value === "new" ? null : typeof value === "string" && !pairs.has(value) ? value : undefined;
    const done = doneOf(value);
    if (done.label === null || isRefuted(id, done, findings)) return undefined;
    return done.label === "gone" ? null : (done.as ?? undefined);
  };
  /** What came of a list, by the sentences. */
  function cameTo(list: readonly Job[], came: readonly Came[], begin: number): ReadonlyMap<string, Standing> {
    return new Map(
      list.flatMap((job, n) => {
        const answerOf = answersOf(job, came[n]);
        return job.elements.map(({ id }) => [id, { ...answerOf(id), source: begin + n }] as const);
      }),
    );
  }
  /** What is asked once more after these answers. */
  function againAfter(answers: ReadonlyMap<string, Standing>) {
    const said = [...answers].flatMap(([id, answer]) => {
      const one = saidIn(id, answer);
      return one === undefined ? [] : [[id, one] as const];
    });
    return jobs.length < 2 ? undefined : apart?.askedAgain(new Map(said));
  }

  const own = (at: string): Quote => {
    const quote = quoteOf(at);
    if (quote === null) throw new Error("a sentence has no words");
    return quote;
  };
  /** The marks are the program's own, so that a fault has the sentence that an answer doesn't go with among its quotes. */
  const told = (findings: readonly Omit<Finding, "says">[]): readonly Fault[] =>
    faultsOf(
      findings.map((each) => (each.other === undefined ? each : { ...each, at: [...(each.at ?? []), each.other] })),
      quoteOf,
      (mark) => quoteOf(mark)?.document ?? mark,
    );
  const unasked = answersOf(undefined, undefined);

  function resultOf(cameFirst: readonly Came[], cameSecond: readonly Came[]): TwoEditions {
    const before = cameTo(jobs, cameFirst, 0);
    const again = againAfter(before);
    const viewsAgain = again?.parts ?? [];
    const after = cameTo(viewsAgain.map(jobOf), cameSecond, jobs.length);
    const viewOf = (source: number): View | undefined => views[source] ?? viewsAgain[source - jobs.length];
    // What the program knows goes before all of these, then the second answer, then the first.
    const answers = new Map(before);
    const isAnsweredAgain = new Set<string>();
    for (const [id, answer] of after)
      if (saidIn(id, answer) !== undefined) {
        answers.set(id, answer);
        isAnsweredAgain.add(id);
      }
    const sourceOf = (id: string): number | undefined => answers.get(id)?.source;
    // One that stands for a sentence of the first isn't new because a message that didn't show the two together says so.
    for (const id of asked.first) {
      const answer = answers.get(id);
      const as = answer === undefined ? undefined : saidIn(id, answer);
      const other = typeof as === "string" ? answers.get(as) : undefined;
      if (typeof as === "string" && other?.value === "new" && !viewOf(other.source)?.has(id))
        answers.set(as, { ...other, value: id });
    }
    const values = new Map([...answers].flatMap(([id, { value }]) => (value === null ? [] : [[id, value] as const])));
    const between = jobs.length < 2 ? new Findings() : checked(from, values, all, sourceOf);
    /** What was found of the answer that stands, but for its clash with an answer that doesn't stand any more. */
    const findingsOf = (id: string, { value, findings }: Answer): Answer["findings"] => {
      const as = textIn(value, "as");
      return [
        ...findings.filter(
          ({ other }) =>
            other === undefined ||
            !answers.has(other) ||
            sourceOf(other) === sourceOf(id) ||
            (as !== null && owners.get(as) === other),
        ),
        ...(between.get(id) ?? []),
      ];
    };
    const standing = (id: string): Answer & { readonly source: number | undefined } => {
      const answer = answers.get(id);
      return answer === undefined
        ? { ...unasked(id), source: undefined }
        : { ...answer, findings: findingsOf(id, answer) };
    };

    // Whether nothing stands for a sentence hangs on all of the other edition.
    const isFailed = jobs.some((_, n) => (cameFirst[n]?.elements ?? []).every(({ value }) => value === null));
    const isUnanswered = (id: string): boolean => jobs.length > 0 && saidIn(id, standing(id)) === undefined;
    const unanswered = {
      first: asked.first.filter((id) => !bound.has(id) && isUnanswered(id)),
      second: asked.second.filter(isUnanswered),
    };
    /** By which answers a sentence is named. */
    const namedBy = new Map<string, Set<number | undefined>>();
    for (const id of answers.keys()) {
      const other = saidIn(id, standing(id));
      if (typeof other === "string") namedBy.set(other, (namedBy.get(other) ?? new Set()).add(sourceOf(id)));
    }
    const isShownAll = (those: readonly string[], shown: readonly (View | undefined)[]): boolean =>
      !isFailed && those.every((id) => shown.some((view) => view?.has(id)));
    /** The messages with a usable answer to a sentence, by what they show. */
    const seeing = (id: string): readonly (View | undefined)[] =>
      [before.get(id), after.get(id)].flatMap((each) =>
        each === undefined || saidIn(id, each) === undefined ? [] : [viewOf(each.source)],
      );
    /** Whether a copy too many was shown to all that it may stand for, by the answers that nothing does. */
    const isSeen = (at: string): boolean =>
      (apart?.sparesBy(at) ?? []).every(
        (id) => saidIn(id, standing(id)) !== null || seeing(id).some((view) => view?.has(at)),
      );
    /** Whether it may be said of a sentence, as its answer has it, that nothing in the other edition stands for it. */
    const isAlone = (id: string): boolean => {
      const usable = seeing(id);
      return (
        isShownAll(isFirst.has(id) ? unanswered.second : unanswered.first, usable) &&
        // Nobody is asked about a sentence of the second whose words the first has too: a copy of this one, or a copy too many,
        // which may stand in its place, as "Reserved." does.
        [...(copies.get(id) ?? []), ...(apart?.sparesBy(id) ?? [])].every(
          (at) => namedBy.has(at) || usable.some((view) => view?.has(at)),
        ) &&
        [...(namedBy.get(id) ?? [])].every((source) => source === sourceOf(id)) &&
        (!again?.ought.has(id) || isAnsweredAgain.has(id))
      );
    };
    const besideIt = ({ open, findings, isReached }: Answer, others: readonly Fault[]) => ({
      ...{ faults: [...(isReached ? told(findings) : [faultOf("not_reached")]), ...others], open: aiWords(open) },
    });

    // Of an edition without a word nothing is known, and it isn't said of the other's sentences that they are gone or new.
    const unread = papers.filter(({ sentences }) => sentences.length === 0).map(({ document }) => document.id);
    const asOf = (id: string): string | null => pairs.get(id) ?? textIn(answers.get(id)?.value ?? null, "as");
    const differ = differing(from, asOf);
    /** What the program knows by itself has no fault, whatever an AI said of it. */
    const settled = { differ: null, faults: [], open: null } as const;
    const done = first.map(({ at }) => {
      const known: Label | null = labels.get(at) ?? (isAsked || unread.length > 0 ? null : "gone");
      if (known !== null) return { ...settled, at, label: known, as: pairs.get(at) ?? null, isSure: true };
      const answer = standing(at);
      const { findings } = answer;
      const given = doneOf(answer.value);
      const { as } = given;
      const isFaulty = findings.some(({ code }) => isFlaw(code));
      const kept = isRefuted(at, given, findings) ? null : given.label;
      const isLeft = kept === "gone" && !isAlone(at);
      const label = isLeft ? null : kept;
      return {
        ...{ at, label, as, isSure: label !== null && !isFaulty },
        // Whatever the AI says of them: a sentence that is said to be only reworded has its other words shown too.
        differ: as === null || copies.get(at)?.includes(as) ? null : differ(at, as),
        ...besideIt(answer, isLeft ? [faultOf("not_compared", two.document.id)] : []),
      };
    });
    const users = new Map(done.flatMap(({ at, label, as }) => (label !== null && as !== null ? [[as, at]] : [])));
    const isSure = new Set(done.flatMap((each) => (each.isSure ? [each.at] : [])));
    const unsure = new Set(first.flatMap(({ at, line }) => (isSure.has(at) ? [] : [line])));
    return {
      unread,
      first: done.map(({ at, isSure: _, as, ...each }) => ({
        quote: own(at),
        ...each,
        as: as === null ? null : own(as),
      })),
      second: second.map(({ at, line }) => {
        const answer = standing(at);
        const { value } = answer;
        const said = typeof value === "string" && !pairs.has(value) ? value : null;
        const stands = owners.get(at) ?? (said === "new" ? null : (said ?? users.get(at) ?? null));
        const isItAsked = isAsked && isOpen(at);
        // Of one that nobody was asked about, since the first edition has its words: whether those stand elsewhere.
        const isNew = isItAsked
          ? said === "new" && isAlone(at)
          : stands === null &&
            unread.length === 0 &&
            !unsure.has(line) &&
            isSeen(at) &&
            isShownAll(
              unanswered.first,
              views.filter((view) => view.has(at)),
            );
        const isLeft = !isNew && (isItAsked ? said === "new" : stands === null && unread.length === 0);
        return {
          ...{ quote: own(at), label: isNew ? "new" : null, of: stands === null ? null : own(stands) },
          ...besideIt(answer, isLeft ? [faultOf("not_compared", one.document.id)] : []),
        };
      }),
    };
  }
  return {
    ...{ ok: true, jobs, mostMore: jobs.length < 2 ? 0 : jobs.length, resultOf },
    more: (came) => (haveEnded(jobs, came) ? (againAfter(cameTo(jobs, came, 0))?.parts ?? []).map(jobOf) : null),
  };
}
