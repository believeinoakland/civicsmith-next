// Which tables with a column about people's race, sex or age surely hold figures by groups, and which may be lists of people.
import assert from "node:assert/strict";
import { test } from "node:test";
import { areFigures, type ColumnCells } from "../src/figures.ts";

/** A table written as its rows, the headings first. What a heading says of people is told beside, since the profile tells it. */
const table = (written: string, people: readonly string[] = ["Race"]): readonly ColumnCells[] => {
  const [headings = [], ...rows] = written.split("\n").map((row) => row.split("|").map((cell) => cell.trim()));
  return headings.map((heading, at) => ({
    heading,
    says: heading === "Name/Race" ? "both" : people.includes(heading) ? "fact" : null,
    cells: rows.map((row) => row[at] ?? ""),
  }));
};

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("a table holds figures where each group stands once, or once with each other group or year, over numbers that count", () => {
  for (const one of [
    "Race|Stops\nHispanic|120\nBlack|1,204\nWhite|40\nTotal|1,364",
    "Race|Number of drivers|% of stops\nHispanic|120|45.5%\nBlack|84|< 10",
    "Race|2022|2023\nHispanic|120 (60%)|130\nBlack|80 (40%)|-",
    "Race|Year|Stops\nHispanic|2022|120\nHispanic|2023|130\nBlack|2022|80\nBlack|2023|95\nTotal||425",
    "Race|District|Searches\nHispanic|North|12\nHispanic|South|31\nBlack|North|15\nBlack|South|14",
  ])
    assert.ok(areFigures(table(one)), one);
  const bands = "Race|Age|Stops\nHispanic|18-24|12\nHispanic|25+|30\nBlack|18-24|44\nBlack|25+|15";
  assert.ok(areFigures(table(bands, ["Race", "Age"])));
  const words = "Age|Stops\nUnder 18|12\n18 to 64 years|30\n65 and over|44";
  assert.ok(areFigures(table(words, ["Age"])));
  assert.ok(
    areFigures(table("Race|Fiscal year|Stops\nBlack|2022-23|44\nWhite|2022-23|15\n2 or more races|2022-23|19")),
  );
});

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("a table that may list people holds none: a group twice or missing, one alone, a name, a number of a paper, an age, or what isn't known", () => {
  for (const one of [
    "Race|Stops\nHispanic|120\nHispanic|80\nBlack|40",
    "Race|Stops\nHispanic|120",
    "Race|Stops\nHispanic|120\n|80",
    "Race|District|Stops\nHispanic|North|12\nBlack|South|15",
    "Race|Name|Stops\nHispanic|A. Diaz|2\nBlack|B. Cole|3",
    "Name/Race|Stops\nA. Diaz, H|2\nB. Cole, B|3",
    "Race|Case no.|Stops\nHispanic|2104|2\nBlack|2260|3",
    "Race|Badge number\nHispanic|210\nBlack|226",
    "Race|Fine\nHispanic|250\nBlack|100",
    "Race|Minutes stopped\nHispanic|25\nBlack|10",
    "Race|Stops\nHispanic|$250\nBlack|$100",
    "Race|Cases\nHispanic|210345\nBlack|210871",
    "Race|Lists\nHispanic|1\nBlack|2\nWhite|3",
    "Race|Total pay\nHispanic|52,310.20\nBlack|61,204.75",
    "Race|Total ($)\nHispanic|52,310\nBlack|61,204",
    "Race|Years|Complaints\nHispanic|12|2\nBlack|12|3",
    "Race\nHispanic\nBlack",
  ])
    assert.ok(!areFigures(table(one)), one);
  assert.ok(!areFigures(table("Race|Age|Stops\nHispanic|34|2\nBlack|27|4", ["Race", "Age"])), "ages");
  assert.ok(!areFigures(table("Race|Age|Stops\nBlack|34 yrs|2\nBlack|27 yrs|4", ["Race", "Age"])), "ages with a unit");
  assert.ok(!areFigures(table("R/S/A|Arrests\nW/F/34|2\nB/M/27|3", ["R/S/A"])), "a person's race, sex and age");
  const unread = table("Race|Stops\nHispanic|120\nBlack|80").map((one, at) =>
    at === 0 ? one : { ...one, cells: null },
  );
  assert.ok(!areFigures(unread), "what can't be read");
});
