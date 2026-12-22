// A walk over an XML part's markup, enough to find elements, their attributes and their text. The parts are the file's
// own and may be malformed: the walk then ends early, and the engine's own import decides whether the workbook loads.

/** What a walk calls, in the part's order; each name is without its prefix. */
export type Visitor = {
  /** An element opens; `empty` when the tag closes it too. `tag` is the tag's text after its name. */
  readonly open: (name: string, tag: string, empty: boolean) => void;
  readonly close?: (name: string) => void;
  /** Text, its character references decoded; a CDATA section is text of its own. */
  readonly text?: (text: string) => void;
};

const NAMED: Readonly<Record<string, string>> = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };

/** Text with its character references decoded; one that names no character stays as written. */
export const decoded = (text: string): string =>
  text.includes("&")
    ? text.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|(lt|gt|quot|apos|amp));/gi, (whole, hex, decimal, name) => {
        if (name !== undefined) return NAMED[name] ?? whole;
        const code = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16);
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      })
    : text;

/** One attribute of a tag by its name, whatever its prefix, or null. */
export function attribute(tag: string, name: string): string | null {
  for (const [, key, double, single] of tag.matchAll(/([^\s=:"']+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    if (key === name) return decoded(double ?? single ?? "");
  return null;
}

/** Where a tag that opens at `from` ends: its `>`, passing over quoted values; -1 when it never does. */
function tagEnd(xml: string, from: number): number {
  let at = from;
  while (at < xml.length) {
    const c = xml.charCodeAt(at);
    if (c === 62) return at;
    if (c === 34 || c === 39) {
      at = xml.indexOf(c === 34 ? '"' : "'", at + 1);
      if (at < 0) return -1;
    }
    at++;
  }
  return -1;
}

/** Walks `xml` from its start to its end, or to where its markup breaks off. */
export function walk(xml: string, visitor: Visitor): void {
  let at = 0;
  while (at < xml.length) {
    const next = xml.indexOf("<", at);
    const textEnd = next < 0 ? xml.length : next;
    if (textEnd > at) visitor.text?.(decoded(xml.slice(at, textEnd)));
    if (next < 0) return;
    const skipped = (open: string, close: string): number => {
      if (!xml.startsWith(open, next)) return -1;
      const end = xml.indexOf(close, next + open.length);
      return end < 0 ? xml.length : end + close.length;
    };
    const cdata = skipped("<![CDATA[", "]]>");
    if (cdata >= 0) visitor.text?.(xml.slice(next + 9, cdata - 3));
    const passed = Math.max(cdata, skipped("<!--", "-->"), skipped("<?", "?>"));
    if (passed >= 0) {
      at = passed;
      continue;
    }
    const end = tagEnd(xml, next + 1);
    if (end < 0) return;
    at = end + 1;
    const closing = xml[next + 1] === "/";
    const empty = xml[end - 1] === "/";
    const tag = xml.slice(next + (closing ? 2 : 1), empty ? end - 1 : end);
    const qualified = /^[^\s]*/.exec(tag)?.[0] ?? "";
    const name = qualified.slice(qualified.indexOf(":") + 1);
    if (closing) visitor.close?.(name);
    else visitor.open(name, tag.slice(qualified.length), empty);
  }
}
