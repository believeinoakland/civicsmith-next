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
import { type Attr, attr, attrsOf, cssReferences, dropSpans, tagScanner } from "./markup.ts";
import { utf8Length } from "./platform.ts";

const isSrcsetWs = (c: string | undefined): boolean =>
  c === " " || c === "\t" || c === "\n" || c === "\r" || c === "\f";

// Splitting on commas would be wrong, since an address may hold commas (`data:…;base64,AAA,BBB 1x` is one candidate),
// and every invented candidate would be a fetch at an address the page never named.
export function srcsetCandidates(value: string): readonly SrcsetCandidate[] {
  const out: SrcsetCandidate[] = [];
  const s = String(value);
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

type Entry = { readonly tag: string; readonly region: Region; readonly basis: string; nest: number };

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// A stack, and the body wins anywhere on it: HTML scopes a <footer> to its nearest sectioning ancestor, so inside
// <article> or <main> everything is the document's, and erring toward the body costs bytes where erring the other way
// would drop evidence. A declared role outranks an element's name. An entry opened by a role on a generic element
// closes on that element's own end tag, so same-name elements opened inside it are counted.
function regionStack() {
  const region: Entry[] = [];
  return {
    here(): { region: Region; basis: string } {
      const body = region.find((r) => r.region === "body");
      if (body) return body;
      return region[region.length - 1] ?? { region: "body", basis: "default" };
    },
    close(tag: string): void {
      for (let i = region.length - 1; i >= 0; i--) {
        const r = region[i];
        if (r?.tag === tag) {
          if (r.nest > 0) r.nest--;
          else region.splice(i, 1);
          break;
        }
      }
    },
    open(tag: string, as: readonly Attr[], selfClosing: boolean): void {
      if (VOID_ELEMENTS.has(tag) || selfClosing) return;
      const role = (attr(as, "role") ?? "").toLowerCase().trim().split(/\s+/)[0] ?? "";
      let entry: Omit<Entry, "nest"> | null = null;
      if (FURNITURE_ROLES.has(role)) entry = { tag, region: "furniture", basis: `role=${role}` };
      else if (role === "main" || role === "article") entry = { tag, region: "body", basis: `role=${role}` };
      else if (FURNITURE_TAGS.has(tag)) entry = { tag, region: "furniture", basis: `<${tag}>` };
      else if (BODY_TAGS.has(tag)) entry = { tag, region: "body", basis: `<${tag}>` };
      if (entry) region.push({ ...entry, nest: 0 });
      else
        for (let i = region.length - 1; i >= 0; i--) {
          const r = region[i];
          if (r?.tag === tag) {
            r.nest++;
            break;
          }
        }
    },
  };
}

/** One walk over a page: its references, its furniture links (an href mapped to the first furniture region it was met
 *  in), how many link hrefs it carries, and how many references it names, keeping none past `maxReferences`. */
export function walkPage(
  html: string,
  maxReferences: number,
): { references: Reference[]; chrome: Map<string, string>; links: number; total: number; over: boolean } {
  const src = dropSpans(String(html), "<!--", "-->");
  const references: Reference[] = [];
  const chrome = new Map<string, string>();
  let links = 0;
  let total = 0;
  let over = false;
  const region = regionStack();
  const add = (ref: string | null, kind: PartKind, where: string, family?: SrcsetFamily): void => {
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
  const addFamily = (cands: readonly SrcsetCandidate[], kind: PartKind, where: string): void => {
    const { pick, rest } = pickSrcset(cands);
    if (pick) add(pick.url, kind, where, { size: cands.length, collapsed: false });
    for (const c of rest) add(c.url, kind, where, { size: cands.length, collapsed: true });
  };
  // The text of a script or style element is not markup: a tag inside a script's string is not a reference.
  const skipTo = (tag: string, from: number): { body: string; end: number } => {
    const re = new RegExp(`<\\/${tag}\\s*>`, "gi");
    re.lastIndex = from;
    const e = re.exec(src);
    return e
      ? { body: src.slice(from, e.index), end: e.index + e[0].length }
      : { body: src.slice(from), end: src.length };
  };

  const tags = tagScanner(src);
  let pos = 0;
  for (let m = tags.next(pos); m; m = tags.next(pos)) {
    pos = m.end;
    const closing = m.name.startsWith("/");
    const tag = (closing ? m.name.slice(1) : m.name).toLowerCase();
    if (closing) {
      region.close(tag);
      continue;
    }
    const as = attrsOf(m.blob);
    region.open(tag, as, m.selfClose);
    if (tag === "a" || tag === "area") {
      const href = (attr(as, "href") ?? "").trim();
      if (href) links++;
      const r = region.here();
      if (href && r.region === "furniture" && !chrome.has(href)) chrome.set(href, r.basis);
    }
    const inline = attr(as, "style");
    if (inline) for (const c of cssReferences(inline)) add(c.url, c.kind, `${tag}[style]`);

    if (tag === "style") {
      const { body, end } = skipTo("style", pos);
      for (const c of cssReferences(body)) add(c.url, c.kind, "style");
      pos = end;
      continue;
    }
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
          const cands = [...srcsetCandidates(iss)];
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
        const cands = [...srcsetCandidates(ss)];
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
    if (tag === "script") {
      const s = attr(as, "src");
      if (s) add(s, "script", "script[src]");
      pos = skipTo("script", pos).end;
    }
  }
  return { references, chrome, links, total, over };
}

export function scanPage(html: string): PageScan | PageRefusal {
  const size = utf8Length(String(html));
  if (size > pageBounds.bytes.bound)
    return { ok: false, code: "page_too_large", size, bound: pageBounds.bytes.bound, key: pageBounds.bytes.key };
  const w = walkPage(html, pageBounds.references.bound);
  if (w.over)
    return {
      ok: false,
      code: "too_many_references",
      size: w.total,
      bound: pageBounds.references.bound,
      key: pageBounds.references.key,
    };
  if (w.links > pageBounds.links.bound)
    return {
      ok: false,
      code: "too_many_links",
      size: w.links,
      bound: pageBounds.links.bound,
      key: pageBounds.links.key,
    };
  const chrome: ChromeLink[] = [...w.chrome].map(([href, basis]) => ({ href, basis }));
  return { ok: true, references: w.references, chrome, links: w.links };
}
