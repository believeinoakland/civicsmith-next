// Linear scanners over a page's markup and its stylesheets. The page is adversary-chosen, and a pattern that reads to
// the end of the text from every `<`, `url(` or `/*` it meets is quadratic on a page that repeats its opening and never
// closes it. So each scan reads a stretch once: when a start fails because the text holds no closer, no later start
// can succeed and the scan stops; when it fails at a delimiter, the starts before that delimiter fail alike and are
// not tried. No DOM: the code runs in a Worker.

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
const isAlphaCode = (c: number): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
const isNameCode = (c: number): boolean => isAlphaCode(c) || (c >= 48 && c <= 57) || c === 58 || c === 45;

/** `s` without every `open … close` span that has a closer; an opener with none after it is left, with all after it. */
export function dropSpans(s: string, open: string, close: string): string {
  let out = "";
  let last = 0;
  for (let i = s.indexOf(open, last); i !== -1; i = s.indexOf(open, last)) {
    const e = s.indexOf(close, i + open.length);
    if (e === -1) break;
    out += s.slice(last, i);
    last = e + close.length;
  }
  return last ? out + s.slice(last) : s;
}

/** One tag: where it starts and ends, its name as written (with `/` for a closing tag), the text of its attributes,
 *  and whether a `/` just before its `>` marks it self-closing. */
export interface Tag {
  readonly start: number;
  readonly end: number;
  readonly name: string;
  readonly blob: string;
  readonly selfClose: boolean;
}

/** The tags of `src` in order: `next(from)` gives the first at or after `from`. A tag is `<`, an optional `/`, a name,
 *  then attributes up to the first `>` outside a quoted value; a `<` that opens no such tag is skipped. */
export function tagScanner(src: string): { next(from: number): Tag | null } {
  const n = src.length;
  // A `<` before this fails: a failed walk from an earlier one passed it unquoted.
  let deadBefore = 0;
  // A quote opened from outside a value at these positions leads to no `>`.
  const deadAt = new Set<number>();
  const fail = (firstQuote: number, chain: readonly number[]): void => {
    for (const q of chain) deadAt.add(q);
    deadBefore = firstQuote < 0 ? n : firstQuote;
  };
  const walk = (from: number): number => {
    let i = from;
    let firstQuote = -1;
    const chain: number[] = [];
    for (;;) {
      let j = i;
      let c = 0;
      while (j < n) {
        c = src.charCodeAt(j);
        if (c === 62 || c === 34 || c === 39) break;
        j++;
      }
      if (j >= n) {
        fail(firstQuote, chain);
        return -1;
      }
      if (c === 62) return j;
      if (firstQuote < 0) firstQuote = j;
      if (deadAt.has(j)) {
        fail(firstQuote, chain);
        return -1;
      }
      chain.push(j);
      const close = src.indexOf(c === 34 ? '"' : "'", j + 1);
      if (close === -1) {
        fail(firstQuote, chain);
        return -1;
      }
      i = close + 1;
    }
  };
  return {
    next(from: number): Tag | null {
      let p = Math.max(from, deadBefore);
      for (;;) {
        p = src.indexOf("<", p);
        if (p === -1) return null;
        if (p < deadBefore) {
          p = deadBefore;
          continue;
        }
        let q = p + 1;
        if (src.charCodeAt(q) === 47) q++;
        if (!isAlphaCode(src.charCodeAt(q))) {
          p++;
          continue;
        }
        let r = q + 1;
        while (isNameCode(src.charCodeAt(r))) r++;
        const gt = walk(r);
        if (gt === -1) {
          p++;
          continue;
        }
        const selfClose = gt - 1 >= r && src.charCodeAt(gt - 1) === 47;
        return {
          start: p,
          end: gt + 1,
          name: src.slice(p + 1, r),
          blob: src.slice(r, selfClose ? gt - 1 : gt),
          selfClose,
        };
      }
    },
  };
}

/** `src` with each tag replaced by `fn(whole, tag)`, or kept where `fn` returns null. */
export function mapTags(src: string, fn: (whole: string, tag: Tag) => string | null): string {
  const tags = tagScanner(src);
  let out = "";
  let last = 0;
  for (let t = tags.next(0); t; t = tags.next(last)) {
    const whole = src.slice(t.start, t.end);
    const r = fn(whole, t);
    out += src.slice(last, t.start) + (r === null ? whole : r);
    last = t.end;
  }
  return out + src.slice(last);
}

