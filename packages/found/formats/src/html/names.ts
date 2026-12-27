// What an element's name and attributes say of it: whether it ends a paragraph, whether it is the page's furniture or its
// content, and where it leads.

import { decodeAddress } from "./entities.ts";

const BLOCK = new Set(
  (
    "address article aside blockquote body caption dd details div dl dt fieldset figcaption figure footer form h1 h2 h3 " +
    "h4 h5 h6 header hr html li main nav ol p pre section table tbody tfoot thead tr ul"
  ).split(" "),
);
const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
/** Elements whose content is no text of the page. */
export const RAW: ReadonlySet<string> = new Set(["script", "style", "template", "head"]);
/** What a page's head holds; anything else has begun its body. */
export const HEAD_CONTENT: ReadonlySet<string> = new Set(
  "title meta link base style script noscript template".split(" "),
);
export const HEAD_RAW: ReadonlySet<string> = new Set("title style script noscript template".split(" "));

export const isVoid = (name: string): boolean => VOID.has(name);
// A name is read up to its first `-` or `:`, so `p-x` ends a paragraph as `p` does.
const stem = (name: string): string => /^[a-z0-9]*/.exec(name)?.[0] ?? "";
export const isBlock = (name: string): boolean => BLOCK.has(stem(name));
export const isCell = (name: string): boolean => stem(name) === "td" || stem(name) === "th";
export const isRowPart = (name: string): boolean => /^(?:table|tr|thead|tbody|tfoot)$/.test(name);

/** A cell or another part of a table that a link left open in one ends with, whether it begins or ends there. */
export const isTablePart = (name: string): boolean => /^(?:td|th|tr|thead|tbody|tfoot|caption)$/.test(name);
const HOLDER = new Set("table button object marquee applet".split(" "));
/** What a link left open in it ends with: its own end alone. */
export const isHolder = (name: string): boolean => HOLDER.has(name);

/** What leads elsewhere where it has an address. */
export const isLink = (name: string): boolean => name === "a" || name === "area";

/** A heading's level by its element, or 0. */
export const headingOf = (name: string): number => (/^h[1-6]$/.test(name) ? Number(name[1]) : 0);

const NEVER_FURNITURE = new Set(["html", "head", "body", "main", "article"]);
const LANDMARK = new Set(["header", "footer", "aside"]);
const LANDMARK_ROLE = new Set(["banner", "contentinfo", "complementary", "search"]);
const BAR = new Set("div section ul ol li p form fieldset menu dl dd dt span figure".split(" "));
const NOTICE = new Set([...BAR, ..."h1 h2 h3 h4 h5 h6 figcaption blockquote".split(" ")]);
const LISTING = new Set("ul ol dl li dd dt menu table thead tbody tfoot tr".split(" "));
const CONTROL = new Set("button select textarea option optgroup label datalist output".split(" "));
const CARD = new Set("p h1 h2 h3 h4 h5 h6 div ul ol li section article figure blockquote table".split(" "));
const NO_PROSE = new Set("a h1 h2 h3 h4 h5 h6 label button select option textarea script style".split(" "));

/** What an element's name says to the judgement of a block. */
export type NameTraits = {
  readonly link: boolean;
  readonly control: boolean;
  readonly label: boolean;
  /** A field with no words of its own. */
  readonly input: boolean;
  /** A list, a table or a part of one: links in it are the page's content. */
  readonly listing: boolean;
  /** What a link wraps that is a card and no menu's entry. */
  readonly card: boolean;
  /** Whose words are no sentence of the page's prose. */
  readonly noProse: boolean;
  /** What may be a bar of links or controls, and what may be a notice. */
  readonly bar: boolean;
  readonly notice: boolean;
};
export const traitsOf = (name: string): NameTraits => ({
  link: name === "a",
  control: CONTROL.has(name),
  label: name === "label",
  input: name === "input",
  listing: LISTING.has(stem(name)),
  card: CARD.has(name),
  noProse: NO_PROSE.has(name),
  bar: BAR.has(name),
  notice: NOTICE.has(name),
});

// ---- attributes ----

// The address of a picture whose bytes stand in the page, which no server gives as a document of its own. One a pixel
// wide and high holds a place for another or counts a visit, and shows nothing: a GIF and a PNG say their size first.
const PIXEL = "gif;base64,R0lGOD(?:lh|dh)AQABA|png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB";
const PICTURE = new RegExp(`(?:=\\s*["']?|url\\(\\s*(?:["']|&quot;)?|,)\\s*data:image/(?!${PIXEL})`, "i");

/** Whether a tag holds a picture's own bytes. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export const holdsPicture = (attributes: string): boolean => PICTURE.test(attributes);
/** More characters than a picture is told by, from the mark before its address to the size of one of a single pixel. */
export const PICTURE_CHARS = 128;
/** Whether a part of a tag that goes on after it holds a picture; not one that begins too near the part's end to be told,
 * which is within its last `PICTURE_CHARS`. */
export const showsPicture = (part: string): boolean => {
  const found = PICTURE.exec(part);
  return found !== null && found.index + found[0].length + PICTURE_CHARS / 2 <= part.length;
};

