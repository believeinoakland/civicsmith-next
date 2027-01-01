// What of a web page its copy holds: the words it shows, and of its markup what is known to say how they are shown. Its
// scripts, templates and comments, the attributes and descriptions made for programs, and the files it carries in
// addresses of its own are left out whole, whatever they say, and so is its title; what is kept is searched as what it says decoded.

import { asShown } from "./entities.ts";
import { Refused, unproven } from "./refusal.ts";
import { sayings } from "./said.ts";
import type { LeftOuts, Passages, Times } from "./words.ts";
import { Edits, type Element, type Markup, scan } from "./xml.ts";

const listed = (names: string): ReadonlySet<string> => new Set(names.split(" "));

/** The attributes that say how an element is shown, what it leads to, or what it says of itself to its reader. */
const KNOWN = listed(
  // HTML's own.
  "abbr accept accept-charset action align alink allowfullscreen alt async autocomplete autofocus axis background " +
    "bgcolor border cellpadding cellspacing char charoff charset checked cite class clear color cols colspan compact " +
    "controls coords crossorigin datetime default defer dir dirname disabled download enctype face for form " +
    "formaction frame frameborder headers height hidden high href hreflang hspace http-equiv id inert integrity ismap " +
    "kind label lang language link list loading loop low marginheight marginwidth max maxlength media method min " +
    "minlength multiple muted name nohref noshade novalidate nowrap open optimum pattern placeholder popover poster " +
    "preload readonly referrerpolicy rel required rev reversed role rows rowspan rules sandbox scope scrolling " +
    "selected shape size sizes span src srclang srcset start step style summary tabindex target text title type " +
    "usemap valign value valuetype version vlink vspace width wrap " +
    // For those who hear the page.
    "aria-atomic aria-busy aria-checked aria-colcount aria-colindex aria-colspan aria-controls aria-current " +
    "aria-describedby aria-description aria-disabled aria-expanded aria-haspopup aria-hidden aria-invalid aria-label " +
    "aria-labelledby aria-level aria-live aria-modal aria-multiselectable aria-orientation aria-owns aria-posinset " +
    "aria-pressed aria-readonly aria-relevant aria-required aria-roledescription aria-rowcount aria-rowindex " +
    "aria-rowspan aria-selected aria-setsize aria-sort aria-valuemax aria-valuemin aria-valuenow aria-valuetext " +
    // Of a drawing within it.
    "baseprofile clip-path clip-rule clippathunits cx cy d dominant-baseline dx dy enable-background fill fill-opacity " +
    "fill-rule filter focusable font-family font-size font-style font-weight fx fy gradienttransform gradientunits " +
    "letter-spacing marker-end marker-mid marker-start mask offset opacity overflow pathlength points " +
    "preserveaspectratio r rotate rx ry stop-color stop-opacity stroke stroke-dasharray stroke-dashoffset " +
    "stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor textlength transform " +
    "vector-effect viewbox visibility x x1 x2 xlink:href xml:lang xml:space xmlns y y1 y2",
);
/** Those that are an address, or hold some. */
const ADDRESS = listed(
  "action background cite clip-path fill filter formaction href marker-end marker-mid marker-start mask poster src " +
    "srcset stroke style usemap xlink:href",
);
/** The names HTML and a drawing give their elements. */
const ELEMENTS = listed(
  "a abbr acronym address applet area article aside audio b base basefont bdi bdo big blink blockquote body br button " +
    "canvas caption center circle cite clippath code col colgroup data datalist dd defs del desc details dfn dialog dir " +
    "div dl dt ellipse em embed fieldset figcaption figure font footer foreignobject form frame frameset g h1 h2 h3 h4 " +
    "h5 h6 head header hgroup hr html i iframe image img input ins kbd label legend li line lineargradient link main " +
    "map mark marker marquee mask math menu meta metadata meter nav nobr noembed noframes noscript object ol optgroup " +
    "option output p param path pattern picture polygon polyline pre progress q radialgradient rect rp rt ruby s samp " +
    "script search section select slot small source span stop strike strong style sub summary sup svg switch symbol " +
    "table tbody td template text textarea textpath tfoot th thead time title tr track tspan tt u ul use var video " +
    "view wbr",
);
/** The words of all these, as passages are compared: a passage that is one of them alone stands in every page. */
const OWN: ReadonlySet<string> = new Set(
  [...KNOWN, ...ELEMENTS, "doctype", "http", "equiv"].flatMap((name) => [name.replace(/\W/g, ""), ...name.split(/\W/)]),
);

