// Every figure, date and number of a thing that stands in words or in what the record answered, each under one key, so
// that two are the same exactly where their keys are. A figure's key is its exact decimal with its unit or currency.

import { parseFigure } from "@civicsmith/found-calc";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { blanked, formed } from "./form.ts";

/** What was found: a figure; a date, by as much of it as is stated; what names a thing by a number, as a section's; or
 *  a telephone number or the number of a house in its street. */
export type Numbered = {
  readonly is: "figure" | "date" | "name" | "contact";
  readonly keys: readonly string[];
  readonly from: number;
  readonly to: number;
};

const MONTHS = "january february march april may june july august september october november december".split(" ");
const DAYS = "sunday monday tuesday wednesday thursday friday saturday".split(" ");
const MONTH =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const YEAR = "(1[5-9]\\d\\d|20\\d\\d|21\\d\\d)";

const UNIT_OF: ReadonlyMap<string, string> = new Map(
  (
    [
      ["days", "day days"],
      ["weeks", "week weeks"],
      ["months", "month months"],
      ["years", "year years yr yrs"],
      ["hours", "hour hours hr hrs"],
      ["minutes", "minute minutes"],
      ["seconds", "second seconds"],
      ["miles", "mile miles"],
      ["feet", "foot feet ft"],
      ["square feet", "square-feet square-foot sqft"],
      ["acres", "acre acres"],
      ["tons", "ton tons"],
      ["pounds", "pound pounds lbs"],
      ["gallons", "gallon gallons"],
      ["percent", "percent"],
      ["percentage points", "percentage-point percentage-points"],
      ["USD", "dollar dollars usd"],
      ["USD cents", "cent cents"],
      ["EUR", "euro euros eur"],
    ] as const
  ).flatMap(([unit, words]) => words.split(" ").map((word) => [word, unit] as const)),
);
const KIND_OF_DAY = "(business|working|calendar|court|school)";
const UNIT = new RegExp(
  `^\\)?[\\s-]*(?:${KIND_OF_DAY}[\\s-]+)?(square[\\s-]f(?:ee|oo)t|percentage[\\s-]points?|[a-z]+)\\b`,
  "iu",
);

const ONES =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const SCALES: ReadonlyMap<string, bigint> = new Map([
  ["hundred", 100n],
  ["thousand", 1_000n],
  ["million", 1_000_000n],
  ["billion", 1_000_000_000n],
  ["trillion", 1_000_000_000_000n],
]);
const SCALE_LETTERS: ReadonlyMap<string, string> = new Map([
  ["k", "thousand"],
  ["m", "million"],
  ["mm", "million"],
  ["b", "billion"],
  ["bn", "billion"],
]);
const NUMBER_WORD = [...ONES, ...TENS, ...SCALES.keys()].join("|");
/** Words that state a figure and spell none: each is borne out only by the same word. */
const SHARE =
  /\b(half|halves|twice|thrice|doubl(?:e|ed|es|ing)|tripl(?:e|ed|es|ing)|quadrupl(?:e|ed|es|ing)|dozens?|(?:hundreds|thousands|millions|billions)(?= of\b)|(?:thirds?|quarters?|fifths?|tenths?)(?= of\b)|tenfold|twofold|threefold)\b/giu;

/** Those that say which one of several, or how many without saying it whole. "Second," goes before what comes next. */
const ORDINALS = "third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth".split(" ");
const WHICH = new RegExp(
  `\\b(?:(?:a )?(couple|pair)|(?<=\\b(?:a|the|its|their|this|that|his|her|every) )(second|${ORDINALS.join("|")}))\\b(?! (?:party|parties)\\b)`,
  "giu",
);

const LABEL =
  "section|sections|sec\\.|§+|resolution|ordinance|measure|proposition|prop\\.|item|page|pages|p\\.|pp\\.|exhibit|article|chapter|title|part|rule|form|case|contract|agreement|amendment|district|room|suite|unit|paragraph|row|rows|line|lines|table|appendix|attachment|version|phase|step|bill|ab|sb|permit|invoice|order|fund|account|project|docket|file|policy|regulation|code|block|lot|ward|route|zone|division|department|no\\.|nos\\.|number|#";

function plain(decimal: string): string {
  const [, minus, whole = "", part = ""] = /^([+-]?)(\d*)\.?(\d*)$/u.exec(decimal) ?? [];
  const digits = `${whole.replace(/^0+(?=\d)/u, "") || "0"}${/[1-9]/u.test(part) ? `.${part.replace(/0+$/u, "")}` : ""}`;
  return minus === "-" && digits !== "0" ? `-${digits}` : digits;
}

