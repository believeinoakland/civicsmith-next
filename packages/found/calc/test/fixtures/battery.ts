// Every item of the contract exercised once over fixed arguments; the invariants test runs it in a locked-down process
// and compares its answers with an ordinary run's.
import type * as Calc from "../../contract.ts";

export function battery(c: typeof Calc, hashing: Calc.Hashing): any {
  const fig = (v: string): any => ({ value: v, sign: "+", precision: "exact" });
  const t: any = {
    fields: [
      { name: "k", type: "string" },
      { name: "v", type: "number" },
      { name: "d", type: "date" },
      { name: "e", type: "date" },
    ],
    rows: [
      { k: "a", v: "1.10", d: "2024-01-01", e: "2024-01-09" },
      { k: "b", v: "(2)", d: "2024-02-01", e: "2024-02-02" },
      { k: "a", v: "", d: "", e: "2024-01-01" },
    ],
  };
  const u: any = { fields: [{ name: "w", type: "string" }], rows: [{ w: "A" }, { w: "B" }] };
  const steps: any[] = [
    {
      op: "select",
      as: "s",
      from: "t",
      where: [
        { field: "d", test: "ge", value: "2024-01-01" },
        { field: "k", test: "in", value: ["a", "b"] },
      ],
    },
    { op: "count", as: "c", from: "s" },
    { op: "sum", as: "z", from: "s", field: "v" },
    { op: "difference", as: "df", a: "c", b: "x" },
    { op: "ratio", as: "r", numerator: "c", denominator: "x" },
    { op: "share", as: "sh", part: "s", whole: "t" },
    { op: "group", as: "g", from: "t", by: ["k"], measure: { op: "count" } },
    { op: "span", as: "sp", from: "t", start: "d", end: "e", unit: "days" },
    { op: "compare", as: "cm", a: "c", b: "x" },
    { op: "round", as: "rd", of: "r", places: 2, mode: "half_up" },
    { op: "join", as: "j", left: "t", right: "u", on: { left: "k", right: "w" }, space: "letters" },
    { op: "sort", as: "o", from: "t", by: "d", order: "desc" },
  ];
  const out: any = {};
  for (const st of steps) {
    const rec: any = {
      method: c.methodVersion,
      inputs: [
        { name: "t", kind: "table" },
        { name: "u", kind: "table" },
        { name: "x", kind: "figure" },
      ],
      steps,
      output: st.as,
    };
    out[st.as] = c.evaluate(rec, { t, u, x: fig("3") }, { resolveId: (_s, v) => String(v).toUpperCase() });
    out[`key-${st.as}`] = c.resultKey(rec, { t: "0".repeat(64) }, hashing);
  }
  out.figures = ["$4.2 million", "(1,234.50)", "about 5%", "4-5 bn", "-(5)"].map(c.parseFigure);
  out.arith = [
    c.add(fig("0.1"), fig("0.2")),
    c.subtract(fig("1"), fig("3")),
    c.multiply(fig("1.5"), fig("1.5")),
    c.divide(fig("2"), fig("3"), { places: 5, mode: "half_even" }),
    c.relate(fig("2"), fig("3")),
  ];
  out.decimals = c.decimalText(
    c.addDecimals(c.parseDecimal("0.1") as Calc.Decimal, c.parseDecimal("0.2") as Calc.Decimal),
  );
  const reading = c.figureReading({ value: "4.2", sign: "+", precision: "rounded" });
  out.reading = reading.ok ? [c.decimalText(reading.lo), c.decimalText(reading.hi)] : reading;
  out.draw = c.draw(["a", "b", "c", "d", "e"], 3, "s", hashing);
  out.interval = c.interval(200, 30, 6, "0.95");
  out.check = c.checkRecipe({ method: "bio-calc/1", inputs: [], steps: [{ op: "eval", as: "e" }], output: "e" });
  return out;
}
