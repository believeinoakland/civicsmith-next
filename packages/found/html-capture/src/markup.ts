// Linear scanners over a page's markup and its stylesheets. The page is adversary-chosen, so markup is read the way
// HTML's own tokenizer reads it, in one forward pass: a quote opens a value only where a value may start, a comment
// ends at the first `-->` or `--!>`, the text of a raw-text element ends at the first end tag of its name, and a tag
// left open at the end of the text ends the markup, as it does in a browser. A reading that differs from the browser's
// would let a part the browser fetches go unplanned, or an address it follows survive unrewritten. Every search
// remembers what it found, so no stretch of the text is searched twice. No DOM: the code runs in a Worker.

/** A caller's running count of the steps a reading takes, so its work can be asserted as a count. */
export interface Work {
  steps: number;
}

export const spend = (work: Work | undefined, steps: number): void => {
  if (work) work.steps += steps;
};

const isWsCode = (c: number): boolean =>
  c === 32 ||
  (c >= 9 && c <= 13) ||
  c === 160 ||
  c === 0x1680 ||
  (c >= 0x2000 && c <= 0x200a) ||
  c === 0x2028 ||
  c === 0x2029 ||
  c === 0x202f ||
  c === 0x205f ||
  c === 0x3000 ||
  c === 0xfeff;
const skipWs = (t: string, i: number): number => {
  let j = i;
  while (j < t.length && isWsCode(t.charCodeAt(j))) j++;
  return j;
};
// HTML's own whitespace inside a tag: tab, line feed, form feed, carriage return and space.
const isTagWs = (c: number): boolean => c === 9 || c === 10 || c === 12 || c === 13 || c === 32;
const isAlphaCode = (c: number): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);

/** `s` without every `open … close` span that has a closer; an opener with none after it is left, with all after it. */
export function dropSpans(s: string, open: string, close: string, work?: Work): string {
  let out = "";
  let last = 0;
  for (let i = s.indexOf(open, last); i !== -1; i = s.indexOf(open, last)) {
    const e = s.indexOf(close, i + open.length);
    if (e === -1) break;
    out += s.slice(last, i);
    last = e + close.length;
  }
  spend(work, s.length);
  return last ? out + s.slice(last) : s;
}

// ---- character references ----

// The named references an address or a keyword is written with in practice; a name outside the table is left as
// written. Those marked legacy are also read without their semicolon, as HTML reads them.
const NAMED: Readonly<Record<string, string>> = {
  amp: "&",
  AMP: "&",
  lt: "<",
  LT: "<",
  gt: ">",
  GT: ">",
  quot: '"',
  QUOT: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "\u00a9",
  COPY: "\u00a9",
  reg: "\u00ae",
  REG: "\u00ae",
  colon: ":",
  sol: "/",
  bsol: "\\",
  period: ".",
  comma: ",",
  semi: ";",
  excl: "!",
  quest: "?",
  num: "#",
  lpar: "(",
  rpar: ")",
  commat: "@",
  equals: "=",
  percnt: "%",
  plus: "+",
  lowbar: "_",
  dollar: "$",
  ast: "*",
  midast: "*",
  Tab: "\t",
  NewLine: "\n",
  lsqb: "[",
  rsqb: "]",
  lbrack: "[",
  rbrack: "]",
  lcub: "{",
  rcub: "}",
  lbrace: "{",
  rbrace: "}",
  verbar: "|",
  vert: "|",
  VerticalLine: "|",
  Hat: "^",
  grave: "`",
};
const LEGACY = new Set(["amp", "AMP", "lt", "LT", "gt", "GT", "quot", "QUOT", "nbsp", "copy", "COPY", "reg", "REG"]);
// HTML reads a numeric reference in 0x80-0x9F as the windows-1252 character at that place.
const C1: Readonly<Record<number, number>> = {
  0x80: 0x20ac,
  0x82: 0x201a,
  0x83: 0x0192,
  0x84: 0x201e,
  0x85: 0x2026,
  0x86: 0x2020,
  0x87: 0x2021,
  0x88: 0x02c6,
  0x89: 0x2030,
  0x8a: 0x0160,
  0x8b: 0x2039,
  0x8c: 0x0152,
  0x8e: 0x017d,
  0x91: 0x2018,
  0x92: 0x2019,
  0x93: 0x201c,
  0x94: 0x201d,
  0x95: 0x2022,
  0x96: 0x2013,
  0x97: 0x2014,
  0x98: 0x02dc,
  0x99: 0x2122,
  0x9a: 0x0161,
  0x9b: 0x203a,
  0x9c: 0x0153,
  0x9e: 0x017e,
  0x9f: 0x0178,
};

