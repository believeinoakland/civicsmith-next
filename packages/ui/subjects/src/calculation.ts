// Calculation: a figure worked out, with how, from what, and out of how many; a member's own spreadsheet tied to the
// record; a table read in; and the spot-check that sets a count beside what members saw.

import { codeWord } from "@civicsmith/edge-words";
import type { Calculation, CalculationPage, Workbook } from "@civicsmith/substrate-analysis";
import type { Table } from "@civicsmith/substrate-datasets";
import type { MoneySet } from "@civicsmith/substrate-money";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import {
  type Ask,
  act,
  askAsked,
  askedHere,
  bigNumber,
  called,
  explained,
  facts,
  field,
  heading,
  identifier,
  layout,
  link,
  look,
  moment,
  type Phrase,
  paragraph,
  type Reading,
  type RemovedFrom,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { askDutyActs, dutyActsOn } from "./acts-duty.ts";
import { actsOn, askActs, dutyIn, usesIn } from "./acts-table.ts";
import { askAboutRemark, askHow, askWhatColumnsHold, forWhichProject, whereItWaits } from "./calculation-asking.ts";
import {
  askColumns,
  askMeasure,
  askMeasured,
  isMeasure,
  measureInLine,
  measureOn,
  methodTold,
  shareInLine,
  tableMeasured,
} from "./calculation-behind.ts";
import { dataOn } from "./calculation-data.ts";
import { askDraw, askDrawsFrom, askSamples, cellSaid, drawsListed } from "./calculation-draw.ts";
import {
  askLabels,
  chosenInLine,
  figureSaid,
  figuresShown,
  heldToSaid,
  isUntold,
  typedDoubts,
} from "./calculation-figures.ts";
import {
  aCheck,
  aNote,
  askSuggested,
  askSuggestedFor,
  askTrial,
  aTable,
  aWorkbook,
  type From,
  tieAnInput,
  workOut,
} from "./calculation-forms.ts";
import { bookGives } from "./calculation-gives.ts";
import { comparing, otherwise } from "./calculation-measure.ts";
import {
  type Acceptance,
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
  type Rested,
  resultSaid,
  type SourceKey,
  type SpotRead,
  TYPES,
  teamLine,
  teamOnly,
  valueSaid,
} from "./calculation-page.ts";
import { askProposed, proposedOn } from "./calculation-proposed.ts";
import { recomputesOn } from "./calculation-recompute.ts";
import { type Frame, type Frames, framesFound, sampleOn, spotCheckOn } from "./calculation-spot.ts";
import { conditionsOf } from "./calculation-steps.ts";
import {
  askFile,
  askTables,
  leftOutOf,
  newerOf,
  readInBy,
  sourceOf,
  tablesHeld,
  unorderedOf,
  vintageOf,
} from "./calculation-tables.ts";
import { lookForSource } from "./choosing.ts";
import type { FactLabels } from "./money-page.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  atTimes,
  type Bundle,
  bundled,
  calculationAt,
  dateShown,
  figureText,
  gapless,
  gradeOf,
  inLine,
  type Named,
  type Names,
  named,
  note,
  only,
  pager,
  passageNamed,
  placeZone,
  removedSaid,
  standardAt,
  type Turned,
  tableAt,
  wentIn,
} from "./parts.ts";
import { askNorm } from "./standard-page.ts";
import { limitReadIn } from "./standard-target.ts";

const SOURCES: readonly SourceKey[] = ["table", "workbook", "cites", "photo", "sample", "account", "standing"];
const ROWS = 20;
/** How many cells of a column stand for what it holds. */
const EXAMPLES = 5;
const OVER = 50;
/** The most of the member's own accounts that are offered for a visit. */
const ACCOUNTS = 50;

/** What went with a passage of a letter, of what a result rests on: whether its limit was in force or binds, and how its
 *  figures stand. */
const wentOf = ({
  targetRemoved = [],
  figuresRemoved = [],
}: Pick<Calculation, "targetRemoved" | "figuresRemoved">): readonly RemovedFrom[] => [
  ...targetRemoved,
  ...figuresRemoved,
];

