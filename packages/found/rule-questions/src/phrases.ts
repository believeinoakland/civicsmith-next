// The one comparison that every phrase of a list is held to (rule: phrases), and what else is told of a text by its words
// alone: where a sentence ends.

/** A text as phrases are compared: small letters, one space for any spacing, one mark for each way of drawing it, with
 *  the offsets in the text that each of its characters was made from. */
type Folded = { readonly text: string; readonly from: readonly number[]; readonly to: readonly number[] };

const DASH = /[-\u00ad\u2010-\u2015\u2212]/u;
const UNSEEN = /[\u00ad\u200b-\u200d\u2060\ufeff]/u;
const WORD = /[\p{L}\p{N}\p{M}]/u;
const MARKS: ReadonlyMap<string, string> = new Map([
  ...[..."‘’‚‛ʼ′`´"].map((c) => [c, "'"] as const),
  ...[..."“”„‟″«»"].map((c) => [c, '"'] as const),
]);

/** A hyphen at the end of a line either breaks a word or is the word's own, and nothing tells which: `joined` takes it
 *  for the first and `kept` for the second, and whoever looks for a phrase looks in both. */
function fold(text: string, breaks: "joined" | "kept"): Folded {
  let out = "";
  const from: number[] = [];
  const to: number[] = [];
  const put = (s: string, a: number, b: number) => {
    for (let k = 0; k < s.length; k++) {
      from.push(a);
      to.push(b);
    }
    out += s;
  };
  for (let i = 0; i < text.length; ) {
    const c = String.fromCodePoint(text.codePointAt(i) as number);
    const next = i + c.length;
    if (/\s/u.test(c)) {
      if (out !== "" && out.at(-1) !== " " && out.at(-1) !== "-") put(" ", i, next);
      i = next;
      continue;
    }
    if (DASH.test(c)) {
      const broken = /^[^\S\n\r]*(?:\r\n|\r|\n)\s*/u.exec(text.slice(next, next + 200));
      if (broken && breaks === "joined" && WORD.test(out.slice(-1))) {
        i = next + broken[0].length;
        continue;
      }
      if (c === "\u00ad" && !broken) {
        i = next;
        continue;
      }
      if (out.endsWith(" ")) {
        out = out.slice(0, -1);
        from.pop();
        to.pop();
      }
      put("-", i, next);
    } else if (!UNSEEN.test(c)) put(MARKS.get(c) ?? c.normalize("NFKD").toLowerCase().normalize("NFKD"), i, next);
    i = next;
  }
  return { text: out, from, to };
}

/** A text as one phrase is held against another whole: whether one lies in the other. */
export const folded = (text: string): string => fold(text, "joined").text.trim();

/** Whether the phrase that stands at `a` to `b` is of whole words, "12" in "12.5" or "1,200" being none. */
function whole(s: string, a: number, b: number): boolean {
  const first = s.charAt(a);
  if (WORD.test(first) && a > 0) {
    if (WORD.test(s.charAt(a - 1))) return false;
    if (/\d/.test(first) && /\d[.,]$/.test(s.slice(Math.max(0, a - 2), a))) return false;
  }
  const last = s.charAt(b - 1);
  if (!WORD.test(last)) return true;
  return !WORD.test(s.charAt(b)) && !(/\d/.test(last) && /^[.,]\d/.test(s.slice(b, b + 2)));
}

/** A phrase found: which of the sets given it is of, and where it stands. */
export type Hit<S extends string = string> = {
  readonly of: S;
  readonly phrase: string;
  readonly start: number;
  readonly end: number;
};

/** Where the phrases of several sets stand in a text, in its order; one that stands only inside a longer one is left
 *  out, whichever set the longer is of. */
export function hits<S extends string>(text: string, sets: Readonly<Record<S, readonly string[]>>): Hit<S>[] {
  const found = new Map<string, Hit<S>>();
  for (const breaks of ["joined", "kept"] as const) {
    const t = fold(text, breaks);
    for (const of of Object.keys(sets) as S[])
      for (const phrase of sets[of]) {
        const p = fold(phrase, "kept").text.trim();
        if (p === "") continue;
        for (let a = t.text.indexOf(p); a !== -1; a = t.text.indexOf(p, a + 1)) {
          if (!whole(t.text, a, a + p.length)) continue;
          const start = t.from[a] as number;
          const end = t.to[a + p.length - 1] as number;
          found.set(`${of} ${start} ${end}`, { of, phrase, start, end });
        }
      }
  }
  const all = [...found.values()].sort((x, y) => x.start - y.start || y.end - x.end);
  return all.filter((h) => !all.some((o) => o.start <= h.start && h.end <= o.end && o.end - o.start > h.end - h.start));
}

/** Whether a term stands in a text. */
export const termStands = (text: string, term: string): boolean => hits(text, { term: [term] }).length > 0;

/** Whether a sentence ends, or a blank line stands, in the text from `a` to `b`. A stop after one of the language's
 *  abbreviations ends none. */
export function endsBetween(text: string, a: number, b: number, abbreviations: readonly RegExp[]): boolean {
  if (/(?:\r\n|\r|\n)[^\S\r\n]*(?:\r\n|\r|\n)/.test(text.slice(a, b))) return true;
  for (const m of text.slice(a, b).matchAll(/[.!?]["'”’)\]]*(?=\s)/gu)) {
    const before = text.slice(Math.max(0, a + m.index - 40), a + m.index);
    if (!m[0].startsWith(".") || !abbreviations.some((r) => r.test(before))) return true;
  }
  return false;
}

/** Where one thing said ends and another may begin, by offset, in the order of the text: a sentence's end, a semicolon,
 *  a blank line, and a line that begins as a new item or a new sentence does. More of them than there are does no harm to
 *  who asks whether two words are of one sentence: it is told no. */
export function breaksIn(text: string, abbreviations: readonly RegExp[]): readonly number[] {
  const out: number[] = [];
  const all = /[.!?]["'”’)\]]*(?=\s)|;|(?:\r\n|\r|\n)(?=\s*(?:(?:\r\n|\r|\n)|[\p{Lu}\p{N}([•·*–—-]))/gu;
  for (const m of text.matchAll(all)) {
    const stop = m[0].startsWith(".") && text.slice(Math.max(0, m.index - 40), m.index);
    if (stop === false || !abbreviations.some((r) => r.test(stop))) out.push(m.index);
  }
  return out;
}

/** Whether a phrase has another of its own form beside it: "24-119" beside "24-118". */
export function othersAlike(text: string, term: string): boolean {
  const own = folded(term);
  const form = (s: string) => s.replace(/\p{N}/gu, "9").replace(/\p{L}/gu, "a");
  if (!/\p{N}/u.test(own)) return false;
  return folded(text)
    .split(/[\s,;:()]+/u)
    .some((w) => {
      const bare = w.replace(/[.'"]+$/, "");
      return bare !== own && form(bare) === form(own);
    });
}
