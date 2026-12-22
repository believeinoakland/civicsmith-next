// A linear scanner of the XML in spreadsheet parts. Each character is read once: tags are found by `indexOf`, never by
// a backtracking expression. Element names are given by their local name and the namespace their prefix is bound to;
// nothing is fetched, no document type is read and no entity but XML's five and character references is expanded, so
// a part that declares a document type, leaves an element open, closes one it did not open or names an element by a
// prefix it never bound is malformed, never read in part.

/** An attribute as written: its qualified name and its decoded value. */
export type Attr = { readonly name: string; readonly value: string };

/** What a scan tells its reader: each element opened (its local name, its attributes, whether it closed itself, and
 * its namespace, `null` for none), each element closed, and each run of character data, decoded. */
export interface XmlReader {
  open(name: string, attrs: readonly Attr[], selfClosing: boolean, ns: string | null): void;
  close(name: string, ns: string | null): void;
  text(text: string): void;
}

// The namespace the `xml` prefix is bound to by definition.
const XML_NS = "http://www.w3.org/XML/1998/namespace";

const localOf = (name: string): string => {
  const colon = name.indexOf(":");
  return colon < 0 ? name : name.slice(colon + 1);
};

/** The first attribute of this local name, ignoring LibreOffice's `calcext:` refinements, or null. */
export function attr(attrs: readonly Attr[], local: string): string | null {
  for (const a of attrs) if (localOf(a.name) === local && !a.name.startsWith("calcext:")) return a.value;
  return null;
}

/** The attribute of this qualified name, or null. */
export function qattr(attrs: readonly Attr[], name: string): string | null {
  for (const a of attrs) if (a.name === name) return a.value;
  return null;
}

const NAMED: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

// A character XML 1.0 allows.
const xmlChar = (c: number): boolean =>
  c === 9 ||
  c === 10 ||
  c === 13 ||
  (c >= 0x20 && c <= 0xd7ff) ||
  (c >= 0xe000 && c <= 0xfffd) ||
  (c >= 0x10000 && c <= 0x10ffff);

/** Text with its references expanded, or null when one names no character XML allows or is not one of the five. */
export function decodeEntities(s: string): string | null {
  if (s.indexOf("&") < 0) return s;
  let out = "";
  let at = 0;
  for (let i = s.indexOf("&"); i >= 0; i = s.indexOf("&", at)) {
    const end = s.indexOf(";", i);
    if (end < 0 || end - i > 12) return null;
    const ref = s.slice(i + 1, end);
    let ch: string | undefined;
    if (ref.startsWith("#")) {
      const code = /^#x[0-9a-fA-F]+$/.test(ref)
        ? Number.parseInt(ref.slice(2), 16)
        : /^#[0-9]+$/.test(ref)
          ? Number.parseInt(ref.slice(1), 10)
          : Number.NaN;
      if (!Number.isInteger(code) || !xmlChar(code)) return null;
      ch = String.fromCodePoint(code);
    } else ch = NAMED[ref];
    if (ch === undefined) return null;
    out += s.slice(at, i) + ch;
    at = end + 1;
  }
  return out + s.slice(at);
}