/** A decimal a hundred times over, by moving its point, so that it stays exact however long it is. */
function hundredfold(decimal: string): string {
  const [whole = "", part = ""] = decimal.split(".");
  return `${whole}${part.slice(0, 2).padEnd(2, "0")}.${part.slice(2)}`;
}

const figureKey = (decimal: string, unit: string): string => `${plain(decimal)}|${unit}`;

/** The unit that follows a figure, and how much of the text it takes; none where the word there measures nothing. */
function unitAfter(text: string): { readonly unit: string; readonly length: number } | null {
  const m = UNIT.exec(text);
  if (m === null) return null;
  const unit = UNIT_OF.get((m[2] ?? "").toLowerCase().replace(/\s/gu, "-"));
  if (unit === undefined) return null;
  const kind = (m[1] ?? "").toLowerCase();
  if (kind !== "" && unit !== "days") return null;
  // A calendar day is a day; a working day and a business day are one thing.
  const said = kind === "" || kind === "calendar" ? unit : `${kind === "working" ? "business" : kind} ${unit}`;
  return { unit: said, length: m[0].length };
}

function spelledValue(words: readonly string[]): bigint {
  let total = 0n;
  let part = 0n;
  for (const word of words) {
    const scale = SCALES.get(word);
    if (scale === undefined) {
      const ten = TENS.indexOf(word);
      part += BigInt(ten >= 0 ? (ten + 2) * 10 : Math.max(0, ONES.indexOf(word)));
    } else if (scale === 100n) part = (part === 0n ? 1n : part) * 100n;
    else {
      total += (part === 0n ? 1n : part) * scale;
      part = 0n;
    }
  }
  return total + part;
}

const two = (n: string): string => n.padStart(2, "0");
function monthOf(word: string): string {
  const at = MONTHS.findIndex((month) => month.startsWith(word.toLowerCase().replace(".", "").slice(0, 3)));
  return two(String(at + 1));
}
/** A date's own key first, and then those of what it lies in, by which a month or a year alone is borne out. */
function dateKeys(year: string | null, month: string | null, day: string | null): string[] {
  const keys: string[] = [];
  if (year !== null && month !== null && day !== null) keys.push(`d:${year}-${month}-${two(day)}`);
  if (month !== null && day !== null) keys.push(`d:--${month}-${two(day)}`);
  if (year !== null && month !== null) keys.push(`d:${year}-${month}`);
  if (month !== null) keys.push(`d:--${month}`);
  if (year !== null) keys.push(`d:${year}`);
  if (year !== null && month !== null && day !== null) {
    const at = new Date(`${year}-${month}-${two(day)}T00:00:00Z`).getUTCDay();
    if (!Number.isNaN(at)) keys.push(`d:${DAYS[at]}`);
  }
  return keys;
}

type Reader = {
  readonly is: Numbered["is"];
  readonly like: RegExp;
  /** What the match gives; how much more of the text it takes; and what it is, where that isn't what the reader is for. */
  readonly keys: (
    m: RegExpExecArray,
    text: string,
  ) => { readonly keys: readonly string[]; readonly more?: number; readonly is?: Numbered["is"] } | null;
};

