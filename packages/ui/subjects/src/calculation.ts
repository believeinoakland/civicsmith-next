// Calculation: a figure worked out, with how, from what, and out of how many; a member's own spreadsheet tied to the
// record; a table read in; and the spot-check that sets a count beside what members saw.

import { codeWord } from "@civicsmith/edge-words";
import type { AddressVersion, CapturePage } from "@civicsmith/intake-capture";
import type { Calculation, Workbook } from "@civicsmith/substrate-analysis";
import type { Table } from "@civicsmith/substrate-datasets";
import {
  act,
  bigNumber,
  called,
  facts,
  field,
  heading,
  identifier,
  layout,
  link,
  look,
  moment,
  type Reading,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { aCheck, aNote, aTable, aWorkbook, DAYS_FIELD, type From, tieAnInput, workOut } from "./calculation-forms.ts";
import {
  BEGUN,
  type CalculationView,
  inputSaid,
  isRead,
  type Memory,
  ofAddress,
  opens,
  partsOfShare,
  partsOfStep,
  partsSaid,
  percent,
  type Reads,
  resultSaid,
  type SourceKey,
  TYPES,
  valueSaid,
} from "./calculation-page.ts";
import { type Frame, frameFound, spotCheckOn } from "./calculation-spot.ts";
import { lookForSource } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  atTimes,
  bundled,
  calculationAt,
  dateShown,
  drawAt,
  figureText,
  gapless,
  gradeOf,
  inLine,
  type Named,
  type Names,
  named,
  note,
  passageNamed,
  placeZone,
  standardAt,
  tableAt,
  UNTOLD,
} from "./parts.ts";

const SOURCES: readonly SourceKey[] = ["table", "workbook", "cites", "photo", "sample", "account"];
const ROWS = 20;
const OVER = 50;
/** The most of the member's own accounts that are offered for a visit. */
const ACCOUNTS = 50;

/** What it came to, large, and out of what. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function cameTo({ results, terms, kind }: Calculation): View {
  const { value, denominator } = results;
  const parts = partsOfShare({ results });
  const isShare = kind === "share" && "figure" in value && "value" in value.figure;
  return bigNumber(
    parts !== null ? partsSaid(parts) : valueSaid(value),
    inLine(
      parts === null
        ? denominator === null
          ? null
          : said({ key: "screen.calculation.out-of", values: { whole: figureText(denominator) } })
        : isShare && "value" in value.figure
          ? called(percent(value.figure.value))
          : valueSaid(value),
      written(terms.counts),
    ),
  );
}

/** What was left out of the count, and never counted as nothing. */
function countedApart({ results: { apart, transfersBetweenFunds } }: Calculation): ViewPart {
  const all = [
    apart.undetermined === 0
      ? null
      : ({ key: "screen.calculation.apart-untold", values: { count: apart.undetermined } } as const),
    apart.outOfView === 0
      ? null
      : ({ key: "screen.calculation.apart-unseen", values: { count: apart.outOfView } } as const),
    apart.withdrawn === 0
      ? null
      : ({ key: "screen.calculation.apart-withdrawn", values: { count: apart.withdrawn } } as const),
  ].filter((one) => one !== null);
  return [...all.map((one) => note(one)), transfersBetweenFunds ? note("screen.calculation.with-transfers") : null];
}

