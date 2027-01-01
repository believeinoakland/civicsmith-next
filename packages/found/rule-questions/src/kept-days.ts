// For which days a keeper's writing says that something wasn't done (rule: silence). Each word of time in it must be a part
// of one of the few forms below, whose meaning is settled. A word of time that is in none isn't a known word
// (`known.ts`, "kept"), and forms that stand together otherwise than is told here leave the days untold: a writing passed
// over costs one question, and one that counted for more than it says would state a falsehood about an office.
import type { Day, QuestionRead } from "../contract.ts";
import { before, nextDay, reach } from "./days.ts";
import { type Stretch, THING } from "./known.ts";

/** A day as a sentence gives it; `null` for one that can't be told. */
type DayThere = Stretch & { readonly value: Day | null };
/** The days from one to another, both taken in; "" for every day before, and for a day that the writing doesn't bear. */
type Days = { readonly from: Day | ""; readonly to: Day | "" };
/** A form found: days that it bounds (`as_of` and `bound`) or holds (`span`), one day or hour alone (`one`), the day that the
 *  writing bears (`own`), or days that can't be told. */
type Form = Stretch & Days & { readonly is: "as_of" | "bound" | "span" | "one" | "own" | "untold" };

// Each day is held in the text by as many of these as it has letters, and what a form took by the others.
const [MARK, TAKEN] = ["\u{e000}", "\u{e001}"];
const WEEKDAY = "(?:mon|tues|wednes|thurs|fri|satur|sun)day";
const HOUR = String.raw`(?<![\p{L}\p{N}])\d{1,2}(?::\d\d)?\s*[ap]\.?m\.?(?![\p{L}\p{N}])(?:\s*\(?(?:[ECMPAH][SD]T|UTC|GMT)(?!\p{L})\)?)?`;
/** What follows a day, or words for one, that is no part of another thing's name: "by the 10 March 2026 resolution". */
const NO_NAME = String.raw`(?!\p{L}|${MARK}|\s+(?:${THING}|votes?|items?)(?!\p{L}))`;
const DAY = String.raw`(?:the\s+)?(?:${WEEKDAY}[,\s]\s*)?${MARK}+${NO_NAME}`;
/** A day, and an hour of it: what is said then doesn't hold for the whole of it. */
const WHEN = String.raw`(?:${HOUR},?\s+(?:on\s+)?)?${DAY}(?:[\s,;(–—-]*(?:at\s+)?${HOUR}\)?)?`;
/** The day that the writing bears. */
const ITS = String.raw`(?:(?:the\s+)?present(?:\s+(?:date|day|time))?|the\s+date\s+(?:of\s+this\s+(?:letter|certificate|answer)|hereof)|this\s+(?:date|day)|today)${NO_NAME}`;
const TO_DATE = String.raw`(?:up\s+)?to\s+(?:date|(?:the\s+)?present(?:\s+(?:date|day|time))?)${NO_NAME}`;
/** Words that lead to a last day: these take it in; "until", "to" and "before" don't, or may not. */
const TO = String.raw`(?:up\s+)?(?:to|until|till)`;
const THROUGH = String.raw`(?:up\s+)?through(?:\s+and\s+including)?|(?:${TO}|prior\s+to)\s+and\s+including`;
const BY = String.raw`by|on\s+(?:or|and)\s+(?:before|prior\s+to)|${THROUGH}`;
const INCLUSIVE = String.raw`,?\s*\(?(?:both\s+)?(?:(?:days|dates)\s+)?inclusive\)?(?!\p{L})`;
const PERIOD = String.raw`(?:for|during|in|within|over|throughout)\s+(?:the|this)\s+(?:time\s+)?period`;

