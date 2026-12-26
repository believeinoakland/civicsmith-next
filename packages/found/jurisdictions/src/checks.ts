// The small readings every part of the package shares: the shapes of ids, dates, times, zones, locales and bases, and
// the keys that group entries for one value per key.

/** Profile data as the validator and the merge walk it. The validator checks each read before it relies on it, and the
 *  merge walks only what the validator passed. */
// biome-ignore lint/suspicious/noExplicitAny: a profile's many sections share no type, and the validator is what tells their shape
export type Raw = any;

export const idRe = /^[a-z0-9][a-z0-9-]*$/;
export const kindRe = /^[a-z][a-z0-9_]*$/;
export const hex64Re = /^[0-9a-f]{64}$/i;
const dateRe = /^(\d{4})-(\d{2})-(\d{2})$/;
export const templateIdRe = /^TPL-[a-z0-9][a-z0-9-]*$/;
const hhmmRe = /^([01]\d|2[0-3]):([0-5]\d)$/;
const mmddRe = /^(\d{2})-(\d{2})$/;
/** An instant: a date, a time, and an offset or `Z`. */
const instantRe =
  /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
/** A local date-time with no zone, read in the profile's own zone. */
const localDtRe = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
/** An IANA zone name, `Area/Location` (possibly deeper) or `UTC`. */
const tzRe = /^(?:UTC|[A-Z][A-Za-z_-]*(?:\/[A-Za-z0-9_+-]+)+)$/;

// A basis is a dated reading of its source, `YYYY-MM-DD <citation or address>`, or the canon entry recording the ruling
// it rests on, `entry <key>`; several are joined by "; ". `UNMEASURED` and `NOT_YET_REREAD` each stand alone.
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
const readingRef = /^(\d{4}-\d{2}-\d{2}) (\S[^;]*)$/;
export const rulingRef = /^entry [0-9a-hjkmnp-tv-z]{6}$/;
/** The basis of a shipped fact whose source has not been read again since it was shipped. */
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
export const notYetReread = "NOT_YET_REREAD" as const;
export const basisParts = (b: string): string[] => b.split(";").map((x) => x.trim());
/** Whether one part of a basis is a dated reading on a real calendar date. */
export const isReading = (part: string): boolean => {
  const m = readingRef.exec(part);
  return !!m && isDate(m[1]);
};

export const isObj = (v: unknown): v is Record<string, Raw> => v !== null && typeof v === "object" && !Array.isArray(v);
export const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
export const isPosInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;
export const own = (o: object, k: string): boolean => Object.hasOwn(o, k);
export const oneOf = (list: readonly unknown[], v: unknown): boolean => list.includes(v);
export const isYear = (v: unknown): v is number =>
  Number.isInteger(v) && (v as number) >= 1000 && (v as number) <= 9999;

/** Whether `v` is a real calendar date written `YYYY-MM-DD`. */
export function isDate(v: unknown): v is string {
  const m = typeof v === "string" ? dateRe.exec(v) : null;
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  return days !== undefined && d >= 1 && d <= days;
}

/** Whether `v` is an IANA zone name the runtime's zone database knows. `Intl` reads no clock. */
export function isTimeZone(v: unknown): v is string {
  if (typeof v !== "string" || !tzRe.test(v)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return true;
  } catch {
    return false;
  }
}

/** The epoch milliseconds of an instant written with its offset, or null. Reads no clock. */
export function instant(v: unknown): number | null {
  const m = typeof v === "string" ? instantRe.exec(v) : null;
  if (!m || !isDate(m[1])) return null;
  const t = Date.parse(v as string);
  return Number.isNaN(t) ? null : t;
}

export const isLocalDateTime = (v: unknown): boolean => {
  const m = typeof v === "string" ? localDtRe.exec(v) : null;
  return !!m && isDate(m[1]);
};

/** A month and day `MM-DD` that some year has. */
export const isMonthDay = (v: unknown): boolean => {
  const m = typeof v === "string" ? mmddRe.exec(v) : null;
  return !!m && isDate(`2000-${m[1]}-${m[2]}`);
};

