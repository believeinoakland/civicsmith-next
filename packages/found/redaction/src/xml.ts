// The markup of an office part or a web page as a list of tags and texts, each with where it stands in the source, so
// that a text or an attribute can be replaced and every other character stay as it was. Nothing is expanded but the
// references a comparison needs, and nothing is fetched.

/** An attribute: its name as written, and where its value stands, without its quotes. */
export interface Attr {
  readonly name: string;
  readonly from: number;
  readonly to: number;
}

/** An element: its name as written and its local name, where its opening tag stands, where its closing tag does (the
 *  end of its opening tag where it closes itself), its attributes, and the element it stands in. */
export interface Element {
  readonly name: string;
  readonly local: string;
  readonly from: number;
  readonly open: number;
  close: number;
  to: number;
  readonly attrs: readonly Attr[];
  readonly parent: Element | null;
  readonly children: Element[];
}

/** A run of character data and the element it stands in. */
export interface Text {
  readonly from: number;
  readonly to: number;
  readonly in: Element | null;
}

/** A part's markup. `asides` are comments and processing instructions, the declaration apart. */
export interface Markup {
  readonly source: string;
  readonly elements: readonly Element[];
  readonly texts: readonly Text[];
  readonly asides: readonly { readonly from: number; readonly to: number }[];
}

const NAMED: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Text with its character references and XML's five entities expanded; any other is left as written. */
export const expand = (s: string): string =>
  s.includes("&")
    ? s.replace(/&(#x[0-9a-f]{1,6}|#[0-9]{1,7}|[a-z]+);/gi, (whole, ref: string) => {
        if (ref[0] !== "#") return NAMED[ref] ?? whole;
        const code = /^#x/i.test(ref) ? Number.parseInt(ref.slice(2), 16) : Number.parseInt(ref.slice(1), 10);
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      })
    : s;

const localOf = (name: string): string => name.slice(name.indexOf(":") + 1);

const NAME = /[^\s/>=]+/y;
const SPACE = /\s*/y;

// The attributes of the tag whose name ends at `at` and whose `>` is at `end`.
function attrsOf(s: string, at: number, end: number): Attr[] {
  const out: Attr[] = [];
  let i = at;
  while (i < end) {
    SPACE.lastIndex = i;
    SPACE.exec(s);
    i = SPACE.lastIndex;
    if (i >= end) break;
    NAME.lastIndex = i;
    const m = NAME.exec(s);
    if (!m) {
      i++;
      continue;
    }
    const name = m[0];
    i += name.length;
    SPACE.lastIndex = i;
    SPACE.exec(s);
    if (s[SPACE.lastIndex] !== "=") continue;
    SPACE.lastIndex++;
    SPACE.exec(s);
    i = SPACE.lastIndex;
    const quote = s[i];
    if (quote === '"' || quote === "'") {
      const close = s.indexOf(quote, i + 1);
      if (close < 0 || close > end) break;
      out.push({ name, from: i + 1, to: close });
      i = close + 1;
    } else {
      const from = i;
      while (i < end && !/[\s>]/.test(s[i]!)) i++;
      out.push({ name, from, to: i });
    }
  }
  return out;
}

// The `>` that ends the tag opened at `lt`, one inside a quoted value passed over; -1 where none does.
function tagEnd(s: string, lt: number): number {
  let quote = "";
  for (let i = lt + 1; i < s.length; i++) {
    const c = s[i]!;
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === ">") return i;
    else if ((c === '"' || c === "'") && /=\s*$/.test(s.slice(Math.max(lt, i - 8), i))) quote = c;
  }
  return -1;
}

/** How a source is scanned: `html` lets elements stay open and close out of order, gives a script's and a style's
 *  content as one text, and knows the elements that hold nothing. */
export type Dialect = "xml" | "html";

const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const RAW = new Set(["script", "style"]);
const RAW_END = { script: /<\/script/gi, style: /<\/style/gi };

