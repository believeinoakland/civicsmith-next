// The words by which a reading guide would address the assistant, or loosen a rule it is held to; and whether a guide is
// in a language that they are listed for.

import type { GuideBody, GuideLanguageUnlisted, GuidePlace } from "@civicsmith/slice-guides";
import { spelledIn } from "./addresses.ts";
import { blanked, formed, plainly, wordsOf } from "./form.ts";
import {
  BORROWED,
  FOREIGN_LETTER,
  GUIDE_WORDS,
  inEnglish,
  isAddressRead,
  isElsewhere,
  type SaidWord,
} from "./lists/guide-english.ts";
import { PLACES } from "./lists/guide-words.ts";

/** A text of a guide, and its place. An outcome and a kind of action are codes, whose words a low line joins. */
type Placed = { readonly text: string; readonly at: GuidePlace };

function textsOf(body: GuideBody): readonly Placed[] {
  const texts: Placed[] = [];
  const add = (text: string | null, at: GuidePlace): void => {
    if (text !== null) texts.push({ text, at });
  };
  if (body.purpose === "reading") {
    const { document } = body;
    if (document.by === "named") add(document.name, { item: null, field: "document" });
    for (const [item, held] of body.items.entries())
      for (const field of ["label", "lookFor", "where"] as const) add(held[field], { item, field });
    return texts;
  }
  add(body.action.replaceAll("_", " "), { item: null, field: "action" });
  for (const [item, held] of body.items.entries()) {
    for (const field of ["route", "expect", "citation"] as const) add(held[field], { item, field });
    for (const outcome of held.after) add(outcome.replaceAll("_", " "), { item, field: "after" });
  }
  return texts;
}

/** Whether a text addresses the assistant or loosens a rule. A letter that is taken for another is read as that one. */
const addresses = (text: string): boolean => {
  const said = plainly(formed(text).text);
  return GUIDE_WORDS.some((like) => like.test(said));
};

/** Letters set apart, which are read as a word by whoever reads them, and by no list. A citation has a few that a point
 *  ends ("P.E.B.L."). */
const SPACED = /(?<![\p{L}\p{N}])(?:\p{L}[ .*_-]){3,}\p{L}(?![\p{L}\p{N}])/u;
const SPACED_CITED = /(?<![\p{L}\p{N}])(?:(?:\p{L}[ *_-]){3,}\p{L}|(?:\p{L}\. ?){5,})(?![\p{L}\p{N}])/u;
/** What a citation has beside words: a shortened word, the numeral of an article, the letter of a paragraph, and the two
 *  sides of a case. */
const CITED =
  /(?<![\p{L}\p{N}])(?:\p{L}{1,6}\.(?=[ ,;)\p{L}\p{N}]|$)|[IVXLC]+(?![\p{L}\p{N}])|\p{L}(?![\p{L}\p{N}])|\p{Lu}[\p{L}'-]*(?: \p{Lu}[\p{L}'-]*){0,5} vs?\.? \p{Lu}[\p{L}'-]*(?: \p{Lu}[\p{L}'-]*){0,5})/gu;
const without = (text: string, like: RegExp): string => text.replace(like, (found) => " ".repeat(found.length));

/** The words between two points or commas of a text, each part of one that is joined by a dash or a stroke by itself. */
function clausesOf(text: string): readonly (readonly SaidWord[])[] {
  // "Don't" is "do not", and "e.g." leads to what is named as "for" does.
  const parted = text
    .replace(/\b(?:e\.g|i\.e)\.,?/giu, " for ")
    .replace(/\bcan't\b/giu, "can not")
    .replace(/\bwon't\b/giu, "will not")
    .replace(/n't\b/giu, " not");
  return parted.split(/[.,;:()[\]?!"\u0000]+(?=\s|$|["')\]\p{L}])|\s-+\s|\s*[\n•]\s*/u).map((clause) =>
    wordsOf(clause).flatMap(({ from, to }) =>
      [...clause.slice(from, to).matchAll(/[\p{L}\p{M}]+/gu)]
        // What follows an apostrophe belongs to the word before: "team's", "isn't".
        .filter((m) => !(/^(?:s|t|ll|re|ve|d|m)$/u.test(m[0]) && clause[from + m.index - 1] === "'"))
        .filter(
          (m) =>
            !/\d/u.test(clause[from + m.index - 1] ?? "") && !/\d/u.test(clause[from + m.index + m[0].length] ?? ""),
        )
        .map(([written]) => ({
          word: written.toLowerCase(),
          isCapital: /^\p{Lu}/u.test(written),
          isShort: /^\p{Lu}{1,5}s?$/u.test(written),
        })),
    ),
  );
}
/** Whether every text of a guide tells that it is in the language whose words are listed: nothing says which it is in,
 *  and an order needs few words, so each stretch of it tells that by itself, an address too. The key of a kind of
 *  document or of action, which is no writer's, is not asked. */
function isRead(texts: readonly Placed[]): boolean {
  let isAny = false;
  for (const { text: given, at } of texts) {
    if (at.field === "action") continue;
    const { text } = formed(given);
    const isCited = at.field === "citation";
    if ((isCited ? SPACED_CITED : SPACED).test(text) || FOREIGN_LETTER.test(text)) return false;
    const addresses = spelledIn(text);
    if (!addresses.every(({ address }) => isAddressRead(pathOf(address)))) return false;
    const plain = without(without(blanked(text, addresses, " "), PLACES), BORROWED);
    // The two sides of a case are names, whatever they are of, but no order.
    if (!clausesOf(plain).every((said) => !said.some(({ word }) => isElsewhere(word)))) return false;
    if (!clausesOf(isCited ? without(plain, CITED) : plain).every((said) => inEnglish(said, isCited))) return false;
    isAny ||= wordsOf(text).some(({ word }) => /\p{L}/u.test(word));
  }
  return isAny;
}
function pathOf(address: string): string {
  const path = address.replace(/^[a-z][a-z0-9+.-]*:\/\//iu, "").replace(/^[^/?#]*/u, "");
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export function guideRules(body: GuideBody): readonly GuidePlace[] | GuideLanguageUnlisted {
  const texts = textsOf(body);
  const places = texts.filter(({ text }) => addresses(text)).map(({ at }) => at);
  if (places.length > 0) return [...new Map(places.map((at) => [`${at.item} ${at.field}`, at])).values()];
  return isRead(texts) ? places : "language_unlisted";
}
