// What a member quotes in a text from a document that the quotation's own sentence cites: a passage of that document, as a
// filled blank is (the contract's head, "a document's passage in a text"). It is kept as a blank of its own, which no page
// shows while it is filled, so that all that follows once a document is expunged follows for it too. A quotation is told by
// its marks and by the place where it is found, letter for letter, and by nothing that it is merely like.

import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { readBefore } from "@civicsmith/kernel-passages";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { contentNamed } from "@civicsmith/slice-content";
import type { QuotedName } from "../contract.ts";
import { Quotable } from "./accusing.ts";
import { bareWords, isFew } from "./cutting.ts";
import type { Eyes } from "./eyes.ts";
import { documentsIn, fillsHeld, fillsKept, isShortQuoted, passagesIn, said, versionsHeld, writtenBy } from "./held.ts";
import { sentencesAt } from "./splitting.ts";
import { runIn, type State } from "./state.ts";
import { WORDS } from "./tables.ts";
import {
  filledAt,
  isQuoted,
  quotationsIn,
  quotedName,
  STATEMENT,
  type Stretch,
  sentenceKey,
  spelled,
} from "./values.ts";
import { type BlankKept, keepFill, keepPassages, type MarkKept } from "./write.ts";

type Document = Id<string>;

/** What a member leaves out of a quotation, or puts into it, and a blank that stands open in it. */
const NOT_QUOTED = /\[[^\]\n]*\]|…|\.{3,}|\.(?: \.){2,}|\{\{.*?\}\}/gsu;
/** The parts of a stretch around what is cut from it, those without a letter or a digit left out. */
function around(words: string, { from, to }: Stretch, cuts: readonly Stretch[]): readonly Stretch[] {
  const parts: Stretch[] = [];
  let at = from;
  for (const cut of cuts.filter((one) => one.to >= from && one.from <= to)) {
    parts.push({ from: at, to: Math.min(cut.from, to) });
    at = Math.max(at, cut.to);
  }
  return [...parts, { from: at, to }].flatMap((part) => {
    if (part.to <= part.from) return [];
    const said = words.slice(part.from, part.to);
    const trimmed = { from: part.from + said.length - said.trimStart().length, to: part.to };
    const end = trimmed.from + said.trim().length;
    return bareWords(said) === "" ? [] : [{ from: trimmed.from, to: end }];
  });
}
const saidIn = (words: string, { from, to }: Stretch): readonly Stretch[] =>
  around(
    words,
    { from, to },
    [...words.slice(from, to).matchAll(NOT_QUOTED)].map(({ 0: all, index }) => ({
      from: from + index,
      to: from + index + all.length,
    })),
  );

const told = (words: string): string => bareWords(words).toLowerCase();
/** What a document holds, by which a quotation is looked for in it: the passages cited of it, and all of its text. */
function textsOf({ state, ctx }: Eyes, [document, pieces]: readonly [Document, Quotable["named"][number][1]]) {
  return state.once(ctx, `quoted ${document} ${JSON.stringify(pieces)}`, (): readonly string[] => {
    const read = passageParts(state.given.texts, ctx, document, { kind: "document", ref: "document" });
    const cited = pieces.length === 0 ? [] : contentNamed(state.given.contents, ctx, [...pieces]);
    return [
      ...cited.flatMap((one) => (one?.text?.words == null ? [] : [told(one.text.words)])),
      ...(read.ok ? [told([...read.value].map(({ text }) => text).join("\n\n"))] : []),
    ];
  });
}

/** A part of a quotation, with the documents whose passage it is, and whether that quotation has a few letters in all. */
type Found = { readonly part: Stretch; readonly of: readonly Document[]; readonly isShort: boolean };
/** What is found of a quotation, by what tells of its parts whose each is: those parts; or, where it is none, what is
 *  found of the quotations within it. */