/** The markup of `s`, or null where it is not well formed (`xml`) or a tag never ends. */
export function scan(s: string, dialect: Dialect = "xml"): Markup | null {
  const html = dialect === "html";
  const elements: Element[] = [];
  const texts: Text[] = [];
  const asides: { from: number; to: number }[] = [];
  let open = null as Element | null;
  // How many elements of each name stand open in a web page, so that an end tag of none is passed over at once.
  const standing = new Map<string, number>();
  const count = (name: string, by: number): void => {
    if (html) standing.set(name, (standing.get(name) ?? 0) + by);
  };
  let at = 0;
  const text = (from: number, to: number): void => {
    if (to > from) texts.push({ from, to, in: open });
  };
  while (at < s.length) {
    let lt = s.indexOf("<", at);
    // In a web page a `<` that opens no name is text.
    while (html && lt >= 0 && !/[a-z/!?]/i.test(s[lt + 1] ?? "")) lt = s.indexOf("<", lt + 1);
    if (lt < 0) {
      text(at, s.length);
      break;
    }
    text(at, lt);
    const until = (mark: string, from: number): number => {
      const i = s.indexOf(mark, from);
      return i < 0 ? -1 : i + mark.length;
    };
    if (s.startsWith("<!--", lt) || (s.startsWith("<?", lt) && !/^<\?xml\s/.test(s.slice(lt, lt + 6)))) {
      const end = s[lt + 1] === "?" ? until(html ? ">" : "?>", lt) : until("-->", lt + 4);
      if (end < 0 && !html) return null;
      asides.push({ from: lt, to: end < 0 ? s.length : end });
      at = end < 0 ? s.length : end;
      continue;
    }
    if (s.startsWith("<![CDATA[", lt)) {
      const end = until("]]>", lt);
      if (end < 0) return null;
      if (html) asides.push({ from: lt, to: end });
      else text(lt, end);
      at = end;
      continue;
    }
    const gt = tagEnd(s, lt);
    if (gt < 0) return null;
    at = gt + 1;
    if (s[lt + 1] === "?") continue;
    if (s[lt + 1] === "!") {
      // A document type may declare entities of its own, whose words would stand in no text.
      if (!html) return null;
      continue;
    }
    if (s[lt + 1] === "/") {
      const name = s.slice(lt + 2, gt).trim();
      let e: Element | null = open;
      if (html) {
        const local = name.toLowerCase();
        if (!standing.get(local)) continue;
        while (e && e.local !== local) {
          e.close = e.to = lt;
          count(e.local, -1);
          e = e.parent;
        }
      } else if (e?.name !== name) return null;
      if (!e) return null;
      e.close = lt;
      e.to = at;
      count(e.local, -1);
      open = e.parent;
      continue;
    }
    NAME.lastIndex = lt + 1;
    const name: string = NAME.exec(s)?.[0] ?? "";
    if (name === "") return null;
    const attrs = attrsOf(s, lt + 1 + name.length, s[gt - 1] === "/" ? gt - 1 : gt);
    const e: Element = {
      name,
      local: html ? name.toLowerCase() : localOf(name),
      from: lt,
      open: at,
      close: at,
      to: at,
      attrs,
      parent: open,
      children: [],
    };
    elements.push(e);
    open?.children.push(e);
    if (html && RAW.has(e.local)) {
      const ending = RAW_END[e.local as "script" | "style"];
      ending.lastIndex = at;
      const end = ending.exec(s)?.index ?? -1;
      e.close = end < 0 ? s.length : end;
      texts.push({ from: at, to: e.close, in: e });
      const close = end < 0 ? s.length : tagEnd(s, end) + 1 || s.length;
      e.to = close;
      at = close;
      continue;
    }
    if (s[gt - 1] === "/" ? !html || VOID.has(e.local) : html && VOID.has(e.local)) continue;
    open = e;
    count(e.local, 1);
  }
  if (open && !html) return null;
  for (let e: Element | null = open; e; e = e.parent) e.close = e.to = s.length;
  return { source: s, elements, texts, asides };
}

/** An attribute's value, its references expanded, by its name as written or, with none so named, its local name. */
export function valueOf(m: Markup, e: Element, name: string): string | null {
  const a = e.attrs.find((x) => x.name === name) ?? e.attrs.find((x) => localOf(x.name) === name);
  return a ? expand(m.source.slice(a.from, a.to)) : null;
}

/** The text of an element and of all in it, its references expanded. */
export function textIn(m: Markup, e: Element): string {
  let out = "";
  for (const t of m.texts) if (t.from >= e.open && t.to <= e.close) out += textOf(m, t);
  return out;
}

/** One text's words, its references expanded or, in a CDATA section, as they stand. */
export function textOf(m: Markup, t: Text): string {
  const s = m.source.slice(t.from, t.to);
  return s.startsWith("<![CDATA[") ? s.slice(9, -3) : expand(s);
}

/** `text` as markup may hold it, in an element or a quoted attribute. */
export const escapeXml = (text: string): string =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Replacements in a source: each a range and what stands there instead. A range inside one already replaced whole
 *  falls away with it. */
export class Edits {
  private readonly list: { from: number; to: number; with: string }[] = [];

  /** Whether anything is replaced. */
  get any(): boolean {
    return this.list.length > 0;
  }

  /** Puts `text` in the place of `[from, to)`. */
  put(from: number, to: number, text: string): void {
    this.list.push({ from, to, with: text });
  }

  /** The source with every replacement made. */
  apply(source: string): string {
    const sorted = this.list.map((e, i) => ({ ...e, i })).sort((a, b) => a.from - b.from || b.to - a.to || b.i - a.i);
    let out = "";
    let at = 0;
    for (const e of sorted) {
      if (e.from < at || (e.from === at && e.to < at)) continue;
      out += source.slice(at, e.from) + e.with;
      at = Math.max(at, e.to);
    }
    return out + source.slice(at);
  }
}