/** Whether a target was met, where it binds the body measured; and else only how the figure stands to it. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function againstTarget({ target }: Calculation): ViewPart {
  if (target === null) return null;
  const { reading, norm, definition } = target;
  return layout(
    "box",
    reading.binds === true
      ? strong(said(codeWord("analysis", reading.met)))
      : together(
          strong(said(codeWord("analysis", reading.comparison))),
          called(" · "),
          reading.binds === false
            ? said("screen.calculation.target-benchmark")
            : undetermined(said(codeWord("norms", reading.why))),
        ),
    called(" · "),
    link(standardAt(norm), said("screen.calculation.the-target")),
    layout("small", said(codeWord("analysis.target-reading.definition", definition))),
  );
}

/** How it was worked out: each step, what went in and how good each is, and where it stands. */
function method(view: CalculationView, given: Calculation, names: Names, from: From): View {
  const { results, methodNote, inputs, grade, accepted, passagesUndetermined } = given;
  return section(
    "screen.calculation.method",
    together(
      results.trace.length === 0
        ? null
        : layout(
            "sheet",
            ...results.trace.map(({ step, op, inputRows, output, setAside }) =>
              row({
                key: step,
                mark: withIcon("finding"),
                words: strong(said(codeWord("calc", op))),
                end:
                  typeof output === "string"
                    ? said(codeWord("analysis", output))
                    : "rows" in output
                      ? said({ key: "screen.calculation.rows", values: { count: output.rows } })
                      : "undetermined" in output
                        ? undetermined(said(codeWord("calc", output.why)))
                        : "numerator" in output
                          ? inLine(
                              "undetermined" in output.value
                                ? undetermined(said(codeWord("calc", output.value.why)))
                                : called(figureText(output.value)),
                              ofIts(output),
                            )
                          : called(figureText(output)),
                beneath: [
                  inputRows === null ? null : said({ key: "screen.calculation.rows-in", values: { count: inputRows } }),
                  ...asideOf(setAside),
                  ...conditionsOf(given, step),
                ],
              }),
            ),
          ),
      methodNote === null ? null : written(methodNote),
      subsection(
        "screen.calculation.inputs",
        layout(
          "sheet",
          ...inputs.map((input) => {
            const how = grade.inputs.find(({ name }) => name === input.name);
            return row({
              key: input.name,
              mark: withIcon("document"),
              words: inputSaid(input, names),
              end: how === undefined ? null : gradeOf(how.grade),
              beneath: how === undefined ? null : said(codeWord("analysis", how.why)),
            });
          }),
        ),
      ),
      grade.parties === null ? null : together(said("screen.money.parties-grade"), gapless, gradeOf(grade.parties)),
      passagesUndetermined.length === 0
        ? null
        : together(
            said({ key: "screen.calculation.passages-untold", values: { count: passagesUndetermined.length } }),
            gapless,
            undetermined(said("screen.subject.unchecked")),
          ),
      standing(given),
      layout(
        "acts",
        opens(view, "work", "screen.calculation.work", accepted !== null),
        opens(view, "table", "screen.calculation.declare-table"),
        accepting(given),
      ),
      formsOn(view, from),
    ),
  );
}
/** Where it stands: whether it was checked, when and in what version of the method it was worked out, and who accepted
 *  it. */
// canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
const standing = ({ status, method: version, computedAt, accepted }: Calculation): View =>
  layout(
    "note",
    inLine(
      said(codeWord("analysis", status)),
      together(said("screen.calculation.worked-out"), gapless, moment(computedAt)),
      together(said("screen.calculation.method-version"), gapless, identifier(version)),
      accepted === null
        ? said("screen.calculation.not-accepted")
        : together(
            said({ key: "screen.calculation.accepted", values: { member: accepted.by } }),
            gapless,
            moment(accepted.at),
          ),
    ),
  );
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
const accepting = ({ id, accepted }: Calculation): ViewPart =>
  accepted !== null
    ? null
    : act(OPS.acceptCalculation, { tone: "primary", args: ({ reason }) => ({ calculation: id, reason }) });
/** The rows a step set aside, by why each was. */
// canon:8ghvb1 — Undetermined is a first-class answer
const asideOf = (setAside: Calculation["results"]["trace"][number]["setAside"]): readonly ViewPart[] =>
  [...new Set(setAside.map(({ why }) => why))].map((why) =>
    inLine(
      said({
        key: "screen.calculation.rows-aside",
        values: { count: setAside.filter((one) => one.why === why).length },
      }),
      undetermined(said(codeWord("calc", why))),
    ),
  );
const ofIts = (output: Parameters<typeof partsOfStep>[0]): ViewPart => {
  const parts = partsOfStep(output);
  return parts === null ? null : partsSaid(parts);
};
/** What a step asked of a row, as its recipe has it. */
const conditionsOf = ({ recipe }: Calculation, step: string): readonly ViewPart[] => {
  const one = recipe?.steps.find(({ as }) => as === step);
  if (one?.op === "select")
    return one.where.map(({ field: name, test, value }) =>
      inLine(
        name === DAYS_FIELD ? said("screen.calculation.days-between") : called(name),
        said(`screen.calculation.test-${test}`),
        called(Array.isArray(value) ? value.join(" – ") : String(value)),
      ),
    );
  if (one?.op === "span") return [inLine(called(one.start), called(one.end), said(codeWord("calc", one.unit)))];
  return one?.op === "sum" ? [called(one.field)] : [];
};