// An attribute and its value, by the marks it stands in or by none. A name begins after white space, a slash or the mark
// that closed the value before it, as browsers have it. A tag read in part may end inside one.
const ATTRIBUTE =
  /[ \t\n\f\r/]*([^ \t\n\f\r/>][^ \t\n\f\r/=>]*)(?:[ \t\n\f\r]*=[ \t\n\f\r]*(?:"([^"]*)"?|'([^']*)'?|([^ \t\n\f\r>]*)))?/y;

/** Each attribute of a tag in its order, by its name in small letters, its value as written, and where it ends; up to the
 * tag's `>`, where the text goes on past it. Every attribute is found by this alone, since another's value may hold what
 * looks like one. Of a tag read in part (`cut`) the last is not given, which may go on. */
export function* attributesOf(
  text: string,
  cut: boolean,
  from = 0,
): Generator<{ readonly name: string; readonly value: string; readonly to: number }> {
  for (let to = from; ; ) {
    ATTRIBUTE.lastIndex = to;
    const one = ATTRIBUTE.exec(text);
    if (one === null) return;
    to = ATTRIBUTE.lastIndex;
    if (cut && to === text.length) return;
    yield { name: (one[1] ?? "").toLowerCase(), value: one[2] ?? one[3] ?? one[4] ?? "", to };
  }
}

/** The address of a link as its tag gives it, less the white space around it; null for a tag that gives none, or that was
 * read in part (`cut`) and ends in it or before it. */
export function hrefOf(attributes: string, cut: boolean): string | null {
  for (const { name, value } of attributesOf(attributes, cut)) if (name === "href") return decodeAddress(value).trim();
  return null;
}

const NAMES = new Set(
  "footer contact search breadcrumb breadcrumbs share social sidebar related explore promo promos gallery carousel".split(
    " ",
  ),
);
const CONSENT = new Set("cookie cookies consent gdpr ccpa".split(" "));
const SHARING = new Set("share shares sharing sharer".split(" "));
const SOCIAL = /^social(?:[-_](?:share|sharing|links|media|icons|buttons|bar|nav|follow|networks|menu))?$/i;

/** Whether a class or an id names a dialog, a government's banner, a consent notice or a share bar. */
const namesOverlay = (token: string): boolean => {
  const words = token.toLowerCase().split(/[-_]+/);
  return (
    /^(?:modal|modal-dialog|dialog)$/i.test(token) ||
    /(?:usa|gov|government|govt|official)[-_]?banner/i.test(token) ||
    words.some((w) => CONSENT.has(w) || SHARING.has(w)) ||
    /^(?:addthis|sharethis|a2a)/i.test(token) ||
    SOCIAL.test(token)
  );
};
const namesFurniture = (token: string): boolean =>
  token
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[\s_-]+/)
    .some((w) => NAMES.has(w));

/** The attributes that say what an element is, all others being passed by. */
const TELLING = /role|class|id|aria-modal|href/i;

/** What an element's name and attributes make it, before its content is asked. */
export type Standing = {
  readonly navigation: boolean;
  /** Furniture by its landmark, where the page marks no main content. */
  readonly landmark: boolean;
  /** Furniture wherever it stands. */
  readonly overlay: boolean;
  /** Named as furniture, and so if it holds no sentence, beside a page's marked content. */
  readonly named: boolean;
  readonly roleMain: boolean;
  /** Read in part, with no role in what was read: it may be the page's navigation, or its main content. */
  readonly untold: boolean;
  /** A link to a place in the page. */
  readonly toPlace: boolean;
};

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
export function standingOf(name: string, read: string, cut: boolean): Standing {
  // Of two attributes of one name the first holds.
  const said = new Map<string, string>();
  if (TELLING.test(read))
    for (const { name: of, value } of attributesOf(read, cut)) if (!said.has(of)) said.set(of, value);
  const saidOf = (of: string): string => said.get(of)?.trim() ?? "";
  const role = saidOf("role").split(/\s+/)[0]?.toLowerCase() ?? "";
  const tokens = [...saidOf("class").split(/\s+/), said.get("id") ?? ""].filter((t) => t !== "");
  const may = !NEVER_FURNITURE.has(name);
  const untold = cut && role === "";
  const dialog =
    name === "dialog" || role === "dialog" || role === "alertdialog" || saidOf("aria-modal").toLowerCase() === "true";
  return {
    navigation: name === "nav" || role === "navigation",
    landmark: LANDMARK.has(name) || LANDMARK_ROLE.has(role),
    overlay: may && (dialog || tokens.some(namesOverlay)),
    named: may && role !== "main" && !untold && tokens.some(namesFurniture),
    roleMain: role === "main",
    untold,
    toPlace: name === "a" && saidOf("href").startsWith("#"),
  };
}

// ---- what a block says ----

/** What only tells a reader to go past something, or that they are leaving the site. */
const NOTICES: readonly RegExp[] = [
  /^skip (?:to|ahead|navigation|the|past)\b/i,
  /^jump to\b/i,
  /^exiting\s+[\w.-]+\.[a-z]{2,}\b/i,
  /^you are (?:now )?(?:leaving|exiting)\b/i,
  /^you are about to (?:leave|exit)\b/i,
  /^leaving (?:this|the|our)\b.*\b(?:site|website)\b/i,
];
export const isNotice = (text: string): boolean => NOTICES.some((n) => n.test(text));
/** Whether a text may begin a notice, or a link past something. */
export const mayBeNotice = (text: string): boolean => /^\s*(?:skip|jump|exit|you|leav)/i.test(text);