/** `s` with each `<name …> … </name>` element replaced by `fn(attributes, body)`. */
export function mapElements(s: string, name: string, fn: (attrs: string, body: string) => string): string {
  const open = new RegExp(`<${name}\\b`, "gi");
  const close = new RegExp(`<\\/${name}\\s*>`, "gi");
  let out = "";
  let last = 0;
  for (let m = open.exec(s); m; m = open.exec(s)) {
    const gt = s.indexOf(">", m.index + m[0].length);
    if (gt === -1) break;
    close.lastIndex = gt + 1;
    const c = close.exec(s);
    if (!c) break;
    const end = c.index + c[0].length;
    out += s.slice(last, m.index) + fn(s.slice(m.index + m[0].length, gt), s.slice(gt + 1, c.index));
    last = end;
    open.lastIndex = end;
  }
  return out + s.slice(last);
}

/** `s` without each opening `<name …>` (to its first `>`) for which `drop(tag)` is true. */
export function dropOpenTags(s: string, name: string, drop: (tag: string) => boolean = () => true): string {
  const open = new RegExp(`<${name}\\b`, "gi");
  let out = "";
  let last = 0;
  for (let m = open.exec(s); m; m = open.exec(s)) {
    const gt = s.indexOf(">", m.index + m[0].length);
    if (gt === -1) break;
    if (drop(s.slice(m.index, gt + 1))) {
      out += s.slice(last, m.index);
      last = gt + 1;
    }
    open.lastIndex = gt + 1;
  }
  return last ? out + s.slice(last) : s;
}

/** One match in a stylesheet: where it starts and ends, and the address it names. */
export interface CssMatch {
  readonly index: number;
  readonly end: number;
  readonly url: string;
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
export function cssUrls(t: string): CssMatch[] {
  const re = /url\(/gi;
  const out: CssMatch[] = [];
  for (let m = re.exec(t); m; m = re.exec(t)) {
    const b = cssUrlBody(t, m.index + 4);
    // A `url(` ending inside the run that failed fails alike; one ending at its delimiter may not.
    if ("skip" in b) {
      re.lastIndex = Math.max(m.index + 1, b.skip - 4);
      continue;
    }
    out.push({ index: m.index, end: b.end, url: b.url });
    re.lastIndex = b.end;
  }
  return out;
}

/** Every `@import` of `t` with its target, `url( … )` or a quoted string. */
export function cssImports(t: string): CssMatch[] {
  const re = /@import\s+/gi;
  const out: CssMatch[] = [];
  for (let m = re.exec(t); m; m = re.exec(t)) {
    const i = m.index + m[0].length;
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
    out.push({ index: m.index, end: hit.end, url: hit.url });
    re.lastIndex = hit.end;
  }
  return out;
}

/** `t` with each match replaced by `fn(whole, url)`. */
export function replaceCss(t: string, found: readonly CssMatch[], fn: (whole: string, url: string) => string): string {
  let out = "";
  let last = 0;
  for (const m of found) {
    out += t.slice(last, m.index) + fn(t.slice(m.index, m.end), m.url);
    last = m.end;
  }
  return out + t.slice(last);
}

/** A stylesheet's own references: an `@import` target is a stylesheet, a `url()` a css-asset. A commented-out rule
 *  was not served to the renderer as a rule, so its references are not read. */
export function cssReferences(css: string): { url: string; kind: "stylesheet" | "css-asset" }[] {
  const out: { url: string; kind: "stylesheet" | "css-asset" }[] = [];
  const text = dropSpans(String(css), "/*", "*/");
  const imports = cssImports(text);
  for (const m of imports) if (m.url.trim()) out.push({ url: m.url.trim(), kind: "stylesheet" });
  const rest = replaceCss(text, imports, () => "");
  for (const m of cssUrls(rest)) if (m.url.trim()) out.push({ url: m.url.trim(), kind: "css-asset" });
  return out;
}

/** One attribute: its lower-cased name, its text as written, its value (null with none), its quote, and whether an
 *  `=` was written. */
export interface Attr {
  readonly name: string;
  readonly raw: string;
  readonly value: string | null;
  readonly quote: string;
  readonly present: boolean;
}

const ATTR = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** The attributes of a tag's attribute text. */
export function attrsOf(blob: string): Attr[] {
  const out: Attr[] = [];
  const re = new RegExp(ATTR.source, "g");
  for (let m = re.exec(blob); m; m = re.exec(blob)) {
    if (!m[0].trim()) {
      if (re.lastIndex <= m.index) re.lastIndex = m.index + 1;
      continue;
    }
    const value = m[3] ?? m[4] ?? m[5] ?? null;
    out.push({
      name: (m[1] ?? "").toLowerCase(),
      raw: m[0],
      value,
      quote: m[3] !== undefined ? '"' : m[4] !== undefined ? "'" : "",
      present: m[2] !== undefined,
    });
  }
  return out;
}

/** The value of the first attribute named `name`, or null. */
export const attr = (as: readonly Attr[], name: string): string | null =>
  as.find((x) => x.name === name)?.value ?? null;
