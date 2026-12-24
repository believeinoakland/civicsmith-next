// The checks on what a caller or the install gives: a list of profile ids, a zone name, a fiscal year, a bar, the
// team's languages and the name of a place. Pure:
// they read only the profiles `found/jurisdictions` holds and the runtime's zone database.
import { governingZone, isLocale, type ProfileId, profileId } from "@civicsmith/found-jurisdictions";
import type { GradeLetter, Outcome } from "@civicsmith/kernel-grammar";
import type {
  BarMalformed,
  FiscalYearMalformed,
  LanguageMalformed,
  LanguageRepeated,
  LanguagesOver,
  PlaceNameMalformed,
  ProfileChoice,
  ProfileRepeated,
  ProfileUnknown,
  ReasonMalformed,
  StatedFiscalYear,
  TeamBar,
  ZoneUnknown,
} from "../contract.ts";

/** Takes a value from outside and returns it as a list of strings, or `null` when it is not one. */
export function listOfStrings(value: unknown): readonly string[] | null {
  if (!Array.isArray(value)) return null;
  const list: unknown[] = Array.from(value);
  return list.every((item): item is string => typeof item === "string") ? list : null;
}

/** Takes a list of ids and returns it as a choice of profiles held, in the order given, or refuses an id not held or
 *  one named twice. None is a choice. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
export function checkChoice(ids: readonly string[]): Outcome<ProfileChoice, ProfileUnknown | ProfileRepeated> {
  const choice: ProfileId[] = [];
  for (const id of ids) {
    const held = profileId(id);
    if (held === null) return { ok: false, code: "profile_unknown" };
    if (choice.includes(held)) return { ok: false, code: "profile_repeated" };
    choice.push(held);
  }
  return { ok: true, value: Object.freeze(choice) };
}

/** Takes a zone name and returns it, or refuses one the runtime does not know. A zone is known exactly when
 *  `governingZone` would take it as the team's, so no zone is recorded that the places reading it would pass over. */
export function checkZone(zone: string): Outcome<string, ZoneUnknown> {
  return governingZone([], zone) === zone ? { ok: true, value: zone } : { ok: false, code: "zone_unknown" };
}

/** Takes a fiscal year as sent and returns it as stated, or refuses a first day that is not a day of the year as
 *  `MM-DD`, or a naming that is neither `start` nor `end`. A day is judged in a leap year, as the profiles judge a
 *  body's fiscal year, so the team's statement and a profile's are of one form. */
export function checkFiscalYear(sent: {
  readonly start: string;
  readonly namedBy: string;
}): Outcome<StatedFiscalYear, FiscalYearMalformed> {
  const { start, namedBy } = sent;
  if (namedBy !== "start" && namedBy !== "end") return { ok: false, code: "fiscal_year_malformed" };
  const day = /^(\d{2})-(\d{2})$/.exec(start);
  if (day === null) return { ok: false, code: "fiscal_year_malformed" };
  const [month, date] = [Number(day[1]), Number(day[2])];
  // 2000 is a leap year, so `02-29` is a day and `02-30` is not.
  const held = new Date(Date.UTC(2000, month - 1, date));
  return held.getUTCMonth() === month - 1 && held.getUTCDate() === date
    ? { ok: true, value: Object.freeze({ start, namedBy }) }
    : { ok: false, code: "fiscal_year_malformed" };
}

export const BAR_REASON_MAX = 2_000 as const;

const LETTERS: readonly GradeLetter[] = ["A", "B", "C", "D"];
const isLetter = (value: string): value is GradeLetter => (LETTERS as readonly string[]).includes(value);

/** Takes a bar as sent and returns it, or refuses one that sets neither letter or one that is none of its axis'. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export function checkBar(sent: {
  readonly capture: string | null;
  readonly connection: string | null;
}): Outcome<TeamBar, BarMalformed> {
  const { capture, connection } = sent;
  const refused = { ok: false, code: "bar_malformed" } as const;
  if (connection !== null && !isLetter(connection)) return refused;
  if (capture === null)
    return connection === null ? refused : { ok: true, value: Object.freeze({ capture, connection }) };
  return isLetter(capture) && capture !== "D" ? { ok: true, value: Object.freeze({ capture, connection }) } : refused;
}

export const TEAM_LANGUAGES_MAX = 20 as const;

/** Takes language tags as sent and returns each in its canonical form, in the order given, or refuses them. */
export function checkLanguages(
  sent: readonly string[],
): Outcome<readonly string[], LanguageMalformed | LanguageRepeated | LanguagesOver> {
  if (sent.length > TEAM_LANGUAGES_MAX) return { ok: false, code: "languages_over" };
  if (!sent.every((tag) => tag.length <= 100 && isLocale(tag))) return { ok: false, code: "language_malformed" };
  const tags = sent.flatMap((tag) => Intl.getCanonicalLocales(tag));
  return new Set(tags).size === tags.length
    ? { ok: true, value: Object.freeze(tags) }
    : { ok: false, code: "language_repeated" };
}

export const PLACE_NAME_MAX = 200 as const;

/** Takes a place's name as sent and returns it trimmed, or refuses one that is not a line of text the record keeps. */
export function checkPlaceName(sent: string): Outcome<string, PlaceNameMalformed> {
  const name = sent.trim();
  const isKept =
    name.length <= PLACE_NAME_MAX * 2 &&
    [...name].length <= PLACE_NAME_MAX &&
    /[^\s\p{Cf}]/u.test(name) &&
    !/[\p{Cc}\p{Surrogate}\u2028\u2029]/u.test(name);
  return isKept ? { ok: true, value: name } : { ok: false, code: "place_name_malformed" };
}

/** A place's name as it is compared with another: without accents, in one case, its spaces made one. */
export const placeKey = (name: string): string =>
  name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/gu, " ").trim();

/** Takes a reason and returns it, or refuses one the record can't keep as written. */
export function checkReason(reason: string): Outcome<string, ReasonMalformed> {
  const isKept =
    reason.trim() !== "" &&
    !/\p{Surrogate}/u.test(reason) &&
    // A character is a code point, of two units at most: longer text is refused before its characters are counted.
    reason.length <= BAR_REASON_MAX * 2 &&
    [...reason].length <= BAR_REASON_MAX;
  return isKept ? { ok: true, value: reason } : { ok: false, code: "reason_malformed" };
}