/** An attribute's value with its character references decoded as HTML decodes them inside an attribute. */
export function decodeAttr(v: string): string {
  if (!v.includes("&")) return v;
  return v.replace(
    /&(?:#[xX]([0-9a-fA-F]+);?|#([0-9]+);?|([A-Za-z][A-Za-z0-9]*)(;?))/g,
    (
      m: string,
      hex: string | undefined,
      dec: string | undefined,
      name: string | undefined,
      semi: string,
      at: number,
    ) => {
      if (name !== undefined) {
        const ch = NAMED[name];
        if (ch === undefined) return m;
        if (semi) return ch;
        // Without its semicolon only a legacy name is read, and in an attribute not before `=`.
        return LEGACY.has(name) && v.charCodeAt(at + m.length) !== 61 ? ch : m;
      }
      const code = hex !== undefined ? Number.parseInt(hex, 16) : Number.parseInt(dec ?? "", 10);
      if (!Number.isFinite(code) || code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff))
        return "\uFFFD";
      return String.fromCodePoint(C1[code] ?? code);
    },
  );
}

// ---- the tokenizer ----

/** One attribute: its lower-cased name, its value with character references decoded (empty with none), whether an
 *  `=` was written, and whether it is the first of its name on the tag, the only one HTML keeps. */
export interface Attr {
  readonly name: string;
  readonly value: string;
  readonly present: boolean;
  readonly first: boolean;
}

/** A start or end tag: where it starts and ends, its lower-cased name, its attributes, and whether a `/` just before
 *  its `>` marks it self-closing. A raw-text element's start tag carries its text and where its end tag ends (the end
 *  of the page where it has none). */
export interface Tag {
  readonly kind: "tag";
  readonly start: number;
  readonly end: number;
  readonly name: string;
  readonly closing: boolean;
  readonly attrs: readonly Attr[];
  readonly selfClose: boolean;
  readonly raw?: { readonly start: number; readonly end: number; readonly closeEnd: number };
}

/** Markup that is not a tag: a doctype, or a comment (a bogus comment, an ignored `</>`, or a tag the page leaves
 *  open at its end, which HTML drops with everything after it). */
export interface Other {
  readonly kind: "doctype" | "comment";
  readonly start: number;
  readonly end: number;
}

export type Token = Tag | Other;

/** Elements whose content is text, ending at the first end tag of their name. `noscript` is one, as HTML parses it
 *  where scripting is on; `plaintext` has no end. */
export const RAW_TEXT: ReadonlySet<string> = new Set([
  "script",
  "style",
  "title",
  "textarea",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "noscript",
  "plaintext",
]);

/** The tokens of `src` in order. With `scripting` false, `src` is read as HTML reads it where scripting is off, so
 *  `noscript` is an element like any other: the reading of a `noscript`'s own text, which holds no `</noscript`. */
