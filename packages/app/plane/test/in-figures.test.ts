// What a text is told to have of a figure of money: its amount in each form in which a source may print one, its year or
// its day; and what is told where that isn't sure, since a true figure of a government is never to read as doubted.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import { combine, type ProfileId, type View } from "@civicsmith/found-jurisdictions";
import type { AccountingPeriod } from "@civicsmith/substrate-money";
import { foundOf, givesAmount, givesPeriod } from "../src/in-figures.ts";

const made = combine(["test-port-ellery" as ProfileId]);
assert.ok(made.ok);
const view: View = made.view;
const read = (...pieces: readonly string[]) => ({ pieces, isWhole: true });
const typed = (text: string): Figure => {
  const figure = parseFigure(text);
  assert.ok(figure.ok, text);
  return figure;
};
type Row = readonly [pieces: readonly string[], typed: string, why?: string];
const told = (rows: readonly Row[], found: boolean | null): void => {
  for (const [pieces, figure, why] of rows)
    assert.equal(givesAmount(read(...pieces), typed(figure), view), found, why ?? `${pieces.join(" | ")} of ${figure}`);
};

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zmnmcn — Every amount keeps the figure as the source printed it
test("an amount is found in each form in which a source prints it", () => {
  told(
    [
      [["Harbour fair 9000"], "£9,000"],
      [["Harbour fair", "9,000"], "£9,000"],
      [["9000.00"], "£9,000"],
      [["£9k"], "£9,000"],
      [["9 thousand"], "£9,000"],
      [["GBP 9,000"], "£9,000"],
      [["9,000 GBP"], "£9,000"],
      [["The grant is £9,000."], "£9,000"],
      [["9,000¹"], "£9,000", "a note's number, raised"],
      [["nine thousand dollars"], "$9,000"],
      [["US$9,000"], "$9,000"],
      [["Salaries 412,350 428,900 4.0%"], "£428,900"],
      [["(9,000)"], "-£9,000"],
      [["£10,000-£12,000"], "£10,000-£12,000"],
      [["£10,000-£12,000"], "£10,000"],
      [["£10-12 million"], "£10-12 million"],
    ],
    true,
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an amount is told to be missing only where every number there was read and none may be it", () => {
  told(
    [
      [["Harbour fair 9000"], "£90,000", "the walk's own"],
      [["Salaries 412,350 428,900 4.0%"], "£482,900"],
      [["£10,000-£12,000"], "£11,000"],
      [["£10,000-£12,000"], "£10,000-£13,000"],
      [["4,187,342"], "£4.3 million"],
      [["Fees 1,250", "2,750"], "£4,000", "a sum that a member added up"],
    ],
    false,
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an amount that may stand there in a way that isn't sure can't be told", () => {
  told(
    [
      [["Transfers 9"], "£9,000", "in thousands, said elsewhere"],
      [["in thousands", "Transfers 9"], "£9,000"],
      [["£000 9"], "£9,000"],
      [["9 000"], "£9,000"],
      [["9'000"], "£9,000"],
      [["9.000,00"], "£9,000"],
      [["9,0001"], "£9,000"],
      [["9,0", "00"], "£9,000"],
      [["Total 1,250", "000"], "£1,250,000"],
      [["4,187,342"], "£4.2 million"],
      [["4 187 342"], "£4.2 million"],
      [["4,187,342a, 12"], "£4.2 million", "a note's letter, glued on"],
      [["Transfers 1 500, page 3"], "£1,500,000", "in thousands, parted by a space"],
      [["1,5 Mio., Seite 3"], "£1,500,000", "a comma before the part of one"],
      [["(9,000)"], "£9,000"],
      [["-9,000"], "£9,000"],
      [["9,000"], "-£9,000"],
      [["€9,000"], "£9,000"],
      [["nine thousand pounds, for 3 clubs"], "£9,000", "the place holds no name of its currency"],
      [["Twelve pounds, for 3 clubs"], "£12"],
      [["9½ 12"], "£9,500", "a half that is one sign"],
      [["Harbour fair"], "£9,000", "a row's label alone"],
      [["Harbour fair, 2026-27"], "£9,000"],
      [["GL 101-4010-522 Harbour fair"], "£9,000", "parts of an identifier"],
      [["Approved 5 March, to be paid within 30 days"], "£9,000"],
      [["Stamps 95p, 300 of them"], "£0.95", "a part of one in its own unit"],
      [["1.5E+06 300"], "£1,500,000", "as a workbook may write it out"],
      [["3/4 of the whole, 300"], "£0.75"],
      [["GL 101-4010, 300"], "£4,010", "two parts of an identifier are no range"],
      [["14 The sum asked is ninety"], "£9,000", "the number of a line"],
      [["Zuschuss für den Hafen im Jahr zur Feier des Hafens 8000"], "£9,000", "another language"],
    ],
    null,
  );
  const scanned = { pieces: ["Harbour fair 9000"], isWhole: false };
  assert.equal(givesAmount(scanned, typed("£90,000"), view), null, "a machine read it");
  assert.equal(givesAmount(scanned, typed("£9,000"), view), true);
});

const zone = "America/Halifax";
const yearOf = (label: string, from: number): AccountingPeriod => ({
  period: { value: `${from}-04-01/${from + 1}-03-31`, precision: "edtf", zone },
  fiscal: { label, body: null },
});
const dayOf = (value: string): AccountingPeriod => ({ period: { value, precision: "day", zone }, fiscal: null });
const unplaced = (label: string): AccountingPeriod => ({
  period: null,
  fiscal: { label, body: null },
  undetermined: { why: "body_year_unstated", years: [] },
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
test("a year is told to be another only where the words name one surely, and a day where they give one", () => {
  const own = yearOf("2026-27", 2026);
  const quarter: AccountingPeriod = {
    period: { value: "2026-10-01/2026-12-31", precision: "edtf", zone },
    fiscal: null,
  };
  const rows: readonly (readonly [pieces: readonly string[], period: AccountingPeriod, found: boolean | null])[] = [
    [["Year 2026-27"], yearOf("2031-32", 2031), false],
    [["Year 2026-27"], unplaced("2031-32"), false],
    [["Harbour fair", "FY2024-25", "9000"], own, false],
    [["Harbour fair", "2024-25", "9000"], own, null],
    [["Years 2025-26 to 2028-29"], own, null],
    [["FY24-25"], own, false],
    [["2025-26 actual, 2026-27 budget"], own, true],
    [["Budget 2026/2027"], own, true],
    [["FY26-27"], own, true],
    [["1 April 2026 to 31 March 2027"], own, true],
    [["Resolution 2024-25"], own, null],
    [["Year 2024-25, revised FY27"], own, null],
    [["Year 2011/12"], own, null],
    [["Plan 2025-28, year 2024-25"], own, null],
    [["Approved in 2025"], own, null],
    [["FY2027"], own, null],
    [["Year 2026-27"], unplaced("the coming year"), null],
    [["Year 2024-25"], quarter, null],
    [["Paid 4 September 2026 £9,000"], dayOf("2026-09-04"), true],
    [["Paid 4 September 2026 £9,000"], dayOf("2026-11-27"), false],
    [["Paid £9,000"], dayOf("2026-11-27"), null],
  ];
  for (const [pieces, period, found] of rows)
    assert.equal(
      givesPeriod(read(...pieces), period, view),
      found,
      `${pieces.join(" | ")} of ${period.fiscal?.label ?? period.period?.value}`,
    );
  assert.equal(givesPeriod({ pieces: ["Year 2026-27"], isWhole: false }, yearOf("2031-32", 2031), view), null);
});

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("what some lines of a page lack, and the page has, can't be told", () => {
  const rect = [0, 0, 100, 20] as const;
  const lines = { document: "DOC-1", extent: { kind: "pdf-page", ref: "3", page: 3, rect } } as never;
  const stated = { figure: typed("£90,000"), period: dayOf("2026-11-27") };
  const found = (page: string) =>
    foundOf(({ extent }) => read("rect" in extent ? "Paid 4 September 2026 £9,000" : page), lines, stated, view);
  assert.deepEqual(found("Paid 4 September 2026 £9,000\nPaid 27 November 2026 £90,000"), {
    amount: null,
    period: null,
  });
  assert.deepEqual(found("Paid 4 September 2026 £9,000"), { amount: false, period: false });
});
