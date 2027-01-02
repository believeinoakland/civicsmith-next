// What is said of a table's data: how settled its source calls it, which period its rows are of, and the date of a source
// that states none. A member is asked for them as a table is read in, and later on its page, where each is shown with
// whose word it is.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { ResolutionWhy, RowsPeriod, Said, StandingWhy, Table, TableSaid } from "@civicsmith/substrate-datasets";
import {
  act,
  called,
  form,
  type Given,
  layout,
  moment,
  type Phrase,
  type Reading,
  said,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { at, line, sourceIn } from "./calculation-fields.ts";
import { type CalculationView, cleared, opens } from "./calculation-page.ts";
import { isOut } from "./joined.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  dateShown,
  gapless,
  inLine,
  menuAtOnce,
  type Names,
  namesFrom,
  note,
  passageNamed,
  spanGiven,
  zoneIn,
} from "./parts.ts";

export const STANDINGS = ["partial", "preliminary", "final", "amended"] as const;
export const UNITS = ["day", "week", "month", "quarter", "year", "fiscal_year"] as const;
const UNDETERMINED = "undetermined";
const EVERY_BODY = "*";
const WHOLE = "whole";
const DATED = "dated";
const oneOf = <T extends string>(list: readonly T[], value: string): T | undefined => list.find((one) => one === value);

/** The period that a unit chosen stands for: a fiscal year is offered as the one every body has. */
const shared = (unit: (typeof UNITS)[number]): RowsPeriod =>
  unit === "fiscal_year" ? { unit, body: EVERY_BODY } : { unit };
/** A period in words, a fiscal year with whose it is. */
export const periodSaid = (period: RowsPeriod): View =>
  period.unit !== "fiscal_year"
    ? said(codeWord("civil-time.period-unit", period.unit))
    : period.body === EVERY_BODY
      ? said("screen.calculation.fiscal-shared")
      : said({ key: "screen.calculation.fiscal-of", values: { body: period.body } });

/** What is asked of a table's data, each part to be left as it is: nothing is chosen for the member. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function dataFields(view: CalculationView): View {
  const { memory, remember } = view;
  const none = { value: UNDETERMINED, words: said("screen.calculation.data-untold") };
  return together(
    menuAtOnce(
      at(view, "standing"),
      "screen.calculation.standing",
      [...STANDINGS.map((value) => ({ value, words: said(codeWord("calc.standing", value)) })), none],
      memory.settled,
      (settled) => remember({ settled }),
      "screen.calculation.standing-help",
    ),
    oneOf(STANDINGS, memory.settled) === undefined
      ? null
      : together(
          line(view, "standing-words", "screen.calculation.standing-words", "screen.calculation.standing-words-help"),
          sourceIn(view, "standing", "screen.calculation.standing-passage"),
        ),
    menuAtOnce(
      at(view, "resolution"),
      "screen.calculation.resolution",
      [
        ...UNITS.map((value) => ({ value, words: periodSaid(shared(value)) })),
        { value: WHOLE, words: said("screen.calculation.resolution-whole") },
        none,
      ],
      memory.resolution,
      (resolution) => remember({ resolution }),
      "screen.calculation.resolution-help",
    ),
    memory.resolution !== WHOLE
      ? null
      : together(
          line(view, "whole-from", "screen.calculation.whole-from", "screen.calculation.whole-help"),
          line(view, "whole-to", "screen.calculation.whole-to", "screen.calculation.whole-help"),
        ),
    menuAtOnce(
      at(view, "source-dated"),
      "screen.calculation.source-date",
      [{ value: DATED, words: said("screen.calculation.source-date-known") }, none],
      memory.sourceDated,
      (sourceDated) => remember({ sourceDated }),
      "screen.calculation.source-date-help",
    ),
    memory.sourceDated !== DATED
      ? null
      : together(
          line(view, "source-date", "screen.calculation.source-date-day", "screen.subject.date-help"),
          line(view, "source-date-reason", "screen.calculation.source-date-reason", undefined, true),
        ),
  );
}

/** What was chosen and written there, as the acts take it: `null` where nothing was; or what is missing of it. */
export function dataGiven(
  view: CalculationView,
  { typed }: Given,
): { readonly said: TableSaid | null } | { readonly missing: Phrase } {
  const { memory } = view;
  const text = (name: string): string => typed(at(view, name)).trim();
  let standing: TableSaid["standing"] = memory.settled === UNDETERMINED ? { standing: UNDETERMINED } : null;
  const settled = oneOf(STANDINGS, memory.settled);
  if (settled !== undefined) {
    const [words, passage] = [text("standing-words"), memory.source.standing.chosen?.passage];
    if (words === "" || passage === undefined) return { missing: "screen.calculation.standing-needed" };
    standing = { standing: settled, words, passage };
  }
  let resolution: TableSaid["resolution"] = memory.resolution === UNDETERMINED ? UNDETERMINED : null;
  const unit = oneOf(UNITS, memory.resolution);
  if (unit !== undefined) resolution = { rows: shared(unit) };
  if (memory.resolution === WHOLE) {
    const [start, end] = [text("whole-from"), text("whole-to")];
    if (![start, end].every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))
      return { missing: "screen.calculation.whole-needed" };
    resolution = { whole: { start, end } };
  }
  let sourceDate: TableSaid["sourceDate"] = memory.sourceDated === UNDETERMINED ? UNDETERMINED : null;
  if (memory.sourceDated === DATED) {
    const [day, reason] = [text("source-date"), text("source-date-reason")];
    if (day === "" || reason === "") return { missing: "screen.calculation.source-date-needed" };
    const zone = zoneIn(atTimes(view.readings.zone));
    if (!("zone" in zone)) return zone;
    const date = spanGiven(day, day, zone.zone);
    if (date === null) return { missing: "screen.subject.date-form" };
    sourceDate = { date: date as NonNullable<Table["sourceDate"]>["date"], reason };
  }
  return {
    said: standing === null && resolution === null && sourceDate === null ? null : { standing, resolution, sourceDate },
  };
}