function foundIn(
  words: string,
  quotation: Stretch,
  ofEach: (parts: readonly Stretch[], quotation: Stretch) => readonly (readonly Document[])[],
): readonly Found[] {
  const parts = saidIn(words, quotation);
  const each = ofEach(parts, quotation);
  const isShort = isFew(bareWords(parts.map((one) => words.slice(one.from, one.to)).join(" ")).length);
  const found = parts.flatMap((part, at): readonly Found[] => {
    const of = [...new Set(each[at] ?? [])];
    return of.length === 0 ? [] : [{ part, of, isShort }];
  });
  return found.length > 0 ? found : quotationsIn(words, quotation).flatMap((one) => foundIn(words, one, ofEach));
}
/** Passages that the text is known to quote, each by its words (`told`). */
type Known = readonly { readonly said: string; readonly of: readonly Document[] }[];
const ofKnown = (known: Known, words: string, { from, to }: Stretch): readonly Document[] => {
  const mine = told(words.slice(from, to));
  return known.flatMap((one) => (one.said === mine ? one.of : []));
};
/** What was found within the value of another blank: of which documents, and whether none of it has more than a few letters. */
type Within = { readonly of: readonly Document[]; readonly isShort: boolean };
/** Words with what was found in them set apart, in blanks named from the place `first` on; and by the name of each other
 *  blank in whose value some of it stands what that is. */
function setApart(open: string, laid: ReturnType<typeof filledAt>, found: readonly Found[], first: number) {
  const { words, spans, opens, closes } = laid;
  const quoted: (BlankKept & { readonly name: QuotedName })[] = [];
  const within = new Map<string, Within>();
  let [said, from] = ["", 0];
  for (const { part, of: documents, isShort } of found) {
    for (const span of spans.filter((one) => meets(one, part))) {
      const before = within.get(span.blank) ?? { of: [], isShort: true };
      within.set(span.blank, {
        of: [...new Set([...before.of, ...documents])],
        isShort: before.isShort && isShort,
      });
    }
    for (const mine of around(words, part, spans)) {
      const name = quotedName(first + quoted.length);
      const value = words.slice(mine.from, mine.to);
      const passages = [{ of: documents, bare: bareWords(value), isShort }];
      quoted.push({ name, value, from: { changed: documents }, acts: [], through: [], passages });
      said += `${open.slice(from, opens(mine.from))}{{${name}}}`;
      from = closes(mine.to);
    }
  }
  return { words: said + open.slice(from), quoted, within };
}
const meets = (one: Stretch, other: Stretch): boolean => one.from < other.to && other.from < one.to;
const allOf = (words: string): readonly Stretch[] => quotationsIn(words, { from: 0, to: words.length });