/** Minutes since midnight of an `HH:MM`, or null. */
export function minutes(v: unknown): number | null {
  const m = typeof v === "string" ? hhmmRe.exec(v) : null;
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** Whether `v` is one well-formed BCP 47 language tag. Never throws. */
export function isLocale(v: unknown): v is string {
  try {
    if (!isStr(v) || /\s|,/.test(v)) return false;
    return Intl.getCanonicalLocales(v).length === 1;
  } catch {
    return false;
  }
}

/** A locale's canonical form, so `es-mx` and `es-MX` name one language. */
export const localeKey = (v: unknown): string => {
  try {
    return Intl.getCanonicalLocales(v as string)[0] ?? String(v);
  } catch {
    return String(v);
  }
};

/** Whether `b` is a basis a profile may carry; `TEST` only in a test profile. */
export function basisValid(b: unknown, test = false): boolean {
  if (typeof b !== "string") return false;
  if (b === "UNMEASURED" || b === notYetReread) return true;
  if (b === "TEST") return test;
  return basisParts(b).every((p) => isReading(p) || rulingRef.test(p));
}

/** A pattern `{re, flags?}` compiled, or null when it is not one. */
export function compile(p: unknown): RegExp | null {
  if (!isObj(p) || typeof p.re !== "string") return null;
  for (const k of Object.keys(p)) if (k !== "re" && k !== "flags") return null;
  const flags: unknown = own(p, "flags") ? p.flags : "";
  if (typeof flags !== "string" || !/^[iu]*$/.test(flags) || new Set(flags).size !== flags.length) return null;
  try {
    return new RegExp(p.re, flags);
  } catch {
    return null;
  }
}

// An alternation with the empty string matches "" and so reports every group the pattern has.
const emptyMatch = (re: RegExp): RegExpExecArray => new RegExp(`${re.source}|`, re.flags).exec("") as RegExpExecArray;
export const groupCount = (re: RegExp): number => emptyMatch(re).length - 1;
export const groupNames = (re: RegExp): string[] => Object.keys(emptyMatch(re).groups ?? {});

/** Whether a language's word reads alike in any reader's pattern, with the flag `u` or without: it compiles both ways,
 *  names no group and refers back to none, holds nothing that means another thing in one of the two, and wherever it
 *  fits takes a character at least. */
export function readsAlike(re: string): boolean {
  const plain = compile({ re });
  if (plain === null || compile({ re, flags: "u" }) === null || groupNames(plain).length > 0) return false;
  // `\1` refers back; without `u`, `\p{L}` and `\u{61}` are other letters, and a surrogate stands alone.
  const escapes = re.match(/\\(?:u(?:\{|d[89a-f])|[^])/gi) ?? [];
  if (escapes.some((one) => /^\\(?:[1-9p]|u.)/i.test(one))) return false;
  // A character past U+FFFF is two without `u`: in a class either of them would fit, and a count would be the second's.
  if (/\[[^\]]*[\ud800-\udfff]|[\udc00-\udfff][*+?{]/.test(re.replace(/\\[^]/g, "_"))) return false;
  // With all that only looks taken as met, what still fits nothing at all would fit between any two characters.
  const taking = re.replace(/\\[^]|\[(?:\\[^]|[^\]\\])*\]|\(\?<?[=!]|[\^$]/g, (one) =>
    /^(?:\\b|\^|\$)$/i.test(one) ? "(?:)" : one.startsWith("(") ? "(?:|" : one,
  );
  return !new RegExp(`^(?:${taking})$`).test("");
}

/** A value read in a form: cleaned, matched against the form's pattern, and rebuilt from the normal form's parts. */
export function applyForm(form: Raw, raw: unknown, prefixes: readonly unknown[] = []): string | null {
  const re = compile(form.pattern);
  if (!re) return null;
  let v = String(raw == null ? "" : raw).trim();
  const c: Raw = isObj(form.clean) ? form.clean : {};
  for (const p of [...prefixes, ...(Array.isArray(c.strip) ? c.strip : [])]) {
    const r = compile(p);
    if (r) v = v.replace(new RegExp(`^(?:${r.source})`, r.flags), "");
  }
  if (c.spaces === "remove") v = v.replace(/\s+/g, "");
  else v = v.replace(/\s+/g, " ").trim();
  if (c.upper === true) v = v.toUpperCase();
  if (!v) return null;
  const m = re.exec(v);
  if (!m) return null;
  let out = "";
  for (const part of form.normal) {
    if (typeof part === "string") {
      out += part;
      continue;
    }
    let g: string = m[part.group] ?? (own(part, "default") ? part.default : "");
    if (part.unpad) g = g.replace(/^0+(?=.)/, "");
    if (part.upper) g = g.toUpperCase();
    out += g;
  }
  return out;
}

/** A member-type entry's key: its type and the body it is for ("" for every body). */
export const memberTypeKey = (e: unknown): string =>
  `${isObj(e) ? String(e.member_type) : ""}\u0000${isObj(e) && typeof e.organisation === "string" ? e.organisation : ""}`;

/** An office a holiday entry names, as a key: a counterparty's role or a kind's venue. */
export function officeKey(o: unknown): string {
  if (typeof o === "string") return `role:${o}`;
  if (isObj(o) && typeof o.venue === "string") return `venue:${o.venue}`;
  return `?:${JSON.stringify(o)}`;
}

/** The closure list a holiday entry belongs to ("" for the office calendar). */
export const listKey = (h: unknown): string => (isObj(h) && typeof h.list === "string" ? h.list : "");

/** The key of an `offices` list: its offices in no order ("" for every office). */
export const officesKey = (offices: unknown): string =>
  Array.isArray(offices) ? [...new Set(offices.map(officeKey))].sort().join("\u0001") : "";

/** Whether two of the laws whose levels are given bind no body in common. */
export const apart = (laws: readonly Raw[]): boolean =>
  laws.some((one, i) => laws.slice(i + 1).some((other) => !one.some((level: Raw) => other.includes(level))));
