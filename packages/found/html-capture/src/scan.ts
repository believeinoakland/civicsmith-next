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
import { type Attr, attr, cssReferences, spend, tokens, type Work } from "./markup.ts";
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
function regionStack(work?: Work) {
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
  let template = 0;
  const region = regionStack(work);
  const add = (ref: string | null, kind: PartKind, where: string, family?: SrcsetFamily): void => {
    if (template > 0 || !ref?.trim()) return;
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
  const addFamily = (cands: readonly SrcsetCandidate[], kind: PartKind, where: string): void => {
    const { pick, rest } = pickSrcset(cands);
    if (pick) add(pick.url, kind, where, { size: cands.length, collapsed: false });
    for (const c of rest) add(c.url, kind, where, { size: cands.length, collapsed: true });
  };

  const toks = tokens(src, work);
  for (let m = toks.next(); m; m = toks.next()) {
    if (m.kind !== "tag") continue;
    const tag = m.name;
    if (m.closing) {
      if (tag === "template") template = Math.max(0, template - 1);
      region.close(tag);
      continue;
    }
    const as = m.attrs;
    // The text of a raw-text element is not markup: a tag inside a script's string is not a reference.
    if (m.raw) {
      if (tag === "style")
        for (const c of cssReferences(src.slice(m.raw.start, m.raw.end), work)) add(c.url, c.kind, "style");
      else if (tag === "script") add(attr(as, "src"), "script", "script[src]");
      continue;
    }
    if (tag === "template") template++;
    region.open(tag, as, m.selfClose);
    if (tag === "base" && base === null && template === 0 && as.some((a) => a.name === "href"))
      base = (attr(as, "href") ?? "").trim();
    if (tag === "a" || tag === "area") {
      const href = (attr(as, "href") ?? "").trim();
      if (href) links++;
      const r = region.here();
      if (href && template === 0 && r.region === "furniture" && !chrome.has(href)) chrome.set(href, r.basis);
    }
    const inline = attr(as, "style");
    if (inline) for (const c of cssReferences(inline, work)) add(c.url, c.kind, `${tag}[style]`);
    const bg = attr(as, "background");
    if (bg) add(bg, "image", `${tag}[background]`);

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
      continue;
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
      if (tag === "input" && (attr(as, "type") ?? "").toLowerCase() !== "image") continue;
      // <source src> is a video's or audio's rendition; <source srcset> a picture's.
      const kind: PartKind =
        tag === "video" || tag === "audio" || tag === "track" || (tag === "source" && !attr(as, "srcset"))
          ? "media"
          : "image";
      const ss = attr(as, "srcset");
      // With a srcset, src is the family's fallback rendition, a member of it rather than a second picture.
      if (ss) {
        const cands = [...srcsetCandidates(ss, work)];
        const fb = attr(as, "src");
        if (fb && !cands.some((c) => c.url === fb)) cands.push({ url: fb, descriptor: "" });
        addFamily(cands, kind, `${tag}[srcset]`);
        const po = attr(as, "poster");
        if (po) add(po, "image", `${tag}[poster]`);
        continue;
      }
      for (const n of ["src", "poster", "href", "xlink:href"]) {
        const v = attr(as, n);
        if (v) add(v, n === "poster" ? "image" : kind, `${tag}[${n}]`);
      }
      continue;
    }
  }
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
