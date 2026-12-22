// One bounded pass over a page's text for every stack recognizer. A detect that ran its own `<tag[^>]*...` patterns
// over the whole text re-scanned to the end from every opening it met (240 KB of `<div` with no `>` took 18 s), so the
// text is read by a tag walker whose position only moves forward, and once more by one pattern holding every literal
// marker: each character is examined a constant number of times, at most 4 times in all, and a path marker is read
// back at most `REFERENCE_BACK` characters.

import type { PageContext, PageFacts, PageMark, WorkCount } from "../../contract.ts";

const MOUNT_ID = /\bid="(?:root|app|__next|ember-basic-dropdown-wormhole)"/i;
const MOUNT_CLOSE = /\s*<\/div>/iy;
const INPUT_NAME = /\bname="(__VIEWSTATE|__EVENTVALIDATION)"/gi;
const META_KEY = /\b(?:name="generator"|property="og:type")/gi;
const CONTENT = /\bcontent="([^"]*)"/i;
const HREF = /\bhref=/i;
const NAME = /<(\/?)([a-z][a-z0-9:-]*)/iy;
const STOP = /[<>"']/g;

// The literal markers of all the recognizers in one alternation; the table confirms the case-sensitive ones.
const MARKERS = new RegExp(
  [
    "\\/wp-content\\/",
    "\\/wp-includes\\/",
    "\\/wp-json\\/",
    "__NEXT_DATA__",
    "\\bng-version=",
    "\\bdata-reactroot\\b",
    "\\/reporting-classic-app\\/",
    "window\\.__(?:NUXT|INITIAL_STATE|PRELOADED_STATE)__",
    '\\bid="aspnetForm"',
    '\\bid="wp-block-',
    '\\bclass="[^"]*wp-block-',
  ].join("|"),
  "gi",
);
const MARKER_KEYS: readonly (readonly [RegExp, PageMark])[] = [
  [/^\/wp-content\//i, "wp_content"],
  [/^\/wp-includes\//i, "wp_includes"],
  [/^\/wp-json\//i, "wp_json"],
  [/^__NEXT_DATA__$/, "next_data"],
  [/^ng-version=$/, "ng_version"],
  [/^data-reactroot$/, "react_root"],
  [/^\/reporting-classic-app\/$/, "opengov"],
  [/^window\.__(?:NUXT|INITIAL_STATE|PRELOADED_STATE)__$/, "hydration"],
  [/^id="aspnetForm"$/i, "aspnet_form"],
  [/^id="wp-block-/i, "wp_block"],
  [/^class="[^"]*wp-block-$/i, "wp_block"],
];

// A path marker counts only as a reference this site makes to its own files: an attribute value or a CSS `url(` that
// begins with the marker (root-relative) or with this site's own address. The same path in prose, or in a part hotlinked
// from another site, is something any page may carry and is no sign of how this one was built.
const PATH_MARKS: ReadonlySet<PageMark> = new Set<PageMark>(["wp_content", "wp_includes", "wp_json"]);
const OPENERS = "\"'(";
// The most characters read back from a marker to the start of its reference: a scheme and a host fit well within it.
const REFERENCE_BACK = 256;
const ORIGIN = /^(?:https?:)?\/\/([^/?#:@\s]+)(?::\d+)?$/i;

/** The host a page's address names, without a leading `www.`, lower-cased; null with no address. */
export function hostOf(locator: unknown): string | null {
  const m = typeof locator === "string" ? /^https?:\/\/([^/?#:@\s]+)/i.exec(locator) : null;
  return m?.[1] ? m[1].toLowerCase().replace(/^www\./, "") : null;
}

const sameSite = (host: string, own: string): boolean => {
  const h = host.toLowerCase().replace(/^www\./, "");
  return h === own || h.endsWith(`.${own}`) || own.endsWith(`.${h}`);
};

/** Whether the marker at `at` opens, or follows this site's address in, an attribute value or a CSS `url(`; the
 *  characters read back are added to `f.chars`. The read stops at `after`, the end of the marker before it: a
 *  reference reaching back past another marker holds a path before this one, so is not this one's start. Reads
 *  therefore never overlap, and together examine each character at most once. */
function ownReference(text: string, at: number, after: number, own: string | null, f: { chars: number }): boolean {
  const floor = Math.max(0, after, at - REFERENCE_BACK);
  let s = at;
  while (s > floor && !OPENERS.includes(text[s - 1] ?? "") && text.charCodeAt(s - 1) > 32) s--;
  f.chars += at - s + 1;
  const opener = text[s - 1] ?? "";
  if (s === 0 || s === after || !OPENERS.includes(opener)) return false;
  if (opener === "(") {
    if (!/url$/i.test(text.slice(Math.max(0, s - 4), s - 1))) return false;
  } else {
    let b = s - 2;
    while (b >= 0 && b > s - 10 && text.charCodeAt(b) <= 32) b--;
    if (text[b] !== "=" && text[b] !== "(") return false;
  }
  if (s === at) return true;
  const host = ORIGIN.exec(text.slice(s, at))?.[1];
  return !!host && own !== null && sameSite(host, own);
}

// WordPress's own generator element: its name, then a version or nothing.
const WORDPRESS_GENERATOR = /^WordPress(?:\s|$)/;

// A tag name is `base` when the name ends there as `\b` would end it: `p` and `p-x`, not `pre`.
const isTag = (name: string, base: string): boolean =>
  name.length >= base.length && name.startsWith(base) && !/[a-z0-9_]/.test(name.slice(base.length, base.length + 1));

interface Scan {
  chars: number;
  anchors: number;
  paras: number;
  tags: number;
  htmlOrBody: boolean;
  bodyStart: number;
  bodyEnd: number;
  mount: boolean;
  viewstate: boolean;
  eventValidation: boolean;
  generator: string | null;
  ogArticle: boolean;
  ogWebsite: boolean;
  marks: Set<PageMark>;
}

function scan(text: string, own: string | null): Scan {
  const n = text.length;
  const f: Scan = {
    chars: 2 * n,
    anchors: 0,
    paras: 0,
    tags: 0,
    htmlOrBody: false,
    bodyStart: -1,
    bodyEnd: -1,
    mount: false,
    viewstate: false,
    eventValidation: false,
    generator: null,
    ogArticle: false,
    ogWebsite: false,
    marks: new Set(),
  };

  // The tags. A candidate runs to its `>`; a quote straight after `=` is skipped whole, so a `>` or `<` in an
  // attribute value does not end it; a `<` outside a quote abandons the candidate there. A quote with no closing quote
  // after it is the last of its kind, and quotes are then ordinary characters.
  let quotes = true;
  let i = 0;
  while ((i = text.indexOf("<", i)) !== -1) {
    const start = i;
    NAME.lastIndex = start;
    const nm = NAME.exec(text);
    let j = start + 1;
    let end = -1;
    for (;;) {
      STOP.lastIndex = j;
      const m = STOP.exec(text);
      if (!m) {
        j = n;
        break;
      }
      const c = m[0];
      if (c === ">") {
        end = m.index;
        j = end + 1;
        break;
      }
      if (c === "<") {
        j = m.index;
        break;
      }
      let b = m.index - 1;
      while (b > start && text.charCodeAt(b) <= 32) b--;
      if (!quotes || text[b] !== "=") {
        j = m.index + 1;
        continue;
      }
      const q = text.indexOf(c, m.index + 1);
      if (q === -1) {
        quotes = false;
        f.chars += n - m.index;
        j = m.index + 1;
        continue;
      }
      j = q + 1;
    }
    i = j;
    const closed = end !== -1;
    if (!nm) {
      if (closed && text[start + 1] === "!") f.tags++;
      continue;
    }
    const closing = nm[1] === "/";
    const name = (nm[2] ?? "").toLowerCase();
    if (closing) {
      if (closed) f.tags++;
      if (closed && isTag(name, "body")) f.bodyEnd = end + 1;
      continue;
    }
    if (isTag(name, "p")) f.paras++;
    if (isTag(name, "html") || isTag(name, "body")) f.htmlOrBody = true;
    if (isTag(name, "body") && f.bodyStart === -1) f.bodyStart = start;
    if (!closed) continue;
    f.tags++;
    const tag = text.slice(start, end + 1);
    f.chars += tag.length;
    if (isTag(name, "a")) {
      if (HREF.test(tag)) f.anchors++;
    } else if (isTag(name, "div")) {
      if (!f.mount && MOUNT_ID.test(tag)) {
        MOUNT_CLOSE.lastIndex = end + 1;
        const c = MOUNT_CLOSE.exec(text);
        if (c) {
          f.mount = true;
          f.chars += c[0].length;
        }
      }
    } else if (name === "input") {
      INPUT_NAME.lastIndex = 0;
      for (let t = INPUT_NAME.exec(tag); t; t = INPUT_NAME.exec(tag)) {
        if ((t[1] ?? "").toUpperCase() === "__VIEWSTATE") f.viewstate = true;
        else f.eventValidation = true;
      }
    } else if (name === "meta" && (f.generator === null || !(f.ogArticle || f.ogWebsite))) {
      META_KEY.lastIndex = 0;
      const hit = META_KEY.exec(tag);
      if (hit) {
        const c = CONTENT.exec(tag);
        const value = c?.[1] ?? null;
        if (value !== null && /^name=/i.test(hit[0]) && WORDPRESS_GENERATOR.test(value)) f.generator ??= value;
        else if (value !== null && /^property=/i.test(hit[0])) {
          if (value.toLowerCase() === "article") f.ogArticle = true;
          if (value.toLowerCase() === "website") f.ogWebsite = true;
        }
      }
    }
  }

  // Every literal marker, in one pattern.
  MARKERS.lastIndex = 0;
  let after = 0;
  for (let m = MARKERS.exec(text); m; m = MARKERS.exec(text)) {
    const word = m[0];
    const hit = MARKER_KEYS.find(([re]) => re.test(word));
    const before = after;
    after = m.index + word.length;
    if (!hit || f.marks.has(hit[1])) continue;
    if (PATH_MARKS.has(hit[1]) && !ownReference(text, m.index, before, own, f)) continue;
    f.marks.add(hit[1]);
  }
  return f;
}

/** Adds `n` to a caller's work count, when it gave one. */
export function addWork(work: WorkCount | undefined, n: number): void {
  if (work && typeof work === "object") work.chars = (Number(work.chars) || 0) + n;
}

/** The facts of a page's text, read once; the characters examined are added to `ctx.work`. */
export function pageFacts(ctx: PageContext): PageFacts {
  const text = typeof ctx.text === "string" ? ctx.text : "";
  const f = scan(text, hostOf(ctx.locator));
  addWork(ctx.work, f.chars);
  return {
    length: text.length,
    // The body's length as `<body ...</body>` measures it; the whole text when the body is not closed.
    bodyLength: f.bodyStart !== -1 && f.bodyEnd > f.bodyStart ? f.bodyEnd - f.bodyStart : text.length,
    anchors: f.anchors,
    paras: f.paras,
    tags: f.tags,
    htmlOrBody: f.htmlOrBody,
    mount: f.mount,
    viewstate: f.viewstate,
    eventValidation: f.eventValidation,
    generator: f.generator,
    ogArticle: f.ogArticle,
    ogWebsite: f.ogWebsite,
    marks: f.marks,
  };
}

const SINGLE = /\bclass="[^"]*\bsingle(?:-post)?\b/i;

/** Whether any `class` attribute of the page names a single post: a pass of its own, counted. */
export function hasSingleClass(ctx: PageContext): boolean {
  const text = typeof ctx.text === "string" ? ctx.text : "";
  addWork(ctx.work, text.length);
  return SINGLE.test(text);
}
