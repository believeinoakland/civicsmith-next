def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('packages/substrate/patterns/src/patterns.ts',[
("""  if (!uses.every((use) => state.sees(ctx, use.power) && state.kindOf(ctx, use.event) === use.kind)) return false;
""","""  if (![...new Set(uses.map(({ power }) => power))].every((power) => state.sees(ctx, power))) return false;
  if (!uses.every(({ event, kind }) => state.kindOf(ctx, event) === kind)) return false;
"""),
("canonicalJson({ result, uses } as unknown as JsonValue)","canonicalJson(result as unknown as JsonValue)"),
("ON CONFLICT (result_key) DO NOTHING`","ON CONFLICT (result_key) DO UPDATE SET rests_on = excluded.rests_on`"),
(""" *  version held; a run over unchanged data writes nothing new, so what stands keeps when it was found.""",""" *  version held; a run that finds what stands keeps when it was found, and how it read each use now."""),
])
A='packages/substrate/analysis/src/'
sub(A+'workbooks.ts',[
(""" *  constant says whether it is a number the file stores as text. */""",""" *  constant says whether it is a number, one the file stores as text included (\`numberAsText\`), and never a text that
 *  only reads as a figure (\`2019-2020\`, \`5%\`) nor an identifier of digits. */""".replace('\\`','`')),
("""    readonly value: string;
    readonly numberAsText: boolean;
  }[];
  readonly hidden""","""    readonly value: string;
    readonly number: boolean;
    readonly numberAsText: boolean;
  }[];
  readonly hidden"""),
("""// ---- what formulas read ----
""","""/** A rectangle on its sheet. */
type On = { readonly sheet: string; readonly rect: Rect };

/** The last column an address names, `ZZZ`. */
const COLUMNS = 18_278;

/** Of each of a workbook's constants, in their order, whether it lies in any of the rectangles. Each sheet is gone down
 *  once, with how many rectangles lie over each column at the row, so a large sheet read by many formulas costs little
 *  more than their number. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function constantsIn({ constants }: Envelope, rects: readonly On[]): readonly boolean[] {
  const sheets = new Map<string, { readonly cells: (Cell & { readonly index: number })[]; readonly rects: Rect[] }>();
  for (const { sheet, rect } of rects) {
    const on = sheets.get(sheet) ?? { cells: [], rects: [] };
    on.rects.push(rect);
    sheets.set(sheet, on);
  }
  const out = new Array<boolean>(constants.length).fill(false);
  for (const [index, { sheet, cell }] of constants.entries()) {
    const at = sheets.has(sheet) ? cellAt(cell) : null;
    if (at !== null) sheets.get(sheet)?.cells.push({ ...at, index });
  }
  for (const { cells, rects } of sheets.values()) {
    // A tree of counts by column, in which one more rectangle, and how many lie over a column, each take a few steps.
    const counts = new Int32Array(COLUMNS + 2);
    const add = (from: number, by: number) => {
      for (let i = from; i < counts.length; i += i & -i) counts[i] = (counts[i] as number) + by;
    };
    const lay = ({ left, right }: Rect, by: number) => {
      add(left, by);
      add(Math.min(right, COLUMNS) + 1, -by);
    };
    const over = (column: number) => {
      let sum = 0;
      for (let i = column; i > 0; i -= i & -i) sum += counts[i] as number;
      return sum;
    };
    const starting = [...rects].sort((a, b) => a.top - b.top);
    const ending = [...rects].sort((a, b) => (a.bottom < b.bottom ? -1 : a.bottom > b.bottom ? 1 : 0));
    let [begun, ended] = [0, 0];
    for (const { row, column, index } of cells.sort((a, b) => a.row - b.row)) {
      for (let next = starting[begun]; next !== undefined && next.top <= row; next = starting[++begun]) lay(next, 1);
      for (let next = ending[ended]; next !== undefined && next.bottom < row; next = ending[++ended]) lay(next, -1);
      out[index] = over(column) > 0;
    }
  }
  return out;
}

// ---- what formulas read ----
"""),
("function referencesIn(formula: string, sheet: string): readonly { readonly sheet: string; readonly rect: Rect }[] {\n  const out: { sheet: string; rect: Rect }[] = [];",
"function referencesIn(formula: string, sheet: string): readonly On[] {\n  const out: On[] = [];"),
("function readByFormulas(envelope: Envelope): readonly { readonly sheet: string; readonly rect: Rect }[] {","function readByFormulas(envelope: Envelope): readonly On[] {"),
("function stopsShort(envelope: Envelope): (range: { readonly sheet: string; readonly rect: Rect }) => boolean {","function stopsShort(envelope: Envelope): (range: On) => boolean {"),
("    if (at === null || !parseFigure(one.value).ok) continue;","    if (at === null || !one.number) continue;"),
("""  const read = envelope.hidden.length === 0 ? [] : readByFormulas(envelope);
  for (const one of envelope.constants) {
    if (one.numberAsText) out.push({ kind: "number_as_text", sheet: one.sheet, cell: one.cell });
    const at = cellAt(one.cell);
    const hidden = envelope.hidden.some(
      (part) =>
        part.sheet === one.sheet &&
        (part.what === "sheet" ||
          (at !== null &&
            (part.what === "rows"
              ? at.row >= part.first && at.row <= part.last
              : at.column >= part.first && at.column <= part.last))),
    );
    if (hidden && at !== null && read.some((cells) => cells.sheet === one.sheet && within(cells.rect, at)))
      out.push({ kind: "hidden_input", sheet: one.sheet, cell: one.cell });
  }
""","""  const read = constantsIn(envelope, envelope.hidden.length === 0 ? [] : readByFormulas(envelope));
  const hidden = constantsIn(envelope, envelope.hidden.map(hiddenPart));
  for (const [i, one] of envelope.constants.entries()) {
    if (one.numberAsText) out.push({ kind: "number_as_text", sheet: one.sheet, cell: one.cell });
    if (hidden[i] && read[i]) out.push({ kind: "hidden_input", sheet: one.sheet, cell: one.cell });
  }
"""),
("""/** The lint of a workbook as captured:""","""/** The rectangle of a hidden part: a whole sheet, or its rows or columns from one end to the other. */
function hiddenPart(part: Envelope["hidden"][number]): On {
  const all = { top: 1, left: 1, bottom: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY };
  if (part.what === "sheet") return { sheet: part.sheet, rect: all };
  const { sheet, first, last } = part;
  return {
    sheet,
    rect: part.what === "rows" ? { ...all, top: first, bottom: last } : { ...all, left: first, right: last },
  };
}

/** The lint of a workbook as captured:"""),
("""  return bindings
    .filter((binding) => binding.withdrawn === null)
    .map((binding) => {
""","""  const standing = bindings.filter((binding) => binding.withdrawn === null);
  // The constants of each bound sheet are placed once, whatever the number of bindings to it.
  const constants = new Map<string, (Cell & { readonly value: string })[]>(standing.map(({ sheet }) => [sheet, []]));
  for (const { sheet, cell, value } of envelope.constants) {
    const at = constants.has(sheet) ? cellAt(cell) : null;
    if (at !== null) constants.get(sheet)?.push({ ...at, value });
  }
  return standing.map((binding) => {
"""),
("""      for (const one of envelope.constants) {
        const at = one.sheet === binding.sheet ? cellAt(one.cell) : null;
        if (at !== null && within(rect, at)) held.set((at.row - rect.top) * wide + at.column - rect.left, one.value);
      }
""","""      for (const one of constants.get(binding.sheet) ?? [])
        if (within(rect, one)) held.set((one.row - rect.top) * wide + one.column - rect.left, one.value);
"""),
("""      return { binding: binding.id, agree: size - differing.length, differ: differing.length, differing: listed };
    });
""","""      return { binding: binding.id, agree: size - differing.length, differ: differing.length, differing: listed };
  });
"""),
("""  const read = readByFormulas(envelope);
  const free = envelope.constants.flatMap((one) => {
    const at = cellAt(one.cell);
    if (at === null || rects.some((bound) => bound.sheet === one.sheet && within(bound.rect, at))) return [];
    return [{ read: read.some((cells) => cells.sheet === one.sheet && within(cells.rect, at)) }];
  });
  if (free.some((one) => one.read))
""","""  const read = constantsIn(envelope, readByFormulas(envelope));
  const bound = constantsIn(envelope, rects);
  const free = read.filter((_, i) => !bound[i]);
  if (free.includes(true))
"""),
("  if (envelope.unread.length > 0 && free.some((one) => !one.read))\n","  if (envelope.unread.length > 0 && free.includes(false))\n"),
("""    constants: read.constants.map(({ sheet, cell, value, numberAsText }) => ({
      sheet,
      cell,
      value,
      numberAsText: numberAsText && !isIdentifier(value),
    })),
""","""    constants: read.constants.map(({ sheet, cell, value, kind, numberAsText }) => {
      const isKept = !numberAsText || !isIdentifier(value);
      return {
        sheet,
        cell,
        value,
        number: kind === null && WRITTEN_NUMBER.test(value.trim()) && isKept,
        numberAsText: numberAsText && isKept,
      };
    }),
"""),
("""  const lint = lintOf(envelope, errorsOf(read));
""","""  // While the file was read, the caller may have left the project, or lost the file.
  if (!focusAllowed(state, ctx, focus)) return refuse("focus_refused");
  const { document } = captured.value;
  if (!state.sees(ctx, document)) return refuse("capture_unknown");
  const waiting = heldOutOfUse(state, ctx, [document]);
  if (waiting !== null) return waiting;
  const lint = lintOf(envelope, errorsOf(read));
"""),
("        document: captured.value.document,\n","        document,\n"),
("""  if (cited !== null && !cited.ok) return cited;
  const at = state.now();
""","""  if (cited !== null && !cited.ok) return cited;
  // While the passage was asked for, the caller may have lost sight of what the workbook rests on.
  if (workbookRow(state, ctx, calculation) === null) return refuse("workbook_unknown");
  const at = state.now();
"""),
('import { type CitationCode, judgePassage, readCapture }','import { type CitationCode, heldOutOfUse, judgePassage, readCapture }'),
])
sub(A+'citations.ts',[("\nfunction heldOutOfUse(","\nexport function heldOutOfUse(")])
sub(A+'proposals.ts',[
("""    if (!inputs.every((input) => refSeen(state, ctx, input.ref))) return "table_unknown";
""","""    if (proposed && !inputs.every((input) => refSeen(state, ctx, input.ref))) return "table_unknown";
"""),
])
sub(A+'model-uses.ts',[
("""const input = record("An input.", {
  name: text("The name the recipe calls it by."),
  ref: either("What it refers to.", [
    record("A table.", { table: text("The table's key.") }),
    record("Money facts.", { moneyFacts: list("Their ids.", text("An id."), { least: 1 }) }),
    record("A figure a passage states.", {
      figure: json("The figure, exactly as a read answered it."),
      cites: passage("The passage that states it."),
    }),
    record("Another calculation.", { calculation: text("Its id.") }),
    record("A frozen set.", { set: text("Its key.") }),
    record("A recorded draw.", { draw: text("Its key.") }),
  ]),
});
""","""const held = [
  record("A table.", { table: text("The table's key.") }),
  record("Money facts.", { moneyFacts: list("Their ids.", text("An id."), { least: 1 }) }),
  record("Another calculation.", { calculation: text("Its id.") }),
  record("A frozen set.", { set: text("Its key.") }),
  record("A recorded draw.", { draw: text("Its key.") }),
];
const figure = record("A figure a passage states.", {
  figure: json("The figure, exactly as a read answered it."),
  cites: passage("The passage that states it."),
});
const inputOf = (refs: Parameters<typeof either>[1]) =>
  record("An input.", { name: text("The name the recipe calls it by."), ref: either("What it refers to.", refs) });
const input = inputOf([...held, figure]);
/** An input of a recipe proposed, which carries no figure. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
const inputProposed = inputOf(held);
"""),
("""            inputs: list("Its inputs.", input),
            recipe,
          }),""","""            inputs: list("Its inputs, none of them a figure.", inputProposed),
            recipe,
          }),"""),
])
sub(A+'calculations.ts',[
("""  const now = state.now();
  return accept((tx: Transaction): CalculationId => {
    const made""","""  // While the passages and the evidence were asked for, the caller may have left the project, or lost sight of an input.
  if (!focusAllowed(state, ctx, given.focus)) return refuse("focus_refused");
  const lost = asked.inputs.find(({ ref }) => !refSeen(state, ctx, ref));
  if (lost !== undefined) return refused({ ok: false, code: "input_unknown", facts: [inputNamed(lost.name)] });
  const now = state.now();
  return accept((tx: Transaction): CalculationId => {
    const made"""),
("import { bindInput, calculationRow, countedSeen, gradeSeen, inputsHeld, THRESHOLD_NAME }","import { bindInput, calculationRow, countedSeen, gradeSeen, inputsHeld, refSeen, THRESHOLD_NAME }"),
("import { about, CODES_OF, part,","import { about, CODES_OF, inputNamed, part,"),
("""/** The spreadsheet function each rounding mode is written as. A spreadsheet's `ROUND` takes a tie away from zero, so
 *  half-even and half-up part only on an exact tie at the last place kept. */
const ROUNDING = { half_even: "ROUND", half_up: "ROUND", down: "ROUNDDOWN", up: "ROUNDUP" } as const;
""","""/** The spreadsheet function each rounding mode is written as. A spreadsheet's `ROUND` takes a tie away from zero, as
 *  half-up does; half-even takes it so only where `roundsAlike`. */
const ROUNDING = { half_even: "ROUND", half_up: "ROUND", down: "ROUNDDOWN", up: "ROUNDUP" } as const;

/** Whether a quotient rounds in a mode as the function the mode is written as rounds it: always but for half-even, which
 *  parts from `ROUND` on an exact tie whose even neighbour is the one nearer zero. */
// canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
function roundsAlike(of: WriteValue | null, by: WriteValue | null, { places, mode }: Rounding): boolean {
  if (mode !== "half_even") return true;
  const [a, b] = [numberOf(of), numberOf(by)];
  if (a === null || b === null) return false;
  const exact = (one: Decimal): Figure => {
    const written = decimalText(one);
    return { value: written.replace("-", ""), sign: written.startsWith("-") ? "-" : "+", precision: "exact" };
  };
  const rounded = (how: Rounding["mode"]) => JSON.stringify(divide(exact(a), exact(b), { places, mode: how }));
  return rounded(mode) === rounded("half_up");
}
"""),
(""" *  formula states (a group, span, join, sort, or a selection whose tests none states, or that would take other rows of
 *  the sheet than the evaluator took) is written as its stored value, which is what it is. */""",
""" *  formula states (a group, span, join, sort, a selection whose tests none states, or that would take other rows of the
 *  sheet than the evaluator took, or a rounding that `ROUND` would take the other way) is written as its stored value,
 *  which is what it is. */"""),
("""  figures: ReadonlyMap<string, string>,
): ReadonlyMap<string, string> {""","""  figures: ReadonlyMap<string, FigurePlace>,
): ReadonlyMap<string, string> {"""),
("""    figures.get(name) ?? (out.has(name)""","""    figures.get(name)?.at ?? (out.has(name)"""),
("""      const rounding = ROUNDING[step.mode ?? ratioDefault.mode];
      formula = n === null || d === null ? null : `${rounding}((${n})/(${d}),${step.places ?? ratioDefault.places})`;
""","""      const rounding = { places: step.places ?? ratioDefault.places, mode: step.mode ?? ratioDefault.mode };
      const { numerator, denominator } = outputOf(step.as) as Ratio;
      const isStated = n !== null && d !== null && roundsAlike(cellOf(numerator), cellOf(denominator), rounding);
      formula = isStated ? `${ROUNDING[rounding.mode]}((${n})/(${d}),${rounding.places})` : null;
"""),
("""      formula = of === null ? null : `${ROUNDING[step.mode]}(${of},${step.places})`;
""","""      const held = figures.get(step.of)?.held ?? cellOf(outputOf(step.of));
      formula =
        of !== null && roundsAlike(held, { number: "1" }, step) ? `${ROUNDING[step.mode]}(${of},${step.places})` : null;
"""),
("""  const rowOf = new Map(trace.map((one, i) => [one.step, i + 1]));
""","""  const rowOf = new Map(trace.map((one, i) => [one.step, i + 1]));
  const outputOf = (name: string) => trace.find((one) => one.step === name)?.output;
"""),
("""/** A column's letters, from its index counted from zero. */""","""/** A figure input as exported: the cell it is written in, and what that holds. */
type FigurePlace = { readonly at: string; readonly held: WriteValue | null };

/** A column's letters, from its index counted from zero. */"""),
("  const figures = new Map<string, string>();\n","  const figures = new Map<string, FigurePlace>();\n"),
("""      figureRows.push([{ text: input.name }, cellOf(one.bound)]);
      if (!isRange(one.bound)) figures.set(input.name, `'${INPUTS_SHEET}'!B${figureRows.length}`);
""","""      const held = cellOf(one.bound);
      figureRows.push([{ text: input.name }, held]);
      if (!isRange(one.bound)) figures.set(input.name, { at: `'${INPUTS_SHEET}'!B${figureRows.length}`, held });
"""),
("""    figureRows.push([{ text: THRESHOLD_NAME }, cellOf(threshold.value)]);
    if (!isRange(threshold.value)) figures.set(THRESHOLD_NAME, `'${INPUTS_SHEET}'!B${figureRows.length}`);
""","""    const held = cellOf(threshold.value);
    figureRows.push([{ text: THRESHOLD_NAME }, held]);
    if (!isRange(threshold.value))
      figures.set(THRESHOLD_NAME, { at: `'${INPUTS_SHEET}'!B${figureRows.length}`, held });
"""),
])
sub(A+'compute.ts',[
("""  const met =
    settled === null || threshold.comparator === "within"
      ? "undetermined"
      : threshold.comparator""","""  const met =
    threshold.comparator === "within" && figure !== null
      ? isWithin(figure, threshold.figure)
      : settled === null
        ? "undetermined"
      : threshold.comparator"""),
("""/** The reading of whether a target was met: met""","""/** Whether a figure meets a target that is a range: met where all it may stand for lies in the range, whatever a bound
 *  rounded in print stands for; not met where none does; else undetermined. */
// canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
// canon:8ghvb1 — Undetermined is a first-class answer
function isWithin(figure: Figure, range: Figure): "met" | "not_met" | "undetermined" {
  const relation = relate(figure, range);
  if (relation === "equal") return "met";
  if (relation === "lower" || relation === "higher") return "not_met";
  const [one, all] = [figureReading(figure), figureReading(range)];
  if (!("why" in relation) || relation.why !== "readings_overlap" || !one.ok || !all.ok) return "undetermined";
  const [low, high] =
    range.precision === "range"
      ? [range.low, range.high]
      : [`${range.sign === "-" ? "-" : ""}${range.value}`, `${range.sign === "-" ? "-" : ""}${range.value}`];
  // A bound rounded in print reads as far either side of what is printed: what is surely inside lies past both.
  const inner = (printed: string, outer: Decimal): Decimal | null => {
    const at = parseDecimal(printed);
    const away = decimalText(outer);
    const back = parseDecimal(away.startsWith("-") ? away.slice(1) : `-${away}`);
    return at === null || back === null ? null : addDecimals(addDecimals(at, at), back);
  };
  const [from, to] = [inner(low, all.lo), inner(high, all.hi)];
  if (from === null || to === null) return "undetermined";
  return compareDecimals(one.lo, from) >= 0 && compareDecimals(one.hi, to) <= 0 ? "met" : "undetermined";
}

/** The reading of whether a target was met: met"""),
])
