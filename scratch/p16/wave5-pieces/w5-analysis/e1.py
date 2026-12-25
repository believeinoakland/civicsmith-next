import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
F='packages/found/formats/'
sub(F+'contract.ts',[
(""" * number and the widest row's width; the undetermined and typed cells; and, for a delimited file, its dialect. A
 * delimited file's row is its record's number; no row is taken as a header. */""",
""" * number and the widest row's width; the undetermined and typed cells; for each row, the columns whose cell the file
 * stores as a number, which no country's way of writing changes (`numbers`; none in a delimited file, all of whose cells
 * are text); and, for a delimited file, its dialect. A delimited file's row is its record's number; no row is taken as a
 * header. */"""),
("""  readonly typed: readonly TypedCell[];
  readonly dialect: Dialect | null;""","""  readonly typed: readonly TypedCell[];
  readonly numbers: readonly (readonly number[])[];
  readonly dialect: Dialect | null;"""),
])
sub(F+'src/cells.ts',[
("""  private readonly byRow = new Map<number, Map<number, string | null>>();
""","""  private readonly byRow = new Map<number, Map<number, string | null>>();
  /** The columns of each row that hold a number the file stores as one. */
  private readonly numbers = new Map<number, number[]>();
"""),
("""    if (c.kind !== null && c.stored !== null)
""","""    if (!c.asText && c.kind === null && c.text !== null) {
      const columns = this.numbers.get(c.row);
      if (columns === undefined) this.numbers.set(c.row, [c.column]);
      else columns.push(c.column);
    }
    if (c.kind !== null && c.stored !== null)
"""),
("""      typed: this.typed.sort(order),
""","""      typed: this.typed.sort(order),
      numbers: numbers.map((n) => (this.numbers.get(n) ?? []).sort((a, b) => a - b)),
"""),
])
sub(F+'src/delimited.ts',[("    typed: [],\n","    typed: [],\n    numbers: rows.map(() => []),\n")])
D='packages/substrate/datasets/'
sub(D+'src/sets.ts',[
("""/** An exact decimal's text from a figure `found/calc` answered, or `null`. */
const figureText = (figure: unknown): string | null => {
  if (typeof figure !== "object" || figure === null || !("value" in figure)) return null;
  const f = figure as { readonly value: string; readonly sign: string };
  const d = parseDecimal(`${f.sign === "-" ? "-" : ""}${f.value}`);
  return d === null ? null : decimalText(d);
};

const whole = (n: number) => ({ value: String(n), sign: "+" as const, precision: "exact" as const });
""","""const whole = (n: number) => ({ value: String(n), sign: "+" as const, precision: "exact" as const });

/** The decimal text of one count over another, to the places a ratio is taken to where it doesn't end. */
function quotient(count: number, of: number): string {
  const figure = divide(whole(count), whole(of), ratioDefault);
  const decimal = "value" in figure ? parseDecimal(figure.value) : null;
  if (decimal === null) throw new TypeError("datasets: a count over another gave no figure");
  return decimalText(decimal);
}
"""),
("""  const share = divide(whole(yes), whole(judged), ratioDefault);
  const shareText = figureText(share) ?? "0";
  const lowShare = figureText(divide(whole(bounded.low), whole(setSize), ratioDefault)) ?? "0";
  const highShare = figureText(divide(whole(bounded.high), whole(setSize), ratioDefault)) ?? "0";
  const estimated = figureText(multiply(share as never, whole(setSize))) ?? "0";
""",""),
("    share: shareText,\n    interval: { confidence, low: bounded.low, high: bounded.high, lowShare, highShare },\n    estimated,\n",
"""    share: quotient(yes, judged),
    interval: {
      confidence,
      low: bounded.low,
      high: bounded.high,
      lowShare: quotient(bounded.low, setSize),
      highShare: quotient(bounded.high, setSize),
    },
    // The size is taken first, so that a share that doesn't end is not rounded before the count is worked out.
    estimated: quotient(yes * setSize, judged),
"""),
("  multiply,\n",""),
("""  if (!Number.isInteger(n)) return refuse("arguments_malformed");
""","""  if (!Number.isInteger(n)) return refuse("arguments_malformed");
  if (seed.length > NAME_MAX) return textRefused("seed", seed, NAME_MAX);
"""),
("const JUDGED_MAX = 2_000;\n","const JUDGED_MAX = 2_000;\n/** The most exhibits one visit names. */\nconst EXHIBITS_MAX = 500;\n"),
("""  if (!isMember(ctx)) return refuse("not_a_member");
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  if (!sampleOf""","""  if (!isMember(ctx)) return refuse("not_a_member");
  const { exhibits } = args.value;
  if (exhibits.length > EXHIBITS_MAX || new Set(exhibits).size < exhibits.length) return refuse("arguments_malformed");
  const row = drawRow(state, ctx, args.value.draw);
  if (row === null) return refuse("set_unknown");
  if (!sampleOf"""),
("const unseen = args.value.exhibits.filter(","const unseen = exhibits.filter("),
("[testimony, ...args.value.exhibits]","[testimony, ...exhibits]"),
("JSON.stringify(args.value.exhibits)","JSON.stringify(exhibits)"),
("idText, json, memberText, PROSE_MAX,","idText, json, memberText, NAME_MAX, PROSE_MAX,"),
])
sub(D+'src/refusals.ts',[('field: "query" | "question" | "reason",','field: "query" | "question" | "reason" | "seed",')])
sub(D+'src/uses.ts',[
("""  for (const use of held.value.uses) {
    const event = eventOf(state.time, ctx, use.event);
    if (!event.ok) continue;
""","""  // An act that is a use of several powers, or that two links of one power name since a merge, is one row.
  const acts = new Map<string, HeldUse[]>();
  for (const use of held.value.uses) acts.set(use.event, [...(acts.get(use.event) ?? []), use]);
  for (const [id, uses] of acts) {
    const event = eventOf(state.time, ctx, id);
    if (!event.ok) continue;
"""),
("""    // The power says that the act is a use of it, and by which office; the day's statement gives the grade too.
    stated.by(use.power);
""","""    // Each power says that the act is a use of it, and by which office; the day's statement gives the grade too.
    for (const { power } of uses) stated.by(power);
"""),
("""      use.event,
      use.kind,
      takingPart(event.value, "decider", stated) ?? use.office,
""","""      id,
      event.value.kind,
      takingPart(event.value, "decider", stated) ?? [...new Set(uses.map(({ office }) => office))].join("; "),
"""),
("    events.push(use.event);\n","    events.push(id);\n"),
("""  // The same cells stated by other documents are a declaration of their own, seen by who sees those.
  const already = repeated(
    state,
    ctx,
    key,
    (row) =>
      row.document === null &&
      row.focus === focus &&
      JSON.stringify(usesOf(state, row).rests) === JSON.stringify(read.rests),
  );
""","""  // The same cells stated by other documents, or graded otherwise, are a declaration of their own, seen by who sees
  // those.
  const same = ({ grades, rests }: UsesRead) => canonicalJson({ grades, rests } as unknown as JsonValue);
  const already = repeated(
    state,
    ctx,
    key,
    (row) => row.document === null && row.focus === focus && same(usesOf(state, row)) === same(read),
  );
"""),
('import { canonicalJson, type Outcome, sha256 }','import { canonicalJson, type JsonValue, type Outcome, sha256 }'),
('import { heldUses } from','import { type HeldUse, heldUses } from'),
])
sub(D+'src/datasets.ts',[
("""    vintage: vintage === null ? null : JSON.stringify(vintage),
""","""    vintage: vintage === null ? null : canonicalJson(vintage as unknown as JsonValue),
"""),
("""/** Whether a figure's text is one two locales would read differently: a single group of three digits after one
 *  separator, which one locale reads as thousands and another as a decimal fraction. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const localeAmbiguous = (cell: string): boolean =>
  /^[^\\d]*\\d{1,3}([.,])\\d{3}(?![\\d.,])/.test(cell.trim()) && !/\\d[.,]\\d{3}[.,]/.test(cell);

/** A figure of a column whose stated locale writes a comma before the fraction, in canonical form: the comma and the
 *  point exchanged, so `1.234,5` is held as `1,234.5`. Any other cell, and text that is no figure, is held as
 *  written. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
function canonicalCell(column: Column, cell: string | null): string | null {
  if (cell === null || column.locale !== "decimal_comma" || (column.type !== "number" && column.type !== "integer"))
    return cell;
  if (!/^[^\\d]*[\\d.,]+[^\\d]*$/.test(cell.trim())) return cell;
  return cell.replace(/[.,]/g, (mark) => (mark === "." ? "," : "."));
}
""","""/** Whether a figure's text holds a number two locales would read differently, a range's either end being one: a single
 *  group of three digits after one mark, which one locale reads as thousands and another as a decimal fraction. After a
 *  lone zero it is a fraction in both. The evaluator tells one so too. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const localeAmbiguous = (cell: string): boolean =>
  (cell.match(/\\d[\\d.,]*/g) ?? []).some((number) => /^[1-9]\\d{0,2}[.,]\\d{3}$/.test(number));

const isFigures = (type: FieldType): boolean => type === "number" || type === "integer";

/** A figure of a column whose stated locale writes a comma before the fraction, in canonical form: the comma and the
 *  point of each number in it exchanged, so `1.234,5` is held as `1,234.5` and `1.500-2.000` as `1,500-2,000`. Any other
 *  cell, and text that is a figure in neither form, is held as written. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export function canonicalCell(type: FieldType, locale: FigureLocale | null, cell: string): string {
  if (locale !== "decimal_comma" || !isFigures(type) || !/[.,]/.test(cell)) return cell;
  const exchanged = cell.replace(/(?<=\\d)[.,]|[.,](?=\\d)/g, (mark) => (mark === "." ? "," : "."));
  return parseFigure(exchanged).ok || parseFigure(cell).ok ? exchanged : cell;
}

/** A number as a workbook stores one, in canonical form: a point before its fraction, whatever locale its column states,
 *  since the file stores the number and not how a sheet shows it. One with three places gets a fourth, a zero, so that
 *  nothing that reads the table takes the point for a mark between thousands. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const storedNumber = (cell: string): string => (/^-?[1-9]\\d{0,2}\\.\\d{3}$/.test(cell) ? `${cell}0` : cell);
"""),
("""  for (const [i, given] of read.rows.entries()) {
    const number = read.rowNumbers[i] as number;
""","""  for (const [i, given] of read.rows.entries()) {
    const number = read.rowNumbers[i] as number;
    const numbers = new Set(read.numbers[i]);
"""),
("""      let cell = canonicalCell(column, given[k] ?? null);
""","""      let cell = given[k] ?? null;
      if (cell !== null && isFigures(column.type))
        cell = numbers.has(read.firstColumn + k)
          ? storedNumber(cell)
          : canonicalCell(column.type, column.locale, cell);
"""),
])
sub(D+'src/ingest.ts',[
("""/** One row read into what money's act takes, under the binding's roles: each field as written in the row, or the one
 *  value the binding gives every row;""","""/** What a cell gives money: its text; or `null` for an empty one, and for one the table holds undetermined, which is
 *  never guessed at. An amount is judged as a figure whatever type its column has, since money reads it as one. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
function given({ type, locale }: Column, role: string, cell: string | null): string | null {
  if (cell === null || cell.trim() === "") return null;
  if (role !== "amount") return cellWhy(type, cell, locale) === null ? cell : null;
  const isFigure = type === "number" || type === "integer";
  const figure = isFigure ? cell : canonicalCell("number", locale, cell);
  return cellWhy(isFigure ? type : "number", figure, locale) === null ? figure : null;
}

/** One row read into what money's act takes, under the binding's roles: each field as the table holds it, or the one
 *  value the binding gives every row;"""),
("""crosswalk read through to its other end and that end's space. An empty cell gives no field. */""",
"""crosswalk read through to its other end and that end's space. An empty cell gives no field, nor does an undetermined
 *  one, so that money refuses a row that lacks what it needs. */"""),
("""  for (const [role, given] of Object.entries(roles)) {
    const field = name[role] ?? role;
    if ("value" in given) {
      fields[field] = given.value;
      continue;
    }
    const index = cols.findIndex((one) => one.name === given.column);
    const column = cols[index];
    const cell = row.cells[index];
    if (column === undefined || cell === null || cell === undefined || cell.trim() === "") continue;
""","""  for (const [role, bound] of Object.entries(roles)) {
    const field = name[role] ?? role;
    if ("value" in bound) {
      fields[field] = bound.value;
      continue;
    }
    const index = cols.findIndex((one) => one.name === bound.column);
    const column = cols[index];
    const cell = column === undefined ? null : given(column, role, row.cells[index] ?? null);
    if (column === undefined || cell === null) continue;
"""),
("import {\n  crossed,","import {\n  canonicalCell,\n  cellWhy,\n  crossed,"),
])
sub(D+'contract.ts',[
(""" *  and commas grouping thousands (`1,234.5`), or a comma before the fraction and points grouping (`1.234,5`). A figure
 *  of a column stated in the second is held in canonical form with the two marks exchanged. */""",
""" *  and commas grouping thousands (`1,234.5`), or a comma before the fraction and points grouping (`1.234,5`). A figure
 *  of a column stated in the second is held in canonical form with the two marks exchanged. A number that a workbook
 *  stores as one is in no locale: it is held with a point before its fraction whatever its column states, and with a
 *  fourth place, a zero, where it has three (`1.234` as `1.2340`), so that no reader takes the point for a grouping. */"""),
(""" *  (2,000,000 bytes); the detail names the size and the bound. */""",
""" *  (2,000,000 bytes); the detail names the size and the bound, or, where a member freezes more uses than one table
 *  takes, the bound alone, since they are read no further than that. */"""),
(""" *  frozen table of uses is seen only by who may see each act in it, the power it used, and a document that states each
 *  thing its row tells: who decided, whom it concerned, its day and its grade; and one frozen before what states them
 *  was kept, by nobody, until the same uses are frozen again. */""",
""" *  frozen table of uses is seen only by who may see each act in it, each power it used, and a document that states each
 *  thing its row tells: who decided, whom it concerned, its day and its grade. */"""),
('  | "question"\n  | "reason"\n','  | "question"\n  | "reason"\n  | "seed"\n'),
("""/** A question, terms, a reason, a note or a label is blank or past its limit; the detail names it. */""",
"""/** A question, terms, a reason, a note or a label is blank or past its limit, or a draw's seed is past its own (400
 *  characters); the detail names it. */"""),
(""" *  `null`), and records the visit as the caller's own; a member records only their own testimony. */""",
""" *  `null`), and records the visit as the caller's own; a member records only their own testimony. Exhibits are at most
 *  500, each named once: others are `arguments_malformed`. */"""),
(""" *  confidence, as counts of the set and as shares of it; the estimated count, an exact decimal never rounded; what was
""",""" *  confidence, as counts of the set and as shares of it; the estimated count, a decimal never rounded to a whole one,
 *  but written, as each share is, to 12 places where it doesn't end; what was
"""),
(""" *  as such, several joined by `; `; with no decider stated, the power's office.""",
""" *  as such, several joined by `; `; with no decider stated, the office of the power, or of each it is a use of."""),
])
sub('packages/edge/words/src/words/codes/substrate-datasets.ts',[('    query: "What the set was chosen by",\n','    query: "What the set was chosen by",\n    seed: "The text a sample is drawn by",\n')])
