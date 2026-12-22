// The render companion: the page rewritten so it shows as it looked from held bytes alone, and reaches nothing else.

import { attr, cssMatches, replaceCss, spend, type Tag, tokens, unescapeCssLetters, type Work } from "./markup.ts";
import { srcsetCandidates } from "./scan.ts";

/** What a held part's reference becomes. */
export const placeholderFor = (sha256: string): string => `about:capture#${sha256}`;
/** What a reference becomes when no bytes are held for it. */
export const UNAVAILABLE = "about:capture#unavailable";

/** The placeholder a part reference becomes, or null to leave it as written. */
export type Resolve = (ref: string, kind: "css-asset" | "image" | "asset" | "script") => string | null;
/** What a link becomes: its partition, its wrapper, and the address it named. */
export type ClassifyLink = (ref: string) => { type: string; wrapper: string; address: string | null };

// Scripts, frames and the text only a script-less browser shows, removed with their content: a frame is a live fetch
// wearing the page's clothes, and `noscript` is text or markup by whether the viewer runs scripts, so markup left in it
// would be read one way here and another way there.
const DROPPED_WITH_TEXT = new Set(["script", "iframe", "noembed", "noscript"]);
// Embeddings and the base address, removed as tags: what an embedding holds is the fallback a browser shows when it
// does not load, and a <base href> would repoint every relative reference at the live site.
const DROPPED_TAGS = new Set(["object", "embed", "applet", "frame", "frameset", "base"]);
// An SVG animation can set an attribute to any address when the page renders.
const ANIMATIONS = new Set(["set", "animate", "animatetransform", "animatecolor", "animatemotion"]);
// Attributes naming a part, replaced by its placeholder; `href` here is on an element that is not a link.
const PART_ATTRS = new Set([
  "src",
  "poster",
  "data",
  "background",
  "lowsrc",
  "dynsrc",
  "ping",
  "manifest",
  "codebase",
  "archive",
  "classid",
  "profile",
  "icon",
  "href",
  "xlink:href",
]);
// Attributes naming a place a reader may go, wrapped as links.
const LINK_ATTRS = new Set(["action", "formaction", "cite", "longdesc"]);
// The relations by which a <link> names something the page loads; any other names a place, and is a link.
const RESOURCE_RELS = new Set([
  "stylesheet",
  "icon",
  "shortcut",
  "apple-touch-icon",
  "apple-touch-icon-precomposed",
  "apple-touch-startup-image",
  "mask-icon",
  "preload",
  "modulepreload",
  "prefetch",
  "prerender",
  "preconnect",
  "dns-prefetch",
  "manifest",
]);
// The attributes this vocabulary gives a link; the page's own are dropped, so the first a viewer reads is ours.
const OWN_ATTRS = new Set(["data-link", "data-href"]);
const TAG_NAME = /^[a-z][a-z0-9._:-]*$/;
const ATTR_NAME = /^[a-z_:][a-z0-9_:.-]*$/;

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// Nothing may be reached but a placeholder the viewer substitutes with verified bytes: opened without that viewer the
// companion renders blank rather than reaching the network.
const CSP =
  "default-src 'none'; img-src blob: about:; style-src blob: about: 'unsafe-inline'; " +
  "font-src blob: about:; media-src blob: about:; script-src 'none'; frame-src 'none'; " +
  "object-src 'none'; form-action 'none'; base-uri 'none'";

// The companion is written out again from what was read, so it parses one way whatever a viewer's parser makes of the
// page: no `<` survives but one that opens a tag written here, so no text, attribute or comment can hide a tag from
// this reading and show it to another. A style's `<` is written as CSS's own escape.
const escAttr = (v: string): string => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escText = (t: string): string => t.replace(/</g, "&lt;");
const escCss = (t: string): string => t.replace(/<!--|-->/g, "").replace(/</g, "\\3c ");

// Inside an attribute the placeholder is quoted with the quote the attribute does not use, so it cannot end it. A
// reference to a bare #fragment names a part of this same page and is kept.
function rewriteCss(css: string, resolve: (u: string) => string | null, quote: string, work?: Work): string {
  const t = unescapeCssLetters(css, work);
  return replaceCss(t, cssMatches(t, work), (m) => {
    const u = m.url.trim();
    const r = u.startsWith("#") ? null : resolve(u);
    if (r === null) return t.slice(m.index, m.end);
    const q = `${quote}${r}${quote}`;
    return m.form === "import" ? `@import url(${q})` : m.form === "url" ? `url(${q})` : q;
  });
}

const rewrites = (name: string): boolean =>
  PART_ATTRS.has(name) || LINK_ATTRS.has(name) || name === "style" || name === "srcset" || name === "imagesrcset";

