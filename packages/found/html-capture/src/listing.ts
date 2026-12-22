// What a listing lists: a page's links with their words, a feed's items, a sitemap's entries. The listing is
// adversary-chosen, so one pass reads it, and no address or text it holds is copied more than a bounded number of times.

import type { Listing, ListingEntry, ListingForm, ListingRefusal, Region } from "../contract.ts";
import { pageBounds } from "./limits.ts";
import { type Attr, attr, decodeAttr, tokens, type Work } from "./markup.ts";
import { parseUrl, utf8Length } from "./platform.ts";
import { regionStack } from "./scan.ts";
import { xmlTokens } from "./xml.ts";

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export const linkTextMax = 2048;
// Each address is joined to the listing's own, so a long one of either, times every link, would be work past the page.
const ADDRESS_MAX = 8192;
// What is gathered of an entry's text before its spaces are run together.
const RAW_TEXT_MAX = 16_384;

// ---- text ----

// The named references of Latin-1 in code order from U+00A0, and the punctuation civic pages write titles with. A name
// that is none of these, nor one an attribute is decoded by, stays as written.
const LATIN1 = (
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro " +
  "para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil " +
  "Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave " +
  "Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml " +
  "igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute " +
  "thorn yuml"
).split(" ");
const TEXT_NAMES: ReadonlyMap<string, string> = new Map([
  ...LATIN1.map((name, i): [string, string] => [name, String.fromCharCode(0xa0 + i)]),
  ["ndash", "\u2013"],
  ["mdash", "\u2014"],
  ["lsquo", "\u2018"],
  ["rsquo", "\u2019"],
  ["sbquo", "\u201a"],
  ["ldquo", "\u201c"],
  ["rdquo", "\u201d"],
  ["bdquo", "\u201e"],
  ["bull", "\u2022"],
  ["hellip", "\u2026"],
  ["trade", "\u2122"],
  ["raquo", "\u00bb"],
  ["rarr", "\u2192"],
  ["larr", "\u2190"],
  ["ensp", "\u2002"],
  ["emsp", "\u2003"],
  ["thinsp", "\u2009"],
  ["zwnj", "\u200c"],
  ["zwj", "\u200d"],
]);
// One pass, so that `&amp;ndash;` is the text `&ndash;` and never a dash.
const decodeText = (s: string): string =>
  s.includes("&")
    ? s.replace(/&(?:#[xX][0-9a-fA-F]{1,8}|#[0-9]{1,8}|[A-Za-z][A-Za-z0-9]{0,31});?/g, (m) => {
        const named = m.endsWith(";") ? TEXT_NAMES.get(m.slice(1, -1)) : undefined;
        return named ?? decodeAttr(m);
      })
    : s;