export function tokens(src: string, work?: Work, scripting = true): { next(): Token | null } {
  const n = src.length;
  let pos = 0;
  // The last place each needle was found: a later search from at or before it finds it again, and none means none.
  const memo = new Map<string, number>();
  const find = (needle: string, from: number): number => {
    const at = memo.get(needle);
    if (at !== undefined && (at === -1 || at >= from)) return at;
    const i = src.indexOf(needle, from);
    spend(work, (i === -1 ? n : i) - from);
    memo.set(needle, i);
    return i;
  };
  const endTags = new Map<string, RegExp>();
  const findEnd = (name: string, from: number): number => {
    const key = `</${name}`;
    const at = memo.get(key);
    if (at !== undefined && (at === -1 || at >= from)) return at;
    let re = endTags.get(name);
    if (!re) {
      re = new RegExp(`</${name}[\\t\\n\\f\\r />]`, "gi");
      endTags.set(name, re);
    }
    re.lastIndex = from;
    const m = re.exec(src);
    const i = m ? m.index : -1;
    spend(work, (i === -1 ? n : i) - from);
    memo.set(key, i);
    return i;
  };

  // A tag from `<` at `i`, or null where the page ends inside it.
  const tagAt = (i: number, closing: boolean): Tag | null => {
    let j = i + (closing ? 2 : 1);
    const ns = j;
    let c = 0;
    while (j < n) {
      c = src.charCodeAt(j);
      if (isTagWs(c) || c === 47 || c === 62) break;
      j++;
    }
    const name = src.slice(ns, j).toLowerCase();
    const attrs: Attr[] = [];
    const names = new Set<string>();
    let selfClose = false;
    for (;;) {
      while (j < n && isTagWs(src.charCodeAt(j))) j++;
      if (j >= n) return null;
      c = src.charCodeAt(j);
      if (c === 62) {
        j++;
        break;
      }
      if (c === 47) {
        if (src.charCodeAt(j + 1) === 62) {
          selfClose = true;
          j += 2;
          break;
        }
        j++;
        continue;
      }
      // A name runs to whitespace, `/`, `>` or `=`; its first character may itself be `=`.
      const as = j;
      j++;
      while (j < n) {
        c = src.charCodeAt(j);
        if (isTagWs(c) || c === 47 || c === 62 || c === 61) break;
        j++;
      }
      const aname = src.slice(as, j).toLowerCase();
      let k = j;
      while (k < n && isTagWs(src.charCodeAt(k))) k++;
      let value = "";
      let present = false;
      if (src.charCodeAt(k) === 61) {
        present = true;
        k++;
        while (k < n && isTagWs(src.charCodeAt(k))) k++;
        if (k >= n) return null;
        const q = src.charCodeAt(k);
        if (q === 34 || q === 39) {
          const e = src.indexOf(q === 34 ? '"' : "'", k + 1);
          spend(work, (e === -1 ? n : e) - k);
          if (e === -1) return null;
          value = src.slice(k + 1, e);
          j = e + 1;
        } else if (q === 62) {
          j = k;
        } else {
          let e = k;
          while (e < n && !isTagWs(src.charCodeAt(e)) && src.charCodeAt(e) !== 62) e++;
          if (e >= n) return null;
          value = src.slice(k, e);
          j = e;
        }
      }
      const first = !names.has(aname);
      names.add(aname);
      attrs.push({ name: aname, value: decodeAttr(value), present, first });
    }
    spend(work, j - i);
    return { kind: "tag", start: i, end: j, name, closing, attrs, selfClose };
  };

  const toEnd = (start: number): Other => {
    pos = n;
    return { kind: "comment", start, end: n };
  };
  const upTo = (start: number, from: number, kind: Other["kind"]): Other => {
    const e = find(">", from);
    if (e === -1) return toEnd(start);
    pos = e + 1;
    return { kind, start, end: pos };
  };

  return {
    next(): Token | null {
      while (pos < n) {
        const i = find("<", pos);
        if (i === -1) {
          pos = n;
          return null;
        }
        const c = src.charCodeAt(i + 1);
        if (c === 33) {
          if (src.startsWith("--", i + 2)) {
            if (src.startsWith(">", i + 4)) {
              pos = i + 5;
              return { kind: "comment", start: i, end: pos };
            }
            if (src.startsWith("->", i + 4)) {
              pos = i + 6;
              return { kind: "comment", start: i, end: pos };
            }
            const a = find("-->", i + 4);
            const b = find("--!>", i + 4);
            if (a === -1 && b === -1) return toEnd(i);
            pos = a !== -1 && (b === -1 || a < b) ? a + 3 : b + 4;
            return { kind: "comment", start: i, end: pos };
          }
          return upTo(i, i + 2, src.slice(i + 2, i + 9).toLowerCase() === "doctype" ? "doctype" : "comment");
        }
        if (c === 63) return upTo(i, i + 2, "comment");
        if (c === 47) {
          const d = src.charCodeAt(i + 2);
          if (d === 62) {
            pos = i + 3;
            return { kind: "comment", start: i, end: pos };
          }
          if (!isAlphaCode(d)) return upTo(i, i + 2, "comment");
          const t = tagAt(i, true);
          if (!t) return toEnd(i);
          pos = t.end;
          return t;
        }
        if (isAlphaCode(c)) {
          const t = tagAt(i, false);
          if (!t) return toEnd(i);
          pos = t.end;
          if (!RAW_TEXT.has(t.name) || (!scripting && t.name === "noscript")) return t;
          const e = t.name === "plaintext" ? -1 : findEnd(t.name, t.end);
          if (e === -1) {
            pos = n;
            return { ...t, raw: { start: t.end, end: n, closeEnd: n } };
          }
          const close = tagAt(e, true);
          pos = close ? close.end : n;
          return { ...t, raw: { start: t.end, end: e, closeEnd: pos } };
        }
        pos = i + 1;
      }
      return null;
    },
  };
}

