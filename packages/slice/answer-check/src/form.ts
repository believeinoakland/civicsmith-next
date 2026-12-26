// One form of a text, by which everything here is compared: Unicode's compatibility form, one space for any run of
// them, one mark for each kind of quotation mark, apostrophe and dash, and nothing that can't be seen. Each character of
// it knows which characters of the text it stands for, so that what is found in the form is shown as the text has it.

/** A text in the one form, with where each character of it begins and ends in the text it was made from. */
export type Formed = {
  readonly source: string;
  readonly text: string;
  readonly from: readonly number[];
  readonly to: readonly number[];
};

/** What stands in place of a quote once it has been judged: a character of private use, which no text keeps. */
export const QUOTED = "\uE000";
/** What stands in place of a name that was read, and of a set phrase, once either is known for one. */
export const NAMED = "\uE001";

const UNSEEN = /[\p{Cf}\p{Cc}\p{Co}\p{Cs}\p{Cn}\uFE00-\uFE0F]/u;
const DOUBLE = /[“”„‟«»「」『』〝〞＂]/u;
const SINGLE = /[‘’‚‛‹›ʼ＇`´]/u;
const DASH = /[‐‑‒–—―−﹘﹣－]/u;

/** Takes a text, and returns it in the one form. */
export function formed(source: string): Formed {
  const pieces: string[] = [];
  const from: number[] = [];
  const to: number[] = [];
  let last = "";
  // Plain characters stand as they are, a run of them at a time, up to one that a mark is written over.
  for (const found of source.matchAll(/[!-~]+(?!\p{M})|\p{White_Space}+|\P{M}\p{M}*|\p{M}+/gu)) {
    const at = found.index;
    const [given] = found;
    const end = at + given.length;
    if (/^[!-~]+$/u.test(given)) {
      pieces.push(given);
      last = given;
      for (let n = 0; n < given.length; n++) {
        from.push(at + n);
        to.push(at + n + 1);
      }
      continue;
    }
    let made: string;
    if (/^\p{White_Space}/u.test(given)) made = " ";
    else if (DOUBLE.test(given)) made = '"';
    else if (SINGLE.test(given)) made = "'";
    else if (DASH.test(given)) made = "-";
    // A raised figure or a fraction isn't taken apart: "10½" would read as 101, and a half.
    else if (/\p{No}/u.test(given)) made = given;
    else made = [...given.normalize("NFKC")].filter((c) => !UNSEEN.test(c)).join("");
    if (made === "") continue;
    // Two runs of spaces with something unseen between them are one.
    if (made === " " && last === " ") {
      to[to.length - 1] = end;
      continue;
    }
    pieces.push(made);
    last = made;
    for (let n = 0; n < made.length; n++) {
      from.push(at);
      to.push(end);
    }
  }
  return { source, text: pieces.join(""), from, to };
}

/** Takes a formed text and a stretch of its form, and returns that stretch as the text has it. */
export function asWritten(of: Formed, from: number, to: number): string {
  return to <= from ? "" : of.source.slice(of.from[from] ?? 0, of.to[to - 1] ?? of.source.length);
}

/** Takes a text and stretches of it, in order and apart, and returns it as long as before with another character for
 *  each of theirs. */
export function blanked(
  text: string,
  stretches: readonly { readonly from: number; readonly to: number }[],
  by: string,
): string {
  if (stretches.length === 0) return text;
  const pieces: string[] = [];
  let at = 0;
  for (const { from, to } of stretches) {
    pieces.push(text.slice(at, from), by.repeat(to - from));
    at = to;
  }
  pieces.push(text.slice(at));
  return pieces.join("");
}

const WORD = /[\p{L}\p{N}]/u;
const DIGIT = /\p{Nd}/u;

/** Whether a stretch begins and ends where words and figures do: it cuts no word, takes no part of a figure for the
 *  whole ("12" of "12,500", or of "-12"), and so says what the text says there. */
function whole(text: string, from: number, to: number): boolean {
  const first = text[from] ?? "";
  const last = text[to - 1] ?? "";
  const before = text[from - 1] ?? "";
  const after = text[to] ?? "";
  if (WORD.test(first) && WORD.test(before)) return false;
  if (WORD.test(last) && WORD.test(after)) return false;
  if (DIGIT.test(first)) {
    if (/[.,]/.test(before) && DIGIT.test(text[from - 2] ?? "")) return false;
    if (before === "-" && !WORD.test(text[from - 2] ?? "")) return false;
    if (/\p{Sc}/u.test(before)) return false;
  }
  if (DIGIT.test(last)) {
    if (/[.,]/.test(after) && DIGIT.test(text[to + 1] ?? "")) return false;
    if (after === "%") return false;
  }
  return true;
}

/** Takes a text in the one form and a text it is looked for in, and returns the first place where it stands whole, as
 *  that text has it, or `null`. */
export function standsIn(sought: string, held: Formed): string | null {
  if (!WORD.test(sought)) return null;
  for (let at = held.text.indexOf(sought); at !== -1; at = held.text.indexOf(sought, at + 1)) {
    if (whole(held.text, at, at + sought.length)) return asWritten(held, at, at + sought.length);
  }
  return null;
}

/** Each word of a text in the one form, in small letters, with its place; what belongs to it (`'s`) taken off. A
 *  number with its points, dashes and strokes is one word, as "2019-044" is. */
export function wordsOf(text: string): { readonly word: string; readonly from: number; readonly to: number }[] {
  const found: { word: string; from: number; to: number }[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}\p{M}]+(?:[-./:'&][\p{L}\p{N}\p{M}]+)*/gu)) {
    const word = m[0].toLowerCase().replace(/'s$/u, "");
    found.push({ word, from: m.index, to: m.index + m[0].length });
  }
  return found;
}

/** Each word of a text, and each part of one joined by a dash, a point or a stroke. */
export function wordSet(texts: Iterable<string>): Set<string> {
  const set = new Set<string>();
  for (const text of texts) {
    for (const { word } of wordsOf(text)) {
      set.add(word);
      for (const part of word.split(/[-./:&]/u)) if (part !== "") set.add(part);
    }
  }
  return set;
}

/** Where each sentence of a text begins and ends. A point after a short title or a single letter ends none. */
export function sentencesOf(text: string): { readonly from: number; readonly to: number }[] {
  const found: { from: number; to: number }[] = [];
  let from = 0;
  for (const m of text.matchAll(new RegExp(`[.?!;]["')\\]${QUOTED}]*\\s+(?=\\S)`, "gu"))) {
    const upTo = text.slice(from, m.index + 1);
    if (/(?:^|[\s(])(?:\p{L}|Mr|Mrs|Ms|Dr|St|No|Nos|Sec|Inc|Co|Jr|Sr|vs|v|p|pp|e\.g|i\.e|U\.S|Art|Ch)\.$/u.test(upTo)) {
      continue;
    }
    const to = m.index + m[0].length;
    found.push({ from, to });
    from = to;
  }
  if (from < text.length) found.push({ from, to: text.length });
  return found;
}
