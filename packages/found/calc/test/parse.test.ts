// Reading a figure as printed, over its whole grammar and 200 figures printed in a city's financial report and budget.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { multiply, parseFigure, signed } from "./support.ts";

// An exact decimal string normalized (no leading zeros, no trailing fraction zeros), for comparing values.
const norm = (s: string) => {
  const neg = s.startsWith("-");
  let [i = "", f = ""] = (neg ? s.slice(1) : s).split(".");
  i = i.replace(/^0+(?=\d)/, "") || "0";
  f = f.replace(/0+$/, "");
  const body = f ? `${i}.${f}` : i;
  return neg && body !== "0" ? `-${body}` : body;
};
// The oracle: digits shifted by a power of ten, by string arithmetic independent of the package.
const shift = (digits: string, exp: number) => {
  const [i = "", f = ""] = digits.replace(/,/g, "").split(".");
  const all = (i || "0") + f + "0".repeat(Math.max(0, exp - f.length));
  const point = (i || "0").length + exp;
  return norm(`${all.slice(0, point)}.${all.slice(point)}`);
};

const SCALES: { [w: string]: number } = {
  "": 0,
  thousand: 3,
  thousands: 3,
  k: 3,
  K: 3,
  million: 6,
  Million: 6,
  M: 6,
  m: 6,
  mm: 6,
  mn: 6,
  billion: 9,
  bn: 9,
  b: 9,
  B: 9,
  trillion: 12,
  tn: 12,
};
const DIGITS = ["0", "7", "12.5", "1,234", "1,234,567.891", ".5", "4.2", "1000000", "0.004"];
const CURRENCY: [string, string | undefined, string][] = [
  ["", undefined, ""],
  ["$", "USD", "before"],
  ["€", "EUR", "before"],
  ["£", "GBP", "after"],
  ["¥", "JPY", "after"],
  ["USD ", "USD", "before"],
  [" EUR", "EUR", "after"],
];

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
test("reads every form of its grammar exactly: separators, decimal point, currency sign or code before or after, minus or parentheses, percent, and each scale word", () => {
  let n = 0;
  for (const d of DIGITS)
    for (const [word, exp] of Object.entries(SCALES))
      for (const [cur, code, where] of CURRENCY)
        for (const neg of ["", "-", "()"])
          for (const pct of ["", "%"]) {
            if (pct && cur) continue;
            const body = `${d}${word ? ` ${word}` : ""}${pct}`;
            const withCur = where === "after" ? `${body}${cur}` : `${cur}${body}`;
            const text = neg === "()" ? `(${withCur})` : `${neg}${withCur}`;
            const f = parseFigure(text);
            assert.equal(f.ok, true, `${text}: ${f.fault}`);
            const v = shift(d, exp);
            assert.equal(norm(signed(f)), neg && v !== "0" ? `-${v}` : v, text);
            assert.equal(f.sign, neg && v !== "0" ? "-" : "+", text);
            assert.equal(f.currency, code, text);
            assert.equal(f.unit, pct ? "percent" : undefined, text);
            assert.equal(f.asRead, text);
            assert.match(f.value, /^\d+(\.\d+)?$/, `${text}: no sign, no exponent`);
            n++;
          }
  assert.ok(n > 3000);
  assert.deepEqual(parseFigure("$4.2 million"), {
    ok: true,
    value: "4200000",
    sign: "+",
    precision: "rounded",
    currency: "USD",
    asRead: "$4.2 million",
  });
});

test("refuses what is not a figure with its fault: two signs, an unclosed parenthesis, an unknown scale word, two currencies, a currency and a percent, nothing stated", () => {
  const faults: [string, string][] = [
    ["(-5)", "two_signs"],
    ["-(5)", "two_signs"],
    ["-$-5", "two_signs"],
    ["(5", "parenthesis_unbalanced"],
    ["5)", "parenthesis_unbalanced"],
    ["$(5", "parenthesis_unbalanced"],
    ["(1,234 million", "parenthesis_unbalanced"],
    ["5 zillion", "scale_word_unknown"],
    ["5 lakh", "scale_word_unknown"],
    ["3 dozen", "scale_word_unknown"],
    ["$5 USD", "two_currencies"],
    ["5% USD", "currency_and_percent"],
    ["", "empty"],
    ["  ", "empty"],
  ];
  faults.push(["abc", "not_a_figure"], ["1e6", "not_a_figure"]);
  for (const [t, fault] of faults) assert.deepEqual(parseFigure(t), { ok: false, code: "figure_invalid", fault }, t);
  for (const t of ["($-5)", "--5", "- -5", "abc", "1,23", "12,3456", "1.2.3", "1e6", "$", "5 $ €", "Infinity", "NaN"]) {
    const r = parseFigure(t);
    assert.equal(r.code, "figure_invalid", t);
    assert.ok(["not_a_figure", "two_signs", "two_currencies"].includes(r.fault), `${t}: ${r.fault}`);
  }
});