const formsOn = (view: CalculationView, from: From | null): ViewPart => {
  const { form } = view.memory;
  if (form === "work") return section("screen.calculation.work", workOut(view, from));
  if (form === "table") return section("screen.calculation.declare-table", aTable(view));
  return form === "workbook" ? section("screen.calculation.add-workbook", aWorkbook(view)) : null;
};

/** A member's spreadsheet: what each input cell is tied to and whether they agree, what working it out again found, the
 *  usual faults looked for, how it was made, and a second member's check. */
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
function workbookOn(view: CalculationView, whole: Calculation, { given, names }: Named<Workbook>): View {
  const { memory } = view;
  const { calculation, bindings, comparisons, recomputes, lint, methodNotes, checks, grade } = given;
  const { by } = whole;
  const last = recomputes.at(-1);
  const written_ = methodNotes.at(-1);
  return together(
    subsection(
      "screen.calculation.tied-cells",
      bindings.length === 0 ? note("screen.calculation.tied-none") : null,
      layout(
        "sheet",
        ...bindings.map(({ id, sheet, range, source, withdrawn, passagesUndetermined }) => {
          const told = comparisons.find(({ binding }) => binding === id);
          return row({
            key: id,
            mark: withIcon("connection"),
            words: together(
              called(`${sheet}!${range} – `),
              "table" in source
                ? link(tableAt(source.table), called(source.range))
                : inLine(called(figureText(source.figure)), passageNamed(names, source.cites)),
            ),
            end:
              withdrawn !== null
                ? tag("screen.calculation.tie-withdrawn", { as: "attention" })
                : act(OPS.unbindWorkbookInput, {
                    key: id,
                    tone: "quiet",
                    args: ({ reason }) => ({ calculation, binding: id, reason }),
                  }),
            beneath: [
              passagesUndetermined.length === 0 ? null : undetermined(said("screen.subject.unchecked")),
              ...(told === undefined
                ? []
                : [
                    said({ key: "screen.calculation.cells-agree", values: { count: told.agree } }),
                    told.differ === 0
                      ? null
                      : said({ key: "screen.calculation.cells-differ", values: { count: told.differ } }),
                    ...told.differing.map(({ cell, held, source: from }) => called(`${cell}: ${held} – ${from}`)),
                  ]),
            ],
          });
        }),
      ),
    ),
    subsection(
      "screen.calculation.again",
      last === undefined
        ? note("screen.calculation.again-never")
        : together(
            inLine(
              strong(said(codeWord("analysis", last.outcome))),
              last.why === null ? null : undetermined(said(codeWord("analysis", last.why.why))),
              last.engine === null ? null : called(`${last.engine.name} ${last.engine.version}`),
              moment(last.at),
            ),
            // Where nothing was worked out nothing was compared, and a count of none would say that nothing differs.
            last.outcome === "not_recomputed_here"
              ? note("screen.calculation.again-not-here")
              : facts([
                  ["screen.calculation.again-agree", called(String(last.counts.agree))],
                  ["screen.calculation.again-differ", called(String(last.counts.differ))],
                  ["screen.calculation.again-cannot", called(String(last.counts.cannotCompute))],
                  ["screen.calculation.again-volatile", called(String(last.counts.volatile))],
                  // canon:pm595q — A cell whose cached value is an error while the engine gives a value is a stale cache, not a disagreement
                  ["screen.calculation.again-stale", called(String(last.counts.staleCache))],
                ]),
            last.outcome === "not_recomputed_here" ? null : note("screen.calculation.again-says"),
          ),
    ),
    // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
    subsection(
      "screen.calculation.lint",
      lint.length === 0 ? note("screen.calculation.lint-none") : null,
      layout(
        "sheet",
        ...lint.map(({ kind, sheet, cell, notes }) =>
          row({
            key: `${kind} ${sheet} ${cell}`,
            mark: withIcon("hint"),
            words: inLine(said(codeWord("analysis.lint-kind", kind)), called(`${sheet}!${cell}`)),
            beneath: notes.map((one) => together(written(one.note), called(` – ${one.by}`))),
            says: together(
              field({
                name: `lint ${kind} ${sheet} ${cell} ${notes.length}`,
                label: "screen.calculation.lint-note",
                takes: "line",
                ownWords: true,
              }),
              act(OPS.noteLint, {
                reason: "own",
                args: ({ typed }) => {
                  const words = typed(`lint ${kind} ${sheet} ${cell} ${notes.length}`).trim();
                  return words === ""
                    ? { missing: "screen.calculation.lint-note-needed" }
                    : { calculation, kind, sheet, cell, note: words };
                },
              }),
            ),
          }),
        ),
      ),
      note("screen.calculation.lint-says"),
    ),
    written_ === undefined
      ? note("screen.calculation.note-none")
      : facts([
          ["screen.calculation.note-purpose", written(written_.purpose)],
          ["screen.calculation.note-sources", written(written_.sources)],
          ["screen.calculation.note-steps", written(written_.steps)],
          ["screen.calculation.note-limitations", written(written_.limitations)],
        ]),
    ...checks.map((one) =>
      inLine(
        said({ key: "screen.calculation.checked-by", values: { member: one.by } }),
        said(codeWord("analysis", one.outcome)),
        moment(one.at),
        one.note === null ? null : written(one.note),
      ),
    ),
    grade.inputs.length === 0
      ? null
      : subsection(
          "screen.calculation.inputs",
          layout(
            "sheet",
            ...grade.inputs.map(({ name, grade: one, why }) =>
              row({
                key: name,
                mark: withIcon("document"),
                words: called(name),
                end: gradeOf(one),
                beneath: said(codeWord("analysis", why)),
              }),
            ),
          ),
        ),
    standing(whole),
    layout(
      "acts",
      opens(view, "bind", "screen.calculation.tie"),
      act(OPS.recomputeWorkbook, { args: () => ({ calculation }) }),
      opens(view, "note", "screen.calculation.record-note"),
      by === view.me?.member ? null : opens(view, "check", "screen.calculation.record-check"),
      accepting(whole),
    ),
    memory.form === "bind" ? section("screen.calculation.tie", tieAnInput(view, calculation)) : null,
    memory.form === "note" ? section("screen.calculation.record-note", aNote(view, calculation)) : null,
    memory.form === "check" ? section("screen.calculation.record-check", aCheck(view, calculation)) : null,
  );
}

