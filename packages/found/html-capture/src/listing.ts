// What a listing lists: a page's links with their words, a feed's items, a sitemap's entries. The listing is
// adversary-chosen, so one pass reads it, and no address or text it holds is copied more than a bounded number of times.
//
// What a feed or sitemap is made of was read, 22 December 2026, from: RFC 4287 (Atom), sections 2 (`xml:base`), 4.1.2 and
// 4.2.7.2 (an absent `rel` is `alternate`), and RDF Site Summary 1.0, sections 5.2 and 5.5, both in the copies the W3C
// Feed Validator keeps; that validator's notes on RSS 2.0 (a `guid` is an address unless `isPermaLink="false"`); and the
// schema `sitemap.xsd` of sitemaps.org, of 26 March 2008 (at most 50,000 entries).

import type { Listing, ListingEntry, ListingForm, ListingRefusal, Region } from "../contract.ts";
import { pageBounds } from "./limits.ts";
import { type Attr, attr, spend, tokens, type Work } from "./markup.ts";
import { type ParsedUrl, parseUrl, utf8Length } from "./platform.ts";
import { decodeText } from "./references.ts";
import { regionStack } from "./scan.ts";
import { type XmlAttr, xmlTokens } from "./xml.ts";

// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export const linkTextMax = 2048;
const ADDRESS_MAX = 8192;
// Every relative address is given its base's path, so a long base times every entry would be memory past the listing's
// own: one longer than this is joined to none.
const BASE_MAX = 1024;
// What is gathered of an entry's text, its spaces already run together, before its words are cut.
const RAW_TEXT_MAX = 16_384;
// The longest reference decoded, so that text taken in pieces is never parted inside one.
const REFERENCE_MAX = 40;

// ---- text ----

