// Which fields of a docket entry hold words somebody wrote. A court order over such words reaches them wherever they are
// the whole of a field, and nothing else does: an id, a digest, a date, a number, a label and a word of a closed set are
// the same in many places without being the same statement.
//
// The table is typed by the format: a field of plain text added to it does not compile until it is judged here. An id, a
// digest and a closed word have types of their own and so are never asked about.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { DocketEntry } from "../contract.ts";

/** The paths, without their places, at which a type has plain text. */
type PlainText<T, At extends string = ""> = T extends string
  ? string extends T
    ? At
    : never
  : T extends readonly (infer E)[]
    ? PlainText<E, `${At}[]`>
    : T extends object
      ? { [K in keyof T & string]: PlainText<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
      : never;

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
const ENTRY: Readonly<Record<PlainText<DocketEntry>, boolean>> = {
  "body.captured.archived": true,
  "body.captured.origin": true,
  "body.from.name": true,
  "body.holder": true,
  "body.on": false,
  "body.order.parts[].at": false,
  "body.order.parts[].path": false,
  "body.reason": true,
  "body.received": false,
  "body.says": true,
  "body.summary": true,
  "body.whatChanged[]": true,
  "body.withdrawn": false,
  date: false,
};

/** Words that are the whole of a field: where, and what they are. */
export type Said = { readonly at: string; readonly says: string };

/** Every string of an entry, with its path and that path without its places, in the entry's own order. */
function* stringsOf(value: unknown, path = "", pattern = ""): Generator<Said & { readonly pattern: string }> {
  if (typeof value === "string") yield { at: path, pattern, says: value };
  else if (Array.isArray(value)) {
    for (const [i, one] of value.entries()) yield* stringsOf(one, `${path}[${i}]`, `${pattern}[]`);
  } else if (typeof value === "object" && value !== null) {
    const under = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);
    for (const [name, one] of Object.entries(value)) yield* stringsOf(one, under(path, name), under(pattern, name));
  }
}

// A number written as text, or a single letter, is not words.
const isWords = (text: string): boolean => /\p{L}/u.test(text) && text.trim().length > 1;

export const wordsOfEntry = (entry: DocketEntry): readonly Said[] =>
  // The format's own words for a withdrawn response, at `body.says`, are nobody's.
  entry.body.kind === "response_withdrawn"
    ? []
    : [...stringsOf(entry)]
        .filter(({ pattern, says }) => (ENTRY as Readonly<Record<string, boolean>>)[pattern] === true && isWords(says))
        .map(({ at, says }) => ({ at, says }));

/** The digest words are told by: the same words however they are spaced or composed. */
export const wordsDigest = (text: string): Sha256Hex => sha256(text.normalize("NFC").replace(/\s+/gu, " ").trim());
