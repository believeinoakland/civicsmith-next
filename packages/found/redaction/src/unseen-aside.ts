// Words that a file keeps beside what its pages show: a tip, a form's help, the code of a field, and what the tags of a
// web page say. They are told together, each once, since most files have some; this is the one place that says which
// attributes and elements hold words, for the office formats and for a web page.

import { asShown } from "./entities.ts";
import { type Element, type Markup, textIn, valueOf } from "./xml.ts";

// ---- an office file ----

/** The fields of Word's that hold words its pages don't show, or not all of: an index's entries, what a source manager
 *  keeps of a cited work, a question and its answers. */
const HOLDS =
  /^\s*(?:XE|TC|TA|RD|SET|ASK|FILLIN|IF|QUOTE|COMPARE|PRIVATE|ADDIN|MACROBUTTON|DATABASE|DDE|DDEAUTO|LINK|IMPORT|INCLUDE\w*)\s+\S/i;
/** A link's tip. */
const TIP = /^\s*HYPERLINK\b.*?\\o\s+"([^"]*)"/is;
const ofField = (code: string): string | null => {
  const says = code.replace(/\s+/g, " ").trim();
  return HOLDS.test(says) ? says : (TIP.exec(says)?.[1] ?? null);
};

/** Reads one part's words of the kind, element by element in the part's order. */
export class Asides {
  /** The codes of the fields that stand open, the innermost last. */
  private readonly codes: string[] = [];
  private readonly add: (says: string | null) => void;
  constructor(add: (says: string) => void) {
    this.add = (says) => {
      if (says !== null && says.trim() !== "") add(says.replace(/\s+/g, " ").trim());
    };
  }

  take(m: Markup, e: Element): void {
    const { add } = this;
    switch (e.local) {
      // Word's fields.
      case "fldChar": {
        const kind = valueOf(m, e, "fldCharType");
        if (kind === "begin") this.codes.push("");
        else if (kind === "separate") this.told();
        else if (kind === "end") {
          this.told();
          this.codes.pop();
        }
        return;
      }
      case "instrText":
        if (this.codes.length > 0) this.codes[this.codes.length - 1] += textIn(m, e);
        return;
      case "fldSimple":
        return add(ofField(valueOf(m, e, "instr") ?? ""));
      // What is said of a link, or of a field of a form, to whoever comes to it.
      case "hyperlink":
      case "hlinkClick":
      case "hlinkHover":
      case "hlinkMouseOver":
        return add(valueOf(m, e, "tooltip"));
      case "helpText":
      case "statusText":
        return add(valueOf(m, e, "val"));
      // OpenDocument's.
      case "a":
        return add(valueOf(m, e, "office:title"));
      case "help-message":
      case "error-message":
        add(valueOf(m, e, "table:title"));
        return add(textIn(m, e));
      case "scenario":
        return add(valueOf(m, e, "table:comment"));
      case "user-field-decl":
      case "alphabetical-index-mark":
      case "toc-mark":
      case "user-index-mark":
        return add(valueOf(m, e, "string-value"));
      case "hidden":
        return e.parent?.local === "form" ? add(valueOf(m, e, "form:value")) : undefined;
      default:
        if (e.name.startsWith("form:")) add(valueOf(m, e, "form:title"));
    }
  }

  private told(): void {
    const code = this.codes.at(-1);
    if (!code) return;
    this.add(ofField(code));
    this.codes[this.codes.length - 1] = "";
  }
}

// ---- a web page ----

/** The attributes that are written to be read, by whoever points at a thing or hears the page. */
const SAID =
  /^(?:title|alt|summary|abbr|download|standby|prompt|aria-(?:label|description|placeholder|roledescription|valuetext))$/;
/** Those that are a page's own: how a thing is shown or what it is for, or words that its reader is shown. */
const OWN =
  /^(?:class|style|content|d|points|transform|media|sizes|srcset|rel|rev|type|role|allow|sandbox|headers|accept|coords|viewbox|placeholder|pattern|font-family|stroke-dasharray|aria-(?:labelledby|describedby|controls|owns)|itemtype|itemprop|srcdoc|xmlns.*)$/;
/** Words, and not a name or a number that a program goes by. */
const WORDS = /\p{L}{2,}[^\S\n]+\p{L}{2,}/u;
const QUOTED = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g;
/** What may be a number somebody is called by, or an address. */
const NUMBERED = /\d[^\n]{5,}|[^\n]{6,}\d/;
/** An address that holds its file itself. */
const DATA = /^\s*data:/i;

export interface PageAsides {
  /** What the tags say in words, each once. */
  readonly words: ReadonlySet<string>;
  /** Whether a file stands in a tag, which isn't read here. */
  readonly hasFile: boolean;
}

/** What the tags of a page say that it doesn't show. What a program goes by is no words, and is left out, but where
 *  `finds` something in it. */
export function asidesOf(m: Markup, finds: (text: string) => boolean): PageAsides {
  const words = new Set<string>();
  const looked = new Set<string>();
  let hasFile = false;
  m.eachAttribute((by, called, from, to) => {
    if (to - from < 2) return;
    const name = called.toLowerCase();
    const value = (): string => asShown(m.source.slice(from, to)).trim();
    if (name === "srcdoc") hasFile = true;
    // What a page shows of a field or a button, and what it says to a browser of itself.
    const tag = m.elements.at(by)!.local;
    if (tag === "meta" || (name === "value" && /^(?:input|button|option|li|meter|progress)$/.test(tag))) return;
    // A picture's own words are told with it.
    if (name === "alt" && tag === "img") return;
    if (SAID.test(name)) {
      const says = value();
      if (/\p{L}/u.test(says)) words.add(says);
      return;
    }
    if (OWN.test(name)) return;
    const says = value();
    if (DATA.test(says)) {
      hasFile = true;
      return;
    }
    const all = name.startsWith("on") ? [...says.matchAll(QUOTED)].map(([, a, b]) => a ?? b ?? "") : [says];
    for (const one of all) {
      if (!/^(?:href|src|action|formaction|cite|data|poster)$/.test(name) && WORDS.test(one)) words.add(one);
      else if (!(tag === "a" || tag === "area") && NUMBERED.test(one) && !looked.has(one)) {
        looked.add(one);
        if (finds(one)) words.add(one);
      }
    }
  });
  return { words, hasFile };
}

/** What a tag of a page says by an attribute, however its name is written. */
export function saidBy(m: Markup, e: Element, name: string): string | null {
  const one = e.attrs.find((at) => at.name.toLowerCase() === name);
  return one === undefined ? null : asShown(m.source.slice(one.from, one.to));
}

/** What a page's lists offer, of which it shows what was chosen: the words of each choice, or what stands for them. */
export function* offersOf(m: Markup, e: Element): Generator<string> {
  if (e.local !== "option") return;
  const says = (saidBy(m, e, "label") ?? asShown(textIn(m, e))).trim();
  if (says !== "") yield says;
  const value = e.parent?.local === "datalist" ? saidBy(m, e, "value")?.trim() : undefined;
  if (value !== undefined && value !== "" && value !== says) yield value;
}
