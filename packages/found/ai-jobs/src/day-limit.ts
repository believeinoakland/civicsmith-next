// The time in days that a sentence of a rule sets.

import { inLine } from "@civicsmith/found-ai-exchange";

const SPELLED =
  "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function numberOf(words: string): number {
  if (/^\d+$/.test(words)) return Number(words);
  const [first = "", second = ""] = words.toLowerCase().split(/[- ]/);
  const ones = SPELLED.indexOf(second || first) + 1;
  return TENS.includes(first) ? (TENS.indexOf(first) + 2) * 10 + (second === "" ? 0 : ones) : ones;
}
const WORD = `(?:(?:${TENS.join("|")})(?:[- ](?:${SPELLED.slice(0, 9).join("|")}))?|${SPELLED.join("|")}|\\d+)`;
const LIMIT = new RegExp(
  `\\b(${WORD})(?: \\((\\d+)\\))?[- ](?:(business|working|calendar|consecutive) )?days?\\b`,
  "gi",
);
const CONDITION = "if|where|when|whenever|unless|until|provided|except";

const REST = "(?:saturday|sunday|weekend|holiday)s?";
/** What leaves some days out of a count, as "excluding Saturdays and holidays" does. */
const SKIPS = new RegExp(
  `\\b(?:exclu\\w*|except\\w*|other than|not (?:count|includ)\\w*|omit\\w*)\\b.{0,60}\\b${REST}\\b|` +
    `\\b${REST}\\b.{0,60}\\b(?:exclu\\w*|except\\w*|omitted|not (?:be )?(?:counted|included))\\b`,
  "i",
);
/** What says of days alone, and not of business days, which days they are. */
const MEANS =
  /(?<!\b(?:business|working|calendar) )\bdays?\b["'”’]*,? (?:(?:shall )?means?|(?:shall )?refers? to|are (?:to )?(?:business|working)|(?:are|shall be|must be) (?:computed|counted|calculated|read|construed))\b/i;
/** Whether a sentence says that days are counted otherwise than one by one, which may hold for each sentence that says "days"
 *  alone. */
export function countsOtherwise(sentence: string): boolean {
  const text = inLine(sentence);
  const isMeant = MEANS.test(text);
  return SKIPS.test(text)
    ? isMeant || /\b(?:comput|count|calculat|reckon)/i.test(text)
    : isMeant && /\b(?:business|working) days?\b/i.test(text);
}

export type DayLimit = {
  readonly days: number;
  readonly kind: "calendar" | "business";
  readonly isMost: boolean;
  /** Whether it is the time of the duty itself, and not of a condition of it. */
  readonly isDuty: boolean;
  /** Whether the sentence also has what may let the time go. */
  readonly isExcepted: boolean;
};
/** The one number of days that a rule's sentence sets, or `null` where it sets none or several, or where it can't be told how
 *  many they are, which days are counted, or whether they are the most or the least. Days with no word of their kind are
 *  calendar days. */
export function dayLimitIn(sentence: string): DayLimit | null {
  const text = inLine(sentence);
  const [one, other] = [...text.matchAll(LIMIT)];
  if (one === undefined || other !== undefined) return null;
  const [all, words = "", figure, kind = ""] = one;
  const [lead, after] = [text.slice(0, one.index), text.slice(one.index + all.length)];
  // "One hundred twenty days" and "1,000 days" aren't twenty, and none.
  if (figure === undefined && /(?:\bhundred(?: and)?[ -]|\d[.,])$/i.test(lead)) return null;
  const before = lead.slice(-40);
  // "Within ten days, excluding Sundays" is neither ten calendar days nor ten business days.
  if (!/business|working/i.test(kind) && SKIPS.test(text)) return null;
  // "No later than five days before the opening" is a notice of five days at the least.
  const isNotice =
    /\b(?:no|not) later than\s*$/i.test(before) && /^\s*(?:prior|before|ahead|in advance)\b/i.test(after);
  const isLeast =
    isNotice || /\b(?:at least|not less than|no less than|no fewer than|minimum of|more than)\s*$/i.test(before);
  const isMost =
    !isNotice &&
    /\b(?:within|no later than|not later than|not more than|no more than|up to|exceed(?:s|ing)?)(?: \w+){0,2}\s*$/i.test(
      before,
    );
  // "Whoever asks within seven days shall be given a pass": the time is the condition of a duty, and keeping it shows nothing
  // of whether the duty was met. It is the duty's own only behind its "shall", with no condition begun between the two.
  const isDuty = new RegExp(
    `\\b(?:shall|must|will|may not)\\b(?!.*\\b(?:${CONDITION}|who|whose|which|that)\\b)`,
    "i",
  ).test(lead);
  // "No hearing shall be held within ten days" asks for more than ten.
  const isDenied =
    /\b(?:not|no|never|nor|neither|cannot|\w+n['’]t)\b(?! (?:less|fewer|more|later) than\b| exceed)/i.test(lead);
  return isLeast === isMost
    ? null
    : {
        ...{ days: figure === undefined ? numberOf(words) : Number(figure), isMost, isDuty: isDuty && !isDenied },
        kind: /business|working/i.test(kind) ? "business" : "calendar",
        isExcepted:
          /\b(?:unless|except|provided)\b/i.test(lead) ||
          new RegExp(`\\b(?:${CONDITION}|but|extend(?:s|ed)?)\\b`, "i").test(after),
      };
}
/** Whether a sentence sets a time in days at all. */
export const setsDays = (sentence: string): boolean => inLine(sentence).search(LIMIT) >= 0;
