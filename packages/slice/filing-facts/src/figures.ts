// Whether a table with a column about people's race, sex, age or the like surely holds figures, and is no list of people:
// "Race / Stops" over three groups and their counts. It is asked only so that whoever approves a letter may say so, and
// what it can't tell is a list. So it goes by what it knows, of the heading and of what stands beneath, in English:
//
// | A column | Counts as | Where |
// |---|---|---|
// | told to be about people | groups | it tells nobody's name beside it, and no number stands beneath but in a band, as "18-24" or "65 and over": "34 yrs", "W/F/34" or a code may be one person's |
// | with a heading for groups, as "District", "Year" or "Reason" (`GROUPS`) | groups | beneath a year stand years, as "2023": "12" may be how long somebody served |
// | with a heading that counts, as "Stops", "Percent", "Number of drivers" or "2023" (`isCounting`) | figures | each cell is a number or a percentage, or says that there is none; they number neither the rows nor somebody's papers |
// | any other, as "Name", "Case no.", "Fine" or "Notes" | | the table is a list |
//
// The rows are then the groups' alone: each way of taking one of every column of groups stands once and none is left out, but
// for totals. Of a list of people nearly always two share a group, or a way is missing.
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
import type { PersonHeading } from "@civicsmith/found-jurisdictions";

/** The most rows of a table of figures. */
export const ROWS_MOST = 500;
const NUMBER = String.raw`[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`;
/** "120", "1,204", "45.5 %", "120 (45%)". */
const IS_NUMBER = new RegExp(String.raw`^${NUMBER}(?: ?%| ?\(${NUMBER} ?%\))?$`);
/** What stands where there is no number, or where a small one isn't given. */
const IS_NONE = /^(?:|[-–—*]|n\/?a|< ?\d+|(?:fewer|less) than (?:ten|\d+))$/i;
/** A band of ages, or several races together, as groups with a number in them are named. */
const IS_BAND =
  /^(?:ages? )?(?:\d{1,3} ?(?:[-–—]|to|through) ?\d{1,3}|(?:(?:under|over|below|above|up to|younger than|older than) |[<>≤≥]=? ?)\d{1,3}|\d{1,3} ?(?:\+|(?:and|or|&) (?:over|older|up|above|under|younger|below|more)))(?: (?:years?|yrs?)(?: old| of age)?| races)?$/i;
const IS_YEAR = /^(?:[fc]y ?)?(?:19|20)\d\d(?: ?[-–—/] ?(?:(?:19|20)\d\d|\d\d))?$/i;
/** What stands for a group that nobody named. */
const IS_NO_GROUP = /^(?:|[-–—*?]|n\/?a)$/;
const IS_TOTAL = /^(?:(?:grand |sub ?)?totals?|all|overall|all (?:races|groups|ages|years|districts)) ?:?$/i;