const HAS_HOUR = new RegExp(HOUR, "iu");
const prior = (day: Day | ""): Day | "" => (day === "" ? "" : before(day, 1, "days"));

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
/** A day without its year, as the first of a span whose last has one: of that year, unless it would come after it. */
function ofYear(words: string, last: Day): Day | null {
  const m =
    /^(?:(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(\p{L}{3})\p{L}*\.?|(\p{L}{3})\p{L}*\.?\s+(\d{1,2})(?:st|nd|rd|th)?)$/iu.exec(
      words,
    );
  const month = MONTHS.indexOf((m?.[2] ?? m?.[3] ?? "").toLowerCase()) + 1;
  const day = `${last.slice(0, 4)}-${String(month).padStart(2, "0")}-${(m?.[1] ?? m?.[4] ?? "").padStart(2, "0")}`;
  const stands = month > 0 && !Number.isNaN(Date.parse(day)) && before(day, 0, "days") === day;
  return stands && day <= last ? day : null;
}

type Found = {
  readonly m: RegExpMatchArray;
  readonly days: readonly DayThere[];
  readonly text: string;
  readonly dated: Day | "";
};
const UNTOLD = { is: "untold", from: "", to: "" } as const;
/** The forms, each sought in what those before it left. */
const FORMS: readonly (readonly [RegExp, (found: Found) => Days & Pick<Form, "is">])[] = [
  // "From", "for the period" or "between" a day and another, or the writing's own. "From" takes its day in, "between"
  // neither of its two, and the last goes by the word that leads to it; "inclusive" takes in both.
  [
    new RegExp(
      String.raw`(?<!\p{L})(?:(?:${PERIOD}\s+)?(?:from(?:\s+and\s+including)?|(?<between>between)|(?<since>since))|${PERIOD}(?:\s+of)?)\s+${DAY},?\s*(?:(?<now>${TO_DATE})|(?:(?:(?<with>${THROUGH})|${TO}|(?<and>and))\s+|[-–—]\s*)(?:${WHEN}(?<both>${INCLUSIVE})?|${ITS}))`,
      "giu",
    ),
    ({ m, days: [one, other], text, dated }) => {
      const { between, since, now, with: through, and, both } = m.groups ?? {};
      const last = other ? other.value : dated;
      if (!one || last === null || (and !== undefined && between === undefined)) return UNTOLD;
      const first = one.value ?? (other ? ofYear(text.slice(one.start, one.end), last) : null);
      if (first === null) return UNTOLD;
      const isWhole = (now ?? through ?? both) !== undefined && !HAS_HOUR.test(m[0]);
      const isFrom = both !== undefined || (between ?? since) === undefined;
      return { is: "span", from: isFrom ? first : nextDay(first), to: isWhole ? last : prior(last) };
    },
  ],
  [
    new RegExp(String.raw`(?<!\p{L})since\s+${WHEN}`, "giu"),
    ({ days: [one], dated }) => (one?.value ? { is: "span", from: nextDay(one.value), to: dated } : UNTOLD),
  ],
  // "By" a day, "as of" it or "before" it, or the writing's own.
  [
    new RegExp(
      String.raw`(?<!\p{L})(?:(?<now>${TO_DATE})|(?:(?<with>${BY}|(?<asOf>as\s+of))|before|prior\s+to|${TO})\s+(?:(?:${ITS},?\s+)?${WHEN}|${ITS}))`,
      "giu",
    ),
    ({ m, days: [one], dated }) => {
      const last = one ? one.value : dated;
      if (last === null) return UNTOLD;
      const { now, with: through, asOf } = m.groups ?? {};
      const isWhole = (now ?? through) !== undefined && !HAS_HOUR.test(m[0]);
      return { is: (now ?? asOf) === undefined ? "bound" : "as_of", from: "", to: isWhole ? last : prior(last) };
    },
  ],
  // A day set apart at the end of a line, as a letter's own is; not one that a line's end alone parts from "on".
  [
    new RegExp(String.raw`(?<=(?:^|[,.;:()–—-])\s*)${DAY}(?=[).;]*[^\S\r\n]*(?:$|[\r\n]))`, "giu"),
    ({ days: [one], dated }) =>
      one?.value ? { is: one.value === dated ? "own" : "one", from: one.value, to: one.value } : UNTOLD,
  ],
  // Any other is that of a meeting, or tells of one hour.
  [
    new RegExp(String.raw`(?<!\p{L})(?:${WEEKDAY}[,\s]\s*)?${MARK}+|(?<!\p{L})${WEEKDAY}(?!\p{L})|${HOUR}`, "giu"),
    ({ m, days: [one] }) => (m[0].includes(MARK) && !one?.value ? UNTOLD : { is: "one", from: "", to: "" }),
  ],
];

/** Every form in a sentence, in its order; `dated` is the day that the writing bears. Nobody says what wasn't done by a day
 *  to come, so a day in figures alone that is read as later ("3/11/2026") may be meant the other way round. */
export function formsIn(text: string, found: readonly DayThere[], dated: Day | ""): readonly Form[] {
  const days = found.map((d) =>
    dated !== "" && d.value !== null && d.value > dated && /^\d{1,2}\D\d{1,2}\D/u.test(text.slice(d.start, d.end))
      ? { ...d, value: null }
      : d,
  );
  const put = (t: string, { start, end }: Stretch, by: string) =>
    t.slice(0, start) + by.repeat(end - start) + t.slice(end);
  let left = days.reduce((t, d) => put(t, d, MARK), text);
  const out: Form[] = [];
  for (const [form, read] of FORMS)
    for (const m of left.matchAll(form)) {
      const at = { start: m.index, end: m.index + m[0].length };
      const its = days.filter((d) => at.start <= d.start && d.end <= at.end);
      out.push({ ...at, ...read({ m, days: its, text, dated }) });
      left = put(left, at, TAKEN);
    }
  return out.sort((a, b) => a.start - b.start);
}

type Sentence = { readonly text: string; readonly days: readonly DayThere[] };
type Why = "other_day" | "day_unsettled";
type Lacks = NonNullable<QuestionRead["gave"][number]["lacks"]>;
/** The days of which a sentence says what it says: all to the writing's own where it has no form; else those of one
 *  bound, or of spans that nothing but "and", "or" or a comma parts, and none past a day that stands "as of". */
function daysSaid(text: string, forms: readonly Form[], dated: Day): readonly Days[] | Why {
  if (forms.some((f) => f.is === "untold")) return "day_unsettled";
  if (forms.some((f) => f.is === "one")) return "other_day";
  const limit = forms.reduce((day, f) => (f.is === "as_of" && f.to < day ? f.to : day), dated);
  const held = forms.filter((f) => f.is === "bound" || f.is === "span");
  const isJoined = held.every((f, i) => {
    const last = held[i - 1];
    if (!last) return true;
    return last.is === "span" && f.is === "span" && /^[\s,;]*(?:(?:and|or)\s+)?$/iu.test(text.slice(last.end, f.start));
  });
  if (!isJoined) return "day_unsettled";
  if (held.length === 0) return [{ from: "", to: limit }];
  return held.map(({ from, to }) => ({ from, to: to < limit ? to : limit }));
}

/** Whether the days of a writing can't be told, whichever are asked about. */
export const isUntold = (sentences: readonly Sentence[]): boolean =>
  sentences.some(({ text, days }) => formsIn(text, days, "").some((f) => f.is === "untold"));

/** The days that such a writing doesn't speak of, where it lacks them at one end alone: before its first or after its last. */
function lacking(said: readonly Days[], first: Day | null, last: Day): Lacks | undefined {
  const { from, to } = said.reduce((all, one) => ({
    from: one.from < all.from ? one.from : all.from,
    to: one.to > all.to ? one.to : all.to,
  }));
  if (to === "" || !reach(said, from, to)) return undefined;
  if (first === null ? from === "" : from <= first)
    return to < last && (first === null || nextDay(to) >= first)
      ? { from: nextDay(to), to: last, last: true }
      : undefined;
  return first !== null && from <= last && to >= last
    ? { from: first, to: prior(from) as Day, last: false }
    : undefined;
}

/** Whether a keeper's writing says for every day from the first looked at (`null` where that isn't known) to the last that
 *  the thing wasn't done. Sentences that say so (`says`) in the same words but for their days are taken together; others
 *  may speak of another act, so each must hold all the days; and a day in a sentence that doesn't say so itself may be of
 *  anything, as a contract's term. `lacks` are the days it surely doesn't speak of, where they are its first or its last. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function keptFor(
  sentences: readonly Sentence[],
  says: (sentence: string) => boolean,
  { dated, first, last }: { readonly dated: Day; readonly first: Day | null; readonly last: Day },
): { readonly is: "every_day" | "first_unknown" | Why; readonly lacks?: Lacks } {
  const alike = new Map<string, Days[]>();
  for (const { text, days } of sentences) {
    const forms = formsIn(text, days, dated).filter((f) => f.is !== "own");
    if (!says(text)) {
      if (forms.length > 0) return { is: "day_unsettled" };
      continue;
    }
    const said = daysSaid(text, forms, dated);
    if (typeof said === "string") return { is: said };
    const rest = forms.reduceRight((t, f) => `${t.slice(0, f.start)} ${t.slice(f.end)}`, text);
    const words = rest
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
    alike.set(words, [...(alike.get(words) ?? []), ...said]);
  }
  const all = [...alike.values()];
  const [only, ...more] = all;
  if (only === undefined) return { is: "day_unsettled" };
  if (all.every((of) => reach(of, first ?? "", last))) return { is: "every_day" };
  if (first === null && all.flat().some((d) => d.from !== "")) return { is: "first_unknown" };
  if (more.length > 0) return { is: "day_unsettled" };
  const lacks = lacking(only, first, last);
  return { is: "other_day", ...(lacks !== undefined && { lacks }) };
}