const spreadsheet = (view: CalculationView, body: ViewPart): View =>
  section(
    "screen.calculation.workbook",
    together(
      body,
      layout("acts", opens(view, "workbook", "screen.calculation.add-workbook")),
      view.memory.form === "workbook" ? formsOn(view, null) : null,
    ),
  );

/** What a sample for the calculation can be drawn from. */
function frameOf(view: CalculationView, { inputs, question }: Calculation): Frame {
  for (const { ref } of inputs) {
    if ("set" in ref) return { set: ref.set };
    if ("moneyFacts" in ref) return { ids: ref.moneyFacts, query: question };
  }
  const found = frameFound(view);
  return "cannot" in found && found.cannot === "nothing" && inputs.some(({ ref }) => "table" in ref)
    ? { cannot: "table" }
    : found;
}

/** What was worked out from the same thing, each leading to its own page. */
const overThis = ({ readings }: CalculationView): View =>
  section(
    "screen.calculation.over",
    state(
      atTimes(readings.over) ?? { is: "waiting" },
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map((one) =>
              row({
                key: one.id,
                mark: withIcon("finding"),
                words: strong(link(calculationAt(one.id), written(one.question))),
                end: resultSaid(one),
                beneath:
                  one.status === "stale" || one.status === "differs"
                    ? said(`screen.calculation.status-${one.status}`)
                    : null,
              }),
            ),
          ),
          next === null ? null : note("screen.calculation.over-more"),
        ),
      { none: ({ items }) => items.length === 0, empty: note("screen.calculation.over-none") },
    ),
  );

