// What of somebody may stand in a text that leaves the team: a street address, a telephone number or an e-mail address,
// but for an e-mail address of an office or an organization that the view itself names.
import type { ContactFinder, ContactPlace, DetailPlace, View } from "../contract.ts";
import { isObj, isStr, type Raw } from "./checks.ts";
import { contactFinder } from "./contacts.ts";

// ---- a text by its plain signs ----

/** What shows nothing where it stands. */
const HIDDEN = "(?:[\\p{Cf}\\p{Default_Ignorable_Code_Point}]|(?!\\s)\\p{Cc})+";
/** What an address of the web writes a sign by, once or again over, as "@" by "%40" and "%2540": a sign of the keyboard
 *  by one byte, any other by all that it has. */
const ESCAPE = "%(?:25)*";
const MORE = `${ESCAPE}[89abAB][\\da-fA-F]`;
const ESCAPED = `${ESCAPE}(?:[fF][0-4](?:${MORE}){3}|[eE][\\da-fA-F](?:${MORE}){2}|[cCdD][\\da-fA-F]${MORE}|[\\da-fA-F]{2})`;
/** What a layout writes for a sign of the keyboard: a hyphen, a point, and the signs of full width. */
const LAID_OUT = "[\\u2010\\u2011\\ufe63\\u2024\\ufe52\\ufe6b\\uff01-\\uff5e]";
const OTHERS = new RegExp(`${HIDDEN}|${ESCAPED}|${LAID_OUT}`, "gu");
/** The same, and a line's end with the blanks about it, which parts a number's digits or a street's words as one sign. */
const OTHERS_AND_ENDS = new RegExp(`${OTHERS.source}|[^\\S\\n]{1,9}\\n[^\\S\\n]{0,9}|\\n[^\\S\\n]{1,9}`, "gu");
const HAS_ESCAPED = new RegExp(ESCAPED, "u");
const IS_HIDDEN = new RegExp(`^${HIDDEN}$`, "u");

/** The sign of the keyboard that another stands for, or the letter itself that an address of the web writes by its bytes;
 *  `hidden` for one that shows nothing. */
function plainSign(other: string, hidden: string): string {
  let sign = other;
  if (other.startsWith("%"))
    try {
      sign = decodeURIComponent(other.replace(/%(?:25)*(?=[\da-f]{2})/gi, "%"));
    } catch {
      // A byte of a letter in another way of writing them: which one it is changes nothing here.
      sign = "ÿ";
    }
  if (IS_HIDDEN.test(sign)) return hidden;
  // A half is a house number's, and no figures more: "412½ Elm Street".
  if (/\p{No}/u.test(sign)) return sign;
  return sign.includes("\n") ? "\n" : sign.normalize("NFKC").replace(/\u2010/g, "-");
}

type Stretch = { readonly from: number; readonly to: number };
/** A text in which each sign is a plain one, and where a stretch of it stands in the text as it is written. */
type Plain = { readonly text: string; readonly written: (stretch: Stretch) => Stretch };
/** The one form in which a text is looked through, so that what is looked for knows one way of writing each sign. */
function plainText(written: string, others: RegExp, hidden: string): Plain {
  // Each sign put anew: where it stands in the plain text, and where what it stands for did.
  const put: { readonly at: number; readonly end: number; readonly from: number; readonly to: number }[] = [];
  const parts: string[] = [];
  let [read, at] = [0, 0];
  for (const { 0: other, index } of written.matchAll(others)) {
    const sign = plainSign(other, hidden);
    parts.push(written.slice(read, index), sign);
    at += index - read;
    read = index + other.length;
    put.push({ at, end: at + sign.length, from: index, to: read });
    at += sign.length;
  }
  /** The last sign put anew that stands at a place or before it. */
  const lastAt = (place: number) => {
    let [low, high] = [0, put.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((put[middle]?.at ?? 0) <= place) low = middle + 1;
      else high = middle;
    }
    return put[low - 1];
  };
  /** Where one character of the plain text stands as it is written. */
  const one = (place: number): Stretch => {
    const last = lastAt(place);
    if (last !== undefined && place < last.end) return last;
    const from = last === undefined ? place : last.to + place - last.end;
    return { from, to: from + 1 };
  };
  return {
    text: put.length === 0 ? written : parts.join("") + written.slice(read),
    written: ({ from, to }) => ({ from: one(from).from, to: one(to - 1).to }),
  };
}

// ---- an e-mail address ----

/** A blank of no width that parts words as one that shows does: after a whole domain, or after a telephone number. One
 *  anywhere else may be a layout's, within an address. */
