// Markup read as text with its offsets kept: what every register page needs to read its fields as written.

// One tag's attributes, read so that a `>` inside a quoted value does not end it.
export const TAG = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*`;

const NAMED: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  shy: "",
};

/** Character references decoded: the numeric ones and the few named ones these pages use. */
export function decode(s: string | null | undefined): string {
  return String(s ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, r: string) => {
    if (r[0] === "#") {
      const n = r[1] === "x" || r[1] === "X" ? Number.parseInt(r.slice(2), 16) : Number.parseInt(r.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return NAMED[r.toLowerCase()] ?? m;
  });
}

// Tags that end a run of text; any other tag joins the text on either side as written.
const BLOCK =
  /^(?:br|p|div|td|th|tr|li|ul|ol|table|tbody|thead|h[1-6]|dd|dt|dl|section|article|header|footer|form|label)$/i;

/** A fragment as the text a member reads: scripts and styles dropped, tags removed (a block reads as a space),
 *  references decoded, white space collapsed. */
export function textOf(html: string | null | undefined): string {
  const s = String(html ?? "")
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(new RegExp(`<\\/?([a-zA-Z][a-zA-Z0-9]*)${TAG}>`, "g"), (_m, name: string) =>
      BLOCK.test(name) ? " " : "",
    );
  return decode(s).replace(/\s+/g, " ").trim();
}

/** A value as written, or null when the fragment gives no text. */
export const written = (html: string | null | undefined): string | null => textOf(html) || null;

export interface Element {
  readonly start: number;
  readonly end: number;
  readonly innerStart: number;
  readonly inner: string;
}

/** The element opening at `start`, to its balancing close tag; null when it is not balanced. Only tags of its own name
 *  are counted, which is all a well-formed page needs. */
export function element(html: string, start: number): Element | null {
  const open = new RegExp(`<([a-zA-Z][a-zA-Z0-9]*)${TAG}>`, "y");
  open.lastIndex = start;
  const m = open.exec(html);
  if (!m?.[1]) return null;
  const name = m[1].toLowerCase();
  const innerStart = start + m[0].length;
  const any = new RegExp(`<(\\/?)${name}(?![a-zA-Z0-9])${TAG}>`, "gi");
  any.lastIndex = innerStart;
  let depth = 1;
  for (let t = any.exec(html); t !== null; t = any.exec(html)) {
    if (t[0].endsWith("/>")) continue;
    depth += t[1] ? -1 : 1;
    if (depth === 0) return { start, end: t.index + t[0].length, innerStart, inner: html.slice(innerStart, t.index) };
  }
  return null;
}

/** Every element opening where `re` (global, matching at a tag's `<`) matches, balanced, in page order. */
export function elements(html: string, re: RegExp): (Element & { match: RegExpExecArray })[] {
  const out: (Element & { match: RegExpExecArray })[] = [];
  re.lastIndex = 0;
  for (let m = re.exec(html); m !== null; m = re.exec(html)) {
    const e = element(html, m.index);
    if (e) {
      out.push({ ...e, match: m });
      re.lastIndex = e.end;
    }
  }
  re.lastIndex = 0;
  return out;
}

export interface Link {
  label: string | null;
  readonly href: string;
  readonly at: number;
}

/** The links of a fragment, one per address, in order; a link with no text is kept only when no labelled link to
 *  that address is held. */
export function linksIn(html: string, base = 0): Link[] {
  const out: Link[] = [];
  const seen = new Map<string, number>();
  const re = new RegExp(`<a\\b(${TAG})>([\\s\\S]*?)<\\/a\\s*>`, "gi");
  for (const m of String(html).matchAll(re)) {
    const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m[1] ?? "");
    if (!href) continue;
    const url = decode(href[1] ?? href[2]).trim();
    if (!url || url.startsWith("#") || /^javascript:/i.test(url)) continue;
    const label = written(m[2]);
    const held = seen.get(url);
    if (held !== undefined) {
      const h = out[held];
      if (h && !h.label && label) h.label = label;
      continue;
    }
    seen.set(url, out.length);
    out.push({ label, href: url, at: base + (m.index ?? 0) });
  }
  return out;
}

/** Whether a link's label says following it costs money: a purchase, or a price above zero. */
export function feeBearing(label: string | null): boolean {
  const t = String(label ?? "");
  if (/\b(?:buy|purchase)\b/i.test(t)) return true;
  return [...t.matchAll(/\$\s?([0-9][0-9,]*(?:\.[0-9]+)?)/g)].some((m) => Number((m[1] ?? "").replace(/,/g, "")) > 0);
}
