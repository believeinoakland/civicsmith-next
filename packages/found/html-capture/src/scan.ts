// Reading a page for the parts it names and the links its furniture carries.

import type {
  ChromeLink,
  PageRefusal,
  PageScan,
  PartKind,
  Reference,
  Region,
  SrcsetCandidate,
  SrcsetFamily,
} from "../contract.ts";
import { pageBounds } from "./limits.ts";
import {
  type Attr,
  attr,
  cssMatches,
  cssReferences,
  spend,
  type Token,
  tokens,
  unescapeCssLetters,
  type Work,
} from "./markup.ts";
import { utf8Length } from "./platform.ts";

const isSrcsetWs = (c: string | undefined): boolean =>
  c === " " || c === "\t" || c === "\n" || c === "\r" || c === "\f";

// Splitting on commas would be wrong, since an address may hold commas (`data:…;base64,AAA,BBB 1x` is one candidate),
// and every invented candidate would be a fetch at an address the page never named.
export function srcsetCandidates(value: string, work?: Work): readonly SrcsetCandidate[] {
  const out: SrcsetCandidate[] = [];
  const s = String(value);
  // One pass: every loop below moves `i` forward.
  spend(work, s.length);
  let i = 0;
  while (i < s.length) {
    while (i < s.length && (isSrcsetWs(s[i]) || s[i] === ",")) i++;
    if (i >= s.length) break;
    const start = i;
    while (i < s.length && !isSrcsetWs(s[i])) i++;
    const url = s.slice(start, i);
    if (url.endsWith(",")) {
      let e = url.length;
      while (e > 0 && url.charCodeAt(e - 1) === 44) e--;
      out.push({ url: url.slice(0, e), descriptor: "" });
      continue;
    }
    const dstart = i;
    let depth = 0;
    let dend = s.length;
    while (i < s.length) {
      const ch = s[i];
      if (ch === "(") depth++;
      else if (ch === ")" && depth) depth--;
      else if (ch === "," && !depth) {
        dend = i;
        i++;
        break;
      }
      i++;
    }
    out.push({ url, descriptor: s.slice(dstart, Math.min(dend, i)).replace(/,$/, "").trim() });
  }
  return out.filter((c) => c.url);
}

// A capture holds the best rendition the source offered, so the largest candidate is kept; a descriptor-less
// candidate scores 1, and the sort is stable, so equal scores keep discovery order.
function pickSrcset(cands: readonly SrcsetCandidate[]): { pick: SrcsetCandidate | undefined; rest: SrcsetCandidate[] } {
  const score = (d: string): number => {
    const m = /(?:^|\s)(\d+(?:\.\d+)?)[wx](?:\s|$)/i.exec(d || "");
    return m ? Number(m[1]) : 1;
  };
  const sorted = [...cands].sort((a, b) => score(b.descriptor) - score(a.descriptor));
  return { pick: sorted[0], rest: sorted.slice(1) };
}

const FURNITURE_TAGS = new Set(["nav", "footer", "header", "aside"]);
const FURNITURE_ROLES = new Set(["navigation", "banner", "contentinfo", "complementary", "search"]);
const BODY_TAGS = new Set(["article", "main"]);
const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
const ICON_RELS = new Set(["icon", "shortcut", "apple-touch-icon", "mask-icon", "apple-touch-icon-precomposed"]);

// canon:vvhtje — Render companion
/** The attributes on an `<img>` or a `<source>` from which a lazy-loading script fills `src` (form `src`, one address)
 *  or `srcset` (form `srcset`, a candidate list) once the picture scrolls into view: the common loaders' own (lazysizes
 *  and its kin `data-src`/`data-srcset`, WP Rocket `data-lazy-*`, jQuery Lazy Load `data-original`, echo.js
 *  `data-echo`, and the like). The companion runs no script, so it reads them itself. The native `loading="lazy"` needs
 *  nothing: `src` already names the picture. */