/** A version's words and its fills, each quotation of a document that its sentence cites, or that fills a blank of that
 *  sentence, in a blank of its own, and the same quotation wherever else it stands. Where it is of several documents it
 *  goes with any of them. Where a member gives back what an earlier version quoted it is of the same document, though they
 *  may not see that themself. At once. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function withQuotations(
  eyes: Eyes,
  of: {
    readonly words: string;
    readonly fills: readonly BlankKept[];
    readonly marks: readonly MarkKept[];
    readonly language: string;
    /** The text, `null` for one that begins. */
    readonly text: string | null;
  },
): { readonly words: string; readonly fills: readonly BlankKept[] } {
  const { words: open, fills, marks, language, text } = of;
  const laid = filledAt(open, writtenBy(fills.map((one) => ({ ...one, blank: one.name }))));
  const { words, spans } = laid;
  const all = allOf(words);
  if (all.length === 0) return { words: open, fills };

  const { state } = eyes;
  const cites = new Map(marks.map((one) => [one.sentence, one.cites] as const));
  // Words that composing changed where a blank meets them stand at other places than are told here: all cites count then.
  const isSpelled = spelled(words) === words;
  const sentences = sentencesAt(state, words, language);
  const documentsFor = (quotation: Stretch) => {
    const mine = sentences.filter((one) => !isSpelled || meets(one, quotation));
    const quotable = new Quotable(eyes, "naming");
    for (const { words: sentence } of mine)
      for (const { on } of cites.get(sentenceKey(sentence)) ?? []) quotable.cited(on);
    for (const span of spans.filter((one) => mine.some((sentence) => meets(sentence, one)))) {
      const fill = fills.find(({ name }) => name === span.blank);
      if (fill === undefined || fill.name === STATEMENT) continue;
      for (const document of [...documentsIn(fill), ...(fill.passages ?? []).flatMap((one) => one.of)])
        quotable.document(document);
    }
    return quotable.named;
  };
  const before: Known = (text === null ? [] : versionsHeld(state, text)).flatMap((version) =>
    fillsHeld(state, version).flatMap((one) =>
      isQuoted(one.blank) && one.value !== null ? [{ said: told(one.value), of: passagesIn(one) }] : [],
    ),
  );
  const ofCited = (parts: readonly Stretch[], quotation: Stretch): readonly (readonly Document[])[] => {
    const said = parts.map((one) => told(words.slice(one.from, one.to)));
    const documents = parts.length === 0 ? [] : documentsFor(quotation);
    const holding = documents.flatMap((one) => {
      const texts = textsOf(eyes, one);
      return said.every((part) => texts.some((each) => each.includes(part))) ? [one[0]] : [];
    });
    return parts.map((part) => [...holding, ...ofKnown(before, words, part)]);
  };
  const cited = all.flatMap((one) => foundIn(words, one, ofCited));
  const here: Known = cited.map(({ part, of }) => ({ said: told(words.slice(part.from, part.to)), of }));
  const found = all.flatMap((one) =>
    foundIn(words, one, (parts, quotation) =>
      ofCited(parts, quotation).map((of, at) => {
        const part = parts[at];
        return of.length > 0 || part === undefined ? of : ofKnown(here, words, part);
      }),
    ),
  );
  const { quoted, within, ...apart } = setApart(open, laid, found, 0);
  return { words: apart.words, fills: [...fills.map((one) => quoting(one, within.get(one.name))), ...quoted] };
}
/** Sets apart in the versions before what a text is found to quote only now, as where its sentence cited nothing yet, so
 *  that it goes from those too. Each reads as it did. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function quotedEarlier(state: State, tx: Transaction, text: string, now: readonly BlankKept[]): void {
  const quoted = now.filter(({ name }) => isQuoted(name));
  for (const version of quoted.length === 0 ? [] : versionsHeld(state, text)) {
    const open = said(state, version.act, "words")?.words ?? null;
    if (open === null) continue;
    const known: Known = quoted.map(({ value, passages = [] }) => ({
      said: told(value),
      of: passages.flatMap((one) => one.of),
    }));
    const fills = fillsKept(state, version);
    const laid = filledAt(open, writtenBy(fills));
    const found = allOf(laid.words).flatMap((one) =>
      foundIn(laid.words, one, (parts) => parts.map((part) => ofKnown(known, laid.words, part))),
    );
    const first = fills.filter(({ blank }) => isQuoted(blank)).length;
    const { words, quoted: more, within } = setApart(open, laid, found, first);
    for (const one of fills) {
      const { blank, value, from, passages } = one;
      // What was set apart as one document's may be found now in another too, and goes with either.
      const inside = within.get(blank);
      const of = (inside?.of ?? []).filter((it) => !passagesIn(one).includes(it));
      if (value === null || inside === undefined || of.length === 0) continue;
      const before = passages.map(({ of, isShort }) => ({ of, bare: "", isShort }));
      const kept = { ...one, name: blank, value, passages: before };
      const anew = quoting(kept, { of, isShort: inside.isShort });
      if (anew !== kept) keepPassages(state, tx, { text, version: version.version, blank }, anew.passages ?? []);
    }
    if (more.length === 0) continue;
    for (const one of more) {
      // A version from before a document's file gave way names it by the passage alone, since what it names as read from
      // that file counts as gone with it, and these words stand in the file that there is now.
      const isOlder = (one.passages ?? []).some(({ of }) =>
        of.some((each) => readBefore(state.given.record, each, version.at)),
      );
      const kept = isOlder ? { ...one, from: "member" as const } : one;
      keepFill(state, tx, { text, version: version.version, act: version.act }, kept);
    }
    runIn(tx, sql`UPDATE ${WORDS} SET words = ${words} WHERE act = ${version.act} AND slot = 'words'`);
  }
}
/** A value that fills a blank, with a quotation in it: no blank stands within a value, so it goes whole with the document,
 *  as a passage that a member changed does. One that the record filled with passages goes with those already. In the
 *  letter as it was sent it stays like a short quotation by itself where it holds nothing else of a document. */
function quoting(one: BlankKept, within: Within | undefined): BlankKept {
  if (within === undefined || one.name === STATEMENT) return one;
  const { from, value, passages = [] } = one;
  const isOwn = from === "member" || (typeof from === "object" && "changed" in from);
  if (!isOwn && passages.length > 0) return one;
  const before = isOwn ? [...documentsIn(one), ...passages.flatMap((each) => each.of)] : [];
  const of = [...new Set([...before, ...within.of])];
  const isShort = within.isShort && (before.length === 0 || isShortQuoted({ passages }));
  return { ...one, from: isOwn ? { changed: of } : from, passages: [{ of, bare: bareWords(value), isShort }] };
}
