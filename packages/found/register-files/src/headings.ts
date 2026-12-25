// What a column's heading says of contacts. The profiles hold no words for it, so the words are here: English's, as the
// headings of the registers are written. Cells are looked at one by one all the same, whatever their heading says.

import type { View } from "@civicsmith/found-jurisdictions";

const PHONE = /phone(?!me|tic)|^(?:tel|fax|facsimile|mobile)$/;
const PHONE_WHOLE = /^(?:cell|cell (?:no|num|number)|contact (?:no|num|number))$/;
const ADDRESS = /^(?:address(?:es)?|addr|adr|addresse?e?line)$/;
/** The parts of an address that say which house or door it is. */
const PART_OF_ADDRESS = /^(?:(?:house|building) (?:no|num|number)|(?:apt|apartment|suite)(?: (?:no|num|number))?)$/;
const STREET = "street";
/** What beside "address" makes it another kind of address. */
const OTHER_KIND = new Set("email web website internet ip mac url electronic".split(" "));
/** What after "address" says which part or fact of one the column holds, and no street: the parts by their kind. */
const KINDS: Readonly<Record<string, string>> = {
  town: "city town",
  region: "state region province county country",
  postal: "zip zipcode postal postcode",
  fact: "type kind district neighborhood latitude longitude lat lon lng date updated",
};
const OTHER_PART = new Map(
  Object.entries(KINDS).flatMap(([kind, words]) => words.split(" ").map((one) => [one, kind])),
);
/** Words by which a column holds the street and what follows them. */
const JOINING = new Set("and with incl including plus".split(" "));
/** What may stand after "street" in the heading of a street itself. */
const OF_STREET = new Set("address name number no num line".split(" "));

/** A word of a heading, and what parts it from the one before. */
type Part = { readonly word: string; readonly after: string };

/** A heading's words, in small letters, however they are parted: by blanks, marks, digits or capitals. */
function partsOf(heading: string): readonly Part[] {
  const written = heading
    .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
    .toLowerCase()
    .replace(/\be-mail/g, "email");
  let end = 0;
  return Array.from(written.matchAll(/\p{L}+/gu), ({ 0: word, index }) => {
    const after = written.slice(end, index);
    end = index + word.length;
    return { word, after };
  });
}

/** Whether what follows "address" or "street" leaves the street in the column: it names no other part, or names it beside
 *  the street, as "address, city" and "address city state zip" do and "address city" doesn't. */
function keepsStreet(after: readonly Part[]): boolean {
  const first = after.findIndex(({ word }) => OTHER_PART.has(word));
  if (first < 0) return true;
  if (after.slice(0, first + 1).some((one, at) => /[,;/&+]/.test(one.after) || (at < first && JOINING.has(one.word))))
    return true;
  const kinds = new Set(after.map(({ word }) => OTHER_PART.get(word)).filter((kind) => kind !== undefined));
  return kinds.size > 1 && !kinds.has("fact");
}

/** The patterns by which the view knows the headings of a contact's column in the lists of its place. */
function rosterReads(view: View, heading: string): boolean {
  const vocabulary = view["vocabulary"];
  const given = isRecord(vocabulary) ? vocabulary["roster_headers"] : undefined;
  if (!Array.isArray(given)) return false;
  return given.some((one: unknown) => {
    const pattern = isRecord(one) && one["role"] === "address" ? one["pattern"] : null;
    if (!isRecord(pattern) || typeof pattern["re"] !== "string") return false;
    const flags = pattern["flags"];
    return new RegExp(pattern["re"], typeof flags === "string" ? flags : "").test(heading);
  });
}

export const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function headingReads(view: View, heading: string): "address" | "phone" | null {
  const written = heading.trim();
  if (written === "") return null;
  const parts = partsOf(written);
  const words = parts.map(({ word }) => word);
  if (words.some((word) => PHONE.test(word)) || PHONE_WHOLE.test(words.join(" "))) return "phone";
  const at = words.findIndex((word) => ADDRESS.test(word) || word.endsWith("address"));
  if (at >= 0) {
    if (words.some((word) => OTHER_KIND.has(word)) || /^(?:email|web|ip)address$/.test(words[at] ?? "")) return null;
    return keepsStreet(parts.slice(at + 1)) ? "address" : null;
  }
  const street = words.indexOf(STREET);
  const ofStreet = parts.slice(street + 1).filter(({ word }) => !OF_STREET.has(word));
  const isWithParts = ofStreet.every(({ word }) => OTHER_PART.has(word) || JOINING.has(word)) && keepsStreet(ofStreet);
  if (street >= 0 && isWithParts) return "address";
  if (PART_OF_ADDRESS.test(words.join(" "))) return "address";
  return rosterReads(view, written) ? "address" : null;
}
