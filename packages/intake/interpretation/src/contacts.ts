// The one place where telephone numbers and streets are left out: of what a kind's reader found, before it is kept and
// before the words that names are found by are made; and by which what is proposed or stated is refused.
import { type ContactFinder, type ContactPlace, contactFinder, type View } from "@civicsmith/found-jurisdictions";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { isObject } from "./values.ts";

/** What was left out, by its code, in the order it is told in. */
export type LeftOut = ContactPlace["is"];
const LEFT_OUT: readonly LeftOut[] = ["phone", "street_address"];

/** The kinds of document whose lists keep the streets that the document prints, since it often doesn't say whether one
 *  is a matter's place or somebody's home. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
const KEEPS_STREETS: ReadonlySet<string> = new Set(["meeting_agenda", "meeting_minutes", "staff_report"]);

/** The kinds whose readers leave both out themselves, of each entry the line it was read from, and tell of no entry that
 *  they did. */
const LEFT_BY_READER: ReadonlySet<string> = new Set(["staff_directory", "staff_roster", "org_chart"]);

/** What the finder reads in a text, a telephone number told apart from a street that follows it: the finder answers the
 *  two as one stretch, of the one sort or the other. */
function placesIn(finder: ContactFinder, words: string): readonly ContactPlace[] {
  return finder.in(words).flatMap((place) => {
    const phone = phoneWithin(finder, words.slice(place.from, place.to), place.is);
    if (phone === null) return [place];
    const from = place.from + phone.to;
    const left = words.slice(from, place.to);
    // What follows the number is a street by itself; or one whose house number the telephone's last digits were taken for.
    const after = placesIn(finder, left).map((one) => ({ ...one, from: from + one.from, to: from + one.to }));
    const rest = after.length > 0 ? after : [{ is: "street_address", from, to: place.to } as const];
    return [{ is: "phone", from: place.from + phone.from, to: from } as const, ...rest];
  });
}
/** The telephone number in a stretch that a street follows, the longest that leaves one there; else the first
 *  that shows, where a street without its house number follows; `null` for a stretch of one sort alone. */
function phoneWithin(finder: ContactFinder, stretch: string, is: LeftOut): ContactPlace | null {
  let first: ContactPlace | null = null;
  let parted: ContactPlace | null = null;
  for (const { index } of stretch.matchAll(/\s+/g)) {
    const [phone] = finder.in(stretch.slice(0, index));
    if (phone?.is !== "phone") continue;
    first ??= phone;
    if (finder.in(stretch.slice(phone.to)).length > 0) parted = phone;
  }
  if (parted !== null || first === null || is === "street_address") return parted ?? first;
  return finder.in(`1 ${stretch.slice(first.to)}`).some((one) => one.is === "street_address") ? first : null;
}

/** What is taken out of the words of one kind of document, and which of it was met so far. */
export class Leaving {
  readonly #finder: ContactFinder;
  readonly #keepsStreets: boolean;
  readonly #isLeftByReader: boolean;
  readonly #met = new Set<LeftOut>();
  constructor(finder: ContactFinder, type: string | null) {
    this.#finder = finder;
    this.#keepsStreets = type !== null && KEEPS_STREETS.has(type);
    this.#isLeftByReader = type !== null && LEFT_BY_READER.has(type);
  }
  #in(words: string): readonly ContactPlace[] {
    const found = placesIn(this.#finder, words);
    return this.#keepsStreets ? found.filter(({ is }) => is !== "street_address") : found;
  }

  /** Notes what the kind's reader left out of the words it read something from, where it leaves it out itself. */
  read(words: string): void {
    if (this.#isLeftByReader) for (const { is } of this.#in(words)) this.#met.add(is);
  }
  /** The words of one sort that a text loses. */
  words(text: string, is: LeftOut): string[] {
    return this.#in(text).flatMap((place) => (place.is === is ? [text.slice(place.from, place.to)] : []));
  }
  /** A text without those words, `null` where nothing that shows is left of it. */
  text(words: string): string | null {
    const found = this.#in(words);
    if (found.length === 0) return words;
    let left = "";
    let from = 0;
    for (const place of found) {
      this.#met.add(place.is);
      left += words.slice(from, place.from);
      from = place.to;
    }
    // What parted those words from the rest parts nothing now.
    const tidy = (left + words.slice(from))
      .replace(/\(\s*\)|\[\s*\]/g, " ")
      .replace(/([,;])(?:\s*[,;])+/g, "$1")
      .replace(/[ \t\u00a0]+/g, " ")
      .replace(/ +([,;.])/g, "$1")
      .replace(/^[\s,;:]+|[\s,;:]+$/g, "");
    return /[\p{L}\p{N}]/u.test(tidy) ? tidy : null;
  }
  /** A key, which is never cut: one that holds any of those words is none. */
  key(key: string): string | null {
    const found = this.#in(key);
    for (const place of found) this.#met.add(place.is);
    return found.length === 0 ? key : null;
  }
  /** A fact without those words, wherever in it a text stands, the names of its parts included. A number is no text: a
   *  sum or a count says nothing of a telephone. */
  fact(value: JsonValue): JsonValue {
    if (typeof value === "string") return this.text(value);
    if (Array.isArray(value)) return value.map((one: JsonValue) => this.fact(one));
    if (!isObject(value)) return value;
    const kept: Record<string, JsonValue> = {};
    for (const [name, one] of Object.entries(value)) {
      const left = this.text(name);
      if (left !== null) kept[left] = this.fact(one as JsonValue);
    }
    return kept;
  }
  /** Named facts without those words, and with the fact `leftOut` where anything was left out by this since it was
   *  made, or is said to have been by the reader itself. */
  facts(facts: Readonly<Record<string, JsonValue>>): Readonly<Record<string, JsonValue>> {
    const { leftOut: said, ...rest } = facts;
    const kept = this.fact(rest) as Record<string, JsonValue>;
    const out = LEFT_OUT.filter((is) => this.#met.has(is) || (Array.isArray(said) && said.includes(is)));
    return out.length === 0 ? kept : { ...kept, leftOut: out };
  }
}

/** What leaves those words out by the words of the active profiles, made once for a call, since a view is read anew in
 *  each. */
export class Contacts {
  readonly #finder: ContactFinder;
  constructor(view: View) {
    this.#finder = contactFinder(view);
  }
  /** One for each thing named, so that `leftOut` says what was left out of that thing alone. */
  leaving(type: string | null): Leaving {
    return new Leaving(this.#finder, type);
  }
  /** Why a text proposed or stated of a document is refused, `null` where it isn't: by its kind, as what a reader found
   *  is left out; and a street in a thing of the kind `person` whatever the document. */
  refused(type: string | null, thing: string | null, words: string): "phone_in_text" | "street_address_in_text" | null {
    const found = new Set(placesIn(this.#finder, words).map(({ is }) => is));
    if (found.has("phone")) return "phone_in_text";
    const keeps = type !== null && KEEPS_STREETS.has(type) && thing !== "person";
    return found.has("street_address") && !keeps ? "street_address_in_text" : null;
  }
  /** Which of those words, left out of what a document of that kind names, stand in one of two texts and not in the
   *  other, or oftener. */
  differing(type: string | null, before: string, after: string): readonly LeftOut[] {
    const met = (words: string): ReadonlyMap<LeftOut, string> =>
      new Map(LEFT_OUT.map((is) => [is, this.leaving(type).words(words, is).sort().join("\n")]));
    const [was, now] = [met(before), met(after)];
    return LEFT_OUT.filter((is) => was.get(is) !== now.get(is));
  }
}
