// What a member quotes in a text from a document that the quotation's own sentence cites: a passage of that document, as a
// filled blank is (the contract's head, "a document's passage in a text"). It is kept as a blank of its own, which no page
// shows while it is filled, so that all that follows once a document is expunged follows for it too. A quotation is told by
// its marks and by the place where it is found, letter for letter, and by nothing that it is merely like.

import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { contentNamed } from "@civicsmith/slice-content";
import { Quotable } from "./accusing.ts";
import { bareWords } from "./cutting.ts";
import type { Eyes } from "./eyes.ts";
import { documentsIn, type FillHeld, fillsHeld, passagesIn, type VersionHeld, writtenBy } from "./held.ts";
import { sentencesAt } from "./splitting.ts";
import { filledAt, isQuoted, quotedName, STATEMENT, sentenceKey, spelled } from "./values.ts";
import type { BlankKept, MarkKept } from "./write.ts";

type Stretch = { readonly from: number; readonly to: number };
type Document = Id<string>;

/** A pair of quotation marks with what stands between them, one pair within another among it; and a mark that opens a
 *  paragraph's quotation which only a later paragraph closes. */
const QUOTED =
  /“(?:[^“”]|“[^“”]*”)*”|“[^“”\n]*(?=\n|$)|„[^„“”]*[“”]|«(?:[^«»]|«[^«»]*»)*»|(?<!\d)"[^"]*"|(?<![\p{L}\p{N}])‘(?:[^‘’]|’(?=\p{L}))*’(?!\p{L})|(?<![\p{L}\p{N}])'(?=\p{L})(?:[^'\n]|'(?=\p{L}))*'(?!\p{L})/gu;
/** What stands within the marks of each quotation of words, from a place on. */
const quotationsIn = (words: string, { from, to }: Stretch): readonly Stretch[] =>
  [...words.slice(from, to).matchAll(QUOTED)].map(({ 0: all, index }) => ({
    from: from + index + 1,
    to: from + index + all.length - (/[“”»"’']$/u.test(all) && all.length > 1 ? 1 : 0),
  }));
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

/** A version's words and its fills, each quotation of a document that its sentence cites, or that fills a blank of that
 *  sentence, in a blank of its own. Where it is of several documents it goes with any of them. Where a member gives back
 *  what the version before quoted it is of the same document, though they may not see that themself. At once. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function withQuotations(
  eyes: Eyes,
  of: {
    readonly words: string;
    readonly fills: readonly BlankKept[];
    readonly marks: readonly MarkKept[];
    readonly language: string;
    readonly before: VersionHeld | null;
  },
): { readonly words: string; readonly fills: readonly BlankKept[] } {
  const { words: open, fills, marks, language, before } = of;
  const { words, spans, opens, closes } = filledAt(open, writtenBy(fills.map((one) => ({ ...one, blank: one.name }))));
  const all = quotationsIn(words, { from: 0, to: words.length });
  if (all.length === 0) return { words: open, fills };

  const { state } = eyes;
  const cites = new Map(marks.map((one) => [one.sentence, one.cites] as const));
  // Words that composing changed where a blank meets them stand at other places than are told here: all cites count then.
  const isSpelled = spelled(words) === words;
  const sentences = sentencesAt(state, words, language);
  const meets = (one: Stretch, other: Stretch) => one.from < other.to && other.from < one.to;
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
  const quotedBefore = (before === null ? [] : fillsHeld(state, before)).flatMap((one) =>
    isQuoted(one.blank) && one.value !== null ? [{ said: told(one.value), of: passagesIn(one) }] : [],
  );
  const given = (part: Stretch): readonly Document[] => {
    const said = told(words.slice(part.from, part.to));
    return quotedBefore.flatMap((one) => (one.said === said ? one.of : []));
  };
  type Found = { readonly part: Stretch; readonly of: readonly Document[] };
  const foundIn = (quotation: Stretch): readonly Found[] => {
    const parts = saidIn(words, quotation);
    const said = parts.map((one) => told(words.slice(one.from, one.to)));
    const documents = parts.length === 0 ? [] : documentsFor(quotation);
    const holding = documents.filter((one) => {
      const texts = textsOf(eyes, one);
      return said.every((part) => texts.some((text) => text.includes(part)));
    });
    const found = parts.flatMap((part): readonly Found[] => {
      const its = [...new Set([...holding.map(([document]) => document), ...given(part)])];
      return its.length === 0 ? [] : [{ part, of: its }];
    });
    return found.length > 0 ? found : quotationsIn(words, quotation).flatMap(foundIn);
  };

  const found = all.flatMap(foundIn);
  const quoted: BlankKept[] = [];
  let [said, from] = ["", 0];
  const filling = new Map<string, readonly Document[]>();
  for (const { part, of: documents } of found) {
    for (const span of spans.filter((one) => meets(one, part)))
      filling.set(span.blank, [...(filling.get(span.blank) ?? []), ...documents]);
    for (const mine of around(words, part, spans)) {
      const name = quotedName(quoted.length);
      const value = words.slice(mine.from, mine.to);
      const passages = [{ of: documents, bare: bareWords(value) }];
      quoted.push({ name, value, from: { changed: documents }, acts: [], through: [], passages });
      said += `${open.slice(from, opens(mine.from))}{{${name}}}`;
      from = closes(mine.to);
    }
  }
  const kept = fills.map((one) => quoting(one, [...new Set(filling.get(one.name) ?? [])]));
  return { words: said + open.slice(from), fills: [...kept, ...quoted] };
}
/** A value that fills a blank, with a quotation in it: no blank stands within a value, so it goes whole with the document,
 *  as a passage that a member changed does. One that the record filled with passages goes with those already. */
function quoting(one: BlankKept, documents: readonly Document[]): BlankKept {
  if (documents.length === 0 || one.name === STATEMENT) return one;
  const { from, value } = one;
  const isOwn = from === "member" || (typeof from === "object" && "changed" in from);
  if (!isOwn && (one.passages ?? []).length > 0) return one;
  const before = isOwn ? [...documentsIn(one), ...(one.passages ?? []).flatMap((each) => each.of)] : [];
  const of = [...new Set([...before, ...documents])];
  return { ...one, from: isOwn ? { changed: of } : from, passages: [{ of, bare: bareWords(value) }] };
}
/** Whether what fills a blank is a quotation in the member's own words, of which no page names a blank. */
export const isQuotation = ({ blank }: Pick<FillHeld, "blank">): boolean => isQuoted(blank);