/** A table that was read in: its columns, what could not be read of it, and its first rows. */
const tableOn = (view: CalculationView): View =>
  state(atTimes(view.readings.table) ?? { is: "waiting" }, ({ given: { table, rows }, more: { from } }) =>
    together(
      layout("note", said("screen.calculation.read-from"), gapless, inLine(fileSaid(from), extentSaid(table.extent))),
      layout(
        "note",
        said({ key: "screen.calculation.rows", values: { count: table.rows } }),
        called(" · "),
        said({ key: "screen.calculation.read-in-by", values: { member: table.by } }),
        gapless,
        moment(table.at),
      ),
      table.supersededBy === null
        ? null
        : together(
            said("screen.calculation.table-newer"),
            gapless,
            link(tableAt(table.supersededBy), said("screen.calculation.a-table")),
          ),
      layout(
        "sheet",
        ...table.columns.map(({ name, type, unit }, nth) =>
          row({
            key: name,
            mark: withIcon("document"),
            words: strong(called(name)),
            end: inLine(said(TYPES[type]), unit === null ? null : called(unit)),
            beneath: called(
              rows.items
                .slice(0, ROWS)
                .map(({ cells }) => cells[nth] ?? "–")
                .slice(0, 5)
                .join(" · "),
            ),
          }),
        ),
      ),
      table.undetermined.count === 0
        ? null
        : together(
            note({ key: "screen.calculation.cells-untold", values: { count: table.undetermined.count } }),
            ...table.undetermined.listed
              .slice(0, ROWS)
              .map(({ row: nth, column, why }) =>
                inLine(called(`${nth}, ${column}`), undetermined(said(codeWord("analysis", why)))),
              ),
          ),
      layout("acts", opens(view, "work", "screen.calculation.work", true)),
      formsOn(view, { table }),
      overThis(view),
    ),
  );

/** The document that holds the file a table was read from; and which part of the file it is. */
const fileSaid = (from: Reading<CapturePage<AddressVersion>>): View => {
  if (from.is === "waiting") return said("screen.shell.loading");
  const [first] = from.is === "read" ? from.value.items : [];
  if (first === undefined) return said(from.is === "read" ? "screen.subject.document-unseen" : UNTOLD.unread);
  return thing({
    kind: "document",
    id: first.document,
    name: said("screen.calculation.its-document"),
    card: [said("screen.subject.document-card")],
  });
};
const extentSaid = (extent: Table["extent"]): View =>
  "whole" in extent
    ? said("screen.calculation.whole-file")
    : extent.range === null
      ? said({ key: "screen.calculation.whole-sheet", values: { sheet: extent.sheet } })
      : called(`${extent.sheet}!${extent.range}`);

/** The parts of a page that is of no calculation: a table, a trail, a sample, or nothing yet. */
function begin(view: CalculationView, of: ReturnType<typeof ofAddress>): View {
  const { readings, memory } = view;
  const set = isRead(atTimes(readings.set));
  const titles = {
    table: "screen.calculation.table-title",
    trail: "screen.calculation.title",
    draw: "screen.calculation.spot",
    nothing: "screen.calculation.title",
    calculation: "screen.calculation.title",
  } as const;
  return together(
    heading("screen.calculation.purpose", titles[of.of], said("screen.calculation.says")),
    of.of === "table" ? tableOn(view) : null,
    of.of !== "trail"
      ? null
      : state(atTimes(readings.set) ?? { is: "waiting" }, () =>
          together(
            section(
              "screen.calculation.work",
              set === null || set.included.length === 0
                ? note("screen.calculation.trail-empty")
                : workOut(view, { money: set.included.map(({ fact }) => fact) }),
            ),
          ),
        ),
    of.of !== "nothing"
      ? null
      : together(
          note("screen.calculation.begin"),
          // Each form opens under its button, one at a time, so that none is emptied beneath the member as another opens.
          layout("acts", opens(view, "table", "screen.calculation.declare-table", true)),
          view.memory.form === "table" ? formsOn(view, null) : null,
          spreadsheet(view, null),
        ),
    of.of === "draw" || of.of === "nothing"
      ? spotCheckOn(view, of.of === "draw" ? of.id : (memory.draw?.key ?? null), frameFound(view))
      : null,
    of.of !== "draw" ? null : overThis(view),
  );
}

