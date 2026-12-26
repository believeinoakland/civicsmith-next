// What a column's heading says of contacts, by the words of the view's language. Cells are looked at one by one all the
// same, whatever their heading says.

import { type LanguageWord, languageWords, type View } from "@civicsmith/found-jurisdictions";

/** A word of a heading, where it stands, and what parts it from the one before. */
type Part = { readonly word: string; readonly from: number; readonly to: number; readonly after: string };

/** Words of a heading that stand together, from the one at `at` to the one before `end`, in the forms a pattern is
 *  matched against: as the heading has them, and with one blank between them. */
type Run = { readonly at: number; readonly end: number; readonly forms: readonly string[] };

/** A pattern as it is matched, against the whole of a text. A letter and its mark are one character in it, as in the
 *  heading, however the profile writes them. */
const wholly = ({ pattern }: LanguageWord): RegExp => new RegExp(`^(?:${pattern.re.normalize("NFC")})$`, pattern.flags);

/** A heading's words, however they are parted: by blanks, marks, digits or capitals, which `written` has as blanks. */
function partsOf(written: string, words = /\p{L}[\p{L}\p{M}]*/gu): readonly Part[] {
  let end = 0;
  return Array.from(written.matchAll(words), ({ 0: word, index: from }) => {
    const after = written.slice(end, from);
    end = from + word.length;
    return { word, from, to: end, after };
  });
}

/** Every run of a heading's words, the shortest first. */
function runsOf(written: string, parts: readonly Part[]): readonly Run[] {
  return parts.flatMap((_, more) =>
    parts.slice(more).map((last, at) => {
      const words = parts.slice(at, at + more + 1);
      const forms = new Set([written.slice(words[0]?.from, last.to), words.map(({ word }) => word).join(" ")]);
      return { at, end: at + more + 1, forms: [...forms] };
    }),
  );
}

/** Where one of a language's words stands among the runs: in as few words as its pattern fits, so that one which takes
 *  whatever comes before "address" doesn't take the words before it too. */
function standsIn(runs: readonly Run[], word: LanguageWord): readonly Run[] {
  const pattern = wholly(word);
  const found: Run[] = [];
  for (const run of runs)
    if (run.forms.some((form) => pattern.test(form)) && !found.some((one) => run.at <= one.at && one.end <= run.end))
      found.push(run);
  return found;
}

/** Whether a piece of a heading counts or measures addresses or telephone numbers, as "number of addresses" and "phones
 *  per household" do. "House number of address" and "phone number of address" don't: the number there is a contact's. */
function counts(piece: string, counting: readonly LanguageWord[], contacts: readonly LanguageWord[]): boolean {
  const runs = runsOf(piece, partsOf(piece, /[#%]|\p{L}[\p{L}\p{M}]*/gu));
  const named = contacts.flatMap((one) => standsIn(runs, one));
  return counting.some((word) =>
    standsIn(runs, word).some(({ at, end }) =>
      word.value === "before"
        ? named.some((one) => at < one.at) && !named.some((one) => one.at < at && at <= one.end)
        : named.some((one) => one.at <= at && one.end < end),
    ),
  );
}

/** What tells of the words after "address" or "street" whether they leave the street in the column: they name no other
 *  part, or name it beside the street, as "address, city" and "address city state zip" do and "address city" doesn't. */
function keepsStreet(
  after: readonly Part[],
  partOf: ReadonlyMap<Part, LanguageWord["value"]>,
  joining: ReadonlyMap<Part, unknown>,
): boolean {
  const first = after.findIndex((one) => partOf.has(one));
  if (first < 0) return true;
  if (after.slice(0, first + 1).some((one, at) => /[,;/&+]/.test(one.after) || (at < first && joining.has(one))))
    return true;
  const kinds = new Set(after.filter((one) => partOf.has(one)).map((one) => partOf.get(one)));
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
    return new RegExp(pattern["re"].normalize("NFC"), typeof flags === "string" ? flags : "").test(heading);
  });
}

export const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function headingReads(view: View, heading: string): "address" | "phone" | null {
  const given = heading.normalize("NFC").trim();
  if (given === "") return null;
  const byRoster = () => (rosterReads(view, given) ? "address" : null);
  const held = languageWords(view);
  if (!held.ok) return byRoster();
  const {
    address_heading_words: ofAddress,
    phone_heading_words: ofPhone,
    address_part_heading_words: ofPart,
    other_address_heading_words: ofOther,
    counting_heading_words: counting,
  } = held.words.words;

  const whole = given.replace(/(\p{Ll}\p{M}*)(\p{Lu})/gu, "$1 $2").toLowerCase();
  // A piece that counts says nothing of what the others name, as in "phone, total addresses".
  const contacts = [...ofPhone, ...ofAddress.filter(({ value }) => value !== "beside_street" && value !== "joining")];
  const pieces = whole.split(/[,;/&+]/);
  const naming = pieces.filter((piece) => !counts(piece, counting, contacts));
  if (naming.length === 0) return null;
  const written = naming.length === pieces.length ? whole : naming.join(",");
  const parts = partsOf(written);
  const runs = runsOf(written, parts);
  const valued = (list: readonly LanguageWord[], value: string) => list.filter((one) => one.value === value);
  const find = (list: readonly LanguageWord[]) => list.flatMap((one) => standsIn(runs, one));
  const isWhole = (list: readonly LanguageWord[]) =>
    valued(list, "whole").some((one) => runs.at(-1)?.forms.some((form) => wholly(one).test(form)));
  if (find(valued(ofPhone, "word")).length > 0 || isWhole(ofPhone)) return "phone";

  // Each word from a place on that a list's words take, with the value it has there: the longest that takes it says.
  const takenFrom = (start: number, list: readonly LanguageWord[]) => {
    const taken = new Map<Part, LanguageWord["value"]>();
    const stands = list.flatMap((one) => standsIn(runs, one).map((run) => ({ ...run, value: one.value })));
    for (const { at, end, value } of stands.toSorted((a, b) => b.end - b.at - (a.end - a.at)))
      if (at >= start) for (const part of parts.slice(at, end)) if (!taken.has(part)) taken.set(part, value);
    return taken;
  };
  const keeps = (start: number, after: readonly Part[]) =>
    keepsStreet(after, takenFrom(start, ofPart), takenFrom(start, valued(ofAddress, "joining")));
  // The first that stands in the heading, and of those that begin together the longest.
  const firstOf = (value: string) => find(valued(ofAddress, value)).toSorted((a, b) => a.at - b.at || b.end - a.end)[0];

  const address = firstOf("address");
  if (address !== undefined) {
    // One of another kind that is an address itself, as "webaddress", says nothing of an address before it.
    const addresses = valued(ofAddress, "address").map(wholly);
    const isOther = find(ofOther).some(
      ({ at, forms }) => at <= address.at || !forms.some((form) => addresses.some((one) => one.test(form))),
    );
    return !isOther && keeps(address.end, parts.slice(address.end)) ? "address" : null;
  }

  const street = firstOf("street");
  if (street !== undefined) {
    const beside = takenFrom(street.end, valued(ofAddress, "beside_street"));
    const after = parts.slice(street.end).filter((one) => !beside.has(one));
    const known = takenFrom(street.end, [...ofPart, ...valued(ofAddress, "joining")]);
    if (after.every((one) => known.has(one)) && keeps(street.end, after)) return "address";
  }
  return isWhole(ofAddress) ? "address" : byRoster();
}
