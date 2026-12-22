// What a text states: amounts, dates, periods and requirements, read by the words of the view's language alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseFigure } from "@civicsmith/found-calc";
import { combine, type View } from "@civicsmith/found-jurisdictions";
import { type Matchers, matchersOf } from "../contract.ts";
import { matchersOf as counted } from "../src/content/matchers.ts";

const viewOf = (extra: object = {}): View => {
  const r = combine([
    { id: "m", name: "M", covers: ["M"], test: true, language: { value: "en", basis: "TEST" }, ...extra } as never,
  ]);
  assert.ok(r.ok, JSON.stringify(r));
  return r.view;
};
const made = (view: View): Matchers => {
  const r = matchersOf(view);
  assert.ok(r.ok);
  return r.matchers;
};
const locale = (value: string) => ({ locale: { value, basis: "TEST" } });
const US = made(viewOf(locale("en-US")));
const GB = made(viewOf(locale("en-GB")));
const NONE = made(viewOf());

const figureOf = (figure: string): string => {
  const f = parseFigure(figure);
  if (!f.ok) return f.fault;
  return f.precision === "range"
    ? `${f.low}..${f.high} ${f.currency}`
    : `${f.sign}${f.value} ${f.currency} ${f.precision}`;
};
const amounts = (s: string) => US.amounts(s).map((a) => [a.words, figureOf(a.figure)]);
const dates = (s: string, m = US) => m.dates(s).map((d) => [d.words, d.date]);
const periods = (s: string) => US.periods(s).map((p) => [p.words, p.amount, p.unit, p.limit]);
const sentences = (s: string) => US.requirements(s).map((r) => r.words);

// canon:r36beb — "Find in this", and browse
test("an amount is found as printed, and its figure is one the calculator reads", () => {
  const cases: readonly [string, string, string][] = [
    ["paid $1,234,567.89.", "$1,234,567.89", "+1234567.89 USD exact"],
    ["a grant of $4.2 million, renewed", "$4.2 million", "+4200000 USD rounded"],
    ["$500K in fees", "$500K", "+500000 USD rounded"],
    ["about $5 million", "about $5 million", "+5000000 USD approximate"],
    ["a loss of -$500 net", "-$500", "-500 USD exact"],
    ["$2-3 million", "$2-3 million", "2000000..3000000 USD"],
    ["$2 million to $3 million", "$2 million to $3 million", "2000000..3000000 USD"],
    ["$1,500 – $2,000", "$1,500 – $2,000", "1500..2000 USD"],
    ["a fee of $.50 each", "$.50", "+0.50 USD exact"],
    ["US$500 due", "US$500", "+500 USD exact"],
    ["5,000 dollars", "5,000 dollars", "+5000 USD exact"],
    ["4.2 million U.S. dollars", "4.2 million U.S. dollars", "+4200000 USD rounded"],
    ["fifty-five dollars", "fifty-five dollars", "+55 USD exact"],
    ["one hundred twenty thousand dollars", "one hundred twenty thousand dollars", "+120000 USD exact"],
    ["10 cents per page", "10 cents", "+0.10 USD exact"],
    ["5 to 10 dollars", "5 to 10 dollars", "5..10 USD"],
    ["$1.5\nmillion", "$1.5\nmillion", "+1500000 USD rounded"],
    ["a $5-million bond", "$5-million", "+5000000 USD rounded"],
    ["$5 hundred thousand", "$5 hundred thousand", "+500000 USD rounded"],
    ["$1.5 hundred", "$1.5 hundred", "+150 USD exact"],
    ["$5 to 10 million", "$5 to 10 million", "5000000..10000000 USD"],
    ["a $3 - 4 million project", "$3 - 4 million", "3000000..4000000 USD"],
    ["$5-10K", "$5-10K", "5000..10000 USD"],
    ["between $3 and 4 million", "$3 and 4 million", "3000000..4000000 USD"],
    ["between $3 and $4 million", "$3 and $4 million", "3000000..4000000 USD"],
    ["between 5 and 10 dollars", "5 and 10 dollars", "5..10 USD"],
    ["a 5- to 10-dollar fee", "5- to 10-dollar", "5..10 USD"],
    ["a change of -500 dollars", "-500 dollars", "-500 USD exact"],
    ["-10 cents", "-10 cents", "-0.10 USD exact"],
    ["five thousand (5,000) dollars", "five thousand (5,000) dollars", "+5000 USD exact"],
    ["3 hundred thousand dollars", "3 hundred thousand dollars", "+300000 USD rounded"],
    ["a million dollars", "a million dollars", "+1000000 USD exact"],
    ["a $500 K-12 stipend", "$500", "+500 USD exact"],
    ["handed over $5,000 to the clerk", "$5,000", "+5000 USD exact"],
    ["spent over $5,000", "over $5,000", "+5000 USD approximate"],
    ["$5 or 10 people", "$5", "+5 USD exact"],
    ["$500 to 3 vendors", "$500", "+500 USD exact"],
  ];
  for (const [text, words, figure] of cases) assert.deepEqual(amounts(text), [[words, figure]], text);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an amount that cannot be read is found, with a figure the calculator refuses; what is no amount is not found", () => {
  assert.deepEqual(amounts("$1,23,456"), [["$1,23,456", "not_a_figure"]]);
  assert.deepEqual(amounts("C$500"), [["C$500", "not_a_figure"]]);
  for (const s of [
    "two four dollars",
    "five thousand (500) dollars",
    "10 000 dollars",
    "$10 000",
    "$3 or 4 million",
    "$3 or $4 million",
    "5 or 10 dollars",
    "$5 to 10",
    "$5 to 10 000",
  ])
    assert.deepEqual(amounts(`it is ${s}, then`), [[s, "not_a_figure"]], s);
  assert.deepEqual(amounts("at $500 B Street"), [["$500 B", "not_a_figure"]]);
  assert.deepEqual(amounts("half a million dollars"), []);
  for (const s of ["1,234 votes", "Item 5 million", "the dollars spent", "COVID-19 dollars", "$ none"])
    assert.deepEqual(amounts(s), [], s);
});