/** What a proposed table's data is said to be, each part only where it is said: nobody has held it so yet. */
export function dataProposed({ standing, resolution, sourceDate }: TableSaid, names: Names): readonly ViewPart[] {
  const untoldYet = (): View => undetermined(said("screen.calculation.data-untold-why"));
  return [
    standing === null
      ? null
      : together(
          said("screen.calculation.standing-is"),
          gapless,
          !("words" in standing)
            ? untoldYet()
            : inLine(
                strong(said(codeWord("calc.standing", standing.standing))),
                written(standing.words),
                passageNamed(names, standing.passage),
              ),
        ),
    resolution === null
      ? null
      : resolution === UNDETERMINED
        ? together(said("screen.calculation.resolution-is"), gapless, untoldYet())
        : "rows" in resolution
          ? together(said("screen.calculation.resolution-is"), gapless, periodSaid(resolution.rows))
          : together(said("screen.calculation.whole-is"), gapless, wholeSaid(resolution.whole)),
    sourceDate === null
      ? null
      : together(
          said("screen.calculation.source-date"),
          gapless,
          sourceDate === UNDETERMINED
            ? untoldYet()
            : inLine(dateShown(sourceDate.date.value), written(sourceDate.reason)),
        ),
  ];
}
const wholeSaid = ({ start, end }: { readonly start: string; readonly end: string }): View =>
  together(dateShown(start), end === start ? null : together(called(" – "), dateShown(end)));

/** Saying it of a table that was read in already, or correcting what was said: what isn't chosen stays as it was. */
export const sayData = (view: CalculationView, { key: table, capture, focus }: Table): View =>
  form(
    note("screen.calculation.data-says"),
    dataFields(view),
    layout(
      "acts",
      act(OPS.stateTableData, {
        label: "screen.calculation.data-go",
        tone: "primary",
        args: (given) => {
          const data = dataGiven(view, given);
          if ("missing" in data) return data;
          if (data.said === null) return { missing: "screen.calculation.data-needed" };
          return { table, capture, focus, said: data.said } as never;
        },
        then: () => view.remember({ ...cleared(view.memory), form: "" }),
      }),
    ),
  );

const saidBy = (who: Said | null): ViewPart =>
  who === null
    ? null
    : together(said({ key: "screen.calculation.said-by", values: { member: who.by } }), gapless, moment(who.at));

/** Why one of them is undetermined: that a member said so is no silence. */
// canon:8ghvb1 — Undetermined is a first-class answer
const untold = (why: StandingWhy | ResolutionWhy, who: Said | null): View =>
  undetermined(
    said(who !== null && why === "not_stated" ? "screen.calculation.data-untold-why" : codeWord("analysis", why)),
  );

/** How settled a table's source calls its data, in its own words, with the passage; or why that can't be told. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function standingSaid({ standing: is }: Table, document: Reading<HeldDocument> | undefined): View {
  if (is.standing === "undetermined")
    return inLine(together(said("screen.calculation.standing-is"), gapless, untold(is.why, is.said)), saidBy(is.said));
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const { words, passage } = is;
  const names = namesFrom(document === undefined || passage === null ? {} : { [passage.document]: document });
  return inLine(
    together(said("screen.calculation.standing-is"), gapless, strong(said(codeWord("calc.standing", is.standing)))),
    words === null ? null : written(words),
    passage === null
      ? null
      : passageNamed(names, { ...passage, ...(is.unchecked !== undefined && { unchecked: is.unchecked }) }),
    saidBy(is.said),
  );
}

/** The period each row of a table is of, or all of it, and whether its cells or a member say so. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
function resolutionSaid({ resolution: is }: Table): View {
  const what =
    "undetermined" in is
      ? together(said("screen.calculation.resolution-is"), gapless, untold(is.undetermined, is.said))
      : "rows" in is
        ? together(said("screen.calculation.resolution-is"), gapless, periodSaid(is.rows))
        : together(said("screen.calculation.whole-is"), gapless, wholeSaid(is.whole));
  const isRead = is.said === null && !("undetermined" in is);
  return inLine(what, isRead ? said("screen.calculation.resolution-read") : saidBy(is.said));
}

/** The date a member gives a table's source, as their word and with their reason, and when it counts. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
const sourceDateSaid = ({ sourceDate: is }: Table): ViewPart =>
  is === null
    ? null
    : together(
        layout(
          "note",
          inLine(
            together(said("screen.calculation.source-date-is"), gapless, dateShown(is.date.value)),
            written(is.reason),
            saidBy(is.said),
          ),
        ),
        note("screen.calculation.source-date-counts"),
      );

/** What is said of a table's data, and the way to say or correct it. A list of uses was read from no document. */
export const dataOn = (view: CalculationView, table: Table, document: Reading<HeldDocument> | undefined): ViewPart =>
  table.capture === null
    ? null
    : together(
        layout("note", standingSaid(table, document)),
        layout("note", resolutionSaid(table)),
        sourceDateSaid(table),
        table.unordered === null || table.sourceDate !== null ? null : note("screen.calculation.source-date-orders"),
        // Said in no other project's name: the act finds the table by its own.
        isOut(view.readings.projects, table.focus)
          ? note("screen.calculation.data-not-joined")
          : together(
              layout("acts", opens(view, "data", "screen.calculation.data-open")),
              view.memory.form === "data" ? sayData(view, table) : null,
            ),
      );