export const lazyImageAttributes: Readonly<Record<string, "src" | "srcset">> = Object.freeze({
  "data-src": "src",
  "data-lazy-src": "src",
  "data-original": "src",
  "data-lazy": "src",
  "data-lazyload": "src",
  "data-echo": "src",
  "data-defer-src": "src",
  "data-actualsrc": "src",
  "data-srcset": "srcset",
  "data-lazy-srcset": "srcset",
  "data-original-srcset": "srcset",
  "data-lazyload-srcset": "srcset",
});
const LAZY = new Map(Object.entries(lazyImageAttributes));

// A lazy attribute's name also serves for a word, a number, a colour, settings or a template never filled in
// (`data-lazy="true"`, `data-bg="0.55"`, `data-src="{{image}}"`): read as an address, each would be a fetch the page
// never asked for, and would cover the picture the page does show.
const UNFILLED = /\{\{|\$\{|<%/;
const ROOTED = /^(?:https?:|blob:|data:[a-z]+\/|\.{0,2}\/\S)/i;
const EXTENSION = /\.[a-z][a-z0-9]{1,4}(?:[?#]|$)/i;
const QUERY = /^[^\s?]*\?[^\s=]+=/;
const namesAddress = (v: string): boolean => {
  const t = v.trim();
  if (/^[#{[]/.test(t) || UNFILLED.test(t)) return false;
  return ROOTED.test(t) || EXTENSION.test(t) || QUERY.test(t);
};
// An image's lazy attributes carry no theme's class words, so a relative path with no extension (`photos/12`) is an
// address there; a ratio, `n/a` and another scheme are not.
const namesImage = (v: string): boolean => {
  const t = v.trim();
  if (namesAddress(t)) return true;
  return (
    /^[^\s/]+\/\S+$/.test(t) && !/^(?:n\/a$|[\d.]+\/[\d.]+$|[a-z][a-z0-9+.-]*:|[#{[])/i.test(t) && !UNFILLED.test(t)
  );
};

/** The lazy-loading attributes of a tag that name an address, in the order written; the first of a name only, as HTML
 *  keeps. */
export function lazyOf(as: readonly Attr[], work?: Work): { name: string; form: "src" | "srcset"; value: string }[] {
  const out: { name: string; form: "src" | "srcset"; value: string }[] = [];
  for (const a of as) {
    const form = a.first ? LAZY.get(a.name) : undefined;
    if (!form) continue;
    const names = form === "src" ? namesImage(a.value) : srcsetCandidates(a.value, work).some((c) => namesImage(c.url));
    if (names) out.push({ name: a.name, form, value: a.value });
  }
  return out;
}

const SWITCH = /^\s*(?:true|false|yes|no|on|off|auto|lazy|eager|none|[01])\s*$/i;
/** Whether a tag is one a lazy loader fills: a class naming `lazy`, or a lazy attribute that is more than a switch,
 *  whether or not it names an address. */
export const isLazy = (as: readonly Attr[]): boolean =>
  /lazy/i.test(attr(as, "class") ?? "") ||
  as.some((a) => a.first && LAZY.has(a.name) && a.value.trim() !== "" && !SWITCH.test(a.value));

// canon:vvhtje — Render companion
/** The attributes on any element from which a lazy-loading script fills its background image: form `background`, one
 *  address or a CSS image value (`url( … )`, several where the background has layers); form `srcset`, a candidate list,
 *  or the `url( … ) 1x, …` an `image-set` takes, alternatives for other screens parted by `|`. The common loaders' own:
 *  lazysizes (`data-bg`, `data-bgset`), vanilla-lazyload and WP Rocket (`data-bg` and its `-hidpi`, `-multi` and `-set`
 *  kin), lozad (`data-background-image` and its `-set`), Swiper (`data-background`), and the like. */
export const lazyBackgroundAttributes: Readonly<Record<string, "background" | "srcset">> = Object.freeze({
  "data-bg": "background",
  "data-bg-hidpi": "background",
  "data-bg-multi": "background",
  "data-bg-multi-hidpi": "background",
  "data-bg-src": "background",
  "data-background": "background",
  "data-background-image": "background",
  "data-lazy-bg": "background",
  "data-lazy-background": "background",
  "data-bgset": "srcset",
  "data-bg-set": "srcset",
  "data-background-image-set": "srcset",
});
const LAZY_BACKGROUNDS = new Map(Object.entries(lazyBackgroundAttributes));

const hasUrl = (v: string): boolean => /url\(/i.test(v);
const hasImageSet = (v: string): boolean => /image-set\(/i.test(v);
/** A `srcset`-form value written in CSS, as the whole `image-set` it is the inside of, left open at its end: only
 *  within one is a bare string an address. */
export const IMAGE_SET = "image-set(";
export const asImageSet = (v: string): string => (hasImageSet(v) ? v : IMAGE_SET + v);

// The addresses of lozad's `data-background-image`, which parts them by commas. An address may hold a comma itself
// (`/w_100,h_50/a.png`), so the value is parted only where each part can stand as an address beside the one before.
function commaParted(v: string): string[] {
  const parts = v
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const parted =
    !/^\s*data:/i.test(v) &&
    parts.every((p, i) => namesAddress(p) && (i === 0 || ROOTED.test(p) || EXTENSION.test(parts[i - 1] ?? "")));
  return parted ? parts : [v.trim()];
}

/** The alternatives of a `srcset`-form background, parted by a `|` with space beside it: an address may hold a bare
 *  one. */
export function backgroundAlternatives(v: string, work?: Work): string[] {
  spend(work, v.length);
  const out: string[] = [];
  let last = 0;
  for (let i = v.indexOf("|"); i !== -1; i = v.indexOf("|", i + 1)) {
    if (!isSrcsetWs(v[i - 1]) && !isSrcsetWs(v[i + 1])) continue;
    out.push(v.slice(last, i));
    last = i + 1;
  }
  out.push(v.slice(last));
  return out;
}

/** A lazy background attribute that names a picture: whether its value is written in CSS, and its pictures, each the
 *  candidates of one, the first used where none is chosen by its descriptor. */
export interface LazyBackground {
  readonly name: string;
  readonly form: "background" | "srcset";
  readonly value: string;
  readonly css: boolean;
  readonly pictures: readonly (readonly SrcsetCandidate[])[];
}

/** The lazy background attributes of a tag that name a picture, in the order written; the first of a name only. */
export function lazyBackgroundsOf(as: readonly Attr[], work?: Work): LazyBackground[] {
  const out: LazyBackground[] = [];
  for (const a of as) {
    const form = a.first ? LAZY_BACKGROUNDS.get(a.name) : undefined;
    if (!form) continue;
    const css = hasUrl(a.value) || hasImageSet(a.value) || (form === "srcset" && /^\s*["']/.test(a.value));
    let pictures: SrcsetCandidate[][];
    if (form === "background")
      pictures = css
        ? cssReferences(a.value, work).map((c) => [{ url: c.url, descriptor: "" }])
        : (a.name === "data-background-image" ? commaParted(a.value) : [a.value.trim()])
            .filter(namesAddress)
            .map((url) => [{ url, descriptor: "" }]);
    else
      pictures = backgroundAlternatives(a.value, work).map((v) => {
        if (!css) return srcsetCandidates(v, work).filter((c) => namesAddress(c.url));
        const written = hasImageSet(v) ? v.replace(/\)\s*$/, "") : v;
        const t = asImageSet(unescapeCssLetters(written, work));
        const found = cssMatches(t, work);
        return found.map((m, i) => ({
          url: m.url.trim(),
          descriptor: t
            .slice(m.end, found[i + 1]?.index)
            .replace(/,/g, " ")
            .trim(),
        }));
      });
    pictures = pictures.map((p) => p.filter((c) => c.url && !c.url.startsWith("#"))).filter((p) => p.length);
    if (pictures.length) out.push({ name: a.name, form, value: a.value, css, pictures });
  }
  return out;
}

type Entry = {
  readonly tag: string;
  readonly region: Region;
  readonly basis: string;
  nest: number;
  open: boolean;
};

const DEFAULT_REGION = { region: "body", basis: "default" } as const;

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// A stack, and the body wins anywhere on it: HTML scopes a <footer> to its nearest sectioning ancestor, so inside
// <article> or <main> everything is the document's, and erring toward the body costs bytes where erring the other way
// would drop evidence. A declared role outranks an element's name. An entry opened by a role on a generic element
// closes on that element's own end tag, so same-name elements opened inside it are counted. Each step is constant
// work, amortized: an adversary's page nests as deep as it likes, so the stack is never searched. Entries of one name
// sit on their own stack, the body's entries in the order opened, and a closed entry leaves either list only when it
// reaches the end that is read.
export function regionStack(work?: Work) {
  const stack: Entry[] = [];
  const bodies: Entry[] = [];
  let bodyHead = 0;
  const byTag = new Map<string, Entry[]>();
  return {
    here(): { region: Region; basis: string } {
      spend(work, 1);
      while (bodyHead < bodies.length && !bodies[bodyHead]?.open) {
        bodyHead++;
        spend(work, 1);
      }
      const body = bodies[bodyHead];
      if (body) return body;
      while (stack.length && !stack[stack.length - 1]?.open) {
        stack.pop();
        spend(work, 1);
      }
      return stack[stack.length - 1] ?? DEFAULT_REGION;
    },
    close(tag: string): void {
      spend(work, 1);
      const list = byTag.get(tag);
      const r = list?.[list.length - 1];
      if (!list || !r) return;
      if (r.nest > 0) r.nest--;
      else {
        list.pop();
        r.open = false;
      }
    },
    open(tag: string, as: readonly Attr[], selfClosing: boolean): void {
      spend(work, 1);
      if (VOID_ELEMENTS.has(tag) || selfClosing) return;
      const role = (attr(as, "role") ?? "").toLowerCase().trim().split(/\s+/)[0] ?? "";
      let entry: Omit<Entry, "nest" | "open"> | null = null;
      if (FURNITURE_ROLES.has(role)) entry = { tag, region: "furniture", basis: `role=${role}` };
      else if (role === "main" || role === "article") entry = { tag, region: "body", basis: `role=${role}` };
      else if (FURNITURE_TAGS.has(tag)) entry = { tag, region: "furniture", basis: `<${tag}>` };
      else if (BODY_TAGS.has(tag)) entry = { tag, region: "body", basis: `<${tag}>` };
      const list = byTag.get(tag);
      if (!entry) {
        const r = list?.[list.length - 1];
        if (r) r.nest++;
        return;
      }
      const e: Entry = { ...entry, nest: 0, open: true };
      stack.push(e);
      if (e.region === "body") bodies.push(e);
      if (list) list.push(e);
      else byTag.set(tag, [e]);
    },
  };
}

/** One walk over a page: its references, its furniture links (an href mapped to the first furniture region it was met
 *  in), how many link hrefs it carries, how many references it names, keeping none past `maxReferences`, and the
 *  `href` of its first `<base>` that has one. A template's content is never rendered, so it names no part. */
export function walkPage(
  html: string,
  maxReferences: number,
  work?: Work,
): {
  references: Reference[];
  chrome: Map<string, string>;
  links: number;
  total: number;
  over: boolean;
  base: string | null;
} {
  const src = String(html);
  const references: Reference[] = [];
  const chrome = new Map<string, string>();
  let links = 0;
  let total = 0;
  let over = false;
  let base: string | null = null;
  const outer = { template: 0 };
  const region = regionStack(work);
  const addRef = (ref: string | null, kind: PartKind, where: string, family?: SrcsetFamily): void => {
    if (!ref?.trim()) return;
    // A bare #fragment names a part of this same page (an SVG <use>, a url(#gradient)), not a resource.
    if (ref.trim().startsWith("#")) return;
    total++;
    if (references.length >= maxReferences) {
      over = true;
      return;
    }
    const r = region.here();
    references.push({
      ref: ref.trim(),
      kind,
      where,
      region: r.region,
      regionBasis: r.basis,
      ...(family ? { family } : {}),
    });
  };

  // One tag of the page, or of a `noscript`'s text (`inner`): there no region opens or closes, since the text is read
  // only for the addresses it holds, and no `<base>` counts, since a browser running scripts never sees one there.
  const visit = (m: Token, text: string, inner: { template: number } | null): void => {
    if (m.kind !== "tag") return;
    const tag = m.name;
    const tpl = inner ?? outer;
    if (m.closing) {
      if (tag === "template") tpl.template = Math.max(0, tpl.template - 1);
      if (!inner) region.close(tag);
      return;
    }
    const as = m.attrs;
    const where = (w: string): string => (inner ? `noscript ${w}` : w);
    const add = (ref: string | null, kind: PartKind, w: string, family?: SrcsetFamily): void => {
      if (outer.template === 0 && tpl.template === 0) addRef(ref, kind, where(w), family);
    };
    const addFamily = (cands: readonly SrcsetCandidate[], kind: PartKind, w: string): void => {
      const { pick, rest } = pickSrcset(cands);
      if (pick) add(pick.url, kind, w, { size: cands.length, collapsed: false });
      for (const c of rest) add(c.url, kind, w, { size: cands.length, collapsed: true });
    };
    // The addresses any element may carry, a raw-text one too.
    const own = (): void => {
      const inline = attr(as, "style");
      if (inline) for (const c of cssReferences(inline, work)) add(c.url, c.kind, `${tag}[style]`);
      const bg = attr(as, "background");
      if (bg) add(bg, "image", `${tag}[background]`);
      // canon:vvhtje — Render companion
      // A loader moves a lazy background into the element's style, so it is read as an address written there is.
      for (const b of lazyBackgroundsOf(as, work))
        for (const p of b.pictures)
          if (b.form === "srcset") addFamily(p, "css-asset", `${tag}[${b.name}]`);
          else for (const c of p) add(c.url, "css-asset", `${tag}[${b.name}]`);
    };
    // The text of a raw-text element is not markup: a tag inside a script's string is not a reference.
    if (m.raw) {
      own();
      if (tag === "style")
        for (const c of cssReferences(text.slice(m.raw.start, m.raw.end), work)) add(c.url, c.kind, "style");
      else if (tag === "script") add(attr(as, "src"), "script", "script[src]");
      // canon:08b9zg — No live link survives in a render companion, and no address is lost
      // A `noscript`'s text is what a browser without scripts shows, often the image a lazy loader would have put in
      // place: it is read as markup for its addresses alone, once, as such a browser reads it.
      else if (tag === "noscript" && !inner) {
        const within = { template: 0 };
        const body = text.slice(m.raw.start, m.raw.end);
        const ts = tokens(body, work, false);
        for (let t = ts.next(); t; t = ts.next()) visit(t, body, within);
      }
      return;
    }
    if (tag === "template") tpl.template++;
    if (!inner) region.open(tag, as, m.selfClose);
    if (!inner && tag === "base" && base === null && outer.template === 0 && as.some((a) => a.name === "href"))
      base = (attr(as, "href") ?? "").trim();
    if (tag === "a" || tag === "area") {
      const href = (attr(as, "href") ?? "").trim();
      if (href) links++;
      const r = region.here();
      if (href && tpl.template === 0 && r.region === "furniture" && !chrome.has(href)) chrome.set(href, r.basis);
    }
    own();

    if (tag === "link") {
      const rel = (attr(as, "rel") ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const href = attr(as, "href");
      if (rel.includes("stylesheet")) add(href, "stylesheet", "link[rel=stylesheet]");
      else if (rel.some((r) => ICON_RELS.has(r))) add(href, "icon", `link[rel=${rel.join(" ")}]`);
      else if (rel.includes("preload")) {
        const as_ = (attr(as, "as") ?? "").toLowerCase();
        const iss = attr(as, "imagesrcset");
        if (as_ === "style") add(href, "stylesheet", "link[rel=preload][as=style]");
        else if (as_ === "image" && iss) {
          const cands = [...srcsetCandidates(iss, work)];
          if (href && !cands.some((c) => c.url === href)) cands.push({ url: href, descriptor: "" });
          addFamily(cands, "image", "link[imagesrcset]");
        } else if (as_ === "image") add(href, "image", "link[rel=preload][as=image]");
        else if (as_ === "font") add(href, "font", "link[rel=preload][as=font]");
      }
      return;
    }
    if (
      tag === "img" ||
      tag === "input" ||
      tag === "source" ||
      tag === "video" ||
      tag === "audio" ||
      tag === "track" ||
      tag === "image" ||
      tag === "use"
    ) {
      if (tag === "input" && (attr(as, "type") ?? "").toLowerCase() !== "image") return;
      const lazy = tag === "img" || tag === "source" ? lazyOf(as, work) : [];
      // <source src> is a video's or audio's rendition; <source srcset> a picture's, as is one a lazy loader fills.
      const kind: PartKind =
        tag === "video" ||
        tag === "audio" ||
        tag === "track" ||
        (tag === "source" && !attr(as, "srcset") && !lazy.some((a) => a.form === "srcset"))
          ? "media"
          : "image";
      // canon:vvhtje — Render companion
      // An address a lazy loader would have moved into src or srcset is the picture the page showed: read as those are.
      for (const a of lazy)
        if (a.form === "srcset") addFamily(srcsetCandidates(a.value, work), kind, `${tag}[${a.name}]`);
        else add(a.value, kind, `${tag}[${a.name}]`);
      const ss = attr(as, "srcset");
      // With a srcset, src is the family's fallback rendition, a member of it rather than a second picture.
      if (ss) {
        const cands = [...srcsetCandidates(ss, work)];
        const fb = attr(as, "src");
        if (fb && !cands.some((c) => c.url === fb)) cands.push({ url: fb, descriptor: "" });
        addFamily(cands, kind, `${tag}[srcset]`);
        const po = attr(as, "poster");
        if (po) add(po, "image", `${tag}[poster]`);
        return;
      }
      for (const n of ["src", "poster", "href", "xlink:href"]) {
        const v = attr(as, n);
        if (v) add(v, n === "poster" ? "image" : kind, `${tag}[${n}]`);
      }
    }
  };
  const toks = tokens(src, work);
  for (let m = toks.next(); m; m = toks.next()) visit(m, src, null);
  return { references, chrome, links, total, over, base };
}

/** A page read as `scanPage` reads it, with the `href` of its first `<base>` that has one. */
export function scanWithBase(html: string): { scan: PageScan | PageRefusal; base: string | null } {
  const size = utf8Length(String(html));
  const { bytes, references, links } = pageBounds;
  if (size > bytes.bound)
    return { scan: { ok: false, code: "page_too_large", size, bound: bytes.bound, key: bytes.key }, base: null };
  const w = walkPage(html, references.bound);
  if (w.over)
    return {
      scan: { ok: false, code: "too_many_references", size: w.total, bound: references.bound, key: references.key },
      base: null,
    };
  if (w.links > links.bound)
    return {
      scan: { ok: false, code: "too_many_links", size: w.links, bound: links.bound, key: links.key },
      base: null,
    };
  const chrome: ChromeLink[] = [...w.chrome].map(([href, basis]) => ({ href, basis }));
  return { scan: { ok: true, references: w.references, chrome, links: w.links }, base: w.base };
}

export const scanPage = (html: string): PageScan | PageRefusal => scanWithBase(html).scan;