test("precision: approximate when qualified, a range for two figures joined by a dash or 'to', rounded when a scale word outruns the printed places, exact otherwise; asRead is the text as given", () => {
  for (const q of ["about ", "About ", "approximately ", "nearly ", "over ", "~", "~ "]) {
    const f = parseFigure(`${q}$1,200`);
    assert.equal(f.precision, "approximate", q);
    assert.equal(f.value, "1200");
    assert.equal(f.asRead, `${q}$1,200`);
  }
  const cases: [string, object][] = [
    ["$4-5 million", { low: "4000000", high: "5000000", currency: "USD" }],
    ["4 to 5%", { low: "4", high: "5", unit: "percent" }],
    ["$1,000 – $2,500", { low: "1000", high: "2500", currency: "USD" }],
    ["-5 to -3", { low: "-5", high: "-3", sign: "-" }],
    ["1.5 million to 2 billion", { low: "1500000", high: "2000000000" }],
  ];
  for (const [t, want] of cases) {
    const f = parseFigure(t);
    assert.equal(f.precision, "range", t);
    for (const [k, v] of Object.entries(want)) assert.equal(f[k], v, `${t} ${k}`);
    assert.equal(f.value, undefined, t);
    assert.equal(f.asRead, t);
  }
  assert.equal(parseFigure("about 4 to 5 million").approximate, true);
  assert.equal(parseFigure("5 to 4").fault, "range_inverted");
  assert.equal(parseFigure("$4 to €5").fault, "range_currencies_differ");
  assert.equal(parseFigure("4% to $5").fault, "range_mixes_percent");
  for (const [t, p] of [
    ["4.2 million", "rounded"],
    ["4 thousand", "rounded"],
    ["1.23456 million", "rounded"],
    ["1.234567 million", "exact"],
    ["1.2345678 million", "exact"],
    ["1,234.567 thousand", "exact"],
    ["12.50", "exact"],
    ["$0", "exact"],
    ["(3,400)", "exact"],
    ["98.33 %", "exact"],
  ])
    assert.equal(parseFigure(t as string).precision, p, t);
  assert.equal(parseFigure("1.2345678 million").value, "1234567.8");
  assert.equal(parseFigure("  $ 1,405,595 ").asRead, "  $ 1,405,595 ");
  // A non-breaking space and a typographic minus read as a space and a minus.
  assert.equal(signed(parseFigure("\u2212$1,000\u00a0million")), "-1000000000");
});

const CSV = readFileSync(new URL("./fixtures/figures.csv", import.meta.url), "utf8")
  .trim()
  .split("\n")
  .slice(1);
const cells = (line: string) => {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === "," && !q) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
};
// F194, F196, F198 and F200 are parenthesized shares on chart labels: the page's context makes them positive, which a
// reader of the page knows and the parser, reading parentheses as an accountant does, does not.
const SHARES = new Set(["F194", "F196", "F198", "F200"]);

test("200 figures printed in a city's financial report and budget: each read exactly, and scaled exactly by its table's 'in thousands'", () => {
  assert.equal(CSV.length, 200);
  const thousand = { value: "1000", sign: "+", precision: "exact" };
  for (const line of CSV) {
    const [id = "", , , , , asRead = "", scale, expected = "", unit, sign] = cells(line);
    const f = parseFigure(asRead);
    assert.equal(f.ok, true, `${id} ${asRead}: ${f.fault}`);
    assert.equal(f.asRead, asRead, id);
    assert.equal(f.precision, "exact", id);
    assert.equal(f.unit, unit === "percent" ? "percent" : undefined, id);
    if (asRead.includes("$")) assert.equal(f.currency, "USD", id);
    const v = scale === "in thousands" ? multiply(f, thousand) : f;
    if (SHARES.has(id)) {
      assert.equal(f.sign, "-", id);
      assert.equal(norm(v.value), norm(expected), id);
      continue;
    }
    assert.equal(norm(signed(v)), norm(expected), id);
    assert.equal(v.sign, expected === "0" ? "+" : sign, id);
  }
});

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
test("three capital letters are a currency only when ISO 4217 lists them: any other word is not read as one", () => {
  for (const [text, currency] of [
    ["5 USD", "USD"],
    ["USD 5", "USD"],
    ["12.50 CHF", "CHF"],
    ["5 million EUR", "EUR"],
  ] as const)
    assert.equal(parseFigure(text).currency, currency, text);
  for (const [text, fault] of [
    ["5 FTE", "scale_word_unknown"],
    ["5 PCT", "scale_word_unknown"],
    ["FTE 5", "not_a_figure"],
    ["5 million FTE", "not_a_figure"],
    ["5 XXX", "scale_word_unknown"],
  ] as const)
    assert.deepEqual(parseFigure(text), { ok: false, code: "figure_invalid", fault }, text);
});