const GROUPS = new RegExp(
  `^(?:${[
    "(?:(?:council|police|patrol|school|city) )?(?:districts?|precincts?|beats?|zones?|areas?|divisions?|departments?|bureaus?|regions?|wards?|neighborhoods?|sectors?)",
    "(?:(?:fiscal|calendar) )?(?:years?|quarters?|months?)",
    "(?:reasons?|types?|outcomes?|results?)(?: (?:for|of) (?:the )?(?:stops?|search(?:es)?|arrests?|complaints?))?",
    "(?:stop|search|arrest|complaint) (?:reasons?|types?|outcomes?|results?)",
    "categor(?:y|ies)|dispositions?",
  ].join("|")})$`,
);
const COUNT_OF = /^(?:total )?(?:numbers?|no|nos|#) of /;
/** A word that says that numbers count, or that a year's stand beneath; or a word of many, "stops", and not "status". */
const COUNTS =
  /^(?:%|percent(?:age)?s?|pct|counts?|totals?|sum|rates?|ratio|share|average|avg|mean|median|population|people|children|men|women|(?:fy)?(?:19|20)\d\d|\p{L}{2,}[^siu\P{L}]s)$/u;
/** A word by which a number may be somebody's, or their papers', or a row's; or how long or how much it was for one person, money
 *  above all. */
const ONES =
  /^(?:ids?|nos?|nbrs?|nums?|numbers?|#|keys?|codes?|index|rows?|lines?|serials?|badges?|stars?|shields?|dockets?|files?|records?|accounts?|acct|licen[cs]es?|permits?|passports?|plates?|vins?|ssns?|sids?|dobs?|phones?|telephones?|cells?|mobiles?|fax|zips?|apns?|parcels?|references?|refs?|case|officers?|years?|months?|weeks?|days?|hours?|minutes?|seconds?|yrs?|hrs?|mins?|secs?|tags?|[$€£]|dollars?|pay|payroll|salar(?:y|ies)|wages?|earnings?|incomes?|benefits?|bonus(?:es)?|overtime|payments?|amounts?|balances?|fines?|fees?|costs?|rents?|pounds?|lbs|inches|miles|scores?|points?|grades?)$/;

const wordsOf = (heading: string): readonly string[] =>
  heading
    .normalize("NFKC")
    .replace(/(\p{Ll})(?=\p{Lu})/gu, "$1 ")
    .toLowerCase()
    .replace(/[#%$€£]/g, " $& ")
    .split(/[^\p{L}\p{N}#%$€£]+/u)
    .filter((one) => one !== "");
/** Whether a heading says that the numbers beneath it count, and nothing by which one could be a person's own. */
function isCounting(heading: string): boolean {
  const words = wordsOf(heading).join(" ");
  const counted = words.replace(COUNT_OF, "");
  const rest = counted.split(" ");
  return !rest.some((one) => ONES.test(one)) && (counted !== words || rest.some((one) => COUNTS.test(one)));
}
/** Whether numbers, in the order of the rows, number these, as 1, 2, 3; or are as long as each other and long, as the numbers
 *  of papers are. */
function areNumbers(cells: readonly string[]): boolean {
  const whole = cells.filter((one) => /^\d+$/.test(one));
  if (whole.length !== cells.filter((one) => !IS_NONE.test(one)).length) return false;
  const isRun = whole.length > 2 && whole.every((one, at) => at === 0 || Number(one) === Number(whole[at - 1]) + 1);
  const isLong = whole.length > 1 && whole.every((one) => one.length > 4 && one.length === whole[0]?.length);
  return isRun || isLong;
}

/** A column as it was read: its heading, what this says of people, and every cell, row by row, "" for an empty one; `null`
 *  where not all can be read. */
export type ColumnCells = {
  readonly heading: string;
  readonly says: PersonHeading | null;
  readonly cells: readonly string[] | null;
};
/** Whether these, all the columns of one table, surely hold figures by groups. */
export function areFigures(table: readonly ColumnCells[]): boolean {
  const read = table.map(({ cells, ...one }) => ({ ...one, cells: (cells ?? []).map((cell) => cell.trim()) }));
  const size = read[0]?.cells.length ?? 0;
  if (size > ROWS_MOST || read.some(({ cells }) => cells.length !== size)) return false;
  const isOfPeople = ({ says }: ColumnCells): boolean => says === "fact" || says === "both";
  const groups = read.filter((one) => isOfPeople(one) || GROUPS.test(wordsOf(one.heading).join(" ")));
  const figures = read.filter((one) => !groups.includes(one));
  // Which rows are the groups', by what stands in each.
  const rows = [...Array(size).keys()]
    .filter((at) => read.some(({ cells }) => cells[at] !== ""))
    .map((at) => ({ at, group: groups.map(({ cells }) => (cells[at] ?? "").toLowerCase()) }))
    .filter(({ group }) => !group.some((one) => IS_TOTAL.test(one)));
  const areGroups = groups.every((one, n) => {
    const isOfYears = !isOfPeople(one) && /\byears?\b/.test(wordsOf(one.heading).join(" "));
    const isGroup = (cell: string): boolean =>
      isOfPeople(one) ? !/\d/.test(cell) || IS_BAND.test(cell) : !isOfYears || IS_YEAR.test(cell);
    return (
      one.says !== "both" &&
      rows.map(({ group }) => group[n] ?? "").every((cell) => !IS_NO_GROUP.test(cell) && isGroup(cell))
    );
  });
  const areCounts = figures.every(
    ({ heading, cells }) =>
      isCounting(heading) &&
      cells.every((one) => IS_NUMBER.test(one) || IS_NONE.test(one)) &&
      !areNumbers(rows.map(({ at }) => cells[at] ?? "")),
  );
  if (!areGroups || !areCounts || !figures.some(({ cells }) => cells.some((one) => IS_NUMBER.test(one)))) return false;
  const many = groups.map((_, n) => new Set(rows.map(({ group }) => group[n])).size);
  const ways = many.reduce((all, one) => all * one, 1);
  const isSplit = new Set(rows.map(({ group }) => JSON.stringify(group))).size === rows.length && ways === rows.length;
  // One group alone may be one person.
  return isSplit && groups.some((one, n) => isOfPeople(one) && (many[n] ?? 0) > 1);
}
