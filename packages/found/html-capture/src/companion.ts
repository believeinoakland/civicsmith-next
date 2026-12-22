// The render companion: the page rewritten so it shows as it looked from held bytes alone, and reaches nothing else.

import {
  attr,
  cssMatches,
  pastImportantBackground,
  replaceCss,
  spend,
  type Tag,
  tokens,
  unescapeCssLetters,
  type Work,
} from "./markup.ts";
import {
  asImageSet,
  backgroundAlternatives,
  IMAGE_SET,
  isLazy,
  type LazyBackground,
  lazyBackgroundsOf,
  lazyOf,
  srcsetCandidates,
} from "./scan.ts";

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
// would be read one way here and another way there (its links and its image are read first: `noscriptImage`).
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

/** What a lazy loader would have filled an image with: the held placeholder for `src` and the narrowed `srcset`
 *  (null where none is held), which slots it fills (`srcSlot`, `srcsetSlot`), its lazy attributes by name, and whether
 *  a held `noscript` image beside it would fill every slot the image has. */
interface LazyFill {
  readonly src: string | null;
  readonly set: string | null;
  readonly srcSlot: boolean;
  readonly srcsetSlot: boolean;
  readonly forms: ReadonlyMap<string, "src" | "srcset">;
  readonly fillable: boolean;
}
// The address a lazy page leaves in a slot until its loader runs: none, or an inline `data:` image (a blank pixel).
const isPlaceholder = (v: string | null): boolean => v === null || !v.trim() || /^\s*data:/i.test(v);
const isPlaceholderSet = (v: string | null, work?: Work): boolean =>
  v === null || srcsetCandidates(v, work).every((c) => isPlaceholder(c.url));

