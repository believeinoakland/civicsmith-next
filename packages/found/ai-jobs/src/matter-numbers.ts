// The numbers that contracts and cases go by, where a text says by a word that one is such a number.

import { inLine } from "@civicsmith/found-ai-exchange";

const MATTER = "(?:contract|agreement|case|matter|resolution|ordinance|permit|order|docket|claim)s?";
/** What may follow the first figure, up to the last. It is bounded, so that a text of one run of signs is gone through once. */
const REST = "\\d(?:[\\p{L}\\p{N}./–-]{0,40}\\p{N})?(?![\\p{L}\\p{N}])";
/** Behind such a word, with "No." or the like between them or alone, letters and figures or figures alone; and before such a word
 *  letters with figures. */
const GOES_BY = new RegExp(
  `\\b(?:${MATTER},?\\s+(?:(?:(?:no|nos|number)\\b\\.?|#)\\s*)?|(?:no|nos|number)\\b\\.?\\s*)(\\p{L}{0,6}[-–]?${REST})|\\b(\\p{L}{1,6}[-–]?${REST})(?=\\s+${MATTER}\\b)`,
  "giu",
);
/** A day is no such number, nor is a figure so short that it may count something. */
const isNumber = (one: string): boolean =>
  (one.match(/\p{N}/gu) ?? []).length >= (/^\p{L}/u.test(one) ? 2 : 3) &&
  !/^(?:\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|\d{4}-\d{2}-\d{2})$/.test(one);

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const numbersOfMatters = (text: string): readonly string[] => [
  ...new Set([...inLine(text).matchAll(GOES_BY)].map(([, behind, before]) => behind ?? before ?? "").filter(isNumber)),
];