/** What it came to, large, and out of what. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function cameTo(given: Calculation): View {
  const { results, terms, kind } = given;
  const { value, denominator } = results;
  const parts = partsOfShare({ results });
  const isShare = kind === "share" && "figure" in value && "value" in value.figure;
  const number = bigNumber(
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
  return together(number, isUntold(given) ? null : heldToSaid(given));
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

/** That a member read a target's limit, by name once its rule was read. */
function whoRead(limit: Reading<Bundle<Calculation, { readonly norm?: NormRead }>> | undefined): Phrase {
  const rule = limit?.is === "read" ? limit.value.more.norm : undefined;
  const member = rule?.is === "read" ? limitReadIn(rule.value)?.by : undefined;
  return member === undefined
    ? "screen.calculation.limit-member"
    : { key: "screen.calculation.limit-member-named", values: { member } };
}

/** Whether a target was met, where it binds the body measured and stood as its limit; and else only how the figure stands
 *  to it, with why. Where its limit wasn't found in the words cited for it, or that can't be told, nothing shows what the
 *  target asks, so neither is said, and what a member can do about it is; but where a member says that they read the limit
 *  there, it is said as resting on that, with their name. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:7knp8b — Where it is undetermined whether a target binds the body, the result is the comparison with the reason
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function againstTarget({ readings }: CalculationView, { target, targetInText }: Calculation): ViewPart {
  if (target === null) return null;
  const { reading, norm, definition } = target;
  const isOpen = targetInText === false || targetInText === null;
  return layout(
    "box",
    isOpen
      ? undetermined(
          said(targetInText === null ? "screen.calculation.limit-untold" : "screen.calculation.limit-not-found"),
        )
      : reading.binds === true
        ? strong(said(codeWord("analysis", reading.met)))
        : together(
            strong(said(codeWord("analysis", reading.comparison))),
            called(" · "),
            reading.binds === false
              ? said("screen.calculation.target-benchmark")
              : undetermined(
                  said(
                    reading.why === "displacement_undetermined" || reading.why === "not_throughout"
                      ? codeWord("analysis", reading.why)
                      : codeWord("norm-binding", reading.why),
                  ),
                ),
          ),
    called(" · "),
    link(standardAt(norm), said("screen.calculation.the-target")),
    isOpen
      ? layout(
          "small",
          said(targetInText === null ? "screen.calculation.limit-help" : "screen.calculation.limit-help-entered"),
        )
      : targetInText === "member"
        ? layout("small", said(whoRead(atTimes(readings.limit))))
        : null,
    layout("small", said(codeWord("analysis.target-reading.definition", definition))),
  );
}

/** What the money figures behind the result are called, once that is read. */
function labelsRead({ readings }: CalculationView): Reading<FactLabels> {
  const rests = atTimes(readings.rests);
  return rests?.is === "read"
    ? only(rests.value.more[LABELS_READ], (one) => ("labels" in one ? one.labels : null))
    : { is: "waiting" };
}
const LABELS_READ = "labels";

