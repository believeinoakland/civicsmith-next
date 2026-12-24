// What a kind of document is here: how it is told, what its reader is given, what that finds in this package's form, and
// how two readings of it are judged. The kinds themselves are in `built-in.ts` and `civic.ts`.

import type { ContactPlace } from "@civicsmith/found-jurisdictions";
import type { Jurisdiction } from "@civicsmith/found-readers-civic";
import type { AssessmentWhy, Change, Confirmed, Connection, ContentType, Stretch } from "@civicsmith/found-recognisers";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import type { Contacts } from "../contacts.ts";
import { isObject, plain } from "../values.ts";
import type { Source } from "./source.ts";

export type Facts = Readonly<Record<string, JsonValue>>;
/** One thing a reader found. `units` are the numbers in the source's own text of the units it was read in, the first
 *  first, `null` where the reader can't lead back to them. */
export type Thing = {
  readonly kind: string;
  readonly key: string | null;
  readonly label: string | null;
  readonly facts: Facts;
  readonly units: readonly number[] | null;
  /** Of an agenda's item, each place that gives its number, as offsets in the text its reader was given. */
  readonly stretches?: readonly Stretch[];
};
/** What a reader found: the things, in the order read; the facts of the document whole; and what it left out itself. */
export type Found = {
  readonly things: readonly Thing[];
  readonly facts: Facts;
  readonly leftOut?: readonly ContactPlace["is"][];
};
/** A reading, for `told` and `judged` of the kind that made it and for nobody else; or why there is none. */
export type Read =
  { readonly ok: true; readonly reading: unknown } | { readonly ok: false; readonly why: C.ContentUnread };
/** Two readings judged; `meaningful` is `null` where nothing may be claimed. */
export type Judged = {
  readonly meaningful: boolean | null;
  readonly changes: readonly Change[];
  readonly confirmed: Confirmed | null;
  readonly why: AssessmentWhy;
  readonly connections: () => readonly Connection[];
};
export type JudgedWith = { readonly jurisdiction: Jurisdiction; readonly now: Instant };
/** What of a document's file a reader takes: a page's markup, the bytes, or a table's cells; `null` for its own words
 *  alone. */
export type Takes = "markup" | "bytes" | "cells" | null;

/** A kind of document. Its `version` changes whenever it may be told or read otherwise, a change of the packages beneath
 *  it included. */
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
export type Kind = {
  readonly type: ContentType;
  readonly takes: Takes;
  /** A reader that may be given the first part of what is too long; any other then reads nothing, since half a page may
   *  still say that it is whole. */
  readonly readsPart: boolean;
  /** Its lines may name a person, so that no street is lifted out of them. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  readonly mayName: boolean;
  readonly read: ((source: Source, jurisdiction: Jurisdiction) => Read | Promise<Read>) | null;
  readonly told: (reading: unknown, source: Source, jurisdiction: Jurisdiction) => Found;
  /** `null` for a kind that says nothing of what changed; and the answer `null` where two readings can't be compared. */
  readonly judged: ((before: unknown, after: unknown, by: JudgedWith) => Judged | null) | null;
};
/** A kind whose reading is of one type, which only its own functions are given. */
export const kindOf = <R>(
  kind: Omit<Kind, "read" | "told" | "judged"> & {
    readonly read: (
      source: Source,
      jurisdiction: Jurisdiction,
    ) => { readonly ok: true; readonly reading: R } | Extract<Read, { ok: false }> | Promise<Read>;
    readonly told: (reading: R, source: Source, jurisdiction: Jurisdiction) => Found;
    readonly judged: ((before: R, after: R, by: JudgedWith) => Judged | null) | null;
  },
): Kind => kind as Kind;

export const failed: Extract<Read, { ok: false }> = { ok: false, why: "reader_failed" };
/** The fields of a record that hold anything JSON has, as facts. */
export const factsOf = (record: object): Facts => {
  const held = plain(record);
  return isObject(held) ? (held as Facts) : {};
};

/** What of a value may be kept or told: every text in it without what was found to be a telephone number or a street, and
 *  without the document's own address, whatever may be cut from it later. A key of a record is a text of it too. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type Cleaner = {
  /** `null` for a text that held one of them, which is never cut: what is left would be another key. */
  readonly key: (value: string | null) => string | null;
  readonly text: (value: string) => string;
  readonly value: (value: JsonValue) => JsonValue;
  /** Which of the two were left out since this was made, or since it was last asked. */
  readonly leftOut: () => readonly ContactPlace["is"][];
};
export function cleaner(
  judge: (text: string, streets: boolean) => Contacts,
  mayName: boolean,
  address: string | null,
): Cleaner {
  let phone = false;
  let street = false;
  const text = (value: string): string => {
    const found = judge(value, mayName);
    phone ||= found.phone;
    street ||= found.street;
    return address === null ? found.without : found.without.replaceAll(address, "");
  };
  const value = (one: JsonValue): JsonValue => {
    if (typeof one === "string") return text(one);
    if (Array.isArray(one)) return one.map((part: JsonValue) => value(part));
    if (!isObject(one)) return one;
    return Object.fromEntries(Object.entries(one).map(([name, part]) => [text(name), value(part as JsonValue)]));
  };
  return {
    key: (one) => (one === null || text(one) !== one ? null : one),
    text,
    value,
    leftOut: () => {
      const left = [...(phone ? (["phone"] as const) : []), ...(street ? (["street_address"] as const) : [])];
      phone = false;
      street = false;
      return left;
    },
  };
}
