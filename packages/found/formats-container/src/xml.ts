// Just enough XML to read the package's own small grammars (the content-type map, relationships, core properties),
// with no dependency, and honest about failure: a part these patterns cannot read is unparseable, never guessed into a
// structure.

// A numeric character reference must name a Unicode scalar value: not U+0000, not a surrogate, not above U+10FFFF.
const scalar = (code: number): boolean => code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
const numericReference = /&#(?:x([0-9a-fA-F]+)|([0-9]+));/y;
const loneSurrogate = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

/** Whether the part holds an `&#` that is not a complete reference to a scalar value, or a lone surrogate. Such a part
 * is not read, so no value made of it can make a later step throw. One pass, linear in the part. */
export function malformedReferences(xml: string): boolean {
  if (loneSurrogate.test(xml)) return true;
  for (let at = xml.indexOf("&#"); at >= 0; at = xml.indexOf("&#", at + 2)) {
    numericReference.lastIndex = at;
    const m = numericReference.exec(xml);
    if (!m || !scalar(m[1] !== undefined ? Number.parseInt(m[1], 16) : Number.parseInt(m[2] ?? "", 10))) return true;
  }
  return false;
}

const namedEntities: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(s: string): string {
  return s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" ? Number.parseInt(e.slice(2), 16) : Number.parseInt(e.slice(1), 10);
      return scalar(code) ? String.fromCodePoint(code) : m;
    }
    return namedEntities[e] ?? m;
  });
}

/** Every element of this local name, in any namespace, with its attributes by local name, entity-decoded. */
export function xmlElements(xml: string, localName: string): Record<string, string>[] {
  const out: Record<string, string>[] = [];
  // Each tag's end is found once, so a part of unterminated tags costs one pass, not one per tag.
  const re = new RegExp(`<(?:[\\w.-]+:)?${localName}\\b`, "g");
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    const end = xml.indexOf(">", re.lastIndex);
    if (end < 0) break;
    const body = xml.slice(re.lastIndex, end);
    re.lastIndex = end + 1;
    const attrs: Record<string, string> = {};
    for (const a of body.matchAll(/([\w.-]+(?::[\w.-]+)?)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
      const qname = a[1] ?? "";
      const local = qname.includes(":") ? (qname.split(":").pop() ?? qname) : qname;
      attrs[local] = decodeEntities(a[3] ?? a[4] ?? "");
    }
    out.push(attrs);
  }
  return out;
}

/** The text of the first element of this local name, entity-decoded; null when it is absent or self-closing. */
export function xmlElementText(xml: string, localName: string): string | null {
  const re = new RegExp(`<((?:[\\w.-]+:)?${localName})\\b[^>]*?(/)?>(?:([\\s\\S]*?)</\\1>)?`);
  const m = xml.match(re);
  if (!m || m[2]) return null;
  return m[3] == null ? null : decodeEntities(m[3]);
}