const IMAGE_FUNCTION =
  /^(?:url|image|(?:-webkit-)?(?:image-set|cross-fade)|(?:-(?:webkit|moz|o)-)?(?:repeating-)?(?:linear|radial|conic)-gradient)\(/i;
const PLACED = /^url\('about:capture#[^']*'\)$/;

/** Whether `v`, a value already rewritten, can stand as a `background-image` value, and is nothing but the pictures put
 *  in it (`placed`). A browser drops a declaration it cannot read, so each layer is one image function whole or `none`,
 *  nothing ends the declaration, and nothing waits on a variable that may not be there. */
function imageValue(v: string): { stands: boolean; placed: boolean } {
  const no = { stands: false, placed: false };
  if (/[;{}!\\"]|\/\*|\b(?:var|env|attr)\(/i.test(v)) return no;
  const layers: string[] = [];
  let depth = 0;
  let quoted = false;
  let start = 0;
  // Where the layer's one function closed; anything but space after it is a second value.
  let closed = -1;
  for (let i = 0; i <= v.length; i++) {
    const c = v[i];
    if (c === undefined || (c === "," && !quoted && depth === 0)) {
      layers.push(v.slice(start, i).trim());
      start = i + 1;
      closed = -1;
    } else if (closed !== -1 && !/\s/.test(c)) return no;
    else if (c === "'") quoted = !quoted;
    else if (quoted) continue;
    else if (c === "(") depth++;
    else if (c === ")") {
      if (--depth < 0) return no;
      if (depth === 0) closed = i;
    }
  }
  if (depth !== 0 || quoted) return no;
  const stands = layers.every(
    (l) => /^none$/i.test(l) || (/^url\(/i.test(l) ? PLACED.test(l) : IMAGE_FUNCTION.test(l) && l.endsWith(")")),
  );
  return { stands, placed: stands && layers.every((l) => PLACED.test(l)) };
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

  // A browser picks a srcset candidate by viewport and density, so a candidate left as a dead placeholder may be the one
  // it shows: only held candidates stay, and a sole survivor loses its descriptor to be shown always.
  const narrow = (v: string): { text: string; first: string | null } => {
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
    if (!first) return { text: UNAVAILABLE, first: null };
    if (live.length === 1 && anyDead) return { text: first.url, first: first.url };
    return { text: live.map((c) => (c.descriptor ? `${c.url} ${c.descriptor}` : c.url)).join(", "), first: first.url };
  };
  const held = (r: string | null): string | null =>
    r && r !== UNAVAILABLE && r.startsWith("about:capture#") ? r : null;

  // canon:vvhtje — Render companion
  // An image a lazy loader fills: its lazy addresses, read as a loader reads them, held or not, and the slots it fills.
  // A slot naming a real address (a site's own blank picture, a blurred preview) is filled too where a lazy attribute
  // is there to fill it, held or not: what stands there cannot be told from a blank, and shown in place of a picture
  // that was not captured it would hide that. A real `srcset` is filled only by a `srcset`-form attribute, since a
  // loader that sets `src` leaves it, and a browser prefers it; but one naming nothing but what stands in `src` is the
  // same placeholder, and gives way with it. `fallback` is the held image of an adjacent `noscript`, used where no
  // lazy address is held; it stands in for a real `src` too, since a page writes it beside a lazy image to show the
  // picture that `src` does not. Null for a tag no loader fills.
  const lazyFill = (t: Tag, fallback: string | null): LazyFill | null => {
    if (t.closing || (t.name !== "img" && t.name !== "source")) return null;
    if (!isLazy(t.attrs)) return null;
    const lz = lazyOf(t.attrs, work);
    let src: string | null = null;
    let set: string | null = null;
    for (const a of lz) {
      if (a.form === "src") src ??= held(resolve(a.value, "image"));
      else if (set === null) {
        const n = narrow(a.value);
        if (n.first) {
          set = n.text;
          src ??= n.first;
        }
      }
    }
    src ??= fallback;
    const own = attr(t.attrs, "src");
    const ownSet = attr(t.attrs, "srcset");
    // The slot a loader fills: an image's src, and its srcset where it has one; a picture's source's srcset, or a
    // media source's src.
    const hasSrc = t.name === "img" || own !== null;
    const hasSrcset = ownSet !== null || (t.name === "source" && own === null);
    const replaced = lz.length > 0 || (fallback !== null && t.name === "img");
    const srcSlot = hasSrc && (replaced || isPlaceholder(own));
    const blankSet = lz.some((a) => a.form === "srcset") || isPlaceholderSet(ownSet, work);
    const sameSet = own !== null && srcsetCandidates(ownSet ?? "", work).every((c) => c.url === own.trim());
    const srcsetSlot = hasSrcset && (blankSet || (sameSet && replaced));
    const fillable = (t.name === "img" || srcSlot === hasSrc) && (!hasSrcset || blankSet || sameSet);
    return { src, set, srcSlot, srcsetSlot, forms: new Map(lz.map((a) => [a.name, a.form])), fillable };
  };

  // canon:vvhtje — Render companion
  // The background image a lazy loader would have set: the first attribute with a held picture, else the first, whose
  // pictures then say they are not held. Of alternatives for other screens, the one with no condition comes first. The
  // values are written in order: the last a browser can read is the one it shows.
  const lazyBackground = (found: readonly LazyBackground[]): readonly string[] | null => {
    const image = (u: string): string => `url('${resolve(u, "css-asset") ?? UNAVAILABLE}')`;
    const isHeld = (c: { url: string }): boolean => held(css(c.url)) !== null;
    let missing: readonly string[] | null = null;
    for (const b of found) {
      const all = b.pictures.flat();
      let values: readonly string[];
      if (b.form === "srcset") {
        const conditional = (c: { descriptor: string }): boolean => c.descriptor.includes("[");
        const c = all.find((x) => isHeld(x) && !conditional(x)) ?? all.find(isHeld) ?? all[0];
        values = [c ? image(c.url) : `url('${UNAVAILABLE}')`];
      } else {
        // Its gradients are kept with its pictures where the value can stand; its pictures alone go before it, for a
        // browser that does not read one of its functions.
        const v = b.css ? rewriteCss(b.value, css, "'", work).trim() : "";
        const { stands, placed } = imageValue(v);
        const alone = all.map((c) => image(c.url)).join(", ");
        values = placed ? [v] : stands ? [alone, v] : [alone];
      }
      if (all.some(isHeld)) return values;
      missing ??= values;
    }
    return missing;
  };
  const rewriteBackground = (b: LazyBackground): string => {
    if (b.css && b.form === "srcset") {
      const set = asImageSet(b.value);
      return rewriteCss(set, css, "'", work).slice(set === b.value ? 0 : IMAGE_SET.length);
    }
    if (b.css) return rewriteCss(b.value, css, "'", work);
    if (b.form === "background") return b.pictures.map((p) => p.map((c) => css(c.url) ?? c.url)).join(",");
    return backgroundAlternatives(b.value, work)
      .map((v) => narrow(v).text)
      .join(" | ");
  };

  // A tag written out again, or null where it is removed.
  const rewrite = (t: Tag, fallback: string | null = null): string | null => {
    const fill = lazyFill(t, fallback);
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
    const backgrounds = lazyBackgroundsOf(t.attrs, work);
    const background = lazyBackground(backgrounds);
    const marks: string[] = [];
    const kept: string[] = [];
    for (const a of t.attrs) {
      // HTML keeps the first of an attribute's names. Event handlers are executable; integrity over bytes the viewer
      // substitutes would fail by construction, and the record's own digest is the stronger check.
      if (!a.first || !ATTR_NAME.test(a.name) || OWN_ATTRS.has(a.name)) continue;
      if (/^on/.test(a.name) || a.name === "integrity" || a.name === "nonce" || a.name === "srcdoc") continue;
      if (background !== null && a.name === "style") continue;
      if (fill?.srcSlot && a.name === "src") {
        kept.push(`src="${escAttr(fill.src ?? UNAVAILABLE)}"`);
        continue;
      }
      if (fill?.srcsetSlot && a.name === "srcset") {
        kept.push(`srcset="${escAttr(fill.set ?? fill.src ?? UNAVAILABLE)}"`);
        continue;
      }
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
        put(narrow(v).text);
        continue;
      }
      const lazy = backgrounds.find((b) => b.name === a.name);
      if (lazy) {
        put(rewriteBackground(lazy));
        continue;
      }
      const lazyForm = fill?.forms.get(a.name);
      if (lazyForm) {
        put(lazyForm === "srcset" ? narrow(v).text : (resolve(v, "image") ?? v));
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
    // A slot the page left out is written, so the picture shows, or says it was not captured.
    if (fill?.srcSlot && attr(t.attrs, "src") === null) kept.push(`src="${escAttr(fill.src ?? UNAVAILABLE)}"`);
    if (fill?.srcsetSlot && attr(t.attrs, "srcset") === null)
      kept.push(`srcset="${escAttr(fill.set ?? fill.src ?? UNAVAILABLE)}"`);
    // Important, since a page keeps the slot blank until its loader has run
    // (`.lazy:not(.loaded) { background-image: none !important }`), and written ahead of the page's own style, so nothing
    // left open there can swallow it, but after any declaration there that is as important, which would beat it.
    if (background !== null) {
      const own = rewriteCss(attr(t.attrs, "style") ?? "", css, "'", work);
      const cut = pastImportantBackground(own, work);
      const before = own.slice(0, cut).trim();
      const after = own.slice(cut);
      const shown = background.map((v) => `background-image:${v}!important`).join(";");
      const lead = before && !before.endsWith(";") ? `${before};` : before;
      kept.push(`style="${escAttr(`${lead}${shown}${after.trim() ? `;${after}` : ""}`)}"`);
    }
    const all = [...marks, ...kept];
    return `<${tag}${all.length ? ` ${all.join(" ")}` : ""}${t.selfClose ? "/" : ""}>`;
  };

  // canon:08b9zg — No live link survives in a render companion, and no address is lost
  // A `noscript` is dropped, but read as a browser without scripts reads it: each of its tags is rewritten as any tag
  // is, and the copy thrown away, so every link in it is recorded; and its first image, where held, is what an
  // adjacent lazy placeholder shows.
  const noscriptImage = (body: string): string | null => {
    let image: string | null = null;
    let template = 0;
    const ts = tokens(body, work, false);
    for (let t = ts.next(); t; t = ts.next()) {
      if (t.kind !== "tag") continue;
      if (t.name === "template") template = Math.max(0, template + (t.closing ? -1 : 1));
      rewrite(t);
      if (image !== null || t.closing || t.name !== "img" || template > 0) continue;
      const own = attr(t.attrs, "src");
      const set = attr(t.attrs, "srcset");
      image = (own ? held(resolve(own, "image")) : null) ?? (set ? narrow(set).first : null) ?? "";
    }
    return image || null;
  };

  const toks = tokens(src, work);
  const out: string[] = [];
  let last = 0;
  // Until something is written but the doctype, `<html>` and space, a `<head>` is the document's own.
  let prologue = true;
  let headAt = -1;
  // A lazy placeholder no held lazy address filled, written at `at`, and a held `noscript` image just read: either
  // fills the other when nothing but space and comments lies between.
  let waiting: { at: number; tag: Tag } | null = null;
  let ready: string | null = null;
  const text = (s: string): void => {
    spend(work, s.length);
    if (!s) return;
    const visible = /[^\t\n\f\r ]/.test(s);
    if (visible) {
      prologue = false;
      waiting = null;
      ready = null;
    }
    out.push(escText(s));
  };
  for (let tok = toks.next(); tok; tok = toks.next()) {
    const t = tok;
    text(src.slice(last, t.start));
    last = t.kind === "tag" && t.raw ? t.raw.closeEnd : t.end;
    if (t.kind !== "tag") {
      if (t.kind === "doctype") out.push(src.slice(t.start, t.end));
      continue;
    }
    if (t.raw) {
      if (t.name === "noscript") {
        const image = noscriptImage(src.slice(t.raw.start, t.raw.end));
        if (image && waiting) {
          out[waiting.at] = rewrite(waiting.tag, image) ?? "";
          ready = null;
        } else ready = image;
        waiting = null;
        continue;
      }
      waiting = null;
      ready = null;
      if (DROPPED_WITH_TEXT.has(t.name)) continue;
      const body = src.slice(t.raw.start, t.raw.end);
      spend(work, body.length);
      const inner = t.name === "style" ? escCss(rewriteCss(body, css, '"', work)) : escText(body);
      out.push(`${rewrite(t) ?? ""}${inner}</${t.name}>`);
      prologue = false;
      continue;
    }
    const fill = lazyFill(t, null);
    const unfilled = fill !== null && fill.fillable && fill.src === null;
    const r = rewrite(t, unfilled ? ready : null);
    waiting = unfilled && !ready && r !== null ? { at: out.length, tag: t } : null;
    ready = null;
    if (r === null) continue;
    out.push(r);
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
  return headAt >= 0 ? `${out.slice(0, headAt).join("")}\n${label}${out.slice(headAt).join("")}` : label + out.join("");
}
