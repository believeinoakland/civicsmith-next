// The one place where telephone numbers and streets are left out: of what a kind's reader found, before it is kept and
// before the words that names are found by are made; and by which what is proposed or stated is refused.
import { type ContactFinder, type ContactPlace, contactFinder, type View } from "@civicsmith/found-jurisdictions";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Beside } from "./beside.ts";
import { isObject } from "./values.ts";

/** What was left out, by its code, in the order it is told in. */
export type LeftOut = ContactPlace["is"];
const LEFT_OUT: readonly LeftOut[] = ["phone", "street_address"];

/** The kinds of document whose lists keep the streets that the document prints, since it often doesn't say whether one
 *  is a matter's place or somebody's home. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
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

/** What parts the digits of one number; and what stands before or after digits that are part of a sum, a word or an
 *  address. */
const JOINED = /^[\s().·/–-]{1,3}$/u;
const FOLLOWS = /(?:[\p{L}\p{Sc}]|\d[.,])$/u;
const GOES_ON = /^(?:[.,]\d|[\p{L}@])/u;
/** The fewest digits of a telephone number that a word beside it tells, and the most of any. */
const FEWEST = 5;
const MOST = 15;
const digitsOf = (words: string): string => words.replace(/\D/g, "");

/** The numbers of a document that something beside them says are telephones', though they are written just as figures are.
 *  Each is known by its digits, so that it is found wherever what is kept of the document has it. */
class Told {
  readonly #finder: ContactFinder;
  readonly #beside: () => Iterable<Beside>;
  #numbers: ReadonlySet<string> | null = null;
  constructor(finder: ContactFinder, beside: () => Iterable<Beside>) {
    this.#finder = finder;
    this.#beside = beside;
  }
  /** They are looked for when a text first has digits enough. */
  #all(): ReadonlySet<string> {
    if (this.#numbers !== null) return this.#numbers;
    const numbers = new Set<string>();
    // Whether a heading may say so is asked once of each, since a column has as many cells as its table has rows.
    const names = new Map<string, boolean>([["", true]]);
    for (const [lead, words] of this.#beside()) {
      const isName = names.get(lead) ?? this.#finder.in(`${lead}612 345 678`).some(({ is }) => is === "phone");
      names.set(lead, isName);
      if (!isName) continue;
      for (const { is, from, to } of this.#finder.in(lead + words)) {
        if (is !== "phone" || to <= lead.length) continue;
        for (const run of (lead + words).slice(Math.max(from, lead.length), to).split(/\p{L}+/u))
          if (digitsOf(run).length >= FEWEST) numbers.add(digitsOf(run));
      }
    }
    this.#numbers = numbers;
    return numbers;
  }
  /** Where they stand in a text, each whole. */
  in(words: string): readonly ContactPlace[] {
    const runs = [...words.matchAll(/\d+/g)].map(({ 0: digits, index }) => ({
      digits,
      from: index,
      to: index + digits.length,
    }));
    if (runs.reduce((all, { digits }) => all + digits.length, 0) < FEWEST) return [];
    const numbers = this.#all();
    const found: ContactPlace[] = [];
    if (numbers.size === 0) return found;
    for (let n = 0; n < runs.length; n += 1) {
      const { from } = runs[n] as (typeof runs)[number];
      if (FOLLOWS.test(words.slice(Math.max(0, from - 2), from))) continue;
      let digits = "";
      let last: number | null = null;
      for (let m = n; m < runs.length; m += 1) {
        const run = runs[m] as (typeof runs)[number];
        if (m > n && !JOINED.test(words.slice(runs[m - 1]?.to, run.from))) break;
        digits += run.digits;
        if (digits.length > MOST) break;
        if (numbers.has(digits) && !GOES_ON.test(words.slice(run.to, run.to + 2))) last = m;
      }
      if (last === null) continue;
      const to = runs[last]?.to ?? from;
      const signs = words.slice(from, to).includes(")") ? /\+?\($/ : /\+$/;
      found.push({
        is: "phone",
        from: from - (signs.exec(words.slice(Math.max(0, from - 2), from))?.[0].length ?? 0),
        to,
      });
      n = last;
    }
    return found;
  }
}

/** What is taken out of the words of one kind of document, and which of it was met so far. */
export class Leaving {
  readonly #finder: ContactFinder;
  readonly #told: Told;
  readonly #keepsStreets: boolean;
  readonly #isLeftByReader: boolean;
  readonly #met = new Set<LeftOut>();
  constructor(finder: ContactFinder, told: Told, type: string | null) {
    this.#finder = finder;
    this.#told = told;
    this.#keepsStreets = type !== null && KEEPS_STREETS.has(type);
    this.#isLeftByReader = type !== null && LEFT_BY_READER.has(type);
  }
  /** In their order; two may share characters, where a number that is only told is found as part of something else too. */
  #in(words: string): readonly ContactPlace[] {
    const found = placesIn(this.#finder, words);
    const kept = this.#keepsStreets ? found.filter(({ is }) => is !== "street_address") : found;
    const told = this.#told.in(words);
    return told.length === 0 ? kept : [...kept, ...told].sort((a, b) => a.from - b.from || b.to - a.to);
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
      from = Math.max(from, place.to);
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
  readonly #told: Told;
  /** `beside` gives what names words of the document beside them; it is asked for once, and only where a text kept of the
   *  document has a number to ask of. */
  constructor(view: View, beside: () => Iterable<Beside> = () => []) {
    this.#finder = contactFinder(view);
    this.#told = new Told(this.#finder, beside);
  }
  /** One for each thing named, so that `leftOut` says what was left out of that thing alone. */
  leaving(type: string | null): Leaving {
    return new Leaving(this.#finder, this.#told, type);
  }
  /** Why a text proposed or stated of a document is refused, `null` where it isn't: by its kind, as what a reader found
   *  is left out; and a street in a thing of the kind `person` whatever the document. `beside` is what stands beside that
   *  text alone. */
  refused(
    type: string | null,
    thing: string | null,
    words: string,
    beside: readonly Beside[] = [],
  ): "phone_in_text" | "street_address_in_text" | null {
    const found = new Set(placesIn(this.#finder, words).map(({ is }) => is));
    const told = [this.#told, new Told(this.#finder, () => beside)];
    if (found.has("phone") || told.some((one) => one.in(words).length > 0)) return "phone_in_text";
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
