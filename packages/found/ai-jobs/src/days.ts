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
/** The days written in a text, each as YYYY-MM-DD, with where it stands. A day with slashes is read month first. */
export function daysIn(text: string): readonly { readonly day: string; readonly from: number; readonly to: number }[] {
  return [...text.matchAll(DAY)].flatMap(({ index, 0: found, groups: g = {} }) => {
    const month = MONTHS.indexOf(g.m1 ?? g.m2 ?? "") + 1 || Number(g.m3 ?? g.m4);
    const day = written(Number(g.y1 ?? g.y2 ?? g.y3 ?? g.y4), month, Number(g.d1 ?? g.d2 ?? g.d3 ?? g.d4));
    return day === null ? [] : [{ day, from: index, to: index + found.length }];
  });
}
