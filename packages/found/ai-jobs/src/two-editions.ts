// What changed between two editions of a text, sentence by sentence. The program finds every sentence that stands in both, and of
// the others which words differ and what kind of words they are. An AI is asked of each sentence of the first edition that has no
// partner which one of the second stands for it, and what a reader would now do or believe otherwise. The words are those that
// were tried (items 1359, 1361 and 1367): a change of one is a change of what was tested, and of `VERSION`. Three were sent to no
// AI yet, and each says so.

import {
  type Element,
  type Finding,
  type Job,
  type JsonValue,
  type Repair,
  type Shape,
  type Values,
} from "@civicsmith/found-ai-exchange";
import type { AiWords, Came, Document, Handed, Made, Quote, TwoEditions } from "../contract.ts";
import { halfSharedIn, type LongApart, longApart, type Place, pairedBy, touching, wordsApart } from "./compare.ts";
import { editionsApart, type Texts, type View, viewOf } from "./editions-apart.ts";
import { aiWords, Findings, faultOf, faultsOf, textIn } from "./found.ts";
import { beyond, handedIn, numbered, type Paper, readOf } from "./laid.ts";
import { marksOf } from "./marks.ts";
import { figuresNotIn } from "./names.ts";
import { type Answer, AT_ONCE, answersOf, haveEnded, OF_A_PART, TEXT_IN_PARTS } from "./parts.ts";
import type { Sentence } from "./sentences.ts";

const VERSION = "4";
/** The most sentences that are asked about once more by themselves, each with its likest. */
const MOST_PAIRS = 20;

const NUMBERS = "The numbers of the second are its own and tell nothing of the first.";
const EDITIONS = "P1 and P2 are the first and the second edition of one text.";
const SHOWN =
  "Only a part of each is shown: every sentence that does not stand word for word in the other edition, with the sentence before it and the one after it.";
/** In place of `SHOWN`, where a matter is asked about in parts. No AI was asked with this sentence yet. */
const SHOWN_IN_PART =
  "Only a part of each is shown: some of the sentences that do not stand word for word in the other edition, each with the sentence before it and the one after it. Other sentences may differ too; they are asked about apart.";
const LINES = `Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. ${NUMBERS}`;
const SIGNS =
  "A line with = after its mark stands in both editions word for word; it is there only to show what is round about, and may stand at another place in the other edition. A line with three dots stands for sentences that are left out.";
const STANDS =
  "A line stands for another if it has taken its place: it deals with the same thing, even if it now says something else of it, or the opposite. A line that deals only with something like it does not stand for it.";
/** No AI was asked with this sentence yet: half of one AI's lines named marks that a member doesn't know. */
const NO_MARKS = "Say “now” and “before”, and use neither P1, P2 nor a mark.";
const OTHERWISE = `2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. ${NO_MARKS} If two things in the sentence have changed, tell both in that line. If nothing, "nothing". A sentence can be turned around or put in other words throughout and still tell its readers the same: that is "nothing". A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other. If you said "none" in 1, say "gone" here.`;
/** How one answer looks, which an element has as its `form` where it is asked again. */
const FORM = [
  'an object {"stands": ..., "otherwise": ...}',
  '"stands": the mark of the line of the second edition that stands for it, F and its number, or "none"',
  '"otherwise": the one short line, or "nothing", or "gone"',
].join("\n");

/** What is asked of all the sentences that a message shows. "If none of those shown does" was sent to no AI yet. */
const askingOf = (isPart: boolean): string =>
  [
    `${EDITIONS} ${isPart ? SHOWN_IN_PART : SHOWN}\n${LINES} ${SIGNS}`,
    [
      "Take each line of the first edition that has no =, and say two things of it.",
      `1. Which line of the second edition without = stands for it. ${STANDS} ${isPart ? "If none of those shown does" : "If none does"}, "none".`,
      OTHERWISE,
    ].join("\n"),
  ].join("\n\n");
const formOfAll = (marks: readonly string[]): string =>
  [
    "Answer with one JSON object and nothing else. It has one field for each line of the first edition that has no =, in their order, named by the mark of that line:",
    `- ${marks.map((at) => `"${at}"`).join(", ")}: each ${FORM}`,
  ].join("\n");