export function renderCompanion(
  html: string,
  {
    resolve,
    classifyLink,
    primarySha,
    at,
  }: { resolve: Resolve; classifyLink: ClassifyLink; primarySha: string; at: string },
  work?: Work,
): string {
  const src = String(html);
  const css = (u: string): string | null => resolve(u, "css-asset");

  // A tag written out again, or null where it is removed.
  const rewrite = (t: Tag): string | null => {
    const tag = t.name;
    if (!TAG_NAME.test(tag) || DROPPED_TAGS.has(tag)) return null;
    if (t.closing) return `</${tag}>`;
    if (tag === "meta" && (attr(t.attrs, "http-equiv") ?? "").trim().toLowerCase() === "refresh") return null;
    if (
      ANIMATIONS.has(tag) &&
      rewrites(
        (attr(t.attrs, "attributename") ?? "")
          .trim()
          .toLowerCase()
          .replace(/^xlink:/, ""),
      )
    )
      return null;
    const rel = (attr(t.attrs, "rel") ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const linkTag = tag === "a" || tag === "area" || (tag === "link" && !rel.some((r) => RESOURCE_RELS.has(r)));
    const marks: string[] = [];
    const kept: string[] = [];
    for (const a of t.attrs) {
      // HTML keeps the first of an attribute's names. Event handlers are executable; integrity over bytes the viewer
      // substitutes would fail by construction, and the record's own digest is the stronger check.
      if (!a.first || !ATTR_NAME.test(a.name) || OWN_ATTRS.has(a.name)) continue;
      if (/^on/.test(a.name) || a.name === "integrity" || a.name === "nonce" || a.name === "srcdoc") continue;
      if (!a.present) {
        kept.push(a.name);
        continue;
      }
      const v = a.value;
      const put = (x: string): void => {
        kept.push(`${a.name}="${escAttr(x)}"`);
      };
      if (a.name === "style") {
        put(rewriteCss(v, css, "'", work));
        continue;
      }
      if (a.name === "srcset" || a.name === "imagesrcset") {
        // A browser picks a candidate by viewport and density, so a candidate left as a dead placeholder may be the
        // one it shows: only held candidates stay, and a sole survivor loses its descriptor to be shown always.
        const live: { url: string; descriptor: string }[] = [];
        let anyDead = false;
        for (const c of srcsetCandidates(v, work)) {
          const r = resolve(c.url, "image");
          if (r === UNAVAILABLE) {
            anyDead = true;
            continue;
          }
          live.push({ url: r ?? c.url, descriptor: c.descriptor });
        }
        const first = live[0];
        if (!first) put(UNAVAILABLE);
        else if (live.length === 1 && anyDead) put(first.url);
        else put(live.map((c) => (c.descriptor ? `${c.url} ${c.descriptor}` : c.url)).join(", "));
        continue;
      }
      if (LINK_ATTRS.has(a.name) || (linkTag && (a.name === "href" || a.name === "xlink:href"))) {
        // The address the page pointed at is kept beside the wrapper, so no address is lost.
        const l = classifyLink(v);
        if (!marks.length) {
          marks.push(`data-link="${escAttr(l.type)}"`);
          if (l.address) marks.push(`data-href="${escAttr(l.address)}"`);
        }
        put(l.wrapper);
        continue;
      }
      if (PART_ATTRS.has(a.name)) {
        put(v.trim().startsWith("#") ? v : (resolve(v, "asset") ?? v));
        continue;
      }
      // An SVG presentation attribute names a paint, a filter or a mask with `url()`, as a stylesheet does.
      put(/url\(/i.test(v) ? rewriteCss(v, css, "'", work) : v);
    }
    const all = [...marks, ...kept];
    return `<${tag}${all.length ? ` ${all.join(" ")}` : ""}${t.selfClose ? "/" : ""}>`;
  };

  const toks = tokens(src, work);
  let out = "";
  let last = 0;
  // Until something is written but the doctype, `<html>` and space, a `<head>` is the document's own.
  let prologue = true;
  let headAt = -1;
  const text = (s: string): void => {
    spend(work, s.length);
    if (prologue && /[^\t\n\f\r ]/.test(s)) prologue = false;
    out += escText(s);
  };
  for (let tok = toks.next(); tok; tok = toks.next()) {
    const t = tok;
    text(src.slice(last, t.start));
    last = t.kind === "tag" && t.raw ? t.raw.closeEnd : t.end;
    if (t.kind !== "tag") {
      if (t.kind === "doctype") out += src.slice(t.start, t.end);
      continue;
    }
    if (t.raw) {
      if (DROPPED_WITH_TEXT.has(t.name)) continue;
      const body = src.slice(t.raw.start, t.raw.end);
      spend(work, body.length);
      const inner = t.name === "style" ? escCss(rewriteCss(body, css, '"', work)) : escText(body);
      out += `${rewrite(t) ?? ""}${inner}</${t.name}>`;
      prologue = false;
      continue;
    }
    const r = rewrite(t);
    if (r === null) continue;
    out += r;
    if (!prologue) continue;
    if (!t.closing && t.name === "head") {
      headAt = out.length;
      prologue = false;
    } else if (t.closing || t.name !== "html") prologue = false;
  }
  text(src.slice(last));
  const label =
    `<!-- civicsmith:derived render-companion of=${primarySha} at=${at} ` +
    `placeholders=about:capture#sha256 unavailable=${UNAVAILABLE} -->\n` +
    `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n`;
  // After the document's own <head>, so the policy governs everything after it; at the start otherwise.
  return headAt >= 0 ? `${out.slice(0, headAt)}\n${label}${out.slice(headAt)}` : label + out;
}
