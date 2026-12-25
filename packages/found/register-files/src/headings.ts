// What a column's heading says of contacts, by the words of the view's language. Cells are looked at one by one all the
// same, whatever their heading says.

import { type LanguageWord, languageWords, type View } from "@civicsmith/found-jurisdictions";

/** A word of a heading, where it stands, and what parts it from the one before. */
type Part = { readonly word: string; readonly from: number; readonly to: number; readonly after: string };

/** A heading's words, however they are parted: by blanks, marks, digits or capitals, which `written` has as blanks. */
function partsOf(written: string): readonly Part[] {
  let end = 0;
  return Array.from(written.matchAll(/\p{L}+/gu), ({ 0: word, index: from }) => {
    const after = written.slice(end, from);
    end = from + word.length;
    return { word, from, to: end, after };
  });
}

/** Tells whether a text is, from end to end, one of a list's words, of those with one value where it is given. */
function wordTest(list: readonly LanguageWord[], value?: string): (text: string) => boolean {
  const patterns = list
    .filter((one) => value === undefined || one.value === value)
    .map(({ pattern }) => new RegExp(`^(?:${pattern.re})$`, pattern.flags));
  return (text) => patterns.some((pattern) => pattern.test(text));
}

/** What tells of the words after "address" or "street" whether they leave the street in the column: they name no other
 *  part, or name it beside the street, as "address, city" and "address city state zip" do and "address city" doesn't. */
function streetKeeper(
  partOf: (word: string) => LanguageWord["value"],
  isJoining: (word: string) => boolean,
): (after: readonly Part[]) => boolean {
  return (after) => {
    const first = after.findIndex(({ word }) => partOf(word) !== undefined);
    if (first < 0) return true;
    if (after.slice(0, first + 1).some((one, at) => /[,;/&+]/.test(one.after) || (at < first && isJoining(one.word))))
      return true;
    const kinds = new Set(after.map(({ word }) => partOf(word)).filter((kind) => kind !== undefined));
    return kinds.size > 1 && !kinds.has("fact");
  };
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
  const given = heading.trim();
  if (given === "") return null;
  const byRoster = () => (rosterReads(view, given) ? "address" : null);
  const held = languageWords(view);
  if (!held.ok) return byRoster();
  const {
    address_heading_words: ofAddress,
    phone_heading_words: ofPhone,
    address_part_heading_words: ofPart,
    other_address_heading_words: ofOther,
  } = held.words.words;

  const written = given.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").toLowerCase();
  const parts = partsOf(written);
  const words = parts.map(({ word }) => word);
  const whole = words.join(" ");
  if (words.some(wordTest(ofPhone, "word")) || wordTest(ofPhone, "whole")(whole)) return "phone";

  const partTests = ofPart.map((one) => ({ value: one.value, test: wordTest([one]) }));
  const partOf = (word: string) => partTests.find(({ test }) => test(word))?.value;
  const isJoining = wordTest(ofAddress, "joining");
  const keepsStreet = streetKeeper(partOf, isJoining);

  const isAddress = wordTest(ofAddress, "address");
  const at = words.findIndex(isAddress);
  const address = parts[at];
  if (address !== undefined) {
    // A word of another kind may hold a mark, as "e-mail". One that is an address itself, as "webaddress", says nothing
    // of an address before it.
    const isOther = ofOther.some(({ pattern }) =>
      Array.from(written.matchAll(new RegExp(pattern.re, `${pattern.flags ?? ""}g`))).some(
        ({ 0: found, index: from }) =>
          parts.some((one) => one.from === from) &&
          parts.some((one) => one.to === from + found.length) &&
          (from <= address.from || !isAddress(found)),
      ),
    );
    return !isOther && keepsStreet(parts.slice(at + 1)) ? "address" : null;
  }

  const street = words.findIndex(wordTest(ofAddress, "street"));
  if (street >= 0) {
    const isBeside = wordTest(ofAddress, "beside_street");
    const after = parts.slice(street + 1).filter(({ word }) => !isBeside(word));
    if (after.every(({ word }) => partOf(word) !== undefined || isJoining(word)) && keepsStreet(after))
      return "address";
  }
  return wordTest(ofAddress, "whole")(whole) ? "address" : byRoster();
}