const PARTS =
  /\u200b(?:(?<=\.\p{Ll}{2,62}\u200b)(?=\p{Lu})(?![\p{L}\p{N}.+_-]{0,64}@)|(?<=\d{3}[\s.-]?\d{4}\u200b)(?=\p{L}))/gu;
/** What an address's name ends with, read back from its sign, and how far back that is read. */
const NAME = /[\p{L}\p{N}%](?:[\p{L}\p{M}\p{N}.+_'’~%-]*[\p{L}\p{M}\p{N}.+_-])?$/u;
const NAME_MOST = 64;
/** The end of a line, with the blanks about it, which can be read one way alone: else a long row of them takes long. */
const BREAK = "[^\\S\\n\\v\\f\\r\\u2028\\u2029]{0,9}[\\n\\v\\f\\r\\u2028\\u2029]\\s{0,9}";
const BREAK_LAST = new RegExp(`${BREAK}$`, "u");
const LABEL = "[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}-]{0,62}";
/** A dash, which may be a hyphen's in the first part of a domain. Before a name, and after a domain, it parts words, as
 *  a telephone number from an address: "510-555-0134–jane@mail.example". */
const DASH = "\\u2012\\u2013\\u2212";
const FIRST = `[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}${DASH}-]{0,62}`;
/** The last part of a domain, with no figure first: of one script, so that words run on to it in another are none of it. */
const LAST = "(?:xn--[a-z\\d-]{1,58}[a-z\\d]|[a-z][a-z\\d]{1,62}|(?![a-z])\\p{L}(?:(?![a-z])[\\p{L}\\p{M}]){1,62})";
/** What follows the sign: a domain of two parts at least. A line may end before it, within its first part and beside its
 *  first point; after that, where a line ends the address may too. */
const DOMAIN = new RegExp(
  `\\s{0,18}${FIRST}(?:${BREAK}${FIRST})?(?:${BREAK})?\\.(?:${BREAK})?(?:${LABEL}\\.){0,125}${LAST}`,
  "iuy",
);
/** A file's endings, which are no domain's: "from jane@mail.example.pdf", "tool@18.2.min.js". */
const FILE =
  /(?:\.(?:pdf|docx?|xlsx?|pptx?|csv|tsv|txt|rtf|eml|msg|html?|xml|json|min|js|css|png|jpe?g|gif|svg|webp|heic|tiff?|tar|tgz|gz|mp[34]|wav))+$/i;

/** The name that ends where an address's sign stands, and where it begins; "" for none. Before the end of a line only a
 *  name that is no word, as "jane.doe" or "jane7": what follows another there is an account's, "Jane⏎@jane.example". */
function nameBefore(before: string): { readonly name: string; readonly at: number } {
  const line = before.replace(BREAK_LAST, "");
  const { 0: name, index } = NAME.exec(line) ?? { 0: "", index: 0 };
  const isName = line === before || /\p{L}(?:\p{N}|[.+_-]+[\p{L}\p{N}])/u.test(name);
  return { name: isName ? name : "", at: index };
}
/** The domain that begins at a place, without a file's endings; "" for none. */
function domainAt(text: string, at: number, isOfName: boolean): string {
  const read = (from: string, place: number): string => {
    DOMAIN.lastIndex = place;
    return DOMAIN.exec(from)?.[0] ?? "";
  };
  const whole = read(text, at);
  // ".zip" ends domains too, and a file's name more often.
  const bare = (isOfName ? whole.replace(/(?<=\.[^.]*)\.zip$/i, "") : whole).replace(FILE, "");
  return bare === whole ? whole : read(bare, 0);
}
/** Whether what stands before a sign names an account at a site, and no mailbox: "@jane@social.example". */
const isHandle = (text: string, from: number): boolean =>
  /(?:^|[^\p{L}\p{M}\p{N}])@$/u.test(text.slice(Math.max(0, from - 3), from));
/** An address as the view writes one. */
const asGiven = (address: string): string =>
  address
    .replace(/\s+/g, "")
    .normalize("NFKC")
    .replace(/[\u2010\u2012\u2013\u2212]/g, "-")
    .toLowerCase();

/** Where a text has e-mail addresses, in order and apart, each with the address as it is written by itself. */
function emailsIn(whole: string, isOfName: boolean): readonly (Stretch & { readonly address: string })[] {
  if (!/[@%\uff20\ufe6b]/.test(whole)) return [];
  const { text, written } = plainText(whole.replace(PARTS, " "), OTHERS, "");
  const found: (Stretch & { readonly address: string })[] = [];
  let past = 0;
  for (const { index } of text.matchAll(/@/g)) {
    const start = Math.max(past, index - NAME_MOST);
    const { name, at } = nameBefore(text.slice(start, index));
    const from = start + at;
    if (name === "" || isHandle(text, from)) continue;
    const domain = domainAt(text, index + 1, isOfName);
    if (domain === "") continue;
    past = index + 1 + domain.length;
    found.push({ ...written({ from, to: past }), address: asGiven(`${name}@${domain}`) });
  }
  return found;
}

// ---- whose it is ----

const listOf = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter(isObj) : []);
const hostOf = (address: unknown): string | null =>
  typeof address === "string" ? (/^https?:\/\/([^/?#:@]+)/i.exec(address)?.[1] ?? null) : null;

/** Whose own an e-mail address is by the view: one it gives itself, and any at the host of a page, or beneath it, that it
 *  names as an office's or an organization's. The domain of one it gives doesn't count by that alone, since an
 *  organization may have its mailbox where anybody has one. */
function ownJudge(view: View): (address: string) => boolean {
  const [pointers, organisations] = [listOf(view?.pointers), listOf(view?.legal_organisations)];
  const contacts = [...pointers, ...organisations].flatMap((one) => listOf(one.contacts));
  const hosts = [
    ...contacts.flatMap(({ how, value }) => (how === "web" ? [hostOf(value)] : [])),
    ...pointers.map(({ source }) => hostOf(source)),
    ...listOf(view?.mixed_hosts).map(({ host }) => host),
    ...listOf(view?.systems).flatMap((one) => (Array.isArray(one.hosts) ? one.hosts : [])),
  ];
  const domains = new Set(hosts.filter(isStr).map((one: string) => one.toLowerCase().replace(/^www\./, "")));
  const given = new Set(contacts.flatMap(({ how, value }) => (how === "email" ? [asGiven(String(value))] : [])));
  const isOwnDomain = (domain: string): boolean => {
    const parts = domain.split(".");
    return parts.some((_, at) => domains.has(parts.slice(at).join(".")));
  };
  return (address) => given.has(address) || isOwnDomain(address.slice(address.indexOf("@") + 1));
}

// ---- all that is found ----

/** The telephone numbers and street addresses of a text by its plain signs, in order and apart. What shows nothing may
 *  stand between two numbers or words, or within one, so a text that has any is read both ways. One with what looks like
 *  an address of the web is read as it is written too, since "100%412 Elm Street" has none. */
function contactsIn(whole: string, look: ContactFinder["in"], others: RegExp): readonly ContactPlace[] {
  if (!/[\d\uff10-\uff19]/.test(whole)) return [];
  const within = plainText(whole, others, "");
  const between = within.text === whole ? within : plainText(whole, others, " ");
  const asItIs: Plain = { text: whole, written: (stretch) => stretch };
  const found = [
    within,
    ...(between.text === within.text ? [] : [between]),
    ...(HAS_ESCAPED.test(whole) ? [asItIs] : []),
  ]
    .flatMap(({ text, written }) => look(text).map((one) => ({ is: one.is, ...written(one) })))
    .sort((a, b) => a.from - b.from);
  const apart: ContactPlace[] = [];
  for (const one of found) {
    const last = apart.at(-1);
    if (last === undefined || one.from >= last.to) apart.push(one);
    else if (one.to > last.to) apart[apart.length - 1] = { ...last, to: one.to };
  }
  return apart;
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function outgoingContactFinder(view: View): ContactFinder {
  const { readsStreets, in: look } = contactFinder(view);
  return { readsStreets, in: (text) => contactsIn(text, look, OTHERS) };
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function detailFinder(view: View, of?: "name"): (text: string) => readonly DetailPlace[] {
  const contacts = contactFinder(view, of);
  const isOwn = ownJudge(view);
  return (text) => {
    const emails = emailsIn(text, of === "name");
    const contact = contactsIn(text, contacts.in, OTHERS_AND_ENDS);
    if (emails.length === 0) return contact;
    // Figures within an address are of it, and go by whose that is; what only reaches into one is of itself up to there.
    let next = 0;
    const apart = contact.flatMap((one) => {
      // Both stand in order, so no address that a number stands after is looked at again.
      while ((emails[next]?.to ?? one.to) <= one.from) next++;
      const met = emails[next];
      if (met === undefined || met.from >= one.to) return [one];
      if (one.from < met.from) return [{ ...one, to: met.from }];
      return one.to > met.to ? [{ ...one, from: met.to }] : [];
    });
    const theirs = emails.flatMap(({ from, to, address }) =>
      isOwn(address) ? [] : [{ is: "email" as const, from, to }],
    );
    return [...apart, ...theirs].sort((a, b) => a.from - b.from);
  };
}