/** The descriptions of a page by which a browser shows it. */
const SHOWING = /^(?:content-type|content-language|x-ua-compatible|default-style|viewport|color-scheme|theme-color)$/i;
/** The document types that say no more than which HTML a page is of. */
const DOCTYPE =
  /^<!doctype\s+html(?:\s+public\s+"-\/\/(?:W3C|IETF)\/\/DTD X?HTML [\d.]+(?: (?:Strict|Transitional|Frameset|Final))?\/\/EN"(?:\s+"https?:\/\/www\.w3\.org\/TR\/[\w./-]{1,60}")?)?\s*\/?>$/i;
/** A name space's address that everybody gives it. */
const SPACE = /^(?:https?:\/\/www\.w3\.org\/[\w./#-]{1,60}|urn:schemas-microsoft-com:[a-z:-]{1,40})$/i;

const NOTHING = "<!---->";
/** An address that holds its file itself. */
const DATA = /\bdata\s*:\s*(?:[a-z]+\/[\w.+-]+\s*)?[;,]/i;
/** The attributes by which a page shows a picture, or another file. */
const SHOWN = /^(?:src|srcset|poster|background)$/;
const DATA_IN_STYLE = /url\(\s*(?:"\s*data:[^"]*"|'\s*data:[^']*'|data:[^()]*)\s*\)/gi;

/** Many digits to a base, of which it can't be told what they say. */
const DIGITS_MOST = 256;
const isDigits = (value: string): boolean =>
  value.length >= DIGITS_MOST &&
  (value.match(/[\w+/-]+/g) ?? []).some((s) => s.length >= DIGITS_MOST && /[a-z]/i.test(s) && /\d/.test(s));

/** Whether `text` says any of what was removed, or what `other` finds; also where it can't be told what it says. */
function says(passages: Passages, text: string, other?: RegExp): boolean {
  try {
    for (const one of sayings(text, "style")) if (passages.inHidden(one) || other?.test(one)) return true;
    return false;
  } catch (e) {
    if (e instanceof Refused) return true;
    throw e;
  }
}

/** A page's elements that hold what a browser does not show: what is a program's, 1, and what is in one. */
export function codeOf(m: Markup): Code {
  const out = new Uint8Array(m.elements.length);
  for (const e of m.elements) {
    const within = e.parent;
    const own = /^(?:script|style|template)$/.test(e.local) || (e.local === "noscript" && within?.local === "head");
    if (own || (within !== null && out[within.index] === 1)) out[e.index] = 1;
  }
  return out;
}
/** For each element of a page by its place among them, 1 where it is a program's. */
export type Code = Uint8Array;

// An attribute and its value, as browsers part them.
const ATTRIBUTE =
  /[ \t\n\f\r/]*([^ \t\n\f\r/>][^ \t\n\f\r/=>]*)(?:[ \t\n\f\r]*=[ \t\n\f\r]*(?:"([^"]*)"|'([^']*)'|([^ \t\n\f\r>]*)))?/y;

/** What a style on an element itself hides it by. */
const HIDES = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/i;

/** What a browser shows nothing of by what it is: what stands in for what it can show, what describes a drawing, and what a
 *  field offers as somebody types. */
const UNSHOWN = /^(?:noscript|datalist|canvas|audio|video|iframe|noembed|noframes|desc|metadata)$/;

/** The elements of a page that it says itself not to show, by `hidden`, a style of their own or what they are, and all
 *  that stands in them. What a style sheet hides isn't told. */
export function unseenOf(m: Markup): Code {
  const out = new Uint8Array(m.elements.length);
  for (const e of m.elements) {
    const isWithin = e.parent !== null && out[e.parent.index] === 1;
    if (
      isWithin ||
      UNSHOWN.test(e.local) ||
      (e.local === "dialog" && !e.attrs.some(({ name }) => name.toLowerCase() === "open")) ||
      isHiding(m.source.slice(e.from + 1 + e.name.length, e.open))
    )
      out[e.index] = 1;
  }
  return out;
}

function isHiding(tag: string): boolean {
  if (!/hidden|style/i.test(tag)) return false;
  ATTRIBUTE.lastIndex = 0;
  for (let one = ATTRIBUTE.exec(tag); one !== null; one = ATTRIBUTE.exec(tag)) {
    const name = one[1]!.toLowerCase();
    const style = name === "style" ? asShown(one[2] ?? one[3] ?? one[4] ?? "") : "";
    if (name === "hidden" || HIDES.test(style.replace(/\/\*[\s\S]*?\*\//g, ""))) return true;
  }
  return false;
}

/** One change to a page, and what is told of it. */
type Put = (from: number, to: number, instead: string, told?: "script" | "file" | "program" | "words") => void;

// What a style says, without its remarks and the files in it.
const ruled = (style: string, put: () => unknown): string =>
  style.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, "").replace(DATA_IN_STYLE, () => {
    put();
    return "url()";
  });

function attributes(m: Markup, e: Element, passages: Passages, put: Put): void {
  const start = e.from + 1 + e.name.length;
  const tag = m.source.slice(start, e.open - 1);
  if (tag.trim() === "" || tag.trim() === "/") return;
  if (e.local === "script" || e.local === "template") return put(start, e.open - 1, "", "program");
  const all: { name: string; value: string; from: number; to: number; at: number; end: number; isQuoted: boolean }[] =
    [];
  ATTRIBUTE.lastIndex = 0;
  for (let from = 0; ; from = ATTRIBUTE.lastIndex) {
    const one = ATTRIBUTE.exec(tag);
    if (one === null) {
      // A browser ends the tag at a `>` that stands in no quotes, whatever the tag was taken for here.
      if (/[^\s/]/.test(tag.slice(from))) put(start + from, e.open - 1, "", "program");
      break;
    }
    const value = one[2] ?? one[3] ?? one[4] ?? "";
    const to = ATTRIBUTE.lastIndex;
    const isQuoted = one[2] !== undefined || one[3] !== undefined;
    const at = to - value.length - (isQuoted ? 1 : 0);
    all.push({
      name: one[1]!.toLowerCase(),
      value: asShown(value),
      from: start + from + /^[ \t\n\f\r/]*/.exec(one[0])![0].length,
      to: start + to,
      at: start + at,
      end: start + at + value.length,
      isQuoted,
    });
  }
  const valueOf = (name: string): string => all.find((a) => a.name === name)?.value.trim() ?? "";
  const isCharset = e.local === "meta" && all.some((a) => a.name === "charset");
  if (e.local === "meta" && !isCharset)
    if (!SHOWING.test(valueOf("http-equiv") || valueOf("name"))) return put(start, e.open - 1, "", "program");
  const unshown = e.local === "input" && /^hidden$/i.test(valueOf("type"));
  // Most tags say nothing of what was removed, which is told of all their attributes at once.
  const told = says(passages, tag);
  const seen = new Set<string>();
  for (const { name, value, from, to, at, end, isQuoted } of all) {
    const known = isCharset
      ? name === "charset"
      : KNOWN.has(name) ||
        (e.local === "meta" && name === "content") ||
        (/^xmlns:[a-z0-9]+$/.test(name) && SPACE.test(value));
    if (!known || seen.has(name) || (unshown && name === "value")) {
      put(from, to, "", name === "srcdoc" ? "file" : name.startsWith("on") ? "script" : "program");
      continue;
    }
    seen.add(name);
    if (value === "") continue;
    if (ADDRESS.has(name)) {
      const plain = value.replace(/[\0-\x20]/g, "");
      if (/^(?:javascript|vbscript):/i.test(plain)) {
        put(from, to, "", "script");
        continue;
      }
      if (name !== "style" && (/^data:/i.test(plain) || DATA.test(plain))) {
        put(from, to, "", "file");
        continue;
      }
    }
    let carries = false;
    const kept = name !== "style" ? value : ruled(value, () => (carries = true));
    // With no quotes and nothing in it, a value would be what comes next in the tag.
    const empty = (of: "file" | "program" | "words"): void => (isQuoted ? put(at, end, "", of) : put(from, to, "", of));
    if (isDigits(kept)) put(from, to, "", SHOWN.test(name) ? "file" : "program");
    else if ((told || kept !== value) && says(passages, kept)) empty("words");
    else if (name === "style" && DATA.test(kept)) empty("file");
    else if (kept !== value) {
      const of = carries ? "file" : "program";
      if (!isQuoted) empty(of);
      else
        put(
          at,
          end,
          kept.replace(/["'&<>]/g, (c) => `&#${c.charCodeAt(0)};`),
          of,
        );
    }
  }
}

/** Tells `put` of all of a page that its copy is not to hold, and what it holds in its place. */
function unkept(m: Markup, passages: Passages, put: Put): void {
  const { source } = m;
  let typed = false;
  for (const { from, to } of m.asides) {
    const aside = source.slice(from, to);
    if (aside === NOTHING) continue;
    const end = /^<\/([a-z][^\s/>]*)/i.exec(aside)?.[1];
    if (end !== undefined && ELEMENTS.has(end.toLowerCase())) {
      // One of nothing that is open may still end a paragraph.
      if (aside !== `</${end}>`) put(from, to, `</${end}>`);
    } else if (/^<!doctype/i.test(aside) && !typed) {
      typed = true;
      if (!DOCTYPE.test(aside)) put(from, to, "<!doctype html>", "program");
    } else put(from, to, NOTHING, "program");
  }
  const code = codeOf(m);
  for (const e of m.elements) {
    // What stands in what is left out goes with it.
    if (e.parent !== null && code[e.parent.index] === 1) continue;
    attributes(m, e, passages, put);
    const { name, local, open, close, to } = e;
    const inside = close > open;
    if (local === "style") {
      const style = source.slice(open, close);
      const kept = ruled(style, () => put(open, open, "", "file"));
      if (style === "") continue;
      if (says(passages, kept, DATA)) put(open, close, "", "words");
      else if (kept !== style) put(open, close, kept);
    } else if (code[e.index] === 1) {
      if (source.slice(open, close).trim() !== "") put(open, close, "", local === "script" ? "script" : "program");
    } else if (local === "title" && inside && source.slice(open, close).trim() !== "") {
      // What a page or a drawing in it is called stands nowhere on it, as a file's own properties don't.
      put(open, close, "", "words");
    }
    const other = !ELEMENTS.has(local) && says(passages, name) ? "x-x" : name;
    if (other !== name) put(e.from + 1, e.from + 1 + name.length, other, "words");
    if (to > close && (other !== name || source.slice(close, to).toLowerCase() !== `</${local}>`))
      put(close, to, `</${other}>`);
  }
}

const TOLD = {
  script: "active_content",
  file: "attached_files",
  program: "program_data",
  words: "hidden_words",
} as const;

/** `source` with nothing in it but what its copy is to hold. */
export function onlyKept(source: string, passages: Passages, leftOut: LeftOuts): string {
  const m = scan(source, "html");
  if (!m) throw unproven("copy_differs");
  const e = new Edits();
  unkept(m, passages, (from, to, instead, told) => {
    e.put(from, to, instead);
    if (told) leftOut.add(TOLD[told]);
  });
  return e.apply(source);
}

/** Refuses a page's copy that holds anything its copy is not to hold; or in which, read as one text whatever its markup
 *  makes of it, what was removed stands more often than `shown` has it. */
export function proveKept(copy: string, passages: Passages, shown: Times): void {
  const m = scan(copy, "html");
  if (!m) throw unproven("copy_differs");
  unkept(m, passages, () => {
    throw unproven("still_hidden");
  });
  for (const one of sayings(copy, "style")) if (passages.isPast(shown, one, OWN)) throw unproven("still_hidden");
}
