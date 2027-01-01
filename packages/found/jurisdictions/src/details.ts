// What of somebody may stand in a text that leaves the team: a street address, a telephone number or an e-mail address,
// but for an e-mail address of an office or an organization that the view itself names.
import type { DetailPlace, View } from "../contract.ts";
import { isObj, isStr, type Raw } from "./checks.ts";
import { contactFinder } from "./contacts.ts";

/** The sign of an e-mail address, as an address of the web may write it too, once or again over. */
const AT = /[@\uff20\ufe6b]|%(?:25){0,3}40/gi;
/** What its name ends with, read back from the sign: no more than an address may have. */
const NAME = /[\p{L}\p{N}%](?:[\p{L}\p{M}\p{N}.+_'’~%\u2010\u2011-]*[\p{L}\p{M}\p{N}._+\u2010\u2011-])?$/u;
const NAME_MOST = 64;
/** A byte of a letter as an address of the web writes it, "b%C3%BCcher"; and a letter or a figure of a domain, or such. */
const BYTE = "%(?:25){0,3}[89a-f][\\da-f]";
const ONE = `(?:[\\p{L}\\p{N}]|${BYTE})`;
/** A hyphen, which a layout may write by a sign of its own. */
const HYPHEN = "\\u2010\\u2011-";
const POINT = "(?:[.\\uff0e]|%(?:25){0,3}2e)";
/** The last part of a domain, with no figure first: of one script, so that words run on to it in another are none of it. */
const LAST = `(?:xn--[a-z\\d-]{1,58}[a-z\\d]|[a-z][a-z\\d]{1,62}|(?:(?![a-z])\\p{L}|${BYTE})(?:(?![a-z])[\\p{L}\\p{M}]|${BYTE}){1,62})`;
/** What follows the sign: a domain of two parts at least. */
const DOMAIN = new RegExp(
  `(?:${ONE}(?:(?:${ONE}|[\\p{M}${HYPHEN}]){0,61}(?:${ONE}|\\p{M}))?${POINT}){1,126}${LAST}`,
  "iuy",
);
/** What an address of the web writes another sign by, as "=" in "email%3Djane%40mail.example", or the sign of an address
 *  itself: none that a name may hold, nor a byte of a letter, as in "ren%C3%A9%40mail.example". */
const BEFORE_NAME = /^.*%(?:25){0,3}(?:[01][\da-f]|2[0-4689acf]|3[a-f]|40|5[b-e]|60|7[b-d])/iu;
/** A file's ending, which is no domain's: "from jane@mail.example.pdf". */
const FILE =
  /\.(?:pdf|docx?|xlsx?|pptx?|csv|tsv|txt|rtf|eml|msg|html?|xml|json|js|css|png|jpe?g|gif|svg|webp|heic|tiff?|tgz|gz|mp[34]|wav)$/i;
/** What stands before a file's ending and is no domain: a finer screen's picture, "logo@2x", or a version, "tool@18.2.min". */
const NO_DOMAIN = /^v?\d+(?:\.\d+)*x?(?:\.min)?$/i;

const BREAK = "[^\\S\\n]{0,9}\\n\\s{0,9}";
const PART = `[@\\uff20\\ufe6b][\\p{L}\\p{N}${HYPHEN}]{1,63}`;
/** What an address is still read across: a sign that shows nothing, and the end of a line right after the address's sign,
 *  beside the first point of its domain, or after a hyphen before that. */
const ACROSS = new RegExp(
  `[\\u00ad\\u061c\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2064\\u2066-\\u2069\\ufeff]+|(?=\\s)(?:(?<=[\\p{L}\\p{N}_][@\\uff20\\ufe6b])${BREAK}(?=[\\p{L}\\p{N}])|(?<=${PART}\\.)${BREAK}(?=\\p{L}{2})|(?<=${PART})${BREAK}(?=\\.\\p{L}{2})|(?<=${PART}(?<=[${HYPHEN}]))${BREAK}(?=[\\p{L}\\p{N}${HYPHEN}]{1,63}\\.\\p{L}{2}))`,
  "gu",
);
/** A text without these, and where each of its characters stood. */
function joined(text: string): { readonly text: string; readonly at: (place: number) => number } {
  const parts = [...text.matchAll(ACROSS)];
  if (parts.length === 0) return { text, at: (place) => place };
  const places: number[] = [];
  let [left, from] = ["", 0];
  for (const to of [...parts, null]) {
    const end = to?.index ?? text.length;
    for (let place = from; place < end; place++) places.push(place);
    left += text.slice(from, end);
    from = end + (to?.[0].length ?? 0);
  }
  return { text: left, at: (place) => places[place] ?? text.length };
}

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
  const given = new Set(contacts.flatMap(({ how, value }) => (how === "email" ? [String(value).toLowerCase()] : [])));
  const isOwnDomain = (domain: string): boolean => {
    const parts = domain.split(".");
    return parts.some((_, at) => domains.has(parts.slice(at).join(".")));
  };
  return (address) => given.has(address) || isOwnDomain(address.slice(address.indexOf("@") + 1));
}

/** Whether what stands before a sign names an account at a site, and no mailbox: "@jane@social.example". */
const isHandle = (text: string, from: number): boolean =>
  /(?:^|[^\p{L}\p{M}\p{N}])(?:@|%(?:25){0,3}40)$/u.test(text.slice(Math.max(0, from - 12), from));

/** A part of an address by the signs that the view writes. */
const plain = (part: string): string =>
  part
    .replace(/%(?:25){0,3}2e/gi, ".")
    .normalize("NFKC")
    .replace(/\u2010/g, "-");

/** Where a text has e-mail addresses, in order and apart, each with the address as it is written by itself. */
function emailsIn(whole: string, isOfName: boolean) {
  const found: { readonly from: number; readonly to: number; readonly address: string }[] = [];
  const { text, at } = joined(whole);
  let past = 0;
  for (const sign of text.matchAll(AT)) {
    const [before = ""] = NAME.exec(text.slice(Math.max(past, sign.index - NAME_MOST), sign.index)) ?? [];
    const name = before.replace(BEFORE_NAME, "");
    DOMAIN.lastIndex = sign.index + sign[0].length;
    const [written] = DOMAIN.exec(text) ?? [];
    const from = sign.index - name.length;
    if (name === "" || written === undefined || isHandle(text, from)) continue;
    const isFile = FILE.test(written);
    // ".zip" ends domains too, and a file's name more often.
    const domain = written.replace(isFile ? FILE : isOfName ? /(?<=\..*)\.zip$/i : /(?!)/, "");
    if (isFile && (NO_DOMAIN.test(domain) || !plain(domain).includes("."))) continue;
    past = DOMAIN.lastIndex - (written.length - domain.length);
    found.push({ from: at(from), to: at(past - 1) + 1, address: `${plain(name)}@${plain(domain)}`.toLowerCase() });
  }
  return found;
}

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function detailFinder(view: View, of?: "name"): (text: string) => readonly DetailPlace[] {
  const contacts = contactFinder(view, of);
  const isOwn = ownJudge(view);
  return (text) => {
    const emails = emailsIn(text, of === "name");
    const contact = contacts.in(text);
    if (emails.length === 0) return contact;
    // Figures within an address are of it, and go by whose that is; what only reaches into one is of itself up to there.
    const apart = contact.flatMap((one) => {
      const met = emails.find(({ from, to }) => one.to > from && one.from < to);
      if (met === undefined) return [one];
      if (one.from < met.from) return [{ ...one, to: met.from }];
      return one.to > met.to ? [{ ...one, from: met.to }] : [];
    });
    const theirs = emails.flatMap(({ from, to, address }) =>
      isOwn(address) ? [] : [{ is: "email" as const, from, to }],
    );
    return [...apart, ...theirs].sort((a, b) => a.from - b.from);
  };
}
