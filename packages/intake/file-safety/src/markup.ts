// What in a web page or an XML file could act: found in its characters as a reader of either would take them, with
// nothing run or fetched. It finds too much rather than too little: what only looks like a script counts as one.
import type { ActivePart } from "../contract.ts";

// Every pattern takes time in proportion to the text, whatever that holds: none has two parts beside each other that take
// the same characters.

/** A word whose letters a line end or a tab may part, which a browser drops from an address. */
const spread = (word: string): string => [...word].join("[\\t\\n\\r]*");
/** The start of an address on another host: a scheme that fetches, or the two slashes that a page's own scheme is put
 *  before. A browser takes a backslash for a slash. */
const OUTSIDE = `[\\x00-\\x20]*(?:(?:${spread("http")}[\\t\\n\\r]*s?|ftp|file)[\\t\\n\\r]*:|[\\\\/]{2})`;
const QUOTE = "(?:\\s*[\"'])?";

const pattern = (...parts: readonly string[]): RegExp => new RegExp(parts.join(""), "i");

const PARTS: readonly (readonly [ActivePart, RegExp])[] = [
  [
    "script",
    pattern(
      "<(?:[\\w.-]+:)?script[\\s>/]|[\\s\"'/]on[a-z]{3,}\\s*=|",
      `(?:${spread("java")}|vb)[\\t\\n\\r]*${spread("script")}\\s*:`,
    ),
  ],
  ["embedded_object", /<(?:object|embed|applet)[\s>/]/i],
  ["open_action", /<meta[^>]{0,200}http-equiv\s*=(?:\s*["'])?\s*refresh/i],
  // What a stylesheet fetches, in its own element, in an attribute or by itself.
  ["outside_reference", pattern("(?:\\burl\\(|@import\\b|\\bimage-set\\()", QUOTE, OUTSIDE)],
  // An entity or a definition kept elsewhere, which a reader of XML fetches; those every page of the web names by its
  // public name are known to it.
  ["outside_reference", /<!entity\s+(?:%\s+)?[^\s>%]{1,200}\s+(?:system|public)\s/i],
  ["outside_reference", pattern("<!doctype\\s[^>\\[]{0,200}?\\ssystem\\s+[\"']", OUTSIDE)],
  [
    "outside_reference",
    pattern("<!doctype\\s[^>\\[]{0,200}?\\spublic\\s+([\"'])(?!-//(?:w3c|ietf)//)[^\"'>]{0,400}\\1\\s+[\"']", OUTSIDE),
  ],
  ["outside_reference", pattern("<\\?xml-stylesheet\\s[^>]{0,500}?\\bhref\\s*=", QUOTE, OUTSIDE)],
];

// ---- what the elements fetch ----

/** The elements of a page, a drawing or a stylesheet that fetch what they name, not those that only lead to it. */
const FETCHING = new Set(
  "iframe frame img link audio video source track input image feimage use embed object script body table thead tbody tfoot tr td th include import".split(
    " ",
  ),
);
/** The start or end of an element, the end of a tag, and an attribute that names what is fetched. */
const TOKENS =
  /<(\/?)(?:[\w.-]+:)?([a-z][\w-]*)|(>)|(?<=[\s"'/])(?:xlink:)?(src|href|poster|data|background|lowsrc|dynsrc|srcset|imagesrcset)\s*=/gi;
const STARTS_OUTSIDE = new RegExp(`${QUOTE}${OUTSIDE}`, "iy");
const NAMES_ANYTHING = /(?:\s*["'])?\s*(?!data:)[^\s"'>]/iy;
const SET = /\s*(?:"([^"]{0,4000})|'([^']{0,4000})|([^\s"'>]{0,200}))/y;
const IN_SET = pattern("(?:^|,)", OUTSIDE);

const matchesAt = (pattern: RegExp, text: string, at: number): RegExpExecArray | null => {
  pattern.lastIndex = at;
  return pattern.exec(text);
};

type Fetched = { readonly outside: boolean; readonly anything: boolean; readonly outsideBase: boolean };

/** What the elements of a text fetch. An element is taken as going on until another begins after the end of a tag,
 *  since a mark within quotes looks like either. */
function fetched(text: string): Fetched {
  let [outside, anything, outsideBase] = [false, false, false];
  let element = "";
  let isClosed = true;
  for (const { index, 0: token, 1: ends, 2: name, 3: close, 4: attribute } of text.matchAll(TOKENS)) {
    if (close !== undefined) isClosed = true;
    else if (name !== undefined) {
      const begins = ends === "" ? name.toLowerCase() : "";
      const counts = FETCHING.has(begins) || begins === "base";
      if (counts) [element, isClosed] = [begins, false];
      else if (isClosed) element = "";
    } else if (attribute !== undefined && element !== "") {
      const at = index + token.length;
      const [, double, single, bare] = (/set$/i.test(attribute) ? matchesAt(SET, text, at) : null) ?? [];
      const set = double ?? single ?? bare;
      const isOutside = set === undefined ? matchesAt(STARTS_OUTSIDE, text, at) !== null : IN_SET.test(set);
      if (element === "base") outsideBase ||= isOutside;
      else {
        outside ||= isOutside;
        anything ||= matchesAt(NAMES_ANYTHING, text, at) !== null;
      }
    }
  }
  return { outside, anything, outsideBase };
}

/** A stylesheet's address that is not in the file itself. */
const STYLE_FETCHES = /@import\b|\burl\((?:\s*["'])?\s*(?!data:)[^\s"')]/i;

// ---- the characters as they are read ----

const NAMED: Readonly<Record<string, string>> = {
  colon: ":",
  tab: "\t",
  newline: "\n",
  sol: "/",
  bsol: "\\",
  amp: "&",
  lpar: "(",
  num: "#",
  period: ".",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};
const REFERENCE = /&(?:#x([0-9a-f]{1,8})|#(\d{1,8})|([a-z]{2,7})(?=;));?/gi;
const MARKS = new Set(["<", ">", '"', "'"]);

/** A text with its character references read. Those of the marks a tag is made of stay as they are, but where the text
 *  of an attribute is itself a page. */
const referencesRead = (text: string, withMarks: boolean): string =>
  text.replace(REFERENCE, (whole, hex: string | undefined, decimal: string | undefined, name: string | undefined) => {
    const code = hex === undefined ? Number(decimal) : Number.parseInt(hex, 16);
    const read = name === undefined ? (code <= 0xffff ? String.fromCharCode(code) : " ") : NAMED[name.toLowerCase()];
    return read === undefined || (!withMarks && MARKS.has(read)) ? whole : read;
  });

/** A text with the escapes of a stylesheet read. */
const escapesRead = (text: string): string =>
  text.replace(/\\([0-9a-f]{1,6})\s?/gi, (_, hex: string) => {
    const code = Number.parseInt(hex, 16);
    return code <= 0xffff ? String.fromCharCode(code) : " ";
  });

/** The ways a text is read, each of which a reader of it may take. */
function* readings(text: string): Generator<string> {
  const read = referencesRead(text, false);
  yield read;
  if (read.includes("\\")) yield escapesRead(read);
  if (/\bsrcdoc\s*=/i.test(text)) yield referencesRead(text, true);
}

/** What acts in a stretch of markup; whether it sets the page's own address to another host, and whether it fetches
 *  anything, which together reach outside though neither stands beside the other. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
function actsInMarkup(text: string): {
  readonly active: ReadonlySet<ActivePart>;
  readonly hasOutsideBase: boolean;
  readonly fetches: boolean;
} {
  const active = new Set<ActivePart>();
  let [hasOutsideBase, fetches] = [false, false];
  for (const read of readings(text)) {
    for (const [part, holds] of PARTS) if (!active.has(part) && holds.test(read)) active.add(part);
    const { outside, anything, outsideBase } = fetched(read);
    if (outside) active.add("outside_reference");
    hasOutsideBase ||= outsideBase;
    fetches ||= anything || STYLE_FETCHES.test(read);
  }
  return { active, hasOutsideBase, fetches };
}

/** The most characters looked at together, and how many of them are looked at again with those that follow, so that
 *  what is cut between two looks is seen in one. */
const LOOKED_AT = 1_048_576;
const AGAIN = 4096;

/** A reader of markup given its characters in pieces cut anywhere, which answers what in all of it could act. */
export function markupReader(): { take(text: string): void; end(): ReadonlySet<ActivePart> } {
  const active = new Set<ActivePart>();
  let [hasOutsideBase, fetches, held] = [false, false, ""];
  const look = (): void => {
    const seen = actsInMarkup(held);
    for (const part of seen.active) active.add(part);
    hasOutsideBase ||= seen.hasOutsideBase;
    fetches ||= seen.fetches;
    held = held.slice(-AGAIN);
  };
  return {
    take(text) {
      // A NUL between letters is one of UTF-16's bytes.
      held += text.replaceAll("\0", "");
      if (held.length >= LOOKED_AT) look();
    },
    end() {
      look();
      if (hasOutsideBase && fetches) active.add("outside_reference");
      return active;
    },
  };
}