/** The value of the first attribute named `name`, or null. */
export const attr = (as: readonly Attr[], name: string): string | null =>
  as.find((x) => x.name === name)?.value ?? null;

// ---- stylesheets ----

/** One match in a stylesheet: where it starts and ends, the address it names, and its form: a `url( … )`, an
 *  `@import` (its target either form), or a bare string an `image-set( … )` names. */
export interface CssMatch {
  readonly index: number;
  readonly end: number;
  readonly url: string;
  readonly form: "url" | "import" | "string";
}

/** `t` with each escape that stands for a letter written as the letter. CSS reads `\75 rl(` as `url(` and `@\69mport`
 *  as `@import`; only letters are unescaped, so an escape that keeps a digit or a symbol out of an identifier's start
 *  keeps its meaning. */
export function unescapeCssLetters(t: string, work?: Work): string {
  spend(work, t.length);
  if (!t.includes("\\")) return t;
  return t.replace(/\\([0-9a-fA-F]{1,6})(?:\r\n|[ \t\n\r\f])?|\\([g-zG-Z])/g, (m, hex: string | undefined, ch) => {
    if (ch !== undefined) return ch;
    const code = Number.parseInt(hex ?? "", 16);
    return isAlphaCode(code) ? String.fromCharCode(code) : m;
  });
}

/** The body of a `url(` whose `(` ends just before `i`: where it ends and its address, or where to look next. */
function cssUrlBody(t: string, i0: number): { end: number; url: string } | { skip: number } {
  const i = skipWs(t, i0);
  const c = t.charCodeAt(i);
  if (c === 34 || c === 39) {
    const e = t.indexOf(c === 34 ? '"' : "'", i + 1);
    if (e !== -1) {
      const k = skipWs(t, e + 1);
      if (t.charCodeAt(k) === 41) return { end: k + 1, url: t.slice(i + 1, e) };
    }
    return { skip: i };
  }
  let j = i;
  while (j < t.length) {
    const d = t.charCodeAt(j);
    if (d === 41 || d === 39 || d === 34 || isWsCode(d)) break;
    j++;
  }
  const k = skipWs(t, j);
  return t.charCodeAt(k) === 41 ? { end: k + 1, url: t.slice(i, j) } : { skip: j };
}

