// What may not be taken from a document about a person, whatever field it is written in.
import { contactFinder, localityReader } from "@civicsmith/found-jurisdictions";
import type { ContactInText } from "@civicsmith/substrate-organisations";
import type { PeopleState } from "./state.ts";

/** Why a text is refused for a telephone number or a street address in it, or `null` where it holds neither. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function contactIn(state: PeopleState, value: string): ContactInText | null {
  const [found] = contactFinder(state.jurisdiction().view).in(value);
  return found === undefined ? null : `${found.is}_in_text`;
}

/** A number, a house's letter, fraction or second number, and then a word: "14 Ropewalk", "12-14 The Quay". */
const NUMBER_FIRST =
  /^(\d+)(?:\s?[-/\u2013]\s?\d+|\s?[\u00bc-\u00be]|\s?\p{L}(?!\p{L}))?[\s,.]+(?:\p{L}{1,2}[\s.]+)*\p{L}{3}/u;

/** Whether what is given as a town, a postal code or a neighborhood begins as a street address does, with a house number
 *  before a name, though none of its words says that it is a street: unless the number is a postal code in the form of
 *  the place. A town whose name begins with a number written in figures is taken for one too. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function streetLikely(state: PeopleState, value: string): boolean {
  const number = NUMBER_FIRST.exec(value)?.[1];
  if (number === undefined) return false;
  const read = localityReader(state.jurisdiction().view);
  return read({ street: null, town: null, region: null, postalCode: number }).postalCode === null;
}