// The attributes of a tag's raw text after its name: name, `=`, a quoted value; null when malformed.
function attrsOf(raw: string): Attr[] | null {
  const out: Attr[] = [];
  const n = raw.length;
  let i = 0;
  while (i < n) {
    const c = raw.charCodeAt(i);
    if (c === 32 || c === 9 || c === 10 || c === 13) {
      i++;
      continue;
    }
    const eq = raw.indexOf("=", i);
    if (eq < 0) return null;
    const name = raw.slice(i, eq).trim();
    if (name === "" || /[\s"'<>]/.test(name)) return null;
    let k = eq + 1;
    while (k < n && /\s/.test(raw.charAt(k))) k++;
    const q = raw.charAt(k);
    if (q !== '"' && q !== "'") return null;
    const e = raw.indexOf(q, k + 1);
    if (e < 0) return null;
    // A raw `<` is not allowed in a value; an escaped one (`&lt;`) is, so the test is made before decoding.
    const written = raw.slice(k + 1, e);
    if (written.indexOf("<") >= 0) return null;
    const value = decodeEntities(written);
    if (value === null) return null;
    out.push({ name, value });
    i = e + 1;
  }
  return out;
}

/** Scans `xml` whole, telling `reader` what it finds in order; answers false when the markup is malformed, and then
 * what was told is not the part. */
export function scanXml(xml: string, reader: XmlReader): boolean {
  // Each open element: its qualified name, its namespace and the prefixes it bound. Each prefix's bindings are a stack,
  // so a lookup costs the same at any depth.
  const stack: { readonly name: string; readonly ns: string | null; readonly bound: readonly string[] }[] = [];
  const bindings = new Map<string, string[]>();
  const nsOf = (prefix: string): string | null | undefined => {
    if (prefix === "xml") return XML_NS;
    const b = bindings.get(prefix);
    const uri = b === undefined ? undefined : b[b.length - 1];
    if (uri === undefined) return prefix === "" ? null : undefined;
    return uri === "" ? null : uri;
  };
  const n = xml.length;
  let at = 0;
  while (at < n) {
    const lt = xml.indexOf("<", at);
    const textEnd = lt < 0 ? n : lt;
    if (textEnd > at) {
      const raw = xml.slice(at, textEnd);
      if (stack.length > 0) {
        const t = decodeEntities(raw);
        if (t === null) return false;
        reader.text(t);
      } else if (raw.trim() !== "" && raw.charCodeAt(0) !== 0xfeff) return false;
    }
    if (lt < 0) break;
    if (xml.startsWith("<!--", lt)) {
      const e = xml.indexOf("-->", lt + 4);
      if (e < 0) return false;
      at = e + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", lt)) {
      const e = xml.indexOf("]]>", lt + 9);
      if (e < 0 || stack.length === 0) return false;
      reader.text(xml.slice(lt + 9, e));
      at = e + 3;
      continue;
    }
    if (xml.startsWith("<?", lt)) {
      const e = xml.indexOf("?>", lt + 2);
      if (e < 0) return false;
      at = e + 2;
      continue;
    }
    if (xml.startsWith("<!", lt)) return false;
    const gt = tagEnd(xml, lt + 1);
    if (gt < 0) return false;
    const body = xml.slice(lt + 1, gt);
    at = gt + 1;
    if (body.startsWith("/")) {
      const name = body.slice(1).trim();
      const top = stack.pop();
      if (top === undefined || top.name !== name) return false;
      reader.close(localOf(name), top.ns);
      for (const p of top.bound) bindings.get(p)?.pop();
      continue;
    }
    const selfClosing = body.endsWith("/");
    const inner = selfClosing ? body.slice(0, -1) : body;
    const m = /^[^\s/>]+/.exec(inner);
    if (!m) return false;
    const name = m[0];
    const attrs = attrsOf(inner.slice(name.length));
    if (attrs === null) return false;
    const bound: string[] = [];
    for (const a of attrs) {
      const prefix = a.name === "xmlns" ? "" : a.name.startsWith("xmlns:") ? a.name.slice(6) : null;
      if (prefix === null) continue;
      let b = bindings.get(prefix);
      if (b === undefined) {
        b = [];
        bindings.set(prefix, b);
      }
      b.push(a.value);
      bound.push(prefix);
    }
    const colon = name.indexOf(":");
    const ns = nsOf(colon < 0 ? "" : name.slice(0, colon));
    if (ns === undefined) return false;
    reader.open(localOf(name), attrs, selfClosing, ns);
    if (selfClosing) {
      reader.close(localOf(name), ns);
      for (const p of bound) bindings.get(p)?.pop();
    } else stack.push({ name, ns, bound });
  }
  return stack.length === 0;
}

// The `>` ending a tag that starts at `from`, skipping quoted attribute values, or -1; reads only the tag itself.
function tagEnd(xml: string, from: number): number {
  let quote = 0;
  for (let i = from; i < xml.length; i++) {
    const c = xml.charCodeAt(i);
    if (quote !== 0) {
      if (c === quote) quote = 0;
    } else if (c === 34 || c === 39) quote = c;
    else if (c === 62) return i;
    else if (c === 60) return -1;
  }
  return -1;
}
