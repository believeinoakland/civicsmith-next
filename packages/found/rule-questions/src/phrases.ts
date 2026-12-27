// The one comparison that every phrase of a list is held to (rule: phrases).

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
  // Kept in pieces: a long text put together letter by letter, and looked at between, would be copied whole each time.
  const out: string[] = [];
  const from: number[] = [];
  const to: number[] = [];
  const put = (s: string, a: number, b: number) => {
    for (let k = 0; k < s.length; k++) {
      from.push(a);
      to.push(b);
    }
    if (s !== "") out.push(s);
  };
  for (let i = 0; i < text.length; ) {
    const c = String.fromCodePoint(text.codePointAt(i) as number);
    const next = i + c.length;
    if (/\s/u.test(c)) {
      const last = out.at(-1)?.at(-1);
      if (last !== undefined && last !== " " && last !== "-") put(" ", i, next);
      i = next;
      continue;
    }
    if (DASH.test(c)) {
      const broken = /^[^\S\n\r]*(?:\r\n|\r|\n)\s*/u.exec(text.slice(next, next + 200));
      if (broken && breaks === "joined" && WORD.test(out.at(-1)?.slice(-1) ?? "")) {
        i = next + broken[0].length;
        continue;
      }
      if (c === "\u00ad" && !broken) {
        i = next;
        continue;
      }
      if (out.at(-1) === " ") {
        out.pop();
        from.pop();
        to.pop();
      }
      put("-", i, next);
    } else if (!UNSEEN.test(c)) put(MARKS.get(c) ?? c.normalize("NFKD").toLowerCase().normalize("NFKD"), i, next);
    i = next;
  }
  return { text: out.join(""), from, to };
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

/** Texts already folded, by the list they were given in: a caller who asks of many sentences gives the same list each
 *  time, and holds it no longer than it asks. */
const foldedTexts = new WeakMap<readonly string[], readonly string[]>();
function foldedOf(texts: readonly string[]): readonly string[] {
  const held =
    foldedTexts.get(texts) ??
    texts.flatMap((text) => [...new Set((["joined", "kept"] as const).map((breaks) => fold(text, breaks).text))]);
  foldedTexts.set(texts, held);
  return held;
}

/** Which of the phrases stand whole in one of the texts. All are looked for in one reading of each text (Aho and
 *  Corasick), so many phrases take no longer than one. */
export function standAmong(phrases: readonly string[], texts: readonly string[]): ReadonlySet<string> {
  /** The phrases by the form they are compared in. */
  const sought = new Map<string, string[]>();
  for (const phrase of new Set(phrases)) {
    const form = fold(phrase, "kept").text.trim();
    const alike = sought.get(form);
    if (alike) alike.push(phrase);
    else if (form !== "") sought.set(form, [phrase]);
  }
  // A place is what has been matched so far, the beginning of a phrase; `next` leads from one by a character.
  const next: Map<string, number>[] = [new Map()];
  const ends: (string | null)[] = [null];
  for (const form of sought.keys()) {
    let at = 0;
    for (let k = 0; k < form.length; k++) {
      const c = form.charAt(k);
      let to = next[at]?.get(c);
      if (to === undefined) {
        to = next.push(new Map()) - 1;
        ends.push(null);
        next[at]?.set(c, to);
      }
      at = to;
    }
    ends[at] = form;
  }
  /** By place: the longest other beginning that what is matched there ends with; and the nearest such that is a whole
   *  phrase. */
  const back = new Int32Array(next.length);
  const shorter = new Int32Array(next.length);
  const step = (from: number, c: string): number => {
    for (let at = from; ; at = back[at] as number) {
      const to = next[at]?.get(c);
      if (to !== undefined) return to;
      if (at === 0) return 0;
    }
  };
  const order = [0];
  for (const at of order)
    for (const [c, to] of next[at] as Map<string, number>) {
      const b = at === 0 ? 0 : step(back[at] as number, c);
      back[to] = b;
      shorter[to] = ends[b] === null ? (shorter[b] as number) : b;
      order.push(to);
    }
  const found = new Set<string>();
  for (const text of foldedOf(texts)) {
    let at = 0;
    for (let k = 0; k < text.length && found.size < sought.size; k++) {
      at = step(at, text.charAt(k));
      for (let of = ends[at] === null ? (shorter[at] as number) : at; of !== 0; of = shorter[of] as number) {
        const form = ends[of] as string;
        if (!found.has(form) && whole(text, k + 1 - form.length, k + 1)) found.add(form);
      }
    }
  }
  return new Set([...found].flatMap((form) => sought.get(form) ?? []));
}