/** What is asked of one sentence and the likest of the second edition, those two alone. */
const ASKING_OF_ONE = [
  `${EDITIONS} One sentence of each is shown.\n${LINES}`,
  [
    "Take the line of the first edition, and say two things of it.",
    `1. Whether the line of the second edition stands for it. ${STANDS} If it does, give its mark. If it doesn't, "none".`,
    OTHERWISE,
  ].join("\n"),
].join("\n\n");
const formOfOne = (at: string): string =>
  `Answer with one JSON object and nothing else. It has one field, named by the mark of the line of the first edition:\n- "${at}": ${FORM}`;

const NONE = "none";
/** The answer to a sentence of the first edition. */
type Done = { readonly stands: string | null; readonly otherwise: string | null };
const doneOf = (value: JsonValue): Done => ({
  stands: textIn(value, "stands"),
  otherwise: textIn(value, "otherwise") || null,
});
/** What an answer says of its sentence: which of the second edition stands for it, `null` where none does, or `undefined` where it
 *  doesn't tell. One that names a line says so, whatever stands beside it. */
function saidIn(value: JsonValue): string | null | undefined {
  const { stands, otherwise } = doneOf(value);
  if (stands === null) return undefined;
  return stands !== NONE ? stands : otherwise === "gone" ? null : undefined;
}
/** Puts right what has only one meaning: the form's own words in other letters, and "none" with nothing said beside it. */
function mended(value: JsonValue): ReturnType<Job["mend"]> {
  const { stands, otherwise: given } = doneOf(value);
  const repairs: Repair[] = [];
  const word = /^[\s"'“‘]*(nothing|gone)[\s"'”’.]*$/i.exec(given ?? "")?.[1]?.toLowerCase();
  let otherwise = word ?? (given?.trim() || null);
  if (word !== undefined && word !== given) repairs.push("spelling");
  if (stands === NONE && otherwise === null) {
    otherwise = "gone";
    repairs.push("empty_read");
  }
  return { value: { stands, otherwise }, repairs };
}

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

/** Two editions laid out, and what the program itself knows of their sentences. */
function compared({ papers: [one, two], lineOf }: { readonly papers: readonly Paper[]; lineOf: Job["cite"] }) {
  if (one === undefined || two === undefined) throw new Error("there aren't two editions");
  const [first, second] = [one.sentences, two.sentences];
  const paired = pairedBy(first, second);
  const { pairs, owners, spots } = paired;
  const isFirst = new Set(first.map(({ at }) => at));
  const isOpen = (at: string): boolean => !(isFirst.has(at) ? pairs : owners).has(at);
  const openIn = (all: readonly Sentence[]): readonly Sentence[] => all.filter(({ at }) => isOpen(at));
  const [openFirst, openSecond] = [openIn(first), openIn(second)];
  const wholes = new Map([...wholesOf(one), ...wholesOf(two)]);
  const texts: Texts = {
    ...{ ...paired, first, second, isFirst, isOpen },
    open: { first: openFirst.map(({ at }) => at), second: openSecond.map(({ at }) => at) },
    placeOf: new Map([first, second].flatMap((all) => all.map(({ at }, n) => [at, n] as const))),
  };
  return {
    ...{ texts, one, two, wholes },
    byMark: new Map([...first, ...second].map((each) => [each.at, each] as const)),
    /** The sentence of the second edition that shares the most words with one of the first, half of its own or more. */
    likest: halfSharedIn(openFirst, openSecond, spots),
    /** All of the sentence that one is a piece of, or it. */
    wholeLineOf: (at: string): string => wholes.get(at)?.line ?? lineOf(at) ?? "",
  };
}
type Compared = ReturnType<typeof compared>;

/** The lines of one edition that a message shows, each with its mark, and a line of dots wherever some are left out. */
function pageOf({ isOpen, placeOf }: Texts, of: readonly Sentence[], marks: readonly string[]): string {
  let next = 0;
  const lines: string[] = [];
  for (const at of marks) {
    const place = placeOf.get(at) ?? 0;
    if (place !== next) lines.push("...");
    lines.push(`${at} ${isOpen(at) ? "" : "= "}${of[place]?.line ?? ""}`);
    next = place + 1;
  }
  return [...lines, ...(next < of.length ? ["..."] : [])].join("\n");
}
type Shown = Pick<View, "first" | "second">;
const pagesOf = (texts: Texts, shown: Shown): string =>
  `P1\n${pageOf(texts, texts.first, shown.first)}\n\nP2\n${pageOf(texts, texts.second, shown.second)}`;

/** The figures and days in an AI's line that neither sentence has. The marks that it was shown are no figures. */
const strangeIn = ({ wholeLineOf }: Compared, view: View, line: string, both: readonly string[]): readonly string[] =>
  figuresNotIn(
    line.replace(/(?<![\p{L}\p{N}])(?:P[12]|[EF]\d+)(?![\p{L}\p{N}])/gu, (mark) =>
      mark.startsWith("P") || view.has(mark) ? " " : mark,
    ),
    both.map(wholeLineOf),
  );
/** Of two sentences of the first edition with one of the second, each is told of the other. `sourceOf`: of the answers of several
 *  messages, from which each came. Then only what lies between two of them is found, since each was checked by itself. */
function clashesIn(
  values: Values,
  sourceOf: ((id: string) => number | undefined) | null = null,
  found: Findings = new Findings(),
): Findings {
  const users = new Map<string, string>();
  for (const [id, value] of values) {
    const as = saidIn(value);
    if (typeof as !== "string") continue;
    const before = users.get(as);
    if (before !== undefined && (sourceOf === null || sourceOf(before) !== sourceOf(id)))
      found.between([id, before], [as], { isFirm: false });
    users.set(as, id);
  }
  return found;
}
/** Every fault that code can prove, of each answer and between them. */
function checked(from: Compared, values: Values, view: View): Findings {
  const found = new Findings();
  for (const [id, value] of values) {
    const { stands, otherwise } = doneOf(value);
    if (otherwise === null) {
      found.put(id, { code: "left_out", parts: ["otherwise"] });
      continue;
    }
    if (stands === null) continue;
    if (stands === NONE) {
      if (otherwise !== "gone") found.put(id, { code: "unclear", ways: ["gone", otherwise] });
      continue;
    }
    if (otherwise === "gone") found.put(id, { code: "unclear", ways: [NONE, stands] });
    else
      for (const words of strangeIn(from, view, otherwise, [id, stands]))
        found.put(id, { code: "figure_not_read", words, at: [id, stands], parts: ["otherwise"] });
  }
  return clashesIn(values, null, found);
}

/** Finds the words that differ between a sentence of the first edition and another. Of pieces the whole sentences are held against
 *  each other, once for all their pieces. */
function differing({ wholes, byMark }: Compared, asOf: (at: string) => string | null) {
  const wholeOf = ({ at, line }: Sentence): InWhole =>
    wholes.get(at) ?? { line, pieces: new Map([[at, { from: 0, to: line.length }]]) };
  const found = new Map<string, LongApart>();
  const placesIn = (id: string, as: string) => {
    const [a, b] = [byMark.get(id), byMark.get(as)];
    if (a === undefined || b === undefined) return [];
    if (!a.isCut && !b.isCut) return wordsApart(a.line, b.line);
    const [whole, other] = [wholeOf(a), wholeOf(b)];
    const key = `${a.whole.from} ${b.whole.from}`;
    const apart = found.get(key) ?? longApart(whole.line, other.line);
    found.set(key, apart);
    const pieces = [...whole.pieces].map(([at, own]) => ({ own, as: other.pieces.get(asOf(at) ?? "") ?? null }));
    return touching(apart, pieces, [...whole.pieces.keys()].indexOf(id));
  };
  return (id: string, as: string) => placesIn(id, as).map(({ was, now }) => ({ was, now, marks: marksOf(was, now) }));
}

/** An answer, and by which message it came: that one's view, and its place among those of both lists. */
type Standing = Answer & { readonly view: View; readonly source: number };
/** A message: what it shows and asks. `isPair`: one sentence by itself, with the likest of the second edition. */
type Asking = { readonly view: View; readonly isPair: boolean };
type Pair = { readonly at: string; readonly as: string; readonly share: number };

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export function twoEditions(
  { rules, digest }: Handed,
  input: { readonly first: Document; readonly second: Document },
): Made<TwoEditions> {
  const documents = [input.first, input.second];
  const tooLong = beyond("text", handedIn(documents, []), TEXT_IN_PARTS);
  if (tooLong !== null) return tooLong;
  const { papers, lineOf, quoteOf } = numbered(
    readOf(documents),
    [],
    (paper, sentence) => `${paper === 1 ? "E" : "F"}${sentence}`,
  );
  const from = compared({ papers, lineOf });
  const { texts, one, two, likest } = from;
  const { first, second, pairs, owners, labels, open } = texts;
  // Where one edition has nothing that isn't in the other, what the other has beside it is gone, or new.
  const isAsked = open.first.length > 0 && open.second.length > 0;
  const lengthOf = (view: View): number => pagesOf(texts, view).length;
  const all = viewOf(texts, new Set(isAsked ? open.first : []), isAsked ? open.second : []);
  const isWhole =
    Math.max(all.first.length, all.second.length) <= AT_ONCE.sentences && beyond("text", lengthOf(all)) === null;
  if (!isWhole) {
    const most = Math.max(open.first.length, open.second.length);
    const tooMuch = beyond("parts", Math.ceil(most / OF_A_PART.sentences));
    if (tooMuch !== null) return tooMuch;
  }
  const apart = isWhole ? null : editionsApart(texts, lengthOf);
  const tooMany = beyond("parts", apart?.cut ?? 0);
  if (tooMany !== null) return tooMany;
  const views = !isAsked ? [] : (apart?.parts ?? [all]);

  function jobOf({ view, isPair }: Asking): Job {
    const marks = [...view.asked];
    const asking = isPair ? ASKING_OF_ONE : askingOf(!isWhole);
    const shape: Shape = {
      is: "parts",
      parts: {
        stands: { is: "choice", of: [...view.second.filter(texts.isOpen), NONE] },
        otherwise: { is: "text", orNone: true },
      },
    };
    // The two of a pair stand alone: nothing is said of what is left out round about them.
    const lineIn = (at: string): string => `${at} ${lineOf(at) ?? ""}`;
    const pages = (shown: Shown): string =>
      isPair
        ? `P1\n${shown.first.map(lineIn).join("\n")}\n\nP2\n${shown.second.map(lineIn).join("\n")}`
        : pagesOf(texts, shown);
    return {
      ...{ name: "two_editions", version: VERSION, digest, told: rules.work, hasForm: true },
      elements: marks.map((id): Element => ({ id, words: "", form: FORM, shape })),
      asks: (again) => {
        if (again === null)
          return [asking, isPair ? formOfOne(marks[0] ?? "") : formOfAll(marks), pages(view)].join("\n\n");
        // The exchange says the form of what is asked again.
        // Any sentence of the second edition may be the one, so that only the first has some to leave out.
        const first = again.way === "narrow" ? viewOf(texts, new Set(again.ids), []).first : view.first;
        return [asking, pages({ first: first.filter(view.has), second: view.second })].join("\n\n");
      },
      cite: (at) => (view.has(at) ? lineOf(at) : null),
      mend: (_, value) => mended(value),
      check: (values) => checked(from, values, view),
      later: null,
    };
  }
  const pairOf = ({ at, as }: Pair): Asking => ({
    isPair: true,
    view: { first: [at], second: [as], asked: new Set([at]), has: (one) => one === at || one === as },
  });
  const inFull = (view: View): Asking => ({ view, isPair: false });
  const jobs = views.map((view) => jobOf(inFull(view)));

  /** What came of a list, by the sentences. */
  const cameTo = (
    list: readonly Asking[],
    came: readonly Came[],
    begin: number,
  ): readonly (readonly [string, Standing])[] =>
    list.flatMap((asking, n) => {
      const answerOf = answersOf(jobOf(asking), came[n]);
      return [...asking.view.asked].map(
        (id) => [id, { ...answerOf(id), view: asking.view, source: begin + n }] as const,
      );
    });
  const ofFirstList = (came: readonly Came[]): ReadonlyMap<string, Standing> =>
    new Map(cameTo(views.map(inFull), came, 0));
  const isNamed = (answers: Iterable<readonly [string, Answer]>): ReadonlySet<string> =>
    new Set([...answers].flatMap(([, { value }]) => saidIn(value) ?? []));
  /** What is asked once more after these answers: of each sentence for which none is said to stand, by itself, the likest that
   *  nobody named; and of a matter in parts what lies between them. `paired` and `ought` have those of either that ought to be
   *  asked about, also where there is no room for them. */
  function againAfter(answers: ReadonlyMap<string, Standing>) {
    const named = isNamed(answers);
    const due = open.first.flatMap((at): readonly Pair[] => {
      if (saidIn(answers.get(at)?.value ?? null) !== null) return [];
      const found = likest(at, (as) => !named.has(as));
      return found === null ? [] : [{ at, ...found }];
    });
    const isOfMost = new Set(due.toSorted((a, b) => b.share - a.share).slice(0, MOST_PAIRS));
    const said = [...answers].flatMap(([id, { value }]) => {
      const as = saidIn(value);
      return as === undefined ? [] : [[id, as] as const];
    });
    const units = apart?.askedAgain(new Map(said), new Map(due.map(({ at, as }) => [at, as] as const)));
    return {
      list: [...due.filter((each) => isOfMost.has(each)).map(pairOf), ...(units?.parts ?? []).map(inFull)],
      paired: new Set(due.map(({ at }) => at)),
      ought: units?.ought ?? new Set<string>(),
    };
  }

  const own = (at: string): Quote => {
    const quote = quoteOf(at);
    if (quote === null) throw new Error("a sentence has no words");
    return quote;
  };
  /** The marks are the program's own, so that a fault has the sentence that an answer doesn't go with among its quotes. A way that is
   *  the AI's own line isn't handed on. */
  const told = (findings: readonly Omit<Finding, "says">[]) =>
    faultsOf(
      findings.map(({ ways, ...each }) => ({
        ...each,
        ...(ways?.every((way) => [NONE, "gone", "nothing"].includes(way) || quoteOf(way) !== null) ? { ways } : {}),
        at: [...(each.at ?? []), ...(each.other === undefined ? [] : [each.other])],
      })),
      quoteOf,
      (mark) => quoteOf(mark)?.document ?? mark,
    );

  function resultOf(cameFirst: readonly Came[], cameSecond: readonly Came[]): TwoEditions {
    const before = ofFirstList(cameFirst);
    const again = againAfter(before);
    const after = new Map<string, readonly Standing[]>();
    for (const [id, each] of cameTo(again.list, cameSecond, jobs.length))
      after.set(id, [...(after.get(id) ?? []), each]);
    const answers = new Map<string, Standing>();
    /** Those of which something that was to be asked once more wasn't answered. */
    const isOwed = new Set<string>();
    for (const [id, answer] of before) {
      const usable = (after.get(id) ?? []).filter(({ value }) => saidIn(value) !== undefined);
      // One that names a line goes first, and the answer to the two alone before that to a part.
      answers.set(id, usable.find(({ value }) => saidIn(value) !== null) ?? usable[0] ?? answer);
      const due = Number(again.paired.has(id)) + Number(again.ought.has(id));
      if (usable.length < due) isOwed.add(id);
    }
    const named = isNamed(answers);
    /** Those of the second edition that stand for none, and of which that isn't sure: an answer that another took the place of named
     *  it, or it was shown to a sentence that then gave up its line for none, and wasn't asked about this one again. */
    const isDoubted = new Set<string>();
    const hasGivenUp = new Set<string>();
    const isDeniedBy = (id: string, as: string): boolean =>
      (after.get(id) ?? []).some(({ value, view }) => saidIn(value) === null && view.has(as));
    for (const [id, answer] of before) {
      const now = saidIn(answers.get(id)?.value ?? null);
      for (const { value } of [answer, ...(after.get(id) ?? [])]) {
        const as = saidIn(value);
        if (typeof as === "string" && !named.has(as)) isDoubted.add(as);
      }
      if (now !== null || typeof saidIn(answer.value) !== "string") continue;
      for (const as of answer.view.second)
        if (texts.isOpen(as) && !named.has(as) && !isDeniedBy(id, as)) {
          isDoubted.add(as);
          hasGivenUp.add(id);
        }
    }
    const sourceOf = (id: string): number | undefined => answers.get(id)?.source;
    const between = clashesIn(new Map([...answers].map(([id, { value }]) => [id, value] as const)), sourceOf);
    /** What stands in the result beside an answer. Its clash with one that doesn't stand any more is over. */
    const faultsBeside = (id: string, { findings, isReached }: Answer) =>
      !isReached
        ? [faultOf("not_reached")]
        : told([
            ...findings.filter(({ other }) => other === undefined || sourceOf(other) === sourceOf(id)),
            ...(between.get(id) ?? []),
          ]);

    // That nothing stands for a sentence hangs on all of the other edition.
    const isBack = jobs.every((_, n) => cameFirst[n]?.elements.some(({ value }) => value !== null) ?? false);
    const isAllSaid =
      isBack && isOwed.size === 0 && [...answers.values()].every(({ value }) => saidIn(value) !== undefined);
    // Of an edition without a word nothing is known, and it isn't said of the other's sentences that they are gone or new.
    const unread = papers.filter(({ sentences }) => sentences.length === 0).map(({ document }) => document.id);
    const placed = new Map(
      open.first.map((at) => {
        const as = saidIn(answers.get(at)?.value ?? null);
        const isGone = as === null && isBack && !isOwed.has(at) && !hasGivenUp.has(at);
        const near = typeof as === "string" || isGone ? null : (likest(at, (other) => !named.has(other))?.as ?? null);
        return [at, { as: as ?? null, isNone: as === null, isGone, near }] as const;
      }),
    );
    const differ = differing(from, (at) => pairs.get(at) ?? placed.get(at)?.as ?? placed.get(at)?.near ?? null);
    /** The AI's line, as long as no figure stands in it that neither sentence has. */
    const otherwiseOf = ({ value, view }: Standing, both: readonly string[]): AiWords | "nothing" | null => {
      const { otherwise } = doneOf(value);
      if (otherwise === null || otherwise === "nothing") return otherwise;
      return otherwise === "gone" || strangeIn(from, view, otherwise, both).length > 0 ? null : aiWords(otherwise);
    };
    const settled = { as: null, otherwise: null, near: null, differ: null, faults: [], open: null } as const;
    const users = new Map<string, string>();
    for (const [at, { as }] of placed) if (as !== null && !users.has(as)) users.set(as, at);
    return {
      unread,
      first: first.map(({ at }) => {
        const quote = own(at);
        const pair = pairs.get(at);
        if (pair !== undefined) return { ...settled, quote, label: labels.get(at) ?? "same", as: own(pair) };
        const answer = answers.get(at);
        const place = placed.get(at);
        if (answer === undefined || place === undefined)
          return { ...settled, quote, label: unread.length > 0 ? null : "gone" };
        const { as, isNone, isGone, near } = place;
        const beside = as ?? near;
        return {
          ...{ quote, label: as !== null ? "worded" : isGone ? "gone" : null, as: as === null ? null : own(as) },
          otherwise: as === null ? null : otherwiseOf(answer, [at, as]),
          near: near === null ? null : own(near),
          differ: beside === null ? null : differ(at, beside),
          faults: [
            ...faultsBeside(at, answer),
            ...(isNone && !isGone ? [faultOf("not_compared", two.document.id)] : []),
          ],
          open: aiWords(answer.open),
        };
      }),
      second: second.map(({ at }) => {
        const stands = owners.get(at) ?? users.get(at);
        const isNew = stands === undefined && unread.length === 0 && (!isAsked || (isAllSaid && !isDoubted.has(at)));
        const isLeft = stands === undefined && unread.length === 0 && !isNew;
        return {
          ...{ quote: own(at), label: isNew ? "new" : null, of: stands === undefined ? null : own(stands) },
          ...{ faults: isLeft ? [faultOf("not_compared", one.document.id)] : [], open: null },
        };
      }),
    };
  }
  const withLikest = isAsked ? open.first.filter((at) => likest(at, () => true) !== null).length : 0;
  return {
    ...{ ok: true, jobs, resultOf },
    mostMore: Math.min(withLikest, MOST_PAIRS) + (apart === null ? 0 : jobs.length),
    more: (came) => (haveEnded(jobs, came) ? againAfter(ofFirstList(came)).list.map(jobOf) : null),
  };
}
