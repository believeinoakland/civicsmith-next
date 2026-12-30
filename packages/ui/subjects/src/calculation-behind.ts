// What is behind a measure of what offices did: which acts count and which don't, and why; the number, with what it was
// taken from; and the groups, the values or the wordings that it is made of. No list has a share or an order by one, and
// nothing says why acts differ, or that a way is the right one.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { Calculation } from "@civicsmith/substrate-analysis";
import type {
  ActsCounted,
  LikeGroup,
  Measure,
  MeasureKind,
  MeasureNamed,
  MeasureRead,
} from "@civicsmith/substrate-like-cases";
import {
  type Ask,
  bigNumber,
  called,
  checked,
  type FactShown,
  facts,
  layout,
  look,
  type Phrase,
  row,
  said,
  section,
  sideBySide,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { askCells, type CellAt, cellNamed, columnNamed, groupNamed, type WithCells } from "./acts-cells.ts";
import { lacksSaid } from "./acts-table.ts";
import {
  type CalculationView,
  type ColumnsRead,
  partsOfStep,
  partsSaid,
  percent,
  valueSaid,
} from "./calculation-page.ts";
import type { Told } from "./calculation-steps.ts";
import { OPS } from "./ops.ts";
import { atTimes, type Bundle, bundled, dateShown, gapless, inLine, menuAtOnce, note, wordFor } from "./parts.ts";

type By = Measure["by"];
/** The word of an ending: what an office decided, or how a duty stood. */
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
export const endingWord = (by: By, ended: string): WordKey =>
  wordFor(by === "state" ? "obligations" : "office-acts", ended) ?? codeWord("office-acts", "other");
const endings = (by: By, all: readonly string[]): View =>
  together(...all.flatMap((one, nth) => [nth === 0 ? null : called(", "), said(endingWord(by, one))]));

// ---- asking ----

/** All that a measure names with what is behind it. */
const cellsBehind = ({ measure: { measures, within }, behind }: MeasureRead, by: string | null): readonly CellAt[] => [
  ...within.map(({ column, value }): CellAt => [column, value]),
  ...(behind === null || !("like" in behind) || measures.kind !== "consistency"
    ? []
    : behind.like.flatMap((group) => groupCells(measures.alike, group))),
  ...(behind === null || !("by" in behind) || by === null
    ? []
    : [...behind.by, ...(behind.before ?? [])].map(({ value }): CellAt => [by, value])),
];
export const groupCells = (alike: readonly string[], { values }: LikeGroup): readonly CellAt[] =>
  alike.map((column, nth) => [column, values[nth] ?? ""]);
export const askMeasure = (of: MeasureNamed, by: string | null): Ask<WithCells<MeasureRead>> =>
  askCells(look(OPS.readMeasure, { of, by } as never), (read) => cellsBehind(read, by));
const MEASURED: readonly (string | null)[] = [
  "outcome_share",
  "consistency",
  "before_after",
  "reasons_missing",
  "reasons_repeated",
  "waiver_share",
] satisfies readonly MeasureKind[];
/** Whether a calculation names one of the kinds of these measures; that it is one, only `read_measure` says. */
export const isMeasured = ({ kind }: Calculation): boolean => MEASURED.includes(kind);
/** The table that a calculation of one input is worked out from. */
export const tableMeasured = (is: Calculation): string | null => {
  const [input, ...rest] = is.inputs;
  return isMeasured(is) && input !== undefined && rest.length === 0 && "table" in input.ref ? input.ref.table : null;
};
export const askColumns = (table: string): Ask<ColumnsRead> => look(OPS.measureColumns, { table });
/** What is asked of a calculation that may be a measure: what is behind it; the same by the column it is shown by, which
 *  is read by itself, so that nothing else goes as another is chosen; and by which columns it can be. */
export type MeasuredRead = {
  readonly behind?: WithCells<MeasureRead>;
  readonly shown?: WithCells<MeasureRead>;
  readonly columns?: ColumnsRead;
};
export const askMeasured = (calculation: string, by: string): Ask<Bundle<Calculation, MeasuredRead>> =>
  bundled<Calculation, MeasuredRead>(look(OPS.readCalculation, { calculation }), (is) => {
    const table = tableMeasured(is);
    return (
      table === null
        ? {}
        : {
            behind: askMeasure({ calculation }, null),
            columns: askColumns(table),
            ...(by !== "" && { shown: askMeasure({ calculation }, by) }),
          }
    ) as { readonly [K in keyof MeasuredRead]: Ask<MeasuredRead[K]> };
  });

/** What a class is called by the table it was read from, of the columns as they were read. */
export const headingsOf =
  (read: ColumnsRead | null) =>
  (column: string): string | null =>
    read?.columns.find((one) => one.column === column)?.called ?? null;
type Headings = ReturnType<typeof headingsOf>;

// ---- which acts count ----

/** How many acts count, out of how many, and each number that doesn't with why. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export function countedOn({ all, counted, apart, beside }: ActsCounted): View {
  const lacks = lacksSaid(beside);
  return together(
    checked(true, said({ key: "screen.calculation.measure-counts", values: { counted, all } })),
    apart.length === 0 ? null : strong(said("screen.calculation.measure-apart")),
    apart.length === 0
      ? null
      : layout(
          "sheet",
          ...apart.map(({ why, acts }) =>
            row({
              key: why,
              mark: withIcon("timeline"),
              words: said(codeWord("like-cases", why)),
              end: said({ key: "screen.calculation.measure-acts", values: { count: acts } }),
            }),
          ),
        ),
    apart.length === 0 ? null : note({ key: "screen.calculation.measure-adds-up", values: { all } }),
    beside.takenBack === null || beside.takenBack === 0
      ? null
      : note({ key: "screen.calculation.measure-taken-back", values: { count: beside.takenBack } }),
    lacks.length === 0 ? null : subsection("screen.calculation.measure-lacks", ...lacks),
    note("screen.calculation.acts-linked-only"),
  );
}
/** What was asked: which endings, what makes cases alike, the day, and of which acts alone. */
export function askedOn({ given: { measure }, ...naming }: WithCells<MeasureRead>, heading: Headings): ViewPart {
  const { measures, within, by } = measure;
  const rows: readonly (readonly [Phrase, ViewPart])[] = [
    ...("ended" in measures ? [["screen.calculation.measure-ended", endings(by, measures.ended)] as const] : []),
    ...("alike" in measures
      ? [
          [
            "screen.calculation.measure-alike",
            inLine(...measures.alike.map((column) => columnNamed(column, heading(column)))),
          ] as const,
        ]
      : []),
    ...("day" in measures ? [["screen.calculation.measure-day", dateShown(measures.day)] as const] : []),
    ...(within.length === 0
      ? []
      : [["screen.calculation.measure-within", withinSaid(naming, within, heading)] as const]),
  ];
  return rows.length === 0 ? null : facts(rows);
}
export const withinSaid = (
  naming: Omit<WithCells<unknown>, "given">,
  within: Measure["within"],
  heading: Headings,
): ViewPart =>
  groupNamed(
    naming,
    within.map(({ column, value }) => [column, value]),
    heading,
  );

// ---- the number ----

/** The two numbers of a comparison before a day and since, each with the step that gives it. */
const NUMBERS = [
  ["screen.calculation.measure-before", "before_share"],
  ["screen.calculation.measure-since", "share"],
] as const;
/** The share that a step gives, by the two counts it was taken from and the percentage beside, or why it can't be told;
 *  `null` where the step gives none. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function shareAt({ results }: Calculation, step: string): { readonly told: View; readonly percent: ViewPart } | null {
  const output = results.trace.find((one) => one.step === step)?.output;
  if (typeof output !== "object" || !("numerator" in output)) return null;
  const { value } = output;
  if ("undetermined" in value) return { told: valueSaid({ undetermined: value }), percent: null };
  const parts = partsOfStep(output);
  return parts === null
    ? null
    : { told: partsSaid(parts), percent: "value" in value ? called(percent(value.value)) : null };
}
/** What ends the line of a measure in a list: its share, or nothing where two such stand beneath; `null` of a result that
 *  isn't one of these. */
export function shareInLine(is: Calculation): { readonly end: ViewPart } | null {
  const [before, since] = [shareAt(is, "before_share"), shareAt(is, "share")];
  if (!isMeasured(is) || since === null) return null;
  if (is.kind === "before_after") return before === null ? null : { end: null };
  return { end: inLine(since.percent, since.told) };
}
/** What stands beneath a measure's number in a list: both numbers of one that has two, what it counts, and of which acts. */
export const measureInLine = (is: Calculation): readonly View[] => [
  ...(is.kind === "before_after"
    ? NUMBERS.flatMap(([name, step]) => {
        const share = shareAt(is, step);
        return share === null ? [] : [together(said(name), called(": "), share.told)];
      })
    : []),
  written(is.terms.counts),
  ...(is.terms.population === null ? [] : [written(is.terms.population)]),
];

/** The number, by the two counts it was taken from, and the percentage beside; before a day and since, two such, of which
 *  nothing says that they differ. */
// canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
function numberOn(is: Calculation): View {
  const { terms, kind } = is;
  if (kind === "before_after")
    return together(
      sideBySide(
        NUMBERS.flatMap(([name, step]): readonly FactShown[] => {
          const share = shareAt(is, step);
          return share === null ? [] : [{ name, value: share.told, says: share.percent }];
        }),
      ),
      written(terms.counts),
      note("screen.calculation.measure-no-change"),
    );
  const share = shareAt(is, "share");
  return bigNumber(
    share?.told ?? valueSaid(is.results.value),
    inLine(
      share?.percent ?? null,
      kind === "consistency" ? said("screen.calculation.measure-commonest-way") : written(terms.counts),
    ),
  );
}

// ---- what it is made of ----

/** The groups of like cases, or the wordings, or the values of a column, each with its numbers and no share. */
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
export function madeOf(
  { given: { measure, behind }, ...naming }: WithCells<MeasureRead>,
  column: string | null,
  heading: Headings,
  beneath: (group: LikeGroup, cells: readonly CellAt[]) => ViewPart = () => null,
): ViewPart {
  if (behind === null) return null;
  const more = behind.more === 0 ? null : note({ key: "screen.matter.and-more", values: { count: behind.more } });
  if ("wordings" in behind)
    return section(
      "screen.calculation.measure-wordings",
      behind.wordings.length === 0
        ? note("screen.calculation.measure-wordings-none")
        : together(
            note("screen.calculation.measure-wordings-says"),
            layout(
              "sheet",
              ...behind.wordings.map(({ reason, acts }) =>
                row({
                  key: reason,
                  mark: withIcon("document"),
                  words: layout("passage", written(reason)),
                  end: said({ key: "screen.calculation.measure-acts", values: { count: acts } }),
                }),
              ),
            ),
            more,
          ),
    );
  if ("like" in behind) {
    const alike = measure.measures.kind === "consistency" ? measure.measures.alike : [];
    return section(
      "screen.calculation.measure-groups",
      behind.like.length === 0
        ? note("screen.calculation.measure-groups-none")
        : together(
            note("screen.calculation.measure-not-right"),
            layout(
              "sheet",
              ...behind.like.map((group) => {
                const cells = groupCells(alike, group);
                return row({
                  key: JSON.stringify(group.values),
                  mark: withIcon("timeline"),
                  words: groupNamed(naming, cells, heading),
                  end: said({ key: "screen.calculation.measure-acts", values: { count: group.acts } }),
                  beneath: [
                    inLine(
                      ...group.endings.map(({ ended, acts }) =>
                        together(said(endingWord(measure.by, ended)), called(`: ${acts}`)),
                      ),
                    ),
                    group.commonest === null
                      ? said("screen.calculation.measure-no-commonest")
                      : together(
                          said("screen.calculation.measure-commonest"),
                          gapless,
                          said(endingWord(measure.by, group.commonest)),
                        ),
                  ],
                  says: beneath(group, cells),
                });
              }),
            ),
            more,
          ),
    );
  }
  if (column === null) return null;
  const values = (all: typeof behind.by): View =>
    all.length === 0
      ? note("screen.calculation.measure-by-none")
      : layout(
          "sheet",
          ...all.map(({ value, part, of }) =>
            row({
              key: value,
              mark: withIcon("timeline"),
              words: cellNamed(naming, column, value),
              end: partsSaid({ part: String(part), whole: String(of) }),
            }),
          ),
        );
  return together(
    behind.before === null
      ? values(behind.by)
      : [
          subsection("screen.calculation.measure-before", values(behind.before)),
          subsection("screen.calculation.measure-since", values(behind.by)),
        ],
    behind.untold === 0
      ? null
      : undetermined(said({ key: "screen.calculation.measure-by-untold", values: { count: behind.untold } })),
    more,
  );
}

/** How many groups have no commonest ending, which stands before the share: no two alike cases that ended in two ways can
 *  give nothing. */
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
export const tiedSaid = ({ behind }: MeasureRead): ViewPart =>
  behind !== null && "tied" in behind && behind.tied.groups > 0
    ? note({
        key: "screen.calculation.measure-tied",
        values: { groups: behind.tied.groups, acts: behind.tied.acts },
      })
    : null;

/** By which column the measure is shown. */
const shownBy = (view: CalculationView, { measures }: Measure, read: ColumnsRead | null): ViewPart => {
  if (measures.kind === "consistency" || measures.kind === "reasons_repeated" || read === null) return null;
  return menuAtOnce(
    "shown-by",
    "screen.calculation.measure-by",
    read.columns.map(({ column, called: heading }) => ({ value: column, words: columnNamed(column, heading) })),
    view.memory.shownBy,
    (column) => view.remember({ shownBy: column }),
  );
};

/** How a measure's own method is told: its columns, and who, which rule and which codes they hold, by name; not known
 *  while what is behind it isn't read. */
export const methodTold = (view: CalculationView): Told | undefined => {
  const { behind, columns } = measuredIn(view);
  if (behind?.is !== "read") return undefined;
  const heading = headingsOf(columns?.is === "read" ? columns.value : null);
  return {
    field: (column) => columnNamed(column, heading(column)),
    value: (column, value) => cellNamed(behind.value, column, value),
  };
};

/** What a calculation that may be one of the six measures is read with. */
export const measuredIn = ({ readings }: CalculationView): MeasuredReadings => {
  const measured = atTimes(readings.measured);
  return measured?.is === "read" ? measured.value.more : { behind: measured ?? { is: "waiting" } };
};
type MeasuredReadings = Partial<Bundle<Calculation, MeasuredRead>["more"]>;
/** Whether a calculation is read as one of the six measures: a member may give a recipe of their own under the same kind,
 *  and that is a calculation like any other. */
export const isMeasure = (view: CalculationView, is: Calculation): boolean => {
  const { behind } = measuredIn(view);
  return tableMeasured(is) !== null && !(behind?.is === "refused" && behind.refusal.code === "not_a_measure");
};

/** One of the six measures: which acts count, before anything it came to; the number; and what it is made of. */
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export function measureOn(
  view: CalculationView,
  is: Calculation,
  beneath: (read: WithCells<MeasureRead>, heading: Headings) => Parameters<typeof madeOf>[3],
): View {
  const { behind = { is: "waiting" }, shown, columns } = measuredIn(view);
  const known = columns?.is === "read" ? columns.value : null;
  const heading = headingsOf(known);
  const { shownBy: by } = view.memory;
  const read = behind.is === "read" ? behind.value : null;
  return together(
    section(
      "screen.calculation.measure-counted",
      state(behind, (value) => [askedOn(value, heading), countedOn(value.given.acts), tiedSaid(value.given)]),
    ),
    // A number never stands without what it leaves out: while that isn't read, the page says so in its place.
    read === null
      ? null
      : [
          numberOn(is),
          madeOf(read, null, heading, beneath(read, heading)),
          shownBy(view, read.given.measure, known),
          by === "" ? null : state(shown ?? { is: "waiting" }, (value) => madeOf(value, by, heading)),
        ],
  );
}