test("brackets in a sentence are left out and told of; brackets that hold the whole text are read with it", () => {
  const [inProse] = US.amounts("Five dollars ($5) each").slice(1);
  assert.deepEqual([inProse?.words, inProse?.figure, inProse?.bracketed], ["$5", "$5", true]);
  const [cell] = US.amounts(" ($1,200) ");
  assert.deepEqual([cell?.words, figureOf(cell?.figure ?? ""), cell?.start], ["($1,200)", "-1200 USD exact", 1]);
});

// canon:r36beb — "Find in this", and browse
test("a date in words or digits is read whole, by the order the view's locale writes", () => {
  const cases: readonly [string, string, string][] = [
    ["on Tuesday, March 3, 2026, the", "Tuesday, March 3, 2026", "2026-03-03"],
    ["MARCH 3, 2026", "MARCH 3, 2026", "2026-03-03"],
    ["Sept. 9, 2025.", "Sept. 9, 2025", "2025-09-09"],
    ["this 3rd day of March, 2026", "3rd day of March, 2026", "2026-03-03"],
    ["3 March 2026", "3 March 2026", "2026-03-03"],
    ["March\n3, 2026", "March\n3, 2026", "2026-03-03"],
    ["at 2026-03-04T10:00Z", "2026-03-04", "2026-03-04"],
    ["due 3/4/2026", "3/4/2026", "2026-03-04"],
    ["due 25/12/2026", "25/12/2026", "2026-12-25"],
    ["on 3-Mar-2026", "3-Mar-2026", "2026-03-03"],
    ["On March 3 2026 the council", "March 3 2026", "2026-03-03"],
  ];
  for (const [text, words, date] of cases) assert.deepEqual(dates(text), [[words, date]], text);
  assert.deepEqual(dates("due 3/4/2026", GB), [["3/4/2026", "2026-04-03"]]);
  assert.deepEqual(dates("6/1/2025-6/30/2026"), [
    ["6/1/2025", "2025-06-01"],
    ["6/30/2026", "2026-06-30"],
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a date that names no one whole day is found with none; what names no day is not found", () => {
  assert.deepEqual(dates("due 3/4/2026", NONE), [["3/4/2026", null]]);
  assert.deepEqual(dates("due 4/4/2026", NONE), [["4/4/2026", "2026-04-04"]]);
  for (const s of [
    "March 3",
    "3/4/26",
    "3-Mar-26",
    "February 30, 2026",
    "2026-02-30",
    "02/30/2026",
    "31/04/2026",
    "March 3-5, 2026",
    "March 3 to 5, 2026",
    "March 3 and 4, 2026",
    "3rd of March",
  ])
    assert.deepEqual(dates(`the ${s}.`), [[s, null]], s);
  // A count after a day is not its year.
  for (const [s, words] of [
    ["On March 3 2500 residents came", "March 3"],
    ["On March 3, 2500 residents came", "March 3"],
    ["By June 30 1200 permits", "June 30"],
    ["May 1 1800 hours", "May 1"],
    ["On March 3 2000 residents came", "March 3"],
    ["March 3-5 2500 residents", "March 3"],
  ] as const)
    assert.deepEqual(dates(s), [[words, null]], s);
  assert.deepEqual(dates("4 May 1000 people"), []);
  for (const s of [
    "March 2026",
    "may 3 people speak",
    "Item 3 March report",
    "13/13/2026",
    "file 22-0412",
    "1/2/3/2026",
  ])
    assert.deepEqual(dates(s), [], s);
});

// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
test("a locale that names no region, one no form is held for, or one that puts the year first says no order of day and month", () => {
  for (const tag of ["en", "xx", "qq-US", "qq-ZZ", "tlh", "sv-SE"])
    assert.deepEqual(dates("due 3/4/2026", made(viewOf(locale(tag)))), [["3/4/2026", null]], tag);
});

// canon:r36beb — "Find in this", and browse
test("a period says how long, of what, and the limit before it", () => {
  const cases: readonly [string, ...[string, number | null, string, string | null]][] = [
    ["within thirty (30) calendar days after", "thirty (30) calendar days", 30, "days", "within"],
    ["no later than 10 business\ndays", "10 business\ndays", 10, "business_days", "no later than"],
    ["a 30-day notice", "30-day", 30, "days", null],
    ["one hundred and twenty days", "one hundred and twenty days", 120, "days", null],
    ["1.5 hours", "1.5 hours", 1.5, "hours", null],
    ["fourteen weeks", "fourteen weeks", 14, "weeks", null],
    ["at least 1,000 hours", "1,000 hours", 1000, "hours", "at least"],
    ["30 (thirty) days", "30 (thirty) days", 30, "days", null],
    ["a hundred days", "a hundred days", 100, "days", null],
    ...[
      "not more than",
      "no less than",
      "not less than",
      "no fewer than",
      "at most",
      "up to",
      "within any",
      "not to exceed",
    ].map((l): [string, string, number, string, string] => [`for ${l} 30 days`, "30 days", 30, "days", l]),
    ["within approximately 30 days", "30 days", 30, "days", "within"],
    ["within the 30 days", "30 days", 30, "days", "within"],
    ["within a 30-day period", "30-day", 30, "days", "within"],
    ["within the next 30 days", "30 days", 30, "days", "within"],
  ];
  for (const [text, ...found] of cases) assert.deepEqual(periods(text), [found], text);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a period whose words and digits differ, or that is a range, has no one number; a unit with no number is none", () => {
  assert.deepEqual(periods("thirty (20) days"), [["thirty (20) days", null, "days", null]]);
  assert.deepEqual(periods("30 to 60 days"), [["30 to 60 days", null, "days", null]]);
  for (const s of [
    "3-5 days",
    "30 and 60 days",
    "30 or 60 days",
    "30- to 60-day",
    "thirty (30) to sixty (60) days",
    "1 000 days",
    "-5 days",
  ])
    assert.deepEqual(periods(`it is ${s}.`), [[s, null, "days", null]], s);
  assert.deepEqual(periods("a two- to three-year term"), [["two- to three-year", null, "years", null]]);
  assert.deepEqual(periods("in 2025 and 60 days"), [["60 days", 60, "days", null]]);
  for (const s of [
    "At 7:30 minutes of the last meeting",
    "the 2025 year-end report",
    "FY 2026 year",
    "a year",
    "$30 days",
    "COVID-19 days",
    "Section 2.30.4 days off",
    "30\n\ndays",
  ])
    assert.deepEqual(periods(s), [], s);
});

// canon:r36beb — "Find in this", and browse
test("a requirement is its whole sentence, once, past abbreviations and line breaks; a list's entry stands alone", () => {
  assert.deepEqual(
    sentences(
      "The fee is $5. Dr. Smith shall file a report, and must\npost it, under Rule No. 5 of the City. It rained.\n\nStaff is not required to reply.",
    ),
    ["Dr. Smith shall file a report, and must\npost it, under Rule No. 5 of the City."],
  );
  assert.deepEqual(
    sentences("Duties:\n(a) The clerk SHALL post it\n(b) The mayor may attend\n(c) Bids are required to be sealed"),
    ["(a) The clerk SHALL post it", "(c) Bids are required to be sealed"],
  );
  assert.deepEqual(sentences("Marshall mustered."), []);
  for (const s of [
    "The report shall be filed by Sept. 30 of each year.",
    "The clerk shall pay approx. 5 of them under Ord. 12 and Art. IV.",
    "The owner of 5 Main Ave. Oakland shall fix it.",
    "The City shall follow Rule\nNo. 5 of the Code.",
    "Payment shall be made to Acme\nInc. by June.",
    "The clerk shall (1) post it; (2) mail it; and (3) Keep it.",
    "Bidders are not only required to sign but to attend.",
  ])
    assert.deepEqual(sentences(`It rained. ${s} It stopped.`), [s], s);
  assert.deepEqual(sentences("The clerk shall:\n1. post it\niv. must mail it"), [
    "The clerk shall:",
    "iv. must mail it",
  ]);
  for (const s of [
    "isn't required to",
    "is never required to",
    "is not legally required to",
    "is in no way obligated to",
    "shall not be required to",
    "and no applicant is required to",
  ])
    assert.deepEqual(sentences(`The owner ${s} file.`), [], s);
});

test("every match stands in the text where it says", () => {
  const text = "Fees\u00a0of\r\n$1,000 are due\twithin 30 days of March 3, 2026. The payer must pay (about $5) .";
  for (const f of [US.amounts, US.dates, US.periods, US.requirements])
    for (const m of f(text)) assert.equal(text.slice(m.start, m.end), m.words);
  assert.deepEqual(
    [US.amounts, US.dates, US.periods, US.requirements].map((f) => f(text).length),
    [2, 1, 1, 1],
  );
});

// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
test("a view with no language, or one no words are held for, has no matchers; a profile's own words are read", () => {
  assert.deepEqual(matchersOf({ ...viewOf(), language: undefined }), { ok: false, code: "no_language" });
  assert.deepEqual(matchersOf(viewOf({ language: { value: "fr", basis: "TEST" } })), {
    ok: false,
    code: "language_not_held",
  });
  const own = made(
    viewOf({
      language_words: {
        currency_signs: [{ pattern: { re: "€" }, basis: "TEST" }],
        requirement_words: [{ pattern: { re: "is to" }, basis: "TEST" }],
      },
    }),
  );
  assert.equal(own.language, "en");
  assert.deepEqual(
    own.amounts("€ 40").map((a) => figureOf(a.figure)),
    ["+40 EUR exact"],
  );
  assert.equal(own.requirements("The clerk is to post it.").length, 1);
});

// canon:56px7a — No test depends on load, and load on a copy never causes an error
test("the characters looked at stay in step with the text, whatever it repeats", () => {
  const steps = (text: string): Record<string, number> => {
    const work = { chars: 0 };
    const r = counted(viewOf(locale("en-US")), work);
    assert.ok(r.ok);
    const { language: _, ...matchers } = r.matchers;
    return Object.fromEntries(
      Object.entries(matchers).map(([name, f]) => {
        work.chars = 0;
        f(text);
        return [name, work.chars];
      }),
    );
  };
  for (const piece of [
    "forty-five-",
    "$1",
    "$1.1,",
    "$1 or ",
    "($1)",
    "1 to ",
    "1 (",
    "(1",
    "100 ",
    "-1 days ",
    "one hundred ",
    "a million ",
    "March 1",
    "1/1/2026-",
    ". ",
    "\n ",
    "shall ",
    "not ",
    "1".repeat(9),
    " ",
  ]) {
    const page = (n: number) => `${" ".repeat(n)}${piece.repeat(Math.ceil(n / piece.length))}${" ".repeat(n)}`;
    const [small, large] = [page(4000), page(8000)];
    const [a, b] = [steps(small), steps(large)];
    for (const name of Object.keys(a)) {
      const [x = 0, y = 0] = [a[name], b[name]];
      assert.ok(x > 0 && x <= 32 * small.length, `${name} ${JSON.stringify(piece)}: ${x} for ${small.length}`);
      assert.ok(y <= 2.1 * x + 64, `${name} ${JSON.stringify(piece)}: ${y} against ${x}`);
    }
  }
});