const READERS: readonly Reader[] = [
  {
    is: "contact",
    like: /(?<![\p{L}\p{N}])(?:\+?1[-. ])?\(?\d{3}\)?[-. ]{1,2}\d{3}[-. ]\d{4}(?![\p{L}\p{N}])/gu,
    keys: (m) => ({ keys: [`c:${m[0].replace(/\D/gu, "").slice(-10)}`] }),
  },
  {
    is: "contact",
    like: /(?<![\p{L}\p{N}.,$-])(\d{1,6})((?: [\p{Lu}][\p{L}.'-]*| \d+(?:st|nd|rd|th)){1,4}) (?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl|Plaza|Parkway|Pkwy|Terrace|Circle|Highway|Hwy)\b/gu,
    keys: (m) => ({ keys: [`c:${`${m[1]}${m[2]}`.toLowerCase()}`] }),
  },
  {
    is: "date",
    like: new RegExp(
      `(?<![\\p{L}\\p{N}-])${YEAR}-(0[1-9]|1[0-2])-([0-3]\\d)(?:t[\\d:.]+(?:z|[+-]\\d\\d:?\\d\\d)?)?(?![\\p{L}\\p{N}-])`,
      "giu",
    ),
    keys: (m) => ({ keys: dateKeys(m[1] ?? null, m[2] ?? null, m[3] ?? null) }),
  },
  {
    is: "date",
    like: new RegExp(`\\b${MONTH} (\\d{1,2})(?:st|nd|rd|th)?(?:,? ${YEAR})?(?![\\p{N}]|[.,]\\d)`, "giu"),
    keys: (m) => ({ keys: dateKeys(m[3] ?? null, monthOf(m[1] ?? ""), m[2] ?? null) }),
  },
  {
    is: "date",
    like: new RegExp(
      `(?<![\\p{L}\\p{N}.,$])(\\d{1,2})(?:st|nd|rd|th)? (?:of )?${MONTH}(?:,? ${YEAR})?(?![\\p{L}\\p{N}])`,
      "giu",
    ),
    keys: (m) => ({ keys: dateKeys(m[3] ?? null, monthOf(m[2] ?? ""), m[1] ?? null) }),
  },
  {
    is: "date",
    like: new RegExp(`\\b${MONTH},? (?:of )?${YEAR}(?![\\p{L}\\p{N}])`, "giu"),
    keys: (m) => ({ keys: dateKeys(m[2] ?? null, monthOf(m[1] ?? ""), null) }),
  },
  {
    is: "date",
    like: new RegExp(`(?<![\\p{L}\\p{N}/])(\\d{1,2})/(\\d{1,2})/${YEAR}(?![\\p{L}\\p{N}/])`, "gu"),
    keys: (m) => ({ keys: dateKeys(m[3] ?? null, two(m[1] ?? ""), m[2] ?? null) }),
  },
  {
    is: "date",
    like: new RegExp(`(?<![\\p{L}\\p{N}])(?:fy|fiscal year) ?${YEAR}(?![\\p{L}\\p{N}]|[-/]\\d)`, "giu"),
    keys: (m) => ({ keys: dateKeys(m[1] ?? null, null, null) }),
  },
  {
    is: "date",
    // A month alone; two of them are words as well, and are months where one is spoken of.
    like: /\b(?:(January|February|April|June|July|August|September|October|November|December)|(?<=\b(?:[Ii]n|[Ss]ince|[Bb]y|[Uu]ntil|[Oo]f|[Dd]uring|[Ll]ast|[Nn]ext|[Tt]his|[Ee]arly|[Ll]ate|[Mm]id|[Bb]efore|[Aa]fter|[Ff]rom|[Tt]o|[Aa]nd|[Tt]hat)[ -])(March|May))\b/gu,
    keys: (m) => ({ keys: [`d:--${monthOf(m[1] ?? m[2] ?? "")}`] }),
  },
  {
    is: "date",
    like: new RegExp(`\\b(${DAYS.join("|")})s?\\b`, "giu"),
    keys: (m) => ({ keys: [`d:${(m[1] ?? "").toLowerCase()}`] }),
  },
  {
    is: "name",
    like: new RegExp(
      `(?<![\\p{L}\\p{N}])(?:${LABEL}) ?(?:no\\.? ?|number |#)?(\\p{L}{0,3}-?\\d[\\p{L}\\p{N}]*(?:[-./]\\p{N}[\\p{L}\\p{N}]*)*)(?![\\p{L}\\p{N}%]|,\\d)`,
      "giu",
    ),
    // "Contract 540 days" states a length, and no contract's number.
    keys: (m, text) => {
      const after = text.slice(m.index + m[0].length);
      if (unitAfter(after) !== null || /^ ?(?:hundred|thousand|million|billion|trillion)\b/iu.test(after)) return null;
      // Where words stand on a page is no number of a thing: "page 1" bears out no "phase 1".
      const stands = /^(?:pages?|pp?\.|lines?|rows?)/iu.test(m[0]) ? "@" : "";
      return { keys: [`n:${stands}${(m[1] ?? "").toLowerCase()}`] };
    },
  },
  {
    is: "name",
    // A number joined to letters, or to other numbers: "2019-044", "C-12", "5.2.1", "3rd", "1990s", "3:30".
    like: /(?<![\p{L}\p{N}.,/$€£-])(?:\p{L}+-?\p{N}[\p{L}\p{N}]*(?:[-./]\p{N}[\p{L}\p{N}]*)*|\p{N}+(?:st|nd|rd|th|s)|\p{N}+[ac-jln-z]\p{L}*|\p{N}{1,2}:\p{N}{2}|\p{N}+(?:[-/]\p{N}[\p{L}\p{N}]*)+|\p{N}+(?:\.\p{N}+){2,})(?![\p{L}\p{N}]|[.,/-]\p{N}|%)/giu,
    keys: (m, text) => {
      const after = text.slice(m.index + m[0].length);
      if (
        /^\d+-\d+$/u.test(m[0]) &&
        (unitAfter(after) !== null || /^ ?(?:hundred|thousand|million|billion|trillion)\b/iu.test(after))
      )
        return null;
      return { keys: [`n:${m[0].toLowerCase()}`] };
    },
  },
  {
    is: "figure",
    like: /(?<![\p{L}\p{N}]|\p{N}[.,])(-|\()? ?(?:(usd|eur|gbp) ?|(?:us)?(\p{Sc}) ?)?(-)?(\p{N}{1,3}(?:,\p{N}{3})+(?:\.\p{N}+)?|\p{N}+(?:\.\p{N}+)?|\.\p{N}+)(?: ?(?:-|to|and) ?(?:usd ?|(?:us)?\p{Sc})?(\p{N}{1,3}(?:,\p{N}{3})+(?:\.\p{N}+)?|\p{N}+(?:\.\p{N}+)?)(?= ?(?:hundred|thousand|million|billion|trillion|days?|weeks?|months?|years?|hours?|percent|%)))?(?: ?(hundred|thousand|million|billion|trillion)\b|(k|m|b|bn|mm)(?![\p{L}\p{N}]))?( ?%)?/giu,
    keys: (m, text) => {
      const [all, before, code, sign, inner, first = "", second, word, letter, share] = m;
      const scale = word ?? SCALE_LETTERS.get((letter ?? "").toLowerCase());
      const after = text.slice(m.index + all.length);
      const measured = share === undefined ? unitAfter(after) : null;
      // "The 2019 minutes" are a meeting's.
      const unit = measured?.unit === "minutes" && new RegExp(`^${YEAR}$`, "u").test(first) ? null : measured;
      const money = sign === undefined ? code?.toUpperCase() : undefined;
      // A bracket makes a figure negative only where it closes on it, and a year or a list's number in one is neither.
      const bracketed = before === "(" && after.startsWith(")") && (sign !== undefined || first.includes(","));
      const minus = inner === "-" || bracketed || (before === "-" && /^$|[\s(]$/u.test(text.slice(0, m.index)));
      const keyOf = (digits: string): string | null => {
        const read = parseFigure(
          `${sign ?? ""}${digits}${scale === undefined || scale === "hundred" ? "" : ` ${scale}`}`,
        );
        if (!read.ok || !("value" in read)) return null;
        const value = scale === "hundred" ? hundredfold(read.value) : read.value;
        const of = share !== undefined ? "percent" : (read.currency ?? money ?? unit?.unit ?? "");
        return figureKey(`${minus ? "-" : ""}${value}`, of);
      };
      const more = unit?.length ?? 0;
      if (
        second === undefined &&
        scale === undefined &&
        unit === null &&
        share === undefined &&
        sign === undefined &&
        money === undefined &&
        !minus &&
        new RegExp(`^${YEAR}$`, "u").test(first)
      ) {
        return { is: "date", keys: [`d:${first}`] };
      }
      const keys = [first, ...(second === undefined ? [] : [second])].map(keyOf);
      return { keys: keys.map((key, n) => key ?? `?:${n === 0 ? first : second}`), more };
    },
  },
  {
    is: "figure",
    like: new RegExp(
      `(?<![\\p{L}\\p{N}-])(?:a (?=(?:hundred|thousand|million|billion|trillion)\\b))?(?:${NUMBER_WORD})(?:(?:-| |(?<=hundred|thousand|million|billion|trillion) and )(?:${NUMBER_WORD}))*(?![\\p{L}\\p{N}])`,
      "giu",
    ),
    keys: (m, text) => {
      const words = m[0]
        .toLowerCase()
        .split(/[\s-]+/u)
        .filter((word) => word !== "a" && word !== "and");
      const unit = unitAfter(text.slice(m.index + m[0].length));
      // "One" by itself stands for a thing said before more often than it counts anything.
      if (words.length === 1 && words[0] === "one" && unit === null) return null;
      return { keys: [figureKey(spelledValue(words).toString(), unit?.unit ?? "")], more: unit?.length ?? 0 };
    },
  },
  { is: "figure", like: SHARE, keys: (m) => ({ keys: [`w:${m[0].toLowerCase()}`] }) },
  {
    is: "figure",
    like: WHICH,
    keys: (m) => ({ keys: [`w:${(m[1] ?? m[2] ?? "").toLowerCase()}`] }),
  },
];

/** Takes a text in the one form, and returns every figure, date and number in it, in order and apart. Of a figure all
 *  its keys must be borne out, as both ends of a range; of anything else the first is its own. */
export function numbersIn(text: string): readonly Numbered[] {
  const found: Numbered[] = [];
  let left = text;
  for (const { is, like, keys } of READERS) {
    // What one reader took is blanked, so that no other reads a part of it.
    const taken: Numbered[] = [];
    for (const m of left.matchAll(like)) {
      const read = keys(m, left);
      if (read === null) continue;
      // The space before a number is no part of it, so that a sentence may begin with one.
      const from = m.index + m[0].search(/\S/u);
      taken.push({ is: read.is ?? is, keys: read.keys, from, to: m.index + m[0].length + (read.more ?? 0) });
    }
    left = blanked(left, taken, "\u0000");
    found.push(...taken);
  }
  return found.sort((a, b) => a.from - b.from);
}

const DECIMAL = /^[+-]?\d+(?:\.\d+)?$/u;

/** The unit that a field's own name says its number is in: `days`, `businessDays`. */
function unitOfField(name: string): string | null {
  const words = name
    .replace(/([a-z0-9])([A-Z])/gu, "$1 $2")
    .replace(/_/gu, " ")
    .toLowerCase()
    .split(" ");
  return unitAfter(` ${words.slice(-2).join(" ")}`)?.unit ?? unitAfter(` ${words.at(-1)}`)?.unit ?? null;
}

/** Every key that a thing the record answered gives: of its own figures, each with the unit or currency that stands
 *  beside it, and of the words in it. */
export function keysOf(value: JsonValue): Set<string> {
  const keys = new Set<string>();
  const waiting: { readonly value: JsonValue; readonly name: string; readonly unit: string | null }[] = [
    { value, name: "", unit: null },
  ];
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { value: at, name, unit } = next;
    if (typeof at === "number" || (typeof at === "string" && DECIMAL.test(at))) {
      const text = String(at);
      if (!DECIMAL.test(text)) continue;
      const byName = unitOfField(name);
      const known = unit === null ? null : (unitAfter(` ${unit}`)?.unit ?? (/^[A-Z]{3}$/u.test(unit) ? unit : null));
      if (byName !== null) keys.add(figureKey(text, byName));
      // A number that isn't written as a figure is a count, whatever the currency beside it.
      else if (known !== null && typeof at === "string") keys.add(figureKey(text, known));
      else keys.add(figureKey(text, ""));
      if (/^\d{1,9}$/u.test(text)) keys.add(`n:${text}`);
      if (new RegExp(`^${YEAR}$`, "u").test(text) && unit === null) keys.add(`d:${text}`);
    } else if (typeof at === "string") for (const key of keysInWords(at)) keys.add(key);
    else if (Array.isArray(at)) for (const item of at) waiting.push({ value: item, name, unit });
    else if (at !== null && typeof at === "object") {
      const of = at as { readonly [key: string]: JsonValue };
      const beside =
        typeof of["currency"] === "string" ? of["currency"] : typeof of["unit"] === "string" ? of["unit"] : null;
      const negative = of["sign"] === "-" && typeof of["value"] === "string" && DECIMAL.test(of["value"]);
      for (const [key, item] of Object.entries(of)) {
        waiting.push({ value: negative && key === "value" ? `-${item}` : item, name: key, unit: beside });
      }
    }
  }
  return keys;
}

/** Every key that words give, with those of what a date lies in. */
export function keysInWords(words: string): Set<string> {
  const text = formed(words).text;
  const keys = new Set<string>();
  for (const { is, keys: of } of numbersIn(text)) {
    for (const key of of) keys.add(key);
    if (is === "name") {
      const [key = ""] = of;
      const whole = /^n:(\d+(?:\.\d+)*)/u.exec(key);
      if (whole !== null) keys.add(`n:${whole[1]}`);
    }
  }
  // A thing's number is written beside any word, so every number that stands alone may be one.
  for (const m of text.matchAll(/(?<![\p{L}\p{N}])\p{L}{0,3}-?\d[\p{L}\p{N}]*(?:[-./]\p{N}[\p{L}\p{N}]*)*/giu)) {
    keys.add(`n:${m[0].toLowerCase()}`);
  }
  return keys;
}