// canon:x6e7zq — Calculation
export const calculation: Screen<Reads, Memory> = {
  id: "calculation",
  at: AT.calculation,
  frame: "working",
  title: "screen.calculation.title",
  place: "projects",
  opens: ["calculation"],
  memory: BEGUN,
  asks: ({ subject }, memory, _me, _beside, now) => {
    const of = ofAddress(subject);
    const { source, form, draw } = memory;
    const document = (form === "workbook" ? source.workbook : source.table).chosen?.passage.document ?? null;
    const input = of.of === "table" || of.of === "draw" ? of.id : null;
    const spot = draw?.key ?? (of.of === "draw" ? of.id : null);
    return {
      ...(of.of === "calculation" && {
        read: named(look(OPS.readCalculation, { calculation: of.id }), ({ inputs }) => ({
          documents: inputs.flatMap(({ ref }) => ("figure" in ref ? [ref.cites.document] : [])),
        })),
        // Of the sample it rests on, where it rests on one: which that is, is told by the calculation itself.
        spots: bundled(look(OPS.readCalculation, { calculation: of.id }), ({ inputs }) =>
          Object.fromEntries(
            inputs.flatMap(({ ref }) =>
              "draw" in ref ? [[ref.draw, look(OPS.spotCheck, { draw: ref.draw, confidence: null })]] : [],
            ),
          ),
        ),
        workbook: named(look(OPS.readWorkbook, { calculation: of.id }), ({ bindings }) => ({
          documents: bindings.flatMap(({ source: from }) => ("cites" in from ? [from.cites.document] : [])),
        })),
      }),
      ...(of.of === "table" && {
        table: bundled(look(OPS.readTable, { table: of.id, after: null, limit: ROWS }), ({ table }) => ({
          from: look(OPS.heldAt, { at: { capture: table.capture }, after: null, limit: 1 }),
        })),
      }),
      ...(form === "visit" && { accounts: look(OPS.myObservations, { after: null, limit: ACCOUNTS }) }),
      ...(of.of === "trail" && { set: look(OPS.readSet, { set: of.id, at: null }) }),
      ...(input !== null && { over: look(OPS.calculationsOf, { focus: null, input, after: null, limit: OVER }) }),
      ...(spot !== null && { spot: look(OPS.spotCheck, { draw: spot, confidence: null }) }),
      ...((form === "work" || form === "workbook" || form === "saw" || form === "visit" || of.of === "trail") && {
        zone: placeZone(now),
      }),
      ...(document !== null && { chosen: look(OPS.heldDocument, { document }) }),
      ...Object.fromEntries(
        SOURCES.flatMap((key) =>
          source[key].words === "" || source[key].chosen !== null
            ? []
            : [[`source-${key}`, lookForSource(source[key].words)]],
        ),
      ),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
  draw: (view) => {
    const of = ofAddress(view.address.subject);
    if (of.of !== "calculation") return begin(view, of);
    const read: Reading<Named<Calculation>> = atTimes(view.readings.read) ?? { is: "waiting" };
    const given = read.is === "read" ? read.value.given : null;
    return together(
      heading(
        "screen.calculation.purpose",
        given === null
          ? "screen.calculation.title"
          : { thing: written(given.question), card: [said("screen.calculation.title")] },
        given === null
          ? null
          : inLine(
              said("screen.calculation.computed"),
              given.kind === null ? null : said(codeWord("analysis", given.kind)),
              dateShown(given.period.value),
            ),
      ),
      state(read, ({ given: is, names }) => {
        const drawn = is.inputs.find(({ ref }) => "draw" in ref)?.ref;
        const draw = view.memory.draw?.key ?? (drawn !== undefined && "draw" in drawn ? drawn.draw : null);
        return together(
          is.status === "stale" || is.status === "differs" ? note(`screen.calculation.status-${is.status}`) : null,
          is.engine === "workbook" ? note("screen.calculation.by-workbook") : cameTo(is),
          countedApart(is),
          againstTarget(is),
          is.engine === "workbook" ? null : method(view, is, names, { again: is }),
          spreadsheet(
            view,
            is.engine === "workbook"
              ? state(atTimes(view.readings.workbook) ?? { is: "waiting" }, (book) => workbookOn(view, is, book))
              : null,
          ),
          spotCheckOn(view, draw, frameOf(view, is)),
          drawn !== undefined && "draw" in drawn
            ? layout("links", link(drawAt(drawn.draw), withIcon("finding", said("screen.calculation.a-draw"))))
            : null,
        );
      }),
    );
  },
};
