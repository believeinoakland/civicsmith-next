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
/** What after "address" says which part or fact of one the column holds, and no street. */
const OTHER_PART = new Set(
  "city town state region province county country zip zipcode postal postcode type kind district neighborhood latitude longitude lat lon lng date updated".split(
    " ",
  ),
);
/** What may stand after "street" in the heading of a street itself. */
const OF_STREET = new Set("address name number no num line".split(" "));

/** A heading's words, in small letters, however they are parted: by blanks, marks, digits or capitals. */
const wordsOf = (heading: string): readonly string[] =>
  heading
    .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
    .toLowerCase()
    .replace(/\be-mail/g, "email")
    .split(/[^\p{L}]+/u)
    .filter((word) => word !== "");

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
  const words = wordsOf(written);
  if (words.some((word) => PHONE.test(word)) || PHONE_WHOLE.test(words.join(" "))) return "phone";
  const at = words.findIndex((word) => ADDRESS.test(word) || word.endsWith("address"));
  if (at >= 0) {
    if (words.some((word) => OTHER_KIND.has(word)) || /^(?:email|web|ip)address$/.test(words[at] ?? "")) return null;
    return words.slice(at + 1).some((word) => OTHER_PART.has(word)) ? null : "address";
  }
  const street = words.indexOf(STREET);
  if (street >= 0 && words.slice(street + 1).every((word) => OF_STREET.has(word))) return "address";
  if (PART_OF_ADDRESS.test(words.join(" "))) return "address";
  return rosterReads(view, written) ? "address" : null;
}
