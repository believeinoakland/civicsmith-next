// What of somebody may stand in a text that leaves the team: a street address, a telephone number or an e-mail address,
// but for an e-mail address of an office or an organization that the view itself names.
import type { DetailPlace, View } from "../contract.ts";
import { isObj, isStr, type Raw } from "./checks.ts";
import { contactFinder } from "./contacts.ts";

/** The sign of an e-mail address, as an address of the web may write it too. */
const AT = /[@\uff20]|%(?:25)*40/gi;
/** What its name ends with, read back from the sign: no more than an address may have. */
const NAME = /[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}.+_'’~%-]*[\p{L}\p{M}\p{N}_+-])?$/u;
const NAME_MOST = 64;
/** What follows the sign: a domain of two parts at least, the last of them with no figure first. */
const DOMAIN = /(?:[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}])?\.){1,8}\p{L}[\p{L}\p{M}\p{N}-]{1,62}/uy;
/** A picture's file for a finer screen, "logo@2x.png". */
const FINER = /^\d(?:\.\d)?x\.\p{L}+$/u;
/** What an address of the web writes another sign by, as "=" in "email%3Djane%40mail.example". */
const BEFORE_NAME = /^.*%(?:25)*[\da-f]{2}/iu;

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

/** Where a text has e-mail addresses, in order and apart, each with the address as it is written by itself. */
function emailsIn(text: string, isOfName: boolean) {
  const found: { readonly from: number; readonly to: number; readonly address: string }[] = [];
  for (const sign of text.matchAll(AT)) {
    const past = Math.max(found.at(-1)?.to ?? 0, sign.index - NAME_MOST);
    const [before = ""] = NAME.exec(text.slice(past, sign.index)) ?? [];
    const name = before.replace(BEFORE_NAME, "");
    DOMAIN.lastIndex = sign.index + sign[0].length;
    const [domain] = DOMAIN.exec(text) ?? [];
    if (name === "" || domain === undefined || FINER.test(domain)) continue;
    // A file's ending follows the address that its name ends with: "from jane@mail.example.pdf".
    const bare = isOfName
      ? domain.replace(/(?<=\..*)\.(?:pdf|docx?|xlsx?|csv|txt|eml|msg|html?|png|jpe?g|zip)$/i, "")
      : domain;
    found.push({
      from: sign.index - name.length,
      to: DOMAIN.lastIndex - (domain.length - bare.length),
      address: `${name}@${bare}`.toLowerCase(),
    });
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