/** Text gathered in pieces up to a bound. */
class Gathered {
  #text = "";
  #over = false;
  /** Adds markup's text, its references decoded where they are `references`. */
  add(markup: string, references = false): void {
    if (markup.length > RAW_TEXT_MAX) this.#over = true;
    const piece = references ? decodeText(markup.slice(0, RAW_TEXT_MAX)) : markup;
    const room = RAW_TEXT_MAX - this.#text.length;
    if (piece.length > room) this.#over = true;
    if (room > 0) this.#text += piece.slice(0, room);
  }
  get text(): string {
    return this.#text;
  }
  /** Its words, its spaces run together, or null where there are none. */
  words(): { text: string | null; cut: boolean } {
    return worded(this.#text, this.#over);
  }
}

function worded(raw: string, over = false): { text: string | null; cut: boolean } {
  const s = raw.replace(/\s+/g, " ").trim();
  if (s.length <= linkTextMax) return { text: s || null, cut: over };
  const c = s.charCodeAt(linkTextMax - 1);
  return { text: s.slice(0, c >= 0xd800 && c <= 0xdbff ? linkTextMax - 1 : linkTextMax), cut: true };
}

// ---- addresses ----

type LeftOut = { -readonly [K in keyof Listing["leftOut"]]: number };

/** Takes the addresses a listing gives and keeps those that can be followed, counting the rest. */
class Entries {
  readonly entries: ListingEntry[] = [];
  readonly leftOut: LeftOut = { no_address: 0, refused_scheme: 0, unresolvable: 0, too_long: 0 };
  readonly #base: string | undefined;
  /** `base` left out: an address that is not whole does not resolve. */
  constructor(base?: string) {
    this.#base = base;
  }
  add(href: string | null, said: { text: string | null; cut: boolean }, region: Region, regionBasis: string): void {
    const ref = href?.trim();
    if (!ref) {
      this.leftOut.no_address++;
      return;
    }
    if (ref.length > ADDRESS_MAX) {
      this.leftOut.too_long++;
      return;
    }
    const u = parseUrl(ref, this.#base);
    if (!u) {
      this.leftOut.unresolvable++;
      return;
    }
    if (!isWeb(u.protocol)) {
      this.leftOut.refused_scheme++;
      return;
    }
    u.hash = "";
    this.entries.push({ url: u.toString(), text: said.text, cut: said.cut, region, regionBasis });
  }
}

const isWeb = (protocol: string): boolean => protocol === "http:" || protocol === "https:";

// ---- a page ----

// Elements that stand in a line of text, so that their edges part no word; any other element's do.
const INLINE: ReadonlySet<string> = new Set(
  (
    "a abbr acronym b bdi bdo big cite code data del dfn em font i ins kbd mark nobr q s samp small span strike strong " +
    "sub sup time tt u var wbr"
  ).split(" "),
);

interface PageLink {
  readonly href: string;
  readonly said: { text: string | null; cut: boolean };
  readonly region: Region;
  readonly basis: string;
}

const label = (as: readonly Attr[]): string | null => {
  for (const name of ["aria-label", "title"]) {
    const v = attr(as, name);
    if (v?.trim()) return v;
  }
  return null;
};

// A page's links as a browser running no script shows them, and its first `<base href>`; or how many links it carries,
// where they are more than the bound.
function pageLinks(src: string, max: number, work?: Work): { links: PageLink[]; total: number; base: string | null } {
  const links: PageLink[] = [];
  let total = 0;
  let base: string | null = null;
  let template = 0;
  let noscript = 0;
  let open: { href: string; attrs: readonly Attr[]; text: Gathered; region: Region; basis: string } | null = null;
  const region = regionStack(work);
  const close = (): void => {
    if (!open) return;
    const { href, attrs, text, region: r, basis } = open;
    open = null;
    const shown = text.words();
    links.push({ href, said: shown.text === null ? worded(label(attrs) ?? "") : shown, region: r, basis });
  };
  const take = (as: readonly Attr[]): string | null => {
    const href = attr(as, "href")?.trim();
    if (!href || href.startsWith("#") || template > 0) return null;
    total++;
    return total > max ? null : href;
  };
  const toks = tokens(src, work, false);
  let at = 0;
  for (let t = toks.next(); t; t = toks.next()) {
    if (open && t.start > at) open.text.add(src.slice(at, t.start), true);
    at = t.kind === "tag" && t.raw ? t.raw.closeEnd : t.end;
    if (t.kind !== "tag") continue;
    if (open && !INLINE.has(t.name)) open.text.add(" ");
    if (t.closing) {
      if (t.name === "a") close();
      else if (t.name === "template") template = Math.max(0, template - 1);
      else if (t.name === "noscript") noscript = Math.max(0, noscript - 1);
      region.close(t.name);
      continue;
    }
    if (t.raw) continue;
    region.open(t.name, t.attrs, t.selfClose);
    if (t.name === "template") template++;
    else if (t.name === "noscript") noscript++;
    else if (t.name === "base") {
      if (base === null && template === 0 && noscript === 0) base = attr(t.attrs, "href")?.trim() ?? null;
    } else if (t.name === "img" || (t.name === "input" && attr(t.attrs, "type")?.toLowerCase() === "image")) {
      if (open) open.text.add(attr(t.attrs, "alt") ?? "");
    } else if (t.name === "a") {
      // A link opened inside another ends it, as a browser reads it.
      close();
      const href = take(t.attrs);
      const r = region.here();
      if (href !== null) open = { href, attrs: t.attrs, text: new Gathered(), region: r.region, basis: r.basis };
    } else if (t.name === "area") {
      const href = take(t.attrs);
      const r = region.here();
      const alt = attr(t.attrs, "alt");
      if (href !== null)
        links.push({
          href,
          said: worded(alt?.trim() ? alt : (label(t.attrs) ?? "")),
          region: r.region,
          basis: r.basis,
        });
    }
  }
  if (open) (open as { text: Gathered }).text.add(src.slice(at), true);
  close();
  return { links, total, base };
}

// ---- a feed or a sitemap ----

interface Item {
  text: { text: string | null; cut: boolean } | null;
  /** The address of the first link that says it is the item's own, or says nothing of what it is. */
  own: string | null;
  first: string | null;
}

const ROOTS: Readonly<Record<string, Exclude<ListingForm, "page">>> = {
  rss: "feed",
  RDF: "feed",
  feed: "feed",
  urlset: "sitemap",
  sitemapindex: "sitemap_index",
};
const local = (name: string): string => name.slice(name.indexOf(":") + 1);
const prefix = (name: string): string => name.slice(0, name.indexOf(":") + 1);

// A title may be markup written as text: its tags are dropped, and its references decoded once more.
const titled = (raw: string): string =>
  /<[A-Za-z/!]|&/.test(raw) ? decodeText(raw.replace(/<[A-Za-z/!][^<>]*>/g, " ")) : raw;

// The items of a feed or the entries of a sitemap. An element is known by its name under the prefix the listing's own
// elements have (the first element's, or none under `RDF`), so that another vocabulary's `title` or `link` beside them
// is not taken for theirs.
function xmlEntries(
  src: string,
  root: string,
  form: Exclude<ListingForm, "page">,
  max: number,
  work?: Work,
): { items: Item[]; total: number; endless: boolean } {
  const own = local(root) === "RDF" ? "" : prefix(root);
  const entryNames = form === "feed" ? ["item", "entry"] : [form === "sitemap" ? "url" : "sitemap"];
  const isEntry = (name: string): boolean => entryNames.some((e) => name === own + e);
  const items: Item[] = [];
  let total = 0;
  let endless = true;
  let item: Item | null = null;
  // Elements open inside the entry, and the child whose text is being gathered.
  let depth = 0;
  let child: { name: string; rel: string | null; text: Gathered } | null = null;
  const linked = (href: string, rel: string | null): void => {
    if (!item || !href.trim()) return;
    item.first ??= href;
    if (rel === null || rel === "alternate") item.own ??= href;
  };
  const end = (): void => {
    if (item && total <= max) items.push(item);
    item = null;
    child = null;
  };
  const finish = (): void => {
    if (!item || !child) return;
    if (child.name === own + "title") item.text ??= titledWords(child.text);
    else linked(child.text.text, child.rel);
    child = null;
  };
  const toks = xmlTokens(src, work);
  for (let t = toks.next(); t; t = toks.next()) {
    if (t.kind === "text") {
      child?.text.add(t.text, !t.cdata);
      continue;
    }
    if (t.kind === "close") {
      if (t.name === root) {
        endless = false;
        break;
      }
      if (!item) continue;
      if (isEntry(t.name)) end();
      else {
        // An end tag with nothing open is a feed's mistake, and closes nothing.
        if (depth > 0) depth--;
        if (depth === 0) finish();
      }
      continue;
    }
    if (isEntry(t.name)) {
      end();
      total++;
      depth = 0;
      item = { text: null, own: null, first: null };
      if (t.empty) end();
      continue;
    }
    if (!item) {
      if (t.name === root && t.empty) endless = false;
      continue;
    }
    if (depth === 0) {
      const link = t.name === own + (form === "feed" ? "link" : "loc");
      const href = link && form === "feed" ? attr(t.attrs, "href") : null;
      const rel = link ? attr(t.attrs, "rel") : null;
      if (href !== null) linked(href, rel);
      else if (!t.empty && (link || (form === "feed" && t.name === own + "title")))
        child = { name: t.name, rel, text: new Gathered() };
    } else if (child) child.text.add(" ");
    if (!t.empty) depth++;
  }
  // An entry the text ends inside was never listed whole.
  return { items, total, endless };
}

const titledWords = (g: Gathered): { text: string | null; cut: boolean } => {
  const { cut } = g.words();
  const r = worded(titled(g.text));
  return { text: r.text, cut: cut || r.cut };
};

// ---- a listing ----

export function readListing(listing: { readonly text: string; readonly base: string }): Listing | ListingRefusal {
  const src = String(listing.text).replace(/^\ufeff/, "");
  const address = String(listing.base);
  const own = address.length <= ADDRESS_MAX ? parseUrl(address) : null;
  if (!own || !isWeb(own.protocol)) return { ok: false, code: "base_invalid" };
  const { bytes, links } = pageBounds;
  const size = utf8Length(src);
  if (size > bytes.bound) return { ok: false, code: "page_too_large", size, bound: bytes.bound, key: bytes.key };

  let root: string | null = null;
  const head = xmlTokens(src);
  for (let t = head.next(); t && root === null; t = head.next()) if (t.kind === "open") root = t.name;
  const form: ListingForm = (root !== null && Object.hasOwn(ROOTS, local(root)) && ROOTS[local(root)]) || "page";
  const tooMany = (n: number): ListingRefusal => ({
    ok: false,
    code: "too_many_links",
    size: n,
    bound: links.bound,
    key: links.key,
  });

  if (form !== "page" && root !== null) {
    const r = xmlEntries(src, root, form, links.bound);
    if (r.total > links.bound) return tooMany(r.total);
    const out = new Entries(own.toString());
    for (const i of r.items) out.add(i.own ?? i.first, i.text ?? { text: null, cut: false }, "body", "default");
    return { ok: true, form, entries: out.entries, leftOut: out.leftOut, endless: r.endless };
  }
  if (root === null || (/^\s*<\?xml\s/.test(src) && local(root).toLowerCase() !== "html"))
    return { ok: false, code: "not_a_listing" };
  const p = pageLinks(src, links.bound);
  if (p.total > links.bound) return tooMany(p.total);
  // A `<base>` too long to join is still the one the page's relative links stand on, so none of them is resolved.
  const long = p.base !== null && p.base.length > ADDRESS_MAX;
  const declared = p.base && !long ? parseUrl(p.base, own.toString()) : null;
  const out = new Entries(
    long ? undefined : declared && isWeb(declared.protocol) ? declared.toString() : own.toString(),
  );
  for (const l of p.links) out.add(l.href, l.said, l.region, l.basis);
  return { ok: true, form, entries: out.entries, leftOut: out.leftOut, endless: false };
}
