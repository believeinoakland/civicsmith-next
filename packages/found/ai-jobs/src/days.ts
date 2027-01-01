// The days that are written in a text.

const MONTHS = "January February March April May June July August September October November December".split(" ");
export const MONTH = MONTHS.join("|");
const DAY = new RegExp(
  `\\b(?:(?<d1>\\d{1,2}) (?<m1>${MONTH}) (?<y1>\\d{4})|(?<m2>${MONTH}) (?<d2>\\d{1,2}), (?<y2>\\d{4})|(?<m3>\\d{1,2})/(?<d3>\\d{1,2})/(?<y3>\\d{4})|(?<y4>\\d{4})-(?<m4>\\d{2})-(?<d4>\\d{2}))\\b`,
  "g",
);
const written = (year: number, month: number, day: number): string | null => {
  const at = new Date(Date.UTC(year, month - 1, day));
  return at.getUTCMonth() === month - 1 && at.getUTCDate() === day ? at.toISOString().slice(0, 10) : null;
};
/** A day given as YYYY-MM-DD, in words that `daysIn` reads. */
export function dayInWords(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return `${date} ${MONTHS[(month ?? 0) - 1]} ${year}`;
}
/** The days written in a text, each as YYYY-MM-DD, with where it stands. A day with slashes is read month first. */
export function daysIn(text: string): readonly { readonly day: string; readonly from: number; readonly to: number }[] {
  return [...text.matchAll(DAY)].flatMap(({ index, 0: found, groups: g = {} }) => {
    const month = MONTHS.indexOf(g.m1 ?? g.m2 ?? "") + 1 || Number(g.m3 ?? g.m4);
    const day = written(Number(g.y1 ?? g.y2 ?? g.y3 ?? g.y4), month, Number(g.d1 ?? g.d2 ?? g.d3 ?? g.d4));
    return day === null ? [] : [{ day, from: index, to: index + found.length }];
  });
}

/** What is left of a month's name once the days that are read are taken out. "May" and "March" are words too, so that they count
 *  only beside a figure or behind a word such as "in". */
const OF_A_MONTH =
  /\b(?:jan(?:uary)?|feb(?:ruary)?|apr(?:il)?|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;
const MAY = "(?:May|MAY|Mar(?:ch)?|MAR(?:CH)?)";
const OF_MAY = new RegExp(
  `\\b${MAY}\\b[.,]?[ -]\\d|\\d(?:st|nd|rd|th)?(?: day)?(?: of)?[ -]${MAY}\\b|\\b(?:[Ii]n|of|[Bb]y|[Uu]ntil|[Ss]ince|[Dd]uring|[Tt]hrough|[Bb]efore|[Aa]fter|[Ee]arly|[Ll]ate|[Mm]id|[Ll]ast|[Nn]ext)[ -]${MAY}\\b`,
);
const IN_FIGURES =
  /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b|\b\d{4}[/.-]\d{1,2}[/.-]\d{1,2}\b|(?<![\d/])\d{1,2}\/\d{1,2}(?![\d/])/;
/** Whether a text may have a day or a month that `daysIn` doesn't read, as "June 30th", "JULY 15, 2051", "the end of May" or
 *  "6/30": then nobody can say how many days it has. */
export function hasUnreadDay(text: string): boolean {
  const rest = daysIn(text).reduceRight((left, { from, to }) => `${left.slice(0, from)}|${left.slice(to)}`, text);
  return [OF_A_MONTH, OF_MAY, IN_FIGURES].some((form) => form.test(rest));
}