/** Text gathered in pieces up to a bound: words, their spaces run together, or an address, as a URL parser reads it. */
class Gathered {
  readonly #address: boolean;
  #text = "";
  #over = false;
  #spaced = true;
  constructor(what: "words" | "address") {
    this.#address = what === "address";
  }
  /** Adds markup's text, its references decoded where they are `references`. */
  add(markup: string, references = false): void {
    let at = 0;
    while (at < markup.length && this.#text.length < RAW_TEXT_MAX) {
      let to = Math.min(markup.length, at + RAW_TEXT_MAX);
      if (references && to < markup.length) {
        const from = Math.max(at + 1, to - REFERENCE_MAX);
        const amp = markup.slice(from, to).lastIndexOf("&");
        if (amp !== -1) to = from + amp;
      }
      const raw = markup.slice(at, to);
      const text = references ? decodeText(raw) : raw;
      let piece = this.#address ? text.replace(/[\t\n\r]+/g, "") : text.replace(/\s+/g, " ");
      if (this.#spaced) piece = piece.trimStart();
      if (piece) {
        this.#text += piece;
        this.#spaced = !this.#address && piece.endsWith(" ");
      }
      at = to;
    }
    if (!this.#over && at < markup.length && /\S/.test(markup.slice(at))) this.#over = true;
  }
  get text(): string {
    return this.#text;
  }
  /** Its words, or null where there are none. */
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

/** An address as a listing gives it: what it stands on, left out where only a whole address resolves, and whether it
 *  names an entity that is not read. */
interface Given {
  readonly href: string;
  readonly base: string | undefined;
  readonly unread?: boolean;
}

/** Takes the addresses a listing gives and keeps those that can be followed, counting the rest. */
class Entries {
  readonly entries: ListingEntry[] = [];
  readonly leftOut: LeftOut = { no_address: 0, refused_scheme: 0, unresolvable: 0, too_long: 0 };
  readonly #work: Work | undefined;
  constructor(work?: Work) {
    this.#work = work;
  }
  add(given: Given | null, said: { text: string | null; cut: boolean }, region: Region, regionBasis: string): void {
    const ref = given?.href.trim();
    if (!given || !ref) {
      this.leftOut.no_address++;
      return;
    }
    if (ref.length > ADDRESS_MAX) {
      this.leftOut.too_long++;
      return;
    }
    const u = given.unread ? null : parseUrl(ref, given.base);
    if (!u) {
      this.leftOut.unresolvable++;
      return;
    }
    if (!isWeb(u.protocol)) {
      this.leftOut.refused_scheme++;
      return;
    }
    u.hash = "";
    const url = u.toString();
    spend(this.#work, url.length);
    this.entries.push({ url, text: said.text, cut: said.cut, region, regionBasis });
  }
}

const isWeb = (protocol: string): boolean => protocol === "http:" || protocol === "https:";

// An address as a base others are joined to, or none where it is too long. Only a reference that is a bare fragment
// keeps its base's query, and no entry is one, so a long query is dropped first.
function joinable(u: ParsedUrl): string | undefined {
  u.hash = "";
  if (u.toString().length > BASE_MAX) u.search = "";
  const base = u.toString();
  return base.length > BASE_MAX ? undefined : base;
}

// The base a declared one makes of the one it stands in: one that is no web address changes nothing, and one too long to
// join is still the one that relative addresses stand on, so that none of them resolves.
function within(outer: string | undefined, declared: string): string | undefined {
  const ref = declared.trim();
  if (!ref) return outer;
  if (ref.length > ADDRESS_MAX) return undefined;
  const u = parseUrl(ref, outer);
  return u && isWeb(u.protocol) ? joinable(u) : outer;
}

// ---- a page ----

// Elements that stand in a line of text, or show nothing, so that their edges part no word; any other element's do.
const INLINE: ReadonlySet<string> = new Set(
  (
    "a abbr acronym b bdi bdo big cite code data del dfn em font i ins kbd mark nobr q s samp small span strike strong " +
    "sub sup time tt u var wbr script style"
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
    if (!href || href.startsWith("#")) return null;
    total++;
    return total > max ? null : href;
  };
  const toks = tokens(src, work, false);
  let at = 0;
  for (let t = toks.next(); t; t = toks.next()) {
    if (open && template === 0 && t.start > at) open.text.add(src.slice(at, t.start), true);
    at = t.kind === "tag" && t.raw ? t.raw.closeEnd : t.end;
    if (t.kind !== "tag") continue;
    // What a template holds is no part of the page: it shows no words, opens no link and closes none.
    if (t.name === "template") {
      template = t.closing ? Math.max(0, template - 1) : template + 1;
      continue;
    }
    if (template > 0) continue;
    if (open && !INLINE.has(t.name)) open.text.add(" ");
    if (t.closing) {
      if (t.name === "a") close();
      else if (t.name === "noscript") noscript = Math.max(0, noscript - 1);
      region.close(t.name);
      continue;
    }
    if (t.raw) continue;
    region.open(t.name, t.attrs, t.selfClose);
    if (t.name === "noscript") noscript++;
    else if (t.name === "base") {
      if (base === null && noscript === 0) base = attr(t.attrs, "href")?.trim() ?? null;
    } else if (t.name === "img" || (t.name === "input" && attr(t.attrs, "type")?.toLowerCase() === "image")) {
      if (open) open.text.add(attr(t.attrs, "alt") ?? "");
    } else if (t.name === "a") {
      // A link opened inside another ends it, as a browser reads it.
      close();
      const href = take(t.attrs);
      const r = region.here();
      if (href !== null) open = { href, attrs: t.attrs, text: new Gathered("words"), region: r.region, basis: r.basis };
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
  if (open && template === 0) (open as { text: Gathered }).text.add(src.slice(at), true);
  close();
  return { links, total, base };
}

// ---- a feed or a sitemap ----

interface Item {
  text: { text: string | null; cut: boolean } | null;
  /** The address of the first link that says it is the item's own, or says nothing of what it is. */
  own: Given | null;
  first: Given | null;
  /** The address its identifier is, where the item has no link. */
  id: Given | null;
}

/** An element open in the text. `given` is its `xml:base`, and `base` what that makes, worked out when first asked. */
interface Frame {
  readonly name: string;
  readonly given: string | null;
  base: { readonly href: string | undefined } | null;
}

const FORMS: Readonly<Record<string, { readonly form: Exclude<ListingForm, "page">; readonly entry: string }>> = {
  rss: { form: "feed", entry: "item" },
  RDF: { form: "feed", entry: "item" },
  feed: { form: "feed", entry: "entry" },
  urlset: { form: "sitemap", entry: "url" },
  sitemapindex: { form: "sitemap_index", entry: "sitemap" },
};
const local = (name: string): string => name.slice(name.indexOf(":") + 1);
const prefix = (name: string): string => name.slice(0, name.indexOf(":") + 1);
// Elements nested deeper than this are not followed: an adversary's nesting would be memory past the listing's own.
const DEPTH_MAX = 256;

// A title may be markup written as text: its tags are dropped, and its references decoded once more.
const titled = (raw: string): string =>
  /<[A-Za-z/!]|&/.test(raw) ? decodeText(raw.replace(/<[A-Za-z/!][^<>]*>/g, " ")) : raw;

// The items of a feed or the entries of a sitemap. An element is known by its name under the prefix the listing's own
// elements have (the first element's, or under `RDF` that of its first channel or item), so that another vocabulary's
// `title` or `link` beside them is not taken for theirs.
//
// The text need not be well formed. An end tag closes the last element open under its name and all inside that; one with
// nothing open closes nothing. So what an item's own text quotes, a tag never closed or an item among it, stays inside
// that text. An entry standing directly in another says that the other was never closed, and ends it.
function xmlEntries(
  src: string,
  root: string,
  address: string | undefined,
  max: number,
  work?: Work,
): { items: Item[]; total: number; endless: boolean } {
  const { form, entry } = FORMS[local(root)] as (typeof FORMS)[string];
  const feed = form === "feed";
  let own: string | null = local(root) === "RDF" ? null : prefix(root);
  const items: Item[] = [];
  let total = 0;
  const stack: Frame[] = [];
  const open = new Map<string, number>();
  // The entry being read: its place on the stack, and how many entries stand in a child of it that is still open.
  let item: { readonly at: number; readonly read: Item; inner: number } | null = null;
  let child: {
    readonly at: number;
    readonly is: "title" | "link" | "guid";
    readonly rel: string | null;
    readonly text: Gathered;
    unread: boolean;
  } | null = null;

  const baseAt = (i: number): string | undefined => {
    let k = i;
    while (k >= 0 && !stack[k]?.base) k--;
    let href = k < 0 ? address : stack[k]?.base?.href;
    for (k++; k <= i; k++) {
      const f = stack[k] as Frame;
      if (f.given !== null) href = within(href, f.given);
      f.base = { href };
      spend(work, 1 + (href?.length ?? 0));
    }
    return href;
  };
  const push = (name: string, attrs: readonly XmlAttr[]): void => {
    const b = attrs.find((a) => a.name === "xml:base");
    // A base that is not read is one nothing can be joined to.
    stack.push({ name, given: b && !b.unread ? b.value : null, base: b?.unread ? { href: undefined } : null });
    open.set(name, (open.get(name) ?? 0) + 1);
  };
  const linked = (href: string, rel: string | null, unread: boolean, at: number): void => {
    if (!item || total > max || !href.trim()) return;
    const mine = rel === null || rel === "alternate";
    if (item.read.first && (item.read.own || !mine)) return;
    const given = { href, base: baseAt(at), unread };
    item.read.first ??= given;
    if (mine) item.read.own ??= given;
  };
  const list = (read: Item): void => {
    if (total <= max) items.push(read);
  };
  // Takes the last element off the stack, closed by its own end tag or by what ended around it.
  const pop = (closed: boolean): void => {
    const f = stack.pop();
    if (!f) return;
    const at = stack.length;
    open.set(f.name, (open.get(f.name) ?? 1) - 1);
    if (child?.at === at) {
      if (closed && item) {
        const text = child.text.text;
        if (child.is === "title") item.read.text ??= titledWords(child.text);
        else if (child.is === "link") {
          stack.push(f);
          linked(text, child.rel, child.unread, at);
          stack.pop();
        } else if (/^https?:/i.test(text)) item.read.id ??= { href: text, base: undefined, unread: child.unread };
      }
      child = null;
    }
    if (!item) return;
    if (closed && at === item.at + 1) item.inner = 0;
    if (at !== item.at) return;
    list(item.read);
    // Entries in a child that never closed may be the listing's own: they are counted, and not guessed at.
    if (!closed)
      for (let i = 0; i < item.inner; i++) {
        total++;
        list({ text: null, own: null, first: null, id: null });
      }
    item = null;
  };

  const toks = xmlTokens(src, work);
  for (let t = toks.next(); t; t = toks.next()) {
    if (t.kind === "text") {
      if (!child) continue;
      child.text.add(t.text, !t.cdata);
      child.unread ||= t.unread;
      continue;
    }
    if (t.kind === "close") {
      if (!open.get(t.name)) continue;
      while (stack[stack.length - 1]?.name !== t.name) pop(false);
      pop(true);
      if (!stack.length) return { items, total, endless: false };
      continue;
    }
    if (own === null && stack.length && ["channel", "item"].includes(local(t.name))) own = prefix(t.name);
    const direct = item !== null && stack.length === item.at + 1;
    if (own !== null && t.name === own + entry && (!item || direct)) {
      if (item) pop(false);
      total++;
      item = { at: stack.length, read: { text: null, own: null, first: null, id: null }, inner: 0 };
      push(t.name, t.attrs);
      if (t.empty) pop(true);
      continue;
    }
    if (item && t.name === own + entry) item.inner++;
    if (direct || stack.length < DEPTH_MAX) push(t.name, t.attrs);
    else continue;
    if (direct) {
      const at = stack.length - 1;
      const name = own !== null && t.name.startsWith(own) ? t.name.slice(own.length) : "";
      const value = (n: string): XmlAttr | undefined => t.attrs.find((a) => a.name === n);
      const rel = value("rel")?.value ?? null;
      const href = feed && name === "link" ? value("href") : undefined;
      if (href) linked(href.value, rel, href.unread, at);
      else {
        const is =
          name === (feed ? "link" : "loc")
            ? "link"
            : feed && name === "title"
              ? "title"
              : feed && name === "guid" && value("isPermaLink")?.value !== "false"
                ? "guid"
                : null;
        if (is) child = { at, is, rel, text: new Gathered(is === "title" ? "words" : "address"), unread: false };
      }
    } else if (child) child.text.add(" ");
    if (t.empty) {
      pop(true);
      if (!stack.length) return { items, total, endless: false };
    }
  }
  // An entry the text ends inside was never listed whole.
  return { items, total, endless: true };
}

const titledWords = (g: Gathered): { text: string | null; cut: boolean } => {
  const { cut } = g.words();
  const r = worded(titled(g.text));
  return { text: r.text, cut: cut || r.cut };
};

// ---- a listing ----

export function readListing(
  listing: { readonly text: string; readonly base: string },
  work?: Work,
): Listing | ListingRefusal {
  const src = String(listing.text).replace(/^\ufeff/, "");
  const address = String(listing.base);
  const served = address.length <= ADDRESS_MAX ? parseUrl(address) : null;
  if (!served || !isWeb(served.protocol)) return { ok: false, code: "base_invalid" };
  const own = joinable(served);
  const { bytes, links, sitemapEntries } = pageBounds;
  const size = utf8Length(src);
  if (size > bytes.bound) return { ok: false, code: "page_too_large", size, bound: bytes.bound, key: bytes.key };

  let root: string | null = null;
  const head = xmlTokens(src, work);
  for (let t = head.next(); t && root === null; t = head.next()) if (t.kind === "open") root = t.name;
  const form: ListingForm = (root !== null && Object.hasOwn(FORMS, local(root)) && FORMS[local(root)]?.form) || "page";
  const most = form === "sitemap" || form === "sitemap_index" ? sitemapEntries : links;
  const tooMany = (n: number): ListingRefusal => ({
    ok: false,
    code: "too_many_links",
    size: n,
    bound: most.bound,
    key: most.key,
  });
  const out = new Entries(work);

  if (form !== "page" && root !== null) {
    const r = xmlEntries(src, root, own, most.bound, work);
    if (r.total > most.bound) return tooMany(r.total);
    for (const i of r.items) out.add(i.own ?? i.first ?? i.id, i.text ?? { text: null, cut: false }, "body", "default");
    return { ok: true, form, entries: out.entries, leftOut: out.leftOut, endless: r.endless };
  }
  if (root === null || (/^\s*<\?xml\s/.test(src) && local(root).toLowerCase() !== "html"))
    return { ok: false, code: "not_a_listing" };
  const p = pageLinks(src, most.bound, work);
  if (p.total > most.bound) return tooMany(p.total);
  const base = within(own, p.base ?? "");
  for (const l of p.links) out.add({ href: l.href, base }, l.said, l.region, l.basis);
  return { ok: true, form, entries: out.entries, leftOut: out.leftOut, endless: false };
}