/** Every `url( … )` of `t`. */
export function cssUrls(t: string, work?: Work): CssMatch[] {
  const re = /url\(/gi;
  const out: CssMatch[] = [];
  let from = 0;
  for (let m = re.exec(t); m; m = re.exec(t)) {
    spend(work, m.index - from);
    const b = cssUrlBody(t, m.index + 4);
    // A `url(` ending inside the run that failed fails alike; one ending at its delimiter may not.
    if ("skip" in b) {
      re.lastIndex = Math.max(m.index + 1, b.skip - 4);
      spend(work, b.skip - m.index);
      from = re.lastIndex;
      continue;
    }
    out.push({ index: m.index, end: b.end, url: b.url, form: "url" });
    spend(work, b.end - m.index);
    re.lastIndex = b.end;
    from = b.end;
  }
  spend(work, t.length - from);
  return out;
}

/** Every `@import` of `t` with its target, `url( … )` or a quoted string. */
export function cssImports(t: string, work?: Work): CssMatch[] {
  const re = /@import\s+/gi;
  const out: CssMatch[] = [];
  let from = 0;
  for (let m = re.exec(t); m; m = re.exec(t)) {
    spend(work, m.index + m[0].length - from);
    from = m.index + m[0].length;
    const i = from;
    const c = t.charCodeAt(i);
    let hit: { end: number; url: string } | null = null;
    if (t.slice(i, i + 4).toLowerCase() === "url(") {
      const b = cssUrlBody(t, i + 4);
      if (!("skip" in b)) hit = b;
    } else if (c === 34 || c === 39) {
      const e = t.indexOf(c === 34 ? '"' : "'", i + 1);
      if (e !== -1) hit = { end: e + 1, url: t.slice(i + 1, e) };
    }
    if (!hit) continue;
    out.push({ index: m.index, end: hit.end, url: hit.url, form: "import" });
    spend(work, hit.end - from);
    re.lastIndex = hit.end;
    from = hit.end;
  }
  spend(work, t.length - from);
  return out;
}

/** Every bare string an `image-set( … )` of `t` names as a candidate; its `url( … )` candidates are `cssUrls`'. */
export function cssImageSets(t: string, work?: Work): CssMatch[] {
  const re = /image-set\(/gi;
  const out: CssMatch[] = [];
  let from = 0;
  for (let m = re.exec(t); m; m = re.exec(t)) {
    let i = m.index + m[0].length;
    spend(work, i - from);
    let depth = 1;
    while (i < t.length && depth > 0) {
      const c = t.charCodeAt(i);
      if (c === 34 || c === 39) {
        const e = t.indexOf(c === 34 ? '"' : "'", i + 1);
        // A string never closed holds the rest of the stylesheet, so nothing after it is a candidate.
        if (e === -1) {
          spend(work, t.length - i);
          return out;
        }
        if (depth === 1) out.push({ index: i, end: e + 1, url: t.slice(i + 1, e), form: "string" });
        spend(work, e + 1 - i);
        i = e + 1;
        continue;
      }
      if (c === 40) depth++;
      else if (c === 41) depth--;
      spend(work, 1);
      i++;
    }
    // An image-set never closed runs to the end, and so would every one after it.
    if (depth > 0) return out;
    re.lastIndex = i;
    from = i;
  }
  spend(work, t.length - from);
  return out;
}

// Whether a match lies inside one of `outer`, for matches taken in order against a list in order: one pass over both.
function inside(outer: readonly CssMatch[]): (m: CssMatch) => boolean {
  let k = 0;
  return (m) => {
    while (k < outer.length && (outer[k]?.end ?? 0) <= m.index) k++;
    const x = outer[k];
    return x !== undefined && m.index >= x.index;
  };
}

/** Every address `t` names, in order and without overlap: `@import`s, and the `url( … )`s and `image-set` strings
 *  outside them. */
export function cssMatches(t: string, work?: Work): CssMatch[] {
  const imports = cssImports(t, work);
  const inImport = inside(imports);
  const urls = cssUrls(t, work).filter((m) => !inImport(m));
  const inImportToo = inside(imports);
  const inUrl = inside(urls);
  const strings = cssImageSets(t, work).filter((m) => !inImportToo(m) && !inUrl(m));
  return [...imports, ...urls, ...strings].sort((a, b) => a.index - b.index);
}

/** `t` with each match replaced by `fn(match)`. */
export function replaceCss(t: string, found: readonly CssMatch[], fn: (m: CssMatch) => string): string {
  let out = "";
  let last = 0;
  for (const m of found) {
    out += t.slice(last, m.index) + fn(m);
    last = m.end;
  }
  return out + t.slice(last);
}

/** A stylesheet's own references: an `@import` target is a stylesheet, a `url()` or an `image-set` string a
 *  css-asset. A commented-out rule was not served to the renderer as a rule, so its references are not read. */
export function cssReferences(css: string, work?: Work): { url: string; kind: "stylesheet" | "css-asset" }[] {
  const out: { url: string; kind: "stylesheet" | "css-asset" }[] = [];
  const text = unescapeCssLetters(dropSpans(String(css), "/*", "*/", work), work);
  for (const m of cssMatches(text, work))
    if (m.url.trim()) out.push({ url: m.url.trim(), kind: m.form === "import" ? "stylesheet" : "css-asset" });
  return out;
}

/** Where a `style` attribute's text ends its last declaration that would beat an important `background-image` written
 *  before it: an important `background`, `background-image` or `all`. 0 where it has none. Everything before the place
 *  is closed, so what is written there stands. */
export function pastImportantBackground(t: string, work?: Work): number {
  spend(work, t.length);
  if (!t.includes("!")) return 0;
  const closers: Readonly<Record<string, string>> = { "(": ")", "[": "]", "{": "}" };
  const open: string[] = [];
  let cut = 0;
  // The declaration being read, less its comments, and where its unread text begins.
  let text = "";
  let from = 0;
  const ends = (at: number, next: number): void => {
    text += t.slice(from, at);
    if (/^\s*(?:background(?:-image)?|all)\s*:[^]*!\s*important\s*$/i.test(text)) cut = next;
    text = "";
    from = next;
  };
  let i = 0;
  while (i < t.length) {
    const c = t[i] as string;
    if (c === "\\") i += 2;
    else if (c === "/" && t[i + 1] === "*") {
      const e = t.indexOf("*/", i + 2);
      // A comment never closed ends the style, and the declaration before it.
      if (e === -1) {
        if (!open.length) ends(i, i);
        return cut;
      }
      text += t.slice(from, i);
      i = e + 2;
      from = i;
    } else if (c === '"' || c === "'") {
      // A line break ends a string left open, as CSS reads it.
      i++;
      while (i < t.length && t[i] !== c && t[i] !== "\n") i += t[i] === "\\" ? 2 : 1;
      i++;
    } else if (
      c === "(" &&
      t.slice(Math.max(0, i - 3), i).toLowerCase() === "url" &&
      !/["']/.test(t[skipWs(t, i + 1)] ?? "")
    ) {
      // An unquoted address runs to its bracket, whatever it holds.
      i++;
      while (i < t.length && t[i] !== ")") i += t[i] === "\\" ? 2 : 1;
      if (i >= t.length) return cut;
      i++;
    } else {
      const closer = closers[c];
      if (closer) open.push(closer);
      else if (c === open[open.length - 1]) open.pop();
      else if (c === ";" && !open.length) ends(i, i + 1);
      i++;
    }
  }
  if (!open.length) ends(t.length, t.length);
  return cut;
}