/** How it was worked out: each step, what went in and how good each is, and where it stands. */
function method(view: CalculationView, given: Calculation, names: Names, from: From): View {
  const { results, methodNote, inputs, grade, accepted, passagesUndetermined } = given;
  const told = isMeasure(view, given) ? methodTold(view) : undefined;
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
                                : called(
                                    op === "share" && "value" in output.value
                                      ? percent(output.value.value)
                                      : figureText(output.value),
                                  ),
                              ofIts(output),
                            )
                          : called(figureText(output)),
                beneath: [
                  inputRows === null ? null : said({ key: "screen.calculation.rows-in", values: { count: inputRows } }),
                  ...asideOf(setAside),
                  ...conditionsOf(given, step, told),
                ],
              }),
            ),
          ),
      methodNote === null ? null : written(methodNote),
      figuresShown(given, names, labelsRead(view)),
      subsection(
        "screen.calculation.inputs",
        layout(
          "sheet",
          ...inputs.map((input) => {
            const how = grade.inputs.find(({ name }) => name === input.name);
            return row({
              key: input.name,
              mark: withIcon("document"),
              // By its name in the recipe, where it stands among others.
              words:
                inputs.length === 1 ? inputSaid(input, names) : inLine(called(input.name), inputSaid(input, names)),
              end: how === undefined ? null : gradeOf(how.grade),
              beneath: [
                how === undefined ? null : said(codeWord("analysis", how.why)),
                "figure" in input.ref ? figureSaid(input.ref.says) : null,
                ...typedDoubts(given.inText?.[input.name]),
              ],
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
      standing(view, given),
      layout(
        "acts",
        // A measure is asked anew of a table made anew, and never worked out again over another.
        isMeasure(view, given) ? null : opens(view, "work", "screen.calculation.work", accepted !== null),
        opens(view, "table", "screen.calculation.declare-table"),
        opens(view, "ask", "screen.calculation.ask"),
        accepting(view, given),
      ),
      formsOn(view, from, names),
      askedHere(view, { but: [] }),
    ),
  );
}
/** Where it stands: whether it was checked, when and in what version of the method it was worked out, and who accepted
 *  it. */
// canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
const standing = (view: CalculationView, given: Calculation): View => {
  const { engine, status, method: version, computedAt } = given;
  const accepted = given.accepted ?? acceptedHere(view, given);
  return layout(
    "note",
    inLine(
      // How a spreadsheet stands is told by each time it was worked out again, and by no one word.
      engine === "workbook" && status !== "stale" ? null : said(codeWord("analysis", status)),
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
};
/** The member's acceptance of this one while they are on the page, which the calculation as read may not have yet. */
const acceptedHere = ({ memory: { accepted } }: CalculationView, { id }: Calculation): Acceptance | null =>
  accepted?.calculation === id ? accepted : null;
/** Accepting it, until somebody has. To whoever did so here the act stays, with nothing more to send, to keep its receipt.
 */
// canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
const accepting = (view: CalculationView, given: Calculation): ViewPart => {
  const { id, accepted, engine } = given;
  const isDone = acceptedHere(view, given) !== null;
  if (accepted !== null && !isDone) return null;
  return act(OPS.acceptCalculation, {
    ...(engine !== "workbook" && !isDone && { tone: "primary" }),
    args: ({ reason }) => (isDone ? { missing: "screen.calculation.accepted-already" } : { calculation: id, reason }),
    then: ({ written }) => view.remember({ accepted: written }),
  });
};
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
const formsOn = (view: CalculationView, from: From | null, names?: Names): ViewPart => {
  const { form } = view.memory;
  if (form === "work") return section("screen.calculation.work", workOut(view, from, names));
  if (form === "ask") return section("screen.calculation.ask", askHow(view, from));
  if (form === "table") return section("screen.calculation.declare-table", aTable(view));
  return form === "workbook" ? section("screen.calculation.add-workbook", aWorkbook(view)) : null;
};

/** Accepting a member's spreadsheet: whatever is found as it is worked out again, it is accepted. */
// canon:2r71bh — Nothing about a workbook is a gate
const acceptingBook = (view: CalculationView, given: Calculation): ViewPart => {
  const accept = accepting(view, given);
  if (accept === null) return null;
  return together(
    acceptedHere(view, given) === null ? note("screen.calculation.accept-workbook") : null,
    layout("acts", accept),
  );
};

/** That something under a result changed, or that its steps come to something else now. A spreadsheet that differs isn't
 *  marked for it. */
// canon:2r71bh — Nothing about a workbook is a gate
const doubtOf = ({ engine, status }: Calculation): ViewPart =>
  status === "stale" || (status === "differs" && engine !== "workbook")
    ? said(`screen.calculation.status-${status}`)
    : null;

/** What a tied cell was compared with: a table's own cells, or a figure that a member entered, which is never told as its
 *  source's. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
const COMPARED = {
  table: ["screen.calculation.cells-agree", "screen.calculation.cells-differ"],
  figure: ["screen.calculation.cells-agree-entered", "screen.calculation.cells-differ-entered"],
} as const;

/** A member's spreadsheet: what it comes to, by the file itself (`bookGives`); what each input cell is tied to and whether they agree, what was found each time it was worked
 *  out again, the usual faults looked for, how it was made, and a second member's check. */
// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
function workbookOn(view: CalculationView, whole: Calculation, { given, names }: Named<Workbook>): View {
  const { memory } = view;
  const { calculation, bindings, comparisons, lint, methodNotes, checks, grade } = given;
  const { by } = whole;
  const written_ = methodNotes.at(-1);
  return together(
    bookGives(given),
    subsection(
      "screen.calculation.tied-cells",
      bindings.length === 0
        ? note("screen.calculation.tied-none")
        : layout(
            "sheet",
            ...bindings.map(({ id, sheet, range, source, withdrawn, passagesUndetermined, inText }) => {
              const told = comparisons.find(({ binding }) => binding === id);
              const [agree, differ] = COMPARED["figure" in source ? "figure" : "table"];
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
                  ...(withdrawn === null ? typedDoubts(inText) : []),
                  ...(told === undefined
                    ? []
                    : [
                        said({ key: agree, values: { count: told.agree } }),
                        told.differ === 0 ? null : said({ key: differ, values: { count: told.differ } }),
                        ...told.differing.map(({ cell, held, source: from }) => called(`${cell}: ${held} – ${from}`)),
                      ]),
                ],
              });
            }),
          ),
    ),
    recomputesOn(given, acceptedHere(view, whole)?.recompute ?? null),
    // canon:3xh66w — A workbook is recomputed only by a member's act, never on a read
    layout("acts", act(OPS.recomputeWorkbook, { args: () => ({ calculation }) })),
    // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
    subsection(
      "screen.calculation.lint",
      lint.length === 0 ? null : layout("acts", opens(view, "remarks", "screen.calculation.ask-remarks")),
      lint.length === 0 || view.memory.form !== "remarks"
        ? null
        : together(note("screen.calculation.ask-remarks-says"), whereItWaits(view), forWhichProject(view)),
      lint.length === 0
        ? note("screen.calculation.lint-none")
        : layout(
            "sheet",
            ...lint.map(({ kind, sheet, cell, notes }) =>
              row({
                key: `${kind} ${sheet} ${cell}`,
                mark: withIcon("hint"),
                words: inLine(said(codeWord("analysis.lint-kind", kind)), called(`${sheet}!${cell}`)),
                beneath: notes.map((one) => together(explained(one.note), called(` – ${one.by}`))),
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
                  view.memory.form === "remarks" ? askAboutRemark(view, { calculation, kind, sheet, cell }) : null,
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
    standing(view, whole),
    acceptingBook(view, whole),
    layout(
      "acts",
      opens(view, "bind", "screen.calculation.tie"),
      opens(view, "note", "screen.calculation.record-note"),
      by === view.me?.member ? null : opens(view, "check", "screen.calculation.record-check"),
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

/** What a sample for the calculation can be drawn from: each table, set or list of figures it counts, once; or, where
 *  it counts none, documents. */
function framesOf(view: CalculationView, { inputs, question }: Calculation): Frames {
  const all = new Map<string, Frame>();
  for (const { name, ref } of inputs) {
    const telling = (words: View): View => (inputs.length === 1 ? words : inLine(called(name), words));
    const frame: Frame | null =
      "table" in ref
        ? { key: ref.table, set: ref.table, says: telling(said("screen.calculation.a-table")) }
        : "set" in ref
          ? { key: ref.set, set: ref.set, says: telling(said("screen.calculation.a-set")) }
          : "moneyFacts" in ref
            ? {
                key: ref.moneyFacts.join(" "),
                ids: ref.moneyFacts,
                query: question,
                says: telling(said({ key: "screen.calculation.money", values: { count: ref.moneyFacts.length } })),
              }
            : null;
    if (frame !== null && !all.has(frame.key)) all.set(frame.key, frame);
  }
  return all.size === 0 ? framesFound(view) : [...all.values()];
}

/** The tables and sets that a calculation counts, each once. */
const countedIn = ({ inputs }: Calculation): readonly string[] => [
  ...new Set(inputs.flatMap(({ ref }) => ("table" in ref ? [ref.table] : "set" in ref ? [ref.set] : []))),
];
/** The sample it rests on, where it rests on one. */
const drawIn = ({ inputs }: Calculation): string | null =>
  inputs.flatMap(({ ref }) => ("draw" in ref ? [ref.draw] : []))[0] ?? null;
const turnDraws =
  ({ memory, remember }: CalculationView, set: string) =>
  (turned: Turned): void =>
    remember({ turnedDraws: { ...memory.turnedDraws, [set]: turned } });

/** The samples drawn from what a calculation counts, apart for each where it counts several. */
function drawsOver(view: CalculationView, is: Calculation, frames: Frames): ViewPart {
  const rests = atTimes(view.readings.rests);
  const sets = countedIn(is);
  return sets.map((set) =>
    subsection(
      "screen.calculation.draws",
      sets.length === 1 || "cannot" in frames
        ? null
        : layout("note", frames.find(({ key }) => key === set)?.says ?? null),
      drawsListed(
        rests?.is === "read"
          ? only(rests.value.more[`draws ${set}`], (one) => ("draws" in one ? one.draws : null))
          : (rests ?? { is: "waiting" }),
        set,
        view.memory.turnedDraws[set] ?? [],
        turnDraws(view, set),
      ),
    ),
  );
}

/** What was worked out already, the newest first, each leading to its own page: from the same thing; from any figure of a
 *  trail; or all that the member can see. */
const overThis = (
  { memory, remember, liking }: CalculationView,
  over: Reading<CalculationPage> | undefined,
  title:
    | "screen.calculation.over"
    | "screen.calculation.over-figures"
    | "screen.calculation.over-all" = "screen.calculation.over",
  none: "screen.calculation.over-none" | "screen.calculation.over-all-none" = "screen.calculation.over-none",
): View =>
  section(
    title,
    together(
      wentIn(over, ({ removed }) => removed, liking.language),
      state(
        over ?? { is: "waiting" },
        ({ items, next }) =>
          together(
            items.some((one) => shareInLine(one) !== null) ? note("screen.calculation.over-measures") : null,
            layout(
              "sheet",
              ...items.map((one) =>
                row({
                  key: one.id,
                  mark: withIcon("finding"),
                  words: strong(link(calculationAt(one.id), written(one.question))),
                  // Of a measure before a day and since, its two numbers stand together, beneath.
                  end: (shareInLine(one) ?? { end: resultSaid(one) }).end,
                  beneath: [
                    ...(shareInLine(one) === null
                      ? [dateShown(one.period.value), heldToSaid(one)]
                      : measureInLine(one)),
                    doubtOf(one),
                    one.countsUnfound === undefined ? null : said("screen.calculation.counts-unfound-one"),
                    chosenInLine(one),
                    removedSaid(wentOf(one), liking.language),
                  ],
                }),
              ),
            ),
            pager("over", memory.turnedOver, next, (turnedOver) => remember({ turnedOver })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedOver.length === 0,
          empty: note(none),
        },
      ),
    ),
  );

/** A table that was read in: its columns, its first rows, what could not be read of it and what was left out of it. */
const tableOn = (view: CalculationView): View =>
  state(atTimes(view.readings.table) ?? { is: "waiting" }, ({ given: { table, rows }, more }) => {
    const { from, says } = more;
    const [uses, duty] = [usesIn(table), dutyIn(table)];
    if (uses !== null || duty !== null)
      return together(
        keptInTeam(table),
        layout("note", sourceOf(table, from)),
        layout("note", readInBy(table, from)),
        removedSaid([...table.editionsRemoved, ...table.standingRemoved], view.liking.language),
        duty === null ? null : dutyActsOn(view, table, duty, more),
        uses === null ? null : [actsOn(view, table, uses, more), comparingOn(view, table), askedAndOver(view)],
      );
    return together(
      keptInTeam(table),
      layout("note", sourceOf(table, from)),
      layout("note", readInBy(table, from)),
      table.vintage === null ? null : layout("note", vintageOf(table)),
      table.supersededBy === null ? null : layout("note", newerOf(table)),
      table.unordered === null ? null : layout("note", unorderedOf(table)),
      removedSaid([...table.editionsRemoved, ...table.standingRemoved], view.liking.language),
      dataOn(view, table, atTimes(says)),
      layout(
        "sheet",
        ...table.columns.map(({ name, type, unit }, nth) =>
          row({
            key: name,
            mark: withIcon("document"),
            words: strong(called(name)),
            end: inLine(said(TYPES[type]), unit === null ? null : called(unit)),
            beneath: inLine(
              ...rows.items.slice(0, EXAMPLES).map((one) => cellSaid(table, one.row, name, one.cells[nth] ?? null)),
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
                paragraph(inLine(called(`${nth}, ${column}`), undetermined(said(codeWord("analysis", why))))),
              ),
          ),
      leftOutOf(table),
      layout(
        "acts",
        opens(view, "work", "screen.calculation.work", true),
        opens(view, "ask", "screen.calculation.ask"),
      ),
      formsOn(view, { table }),
      view.memory.form === "ask" ? askWhatColumnsHold(view, table) : null,
      underTable(view, table),
    );
  });
/** What stands beneath any table: the work asked for on it, and what was worked out over it. No sample is drawn of acts:
 *  a visit's yes or no to a question of the member's own would be their word on what the office did. */
const askedAndOver = (view: CalculationView): View =>
  together(askedHere(view, { but: [] }), overThis(view, atTimes(view.readings.over)));
/** Beneath one that was read in, the samples of its rows too. */
const underTable = (view: CalculationView, table: Table): View =>
  together(
    askedAndOver(view),
    spotCheckOn(
      view,
      view.memory.draw,
      [{ key: table.key, set: table.key, says: said("screen.calculation.every-row-of-it") }],
      subsection(
        "screen.calculation.draws",
        drawsListed(
          atTimes(view.readings.draws) ?? { is: "waiting" },
          table.key,
          view.memory.turnedDraws[table.key] ?? [],
          turnDraws(view, table.key),
        ),
      ),
    ),
  );
/** That a table of acts can go nowhere, by what it was asked for. */
const keptInTeam = ({ frozen, capture }: Table): ViewPart =>
  teamLine({
    states: frozen?.of === "occurrences",
    people: frozen?.classBy?.by === "table" && frozen.classBy.ofPeople,
    ofActs: capture === null,
  });
/** Whether a calculation is over acts, of a table or picked, whichever recipe it goes by, or that can't be read. */
const isOverActs = (view: CalculationView, is: Calculation): boolean => {
  const tells = atTimes(view.readings.tells);
  if (isMeasure(view, is)) return true;
  return tells?.is === "read" ? tells.value.ofActs : tells !== undefined && tells.is !== "waiting";
};
/** The way to compare the acts of a table, where it has any. */
const comparingOn = (view: CalculationView, table: Table): View =>
  together(
    layout(
      "acts",
      table.rows === 0 ? null : opens(view, "measure", "screen.calculation.measure", true),
      opens(view, "ask", "screen.calculation.ask"),
    ),
    view.memory.form === "measure"
      ? section("screen.calculation.measure", comparing(view, table.key, table.focus))
      : null,
    view.memory.form === "ask" ? formsOn(view, { table }) : null,
  );

/** What was worked out from a trail's figures, once it is known which they are. */
const overFigures = (reading: CalculationView["readings"]["overFigures"]): Reading<CalculationPage> => {
  const asked = atTimes(reading) ?? { is: "waiting" };
  return asked.is !== "read" ? asked : (asked.value ?? { is: "waiting" });
};

/** A trail's figures, with its project, which what is worked out from them is then of, for whoever has joined it. */
const ofTrail = ({ included, focus }: MoneySet): From => ({ money: included.map(({ fact }) => fact), focus });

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
            set === null ? null : removedSaid(set.removed, view.liking.language),
            section(
              "screen.calculation.work",
              set === null || set.included.length === 0
                ? note("screen.calculation.trail-empty")
                : workOut(view, ofTrail(set)),
            ),
            set === null || set.included.length === 0
              ? null
              : together(
                  layout("acts", opens(view, "ask", "screen.calculation.ask")),
                  memory.form === "ask" ? formsOn(view, ofTrail(set)) : null,
                  askedHere(view, { but: [] }),
                  overThis(view, overFigures(readings.overFigures), "screen.calculation.over-figures"),
                ),
          ),
        ),
    of.of !== "nothing"
      ? null
      : together(
          note("screen.calculation.begin"),
          // Each form opens under its button, one at a time, so that none is emptied beneath the member as another opens.
          layout(
            "acts",
            // A calculation is worked out from a table, so the way to one begins with that.
            opens(view, "table", "screen.calculation.declare-table", true, [OPS.createCalculation]),
            opens(view, "ask", "screen.calculation.ask"),
          ),
          view.memory.form === "table" || view.memory.form === "ask" ? formsOn(view, null) : null,
          askedHere(view, { but: [] }),
          proposedOn(view),
          overThis(view, atTimes(readings.over), "screen.calculation.over-all", "screen.calculation.over-all-none"),
          tablesHeld(view),
          section(
            "screen.calculation.samples",
            drawsListed(
              atTimes(readings.samples) ?? { is: "waiting" },
              "samples",
              memory.turnedSamples,
              (turnedSamples) => view.remember({ turnedSamples }),
              "screen.calculation.samples-none",
            ),
          ),
          spreadsheet(view, null),
          spotCheckOn(view, memory.draw, framesFound(view)),
        ),
    // One that isn't there for the member answers as one never made, and nothing else stands beside that.
    // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
    of.of !== "draw"
      ? null
      : state(sampleOn(view, of.id).drawn, () => [
          spotCheckOn(view, of.id, framesFound(view)),
          overThis(view, atTimes(readings.over)),
        ]),
  );
}

const askActsOf = (table: Table, turned: Turned) => {
  const [uses, duty] = [usesIn(table), dutyIn(table)];
  if (duty !== null) return askDutyActs(table, duty, turned);
  return uses === null ? {} : askActs(table, uses, turned);
};
const askSpot = (draw: string): Ask<SpotRead> => look(OPS.spotCheck, { draw, confidence: null });
/** Of what a calculation counts, which it tells itself: the sample it rests on, where none was drawn here since, and the
 *  samples drawn from each table or set. */
const askRests = (calculation: string, { draw, turnedThings, turnedDraws }: Memory) =>
  bundled<Calculation, Record<string, Rested>>(look(OPS.readCalculation, { calculation }), (is) => {
    const rested = draw === null ? drawIn(is) : null;
    const labels = askLabels(is.results);
    return Object.fromEntries<Ask<Rested>>([
      ...(labels === null ? [] : [[LABELS_READ, taken(labels, (one): Rested => ({ labels: one }))] as const]),
      ...(rested === null
        ? []
        : ([
            [`drawn ${rested}`, taken(askDraw(rested, turnedThings), (drawn): Rested => ({ drawn }))],
            [`spot ${rested}`, taken(askSpot(rested), (spot): Rested => ({ spot }))],
          ] as const)),
      ...countedIn(is).map(
        (set) =>
          [`draws ${set}`, taken(askDrawsFrom(set, turnedDraws[set] ?? []), (draws): Rested => ({ draws }))] as const,
      ),
    ]);
  });

/** The forms that name a project, asked for or sent. */
const IN_PROJECT: ReadonlySet<Memory["form"]> = new Set(["ask", "table", "remarks", "work", "measure"]);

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
    const over = (by: string | readonly string[] | null) =>
      look(OPS.calculationsOf, { focus: null, input: by, after: after(memory.turnedOver), limit: OVER });
    const sample = of.of === "draw" ? of.id : draw;
    const proposed =
      memory.proposal !== null && "recipe" in memory.proposal.proposal ? memory.proposal.proposal.recipe : null;
    const [suggested, trial] = [
      proposed === null ? askSuggested(of) : askSuggestedFor(proposed.inputs),
      askTrial(memory),
    ];
    const about = of.of === "calculation" || of.of === "table" ? { kind: of.of, id: of.id } : memory.askedOn;
    return {
      ...(about !== null && { askedWork: askAsked(about, memory.askedWork) }),
      ...(of.of === "calculation" && {
        read: named(look(OPS.readCalculation, { calculation: of.id }), ({ inputs }) => ({
          documents: inputs.flatMap(({ ref }) => ("figure" in ref ? [ref.cites.document] : [])),
        })),
        rests: askRests(of.id, memory),
        tells: look(OPS.whatCalculationTells, { calculation: of.id }),
        measured: askMeasured(of.id, memory.shownBy),
        limit: bundled(look(OPS.readCalculation, { calculation: of.id }), ({ target, targetInText }) =>
          target !== null && targetInText === "member" ? { norm: askNorm(target.norm) } : {},
        ),
        workbook: named(look(OPS.readWorkbook, { calculation: of.id }), ({ bindings }) => ({
          documents: bindings.flatMap(({ source: from }) => ("cites" in from ? [from.cites.document] : [])),
        })),
      }),
      ...(of.of === "table" && {
        table: bundled(look(OPS.readTable, { table: of.id, after: null, limit: ROWS }), ({ table }) => ({
          ...(table.capture !== null && { from: askFile(table.capture) }),
          ...("passage" in table.standing &&
            table.standing.passage !== null && {
              says: look(OPS.heldDocument, { document: table.standing.passage.document }),
            }),
          ...askActsOf(table, memory.turnedActs),
        })),
        draws: askDrawsFrom(of.id, memory.turnedDraws[of.id] ?? []),
      }),
      ...(form === "measure" && {
        ...(of.of === "table" && { columns: askColumns(of.id) }),
        ...(memory.measuring.asked !== null && { counted: askMeasure({ asked: memory.measuring.asked }, null) }),
      }),
      ...(form === "visit" && {
        accounts: look(OPS.myObservations, { after: after(memory.turnedAccounts), limit: ACCOUNTS }),
      }),
      ...(of.of === "trail" && {
        set: look(OPS.readSet, { set: of.id, at: null }),
        overFigures: taken(
          bundled<MoneySet, { readonly over?: CalculationPage }>(
            look(OPS.readSet, { set: of.id, at: null }),
            ({ included }) =>
              included.length === 0 ? {} : { over: over(included.map(({ fact }) => fact)) as Ask<never> },
          ),
          ({ more }) => more.over ?? null,
        ),
      }),
      ...((input !== null || of.of === "nothing") && { over: over(input) }),
      ...((of.of === "nothing" || form === "ask" || (form === "bind" && memory.tied === "table")) && {
        tables: askTables(memory.turnedTables),
      }),
      ...((of.of === "trail" || of.of === "table" || (form !== "" && IN_PROJECT.has(form))) && {
        projects: look(OPS.ownProjects, {}),
      }),
      ...(of.of === "nothing" && {
        samples: askSamples(memory.turnedSamples),
        proposed: askProposed(memory.turnedProposed, "open"),
        proposedAside: askProposed(memory.turnedAside, "aside"),
      }),
      ...(sample !== null && { drawn: askDraw(sample, memory.turnedThings), spot: askSpot(sample) }),
      ...((form === "work" ||
        form === "workbook" ||
        form === "saw" ||
        form === "visit" ||
        form === "table" ||
        form === "data" ||
        proposed !== null ||
        of.of === "trail") && {
        zone: placeZone(now),
      }),
      ...((form === "work" || proposed !== null || of.of === "trail") && {
        ...(suggested !== null && { suggested }),
        ...(trial !== null && { trial }),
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
        const rested = drawIn(is);
        const frames = framesOf(view, is);
        return together(
          doubtOf(is) === null ? null : layout("note", doubtOf(is)),
          removedSaid(wentOf(is), view.liking.language),
          teamOnly(view),
          is.engine === "workbook"
            ? note("screen.calculation.by-workbook")
            : isMeasure(view, is)
              ? measureOn(view, is, otherwise(view, is, tableMeasured(is) ?? ""))
              : cameTo(is),
          is.countsUnfound === undefined ? null : note("screen.calculation.counts-unfound"),
          isMeasure(view, is) ? null : countedApart(is),
          againstTarget(view, is),
          // Its steps hold the number too, which never stands without what it leaves out.
          is.engine === "workbook" || (isMeasure(view, is) && methodTold(view) === undefined)
            ? null
            : method(view, is, names, { again: is }),
          spreadsheet(
            view,
            is.engine === "workbook"
              ? state(atTimes(view.readings.workbook) ?? { is: "waiting" }, (book) => workbookOn(view, is, book))
              : null,
          ),
          rested === null && isOverActs(view, is)
            ? null
            : spotCheckOn(view, view.memory.draw ?? rested, frames, drawsOver(view, is, frames)),
        );
      }),
    );
  },
};
