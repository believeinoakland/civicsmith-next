// What a member does to work something out: reading a table in, saying what is counted and what of it counts, and having
// it worked out; and handing in a spreadsheet of their own.

import { codeWord } from "@civicsmith/edge-words";
import type { Calculation, FiguresChosen, Input, ResolutionSuggested, Trial } from "@civicsmith/substrate-analysis";
import type { Column, Table } from "@civicsmith/substrate-datasets";
import type { MoneySet } from "@civicsmith/substrate-money";
import {
  type Ask,
  act,
  called,
  facts,
  field,
  form,
  type Given,
  layout,
  look,
  type Phrase,
  press,
  type Reading,
  said,
  subsection,
  taken,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { askWhereItIs, whoReads } from "./calculation-asking.ts";
import { dataFields, dataGiven, UNITS } from "./calculation-data.ts";
import { at, line, sourceIn } from "./calculation-fields.ts";
import {
  askLabels,
  type Combines,
  citedFields,
  combinedOver,
  combinesOf,
  figureFields,
  figuresGiven,
  inputsSaid,
  isHeldToIts,
  triedOn,
  UNCHOSEN,
} from "./calculation-figures.ts";
import {
  type CalculationView,
  cleared,
  type Held,
  isRead,
  type Memory,
  type Of,
  type Tried,
  TYPES,
} from "./calculation-page.ts";
import { chooseTable } from "./calculation-tables.ts";
import { focusSent } from "./joined.ts";
import type { FactLabels } from "./money-page.ts";
import { OPS } from "./ops.ts";
import {
  ALL_SPACES,
  atTimes,
  bundled,
  calculationAt,
  dateShown,
  gapless,
  menu,
  menuAtOnce,
  type Names,
  note,
  spaceWord,
  spanGiven,
  tableAt,
  zoneIn,
} from "./parts.ts";

/** The file of the document chosen, by which an op knows it; or why it can't be read in. */
export const fileOf = (
  { readings }: CalculationView,
  chosen: string | null,
): { capture: string } | { missing: Phrase } => {
  if (chosen === null) return { missing: "screen.calculation.document-needed" };
  const held = isRead(atTimes(readings.chosen));
  if (held === null || held.document !== chosen) return { missing: "screen.calculation.document-waiting" };
  return held.capture === null ? { missing: "screen.calculation.document-no-file" } : { capture: held.capture };
};
/** The span it is worked out for. */
const periodFields = (view: CalculationView, stands: Calculation["period"] | null = null): View =>
  together(
    stands === null
      ? null
      : layout("note", said("screen.calculation.period-proposed"), gapless, dateShown(stands.value)),
    line(view, "from", "screen.calculation.from", "screen.subject.date-help"),
    line(view, "to", "screen.calculation.to", "screen.subject.date-help"),
  );
const periodGiven = (
  view: CalculationView,
  { typed }: Given,
  stands: Calculation["period"] | null = null,
): { period: { readonly value: string } } | { missing: Phrase } => {
  const [from, to] = [typed(at(view, "from")).trim(), typed(at(view, "to")).trim()];
  if (from === "" && to === "" && stands !== null) return { period: stands };
  const zone = zoneIn(atTimes(view.readings.zone));
  if (!("zone" in zone)) return zone;
  if (from === "" && to === "") return { missing: "screen.calculation.period-needed" };
  const period = spanGiven(from, to, zone.zone);
  return period === null ? { missing: "screen.subject.date-form" } : { period };
};

// ---- a table ----

/** The field in which a member says of a column whose its contacts are: by the column's name, so that what was said of
 *  one is never said of another that comes to stand in its place. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
const contactsAt = (view: CalculationView, name: string): string => at(view, `contacts-${encodeURIComponent(name)}`);

/** What a column that names who or what each row is of is declared as, by the kind of its identifiers. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
const identified = (space: string | null) =>
  space
    ? { role: space === "person" ? "person_key" : "entity_key", resolves: { space } }
    : { role: null, resolves: null };
const identifiesAt = (view: CalculationView, name: string): string =>
  at(view, `identifies-${encodeURIComponent(name)}`);
/** The choice that no column says what day or period its row is for. */
const NO_COLUMN = "none";
/** What each column of a table is said to be: who or what its row is of, or for what day or period; or what of that can't
 *  stand together, told with the columns it is of. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
function rolesGiven(
  view: CalculationView,
  columns: readonly string[],
  { chosen }: Pick<Given, "chosen">,
):
  | readonly (ReturnType<typeof identified> | { readonly role: "period"; readonly resolves: null })[]
  | { missing: Phrase } {
  const dated = chosen(at(view, "dated"));
  const place = columns.findIndex((_, nth) => dated === `column ${nth}`);
  // Rows said to be of a day or a month each say of which somewhere, or nothing is known of any.
  if (place < 0 && dated !== NO_COLUMN && (UNITS as readonly string[]).includes(view.memory.resolution))
    return { missing: "screen.calculation.dated-needed" };
  const roles = columns.map((name) => identified(chosen(identifiesAt(view, name))));
  const name = columns[place];
  if (name !== undefined && roles[place]?.role !== null)
    return { missing: { key: "screen.calculation.dated-identifies", values: { name } } };
  for (const role of ["person_key", "entity_key"]) {
    const same = columns.filter((_, nth) => roles[nth]?.role === role);
    if (same.length > 1)
      return { missing: { key: "screen.calculation.identifies-twice", values: { names: same.join(", ") } } };
  }
  return roles.map((one, nth) => (nth === place ? { role: "period", resolves: null } : one));
}

/** Reading a table in: its document, the names of its columns, and then what each holds and what is said of the data.
 *  That the phone numbers and addresses in a column are nobody's own is said of it only where the member chooses so. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
export function aTable(view: CalculationView): View {
  const { memory, remember, go } = view;
  const { columns } = memory;
  const chosen = memory.source.table.chosen?.passage.document ?? null;
  const names = at(view, "columns");
  return form(
    note("screen.calculation.table-says"),
    sourceIn(view, "table", "screen.calculation.table-document"),
    line(view, "sheet", "screen.calculation.sheet", "screen.calculation.sheet-help"),
    line(view, "range", "screen.calculation.range", "screen.calculation.range-help"),
    chosen === null ? null : askWhereItIs(view, () => fileOf(view, chosen)),
    field({
      name: names,
      label: "screen.calculation.columns",
      help: "screen.calculation.columns-own-help",
      takes: "lines",
    }),
    layout(
      "acts",
      press({
        key: "columns",
        label: "screen.calculation.columns-go",
        means: "screen.calculation.columns-go-means",
        does: ({ typed }) => {
          const named = typed(names)
            .split("\n")
            .map((one) => one.trim())
            .filter(Boolean);
          remember({ columns: named, columnsLack: named.length === 0 });
        },
      }),
    ),
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    memory.columnsLack === true ? note("screen.calculation.columns-needed") : null,
    ...columns.map((name, nth) =>
      subsection(
        { key: "screen.calculation.column", values: { name } },
        menu(
          at(view, `type-${nth}`),
          "screen.calculation.type",
          Object.entries(TYPES).map(([value, words]) => ({ value, words: said(words) })),
        ),
        line(view, `unit-${nth}`, "screen.calculation.unit", "screen.calculation.unit-help"),
        menu(at(view, `locale-${nth}`), "screen.calculation.locale", [
          ...(["decimal_point", "decimal_comma"] as const).map((value) => ({
            value,
            words: said(codeWord("analysis", value)),
          })),
        ]),
        menu(
          contactsAt(view, name),
          "screen.calculation.contacts",
          [{ value: "not_personal", words: said(codeWord("analysis", "not_personal")) }],
          "screen.calculation.contacts-help",
        ),
        menu(
          identifiesAt(view, name),
          "screen.calculation.identifies",
          [
            { value: "", words: said("screen.calculation.identifies-none") },
            ...ALL_SPACES.map((value) => ({ value, words: spaceWord(value) })),
          ],
          "screen.calculation.identifies-help",
        ),
      ),
    ),
    columns.length === 0
      ? null
      : together(
          dataFields(view),
          menu(
            at(view, "dated"),
            "screen.calculation.dated",
            [
              ...columns.map((name, nth) => ({ value: `column ${nth}`, words: called(name) })),
              { value: NO_COLUMN, words: said("screen.calculation.dated-none") },
            ],
            "screen.calculation.dated-help",
          ),
        ),
    columns.length === 0
      ? null
      : layout(
          "acts",
          act(OPS.declareTable, {
            label: "screen.calculation.declare-table",
            tone: "primary",
            args: (given) => {
              const { typed, chosen: of } = given;
              const file = fileOf(view, chosen);
              if ("missing" in file) return file;
              const types = columns.map((_, nth) => of(at(view, `type-${nth}`)));
              if (types.some((type) => !type)) return { missing: "screen.calculation.type-needed" };
              const [sheet, range] = [typed(at(view, "sheet")).trim(), typed(at(view, "range")).trim()];
              // Cells with no sheet name nothing: read without them, the table would be another than was asked for.
              if (sheet === "" && range !== "") return { missing: "screen.calculation.sheet-needed" };
              const data = dataGiven(view, given);
              if ("missing" in data) return data;
              const roles = rolesGiven(view, columns, given);
              if ("missing" in roles) return roles;
              return {
                capture: file.capture,
                extent: sheet === "" ? { whole: "file" } : { sheet, range: range || null },
                header: columns,
                columns: columns.map((name, nth) => ({
                  name,
                  type: types[nth],
                  ...roles[nth],
                  unit: typed(at(view, `unit-${nth}`)).trim() || null,
                  combinedMeasure: false,
                  locale: of(at(view, `locale-${nth}`)) || null,
                  ...(of(contactsAt(view, name)) === "not_personal" && { contacts: "not_personal" }),
                })),
                vintage: null,
                focus: null,
                said: data.said,
              } as never;
            },
            then: ({ written: { key } }) => {
              remember({ ...cleared(memory), form: "" });
              go(tableAt(key));
            },
          }),
        ),
  );
}

// ---- working it out ----

/** What it can be worked out from here: a table's rows, a trail's figures with the project they are for, what a calculation was worked out from, or a
 *  recipe that was proposed, which the member takes up with changes. */
export type From =
  | { readonly table: Table }
  | { readonly money: readonly string[]; readonly focus: string | null }
  | { readonly again: Calculation }
  | { readonly proposed: ProposedRecipe };
export type ProposedRecipe = Extract<Held["proposal"], { readonly recipe: unknown }>["recipe"];
/** What stands already of what is worked out: of a calculation, or of a recipe proposed, which has no limit, is evidence
 *  of nothing and names no project. */
type Standing = Pick<Calculation, "period" | "recipe" | "terms" | "kind" | "threshold" | "evidenceOf" | "focus"> & {
  readonly inputs: readonly Pick<Input, "name" | "ref">[];
};
export const figuresIn = ({ terms: { figures } }: ProposedRecipe): FiguresChosen => ({
  resolution: figures?.resolution ?? UNCHOSEN.resolution,
  combining: figures?.combining ?? null,
  states: figures?.states ?? null,
  named: figures?.named ?? [],
});
const standingOf = (from: From): Standing | null => {
  if ("again" in from) return from.again;
  if (!("proposed" in from)) return null;
  const { proposed } = from;
  const terms = { ...proposed.terms, figures: figuresIn(proposed) };
  return { ...proposed, terms, threshold: null, evidenceOf: [], focus: null };
};
const KINDS = ["count", "total", "share"] as const;
const TESTS = {
  eq: "screen.calculation.test-eq",
  ne: "screen.calculation.test-ne",
  lt: "screen.calculation.test-lt",
  le: "screen.calculation.test-le",
  gt: "screen.calculation.test-gt",
  ge: "screen.calculation.test-ge",
  between: "screen.calculation.test-between",
} as const;
const NUMBERS: readonly Column["type"][] = ["number", "integer"];
const DAYS: readonly Column["type"][] = ["date", "datetime"];
const INPUT = "rows";
/** The choice by which the days between two columns are what a row is judged by, and not one column. */
const BETWEEN = "days between";
/** The name a recipe gives those days, which a page says in words. */
export const DAYS_FIELD = "days_between";

const columnsOf = ({ columns }: Table, types: readonly Column["type"][] | null) =>
  columns
    .filter(({ type }) => types === null || types.includes(type))
    .map(({ name }) => ({ value: name, words: called(name) }));

/** A number as a member writes it, in plain digits with a point before the fraction, by how the figures it stands among
 *  are written; `null` where it is none, or where nothing says how they are written and it can be read as two numbers. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function numberGiven(typed: string, locale: Column["locale"]): string | null {
  const read = (between: string, before: string): string | null => {
    const form = new RegExp(`^([-−]?)(\\d+|[1-9]\\d{0,2}(?:\\${between}\\d{3})+)(?:\\${before}(\\d+))?$`);
    const [, sign, whole, part] = form.exec(typed) ?? [];
    return whole === undefined
      ? null
      : `${sign === "" ? "" : "-"}${whole.replaceAll(between, "")}${part === undefined ? "" : `.${part}`}`;
  };
  const readings = [
    locale === "decimal_comma" ? null : read(",", "."),
    locale === "decimal_point" ? null : read(".", ","),
  ].filter((one) => one !== null);
  return new Set(readings).size === 1 ? (readings[0] ?? null) : null;
}
/** A condition's value as its column has it. */
const valueOf = (
  { type, locale }: Pick<Column, "type" | "locale">,
  typed: string,
): string | number | boolean | null => {
  if (type === "boolean") return /^(yes|true|1)$/i.test(typed) ? true : /^(no|false|0)$/i.test(typed) ? false : null;
  if (!NUMBERS.includes(type)) return typed === "" ? null : typed;
  const digits = numberGiven(typed, locale);
  return digits === null ? null : Number(digits);
};

/** The recipe that the form's choices come to, in the closed grammar: the rows, those that count, and the last step. */
export function recipeOf(
  table: Table,
  {
    kind,
    column,
    where,
  }: {
    readonly kind: string;
    readonly column: string | null;
    readonly where: {
      readonly about: string;
      readonly start: string | null;
      readonly end: string | null;
      readonly test: string;
      readonly value: string;
      readonly second: string;
    } | null;
  },
): NonNullable<Calculation["recipe"]> | { readonly missing: Phrase } {
  if (kind === "total" && column === null) return { missing: "screen.calculation.column-needed" };
  if (kind === "share" && where === null) return { missing: "screen.calculation.condition-needed" };
  const steps: NonNullable<Calculation["recipe"]>["steps"][number][] = [];
  let rows = INPUT;
  if (where !== null) {
    const isBetween = where.about === BETWEEN;
    if (isBetween && (where.start === null || where.end === null)) return { missing: "screen.calculation.days-needed" };
    if (isBetween) {
      steps.push({
        as: "timed",
        op: "span",
        from: rows,
        start: where.start ?? "",
        end: where.end ?? "",
        unit: "days",
        into: DAYS_FIELD,
      });
      rows = "timed";
    }
    const judged = isBetween
      ? ({ type: "number", locale: null } as const)
      : table.columns.find(({ name }) => name === where.about);
    if (judged === undefined || !(where.test in TESTS)) return { missing: "screen.calculation.condition-needed" };
    const [value, second] = [valueOf(judged, where.value), valueOf(judged, where.second)];
    if (value === null || (where.test === "between" && second === null))
      return {
        missing: NUMBERS.includes(judged.type) ? "screen.calculation.number-needed" : "screen.calculation.value-needed",
      };
    steps.push({
      as: "chosen",
      op: "select",
      from: rows,
      where: [
        {
          field: isBetween ? DAYS_FIELD : where.about,
          test: where.test as keyof typeof TESTS,
          value: where.test === "between" ? [value, second as typeof value] : value,
        },
      ],
    });
  }
  const chosen = where === null ? rows : "chosen";
  steps.push(
    kind === "count"
      ? { as: "result", op: "count", from: chosen }
      : kind === "total"
        ? { as: "result", op: "sum", from: chosen, field: column ?? "" }
        : // A share is of the very rows its part was chosen from, which is `rows` once the days were counted.
          { as: "result", op: "share", part: chosen, whole: rows, ...(column !== null && { field: column }) },
  );
  // Only the later version finds the rows' periods in a column of another name than `period`.
  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  const adds = kind !== "count" && column !== null;
  const byRole = adds && table.columns.some(({ name, role }) => role === "period" && name !== "period");
  const method: Calculation["method"] = byRole ? "bio-calc/2" : "bio-calc/1";
  return { method, inputs: [{ name: INPUT, kind: "table" }], steps, output: "result" };
}

/** What a form is worked out from, by its name in the recipe. */
const inputsOf = (from: From): readonly Pick<Input, "name" | "ref">[] =>
  standingOf(from)?.inputs ?? [
    {
      name: INPUT,
      ref: ("table" in from
        ? { table: from.table.key }
        : "money" in from
          ? { moneyFacts: from.money }
          : {}) as Input["ref"],
    },
  ];

/** Asks what is suggested for the figures of what is named: the very inputs that a proposed recipe has. */
export const askSuggestedFor = (inputs: readonly Pick<Input, "name" | "ref">[]): Ask<Reading<ResolutionSuggested>> =>
  taken(look(OPS.suggestResolution, { inputs }), (value) => ({ is: "read", value }));
/** Asks what is suggested for the figures that a form is over, once it is known which they are. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export function askSuggested(of: Of): Ask<Reading<ResolutionSuggested> | null> | null {
  type Told = { readonly suggested: ResolutionSuggested };
  const asked = (inputs: readonly Pick<Input, "name" | "ref">[]) => look(OPS.suggestResolution, { inputs });
  if (of.of === "table")
    return taken(asked([{ name: INPUT, ref: { table: of.id } as Input["ref"] }]), (value) => ({ is: "read", value }));
  if (of.of === "calculation")
    return taken(
      bundled<Calculation, Told>(look(OPS.readCalculation, { calculation: of.id }), ({ inputs }) => ({
        suggested: asked(inputs.map(({ name, ref }) => ({ name, ref }))),
      })),
      ({ more }) => more.suggested,
    );
  if (of.of !== "trail") return null;
  return taken(
    bundled<MoneySet, Partial<Told>>(look(OPS.readSet, { set: of.id, at: null }), ({ included }) =>
      included.length === 0
        ? {}
        : { suggested: asked(inputsOf({ money: included.map(({ fact }) => fact), focus: null })) as Ask<never> },
    ),
    ({ more }) => more.suggested ?? null,
  );
}
/** Tries what the form said when the member last looked, writing nothing. */
export const askTrial = ({ tried }: Memory): Ask<Tried> | null =>
  tried === null || "missing" in tried
    ? null
    : bundled<Trial, { readonly labels?: FactLabels }>(
        look(OPS.trialEvaluation, tried.args as never),
        ({ results }) => {
          const labels = askLabels(results);
          return labels === null ? {} : { labels: labels as Ask<never> };
        },
      );

const NOBODY: Names = { entity: () => null, document: () => "waiting", event: () => "waiting" };

/** What the form comes to, as `create_calculation` takes it. */
type Asked = Pick<
  Calculation,
  "question" | "terms" | "recipe" | "threshold" | "methodNote" | "evidenceOf" | "focus"
> & {
  readonly period: { readonly value: string };
  readonly kind: string;
  readonly inputs: Standing["inputs"];
};
/** What the form asks for, as the act takes it; or what is missing of it. */
export function askedFor(view: CalculationView, from: From, given: Given): Asked | { readonly missing: Phrase } {
  const { kind, about, test } = view.memory;
  const table = "table" in from ? from.table : null;
  const again = standingOf(from);
  const typed = (name: string): string => given.typed(at(view, name)).trim();
  const chosen = (name: string): string | null => given.chosen(at(view, name)) || null;
  if (typed("question") === "") return { missing: "screen.calculation.question-needed" } as const;
  if (typed("counts") === "") return { missing: "screen.calculation.counts-needed" } as const;
  const when = periodGiven(view, given, "proposed" in from ? from.proposed.period : null);
  if ("missing" in when) return when;
  if (table !== null && kind === "") return { missing: "screen.calculation.kind-needed" } as const;
  const steps =
    table === null
      ? (again?.recipe ?? null)
      : recipeOf(table, {
          kind,
          column: chosen("column"),
          where:
            about === ""
              ? null
              : {
                  about,
                  test,
                  start: chosen("start"),
                  end: chosen("end"),
                  value: typed("value"),
                  second: typed("second"),
                },
        });
  if (steps !== null && "missing" in steps) return steps;
  const held = again?.terms.figures ?? null;
  const choice = figuresGiven(view, given, held, combinesIn(from, kind), when.period);
  if ("missing" in choice) return choice;
  const { figures } = choice;
  const isAsBefore =
    held !== null &&
    JSON.stringify([held.resolution, held.combining]) === JSON.stringify([figures.resolution, figures.combining]);
  const recipe = steps === null || isAsBefore ? steps : combinedOver(steps, figures);
  if (recipe !== null && "missing" in recipe) return recipe;
  const cited = inputsSaid(view, given, inputsOf(from));
  if ("missing" in cited) return cited;
  return {
    question: typed("question"),
    // Worked out again, it is held to the same limit, of the same population, by the same choice among its figures but
    // for what is chosen anew, and as evidence of the same.
    terms: {
      counts: typed("counts"),
      population: again?.terms.population ?? null,
      definition: again?.terms.definition ?? null,
      measuresOn: again?.terms.measuresOn ?? null,
      figures,
    },
    period: when.period,
    kind: again !== null ? (again.kind ?? "") : table === null ? "total" : kind,
    inputs: cited.inputs,
    recipe,
    threshold: again?.threshold ?? null,
    methodNote: typed("note") || null,
    evidenceOf: again?.evidenceOf ?? [],
    // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
    focus: focusOf(view, from),
  };
}
/** The project that what the form comes to is made in. */
const focusOf = (view: CalculationView, from: From): Calculation["focus"] =>
  focusSent(
    view.readings.projects,
    standingOf(from)?.focus ?? ("money" in from ? (from.focus as Calculation["focus"]) : null),
  );
/** What a trial takes of it: all but what is only written beside a result. */
export const trialOf = ({
  methodNote: _,
  evidenceOf: __,
  focus: ___,
  ...args
}: Readonly<Record<string, unknown>>): object => args;
/** Whether a column of a table was said to hold the day or the period of each row, by which alone its rows can be held to
 *  the dates that something is worked out for: one that is only called so holds none to the evaluator. */
const isDated = ({ columns }: Table): boolean => columns.some(({ role }) => role === "period");
/** What can be combined of what a form is over: a trail's figures are added up, as its default recipe has it. */
function combinesIn(from: From, kind: string): Combines {
  const stands = standingOf(from);
  const within = stands !== null && stands.terms.figures !== null && isHeldToIts(stands.terms.figures, stands.period);
  if (stands !== null && stands.recipe !== null) return { ...combinesOf(stands.recipe), within };
  if (!("table" in from)) return { figures: true, periods: true, within };
  const periods = kind === "total" || kind === "count";
  return { figures: kind === "total", periods, within: periods && isDated(from.table) };
}

/** Working it out: what is asked, for when, and what of it counts, each of which the result is shown with. */
// canon:07x2fv — The member works it out, with the method shown and the share with its denominator
export function workOut(
  view: CalculationView,
  from: From | null,
  names: Names = NOBODY,
  /** What is done with it in place of creating the calculation, with what goes with that. */
  instead: View | null = null,
): View {
  const { memory, remember } = view;
  const { kind, about, test } = memory;
  if (from === null) return note("screen.calculation.from-nothing");
  const table = "table" in from ? from.table : null;
  const again = standingOf(from);
  const proposed = "proposed" in from ? from.proposed : null;
  const held = again?.terms.figures ?? null;
  const inputs = inputsOf(from);
  return form(
    line(view, "question", "screen.calculation.question", "screen.calculation.question-help", true, proposed?.question),
    periodFields(view, proposed?.period),
    table === null
      ? null
      : !isDated(table)
        ? note("screen.calculation.dates-loose")
        : kind === "share"
          ? note("screen.calculation.dates-share")
          : null,
    // canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
    line(view, "counts", "screen.calculation.counts", "screen.calculation.counts-help", true, proposed?.terms.counts),
    table === null
      ? again === null
        ? note("screen.calculation.from-money")
        : together(
            note(proposed === null ? "screen.calculation.from-same" : "screen.calculation.from-proposed"),
            ownTerms(again),
          )
      : together(
          menuAtOnce(
            at(view, "kind"),
            "screen.calculation.kind",
            KINDS.map((value) => ({ value, words: said(codeWord("analysis", value)) })),
            kind,
            (value) => remember({ kind: value, tried: null }),
          ),
          kind === "total" || kind === "share"
            ? menu(
                at(view, "column"),
                kind === "total" ? "screen.calculation.total-column" : "screen.calculation.share-column",
                columnsOf(table, NUMBERS),
              )
            : null,
          menuAtOnce(
            at(view, "about"),
            "screen.calculation.only-rows",
            [
              { value: "", words: said("screen.calculation.every-row") },
              ...columnsOf(table, null),
              ...(columnsOf(table, DAYS).length < 2
                ? []
                : [{ value: BETWEEN, words: said("screen.calculation.days-between") }]),
            ],
            about,
            (value) => remember({ about: value, tried: null }),
          ),
          about !== BETWEEN
            ? null
            : together(
                menu(at(view, "start"), "screen.calculation.days-from", columnsOf(table, DAYS)),
                menu(at(view, "end"), "screen.calculation.days-to", columnsOf(table, DAYS)),
              ),
          about === ""
            ? null
            : together(
                menuAtOnce(
                  at(view, "test"),
                  "screen.calculation.test",
                  Object.entries(TESTS).map(([value, words]) => ({ value, words: said(words) })),
                  test,
                  (value) => remember({ test: value, tried: null }),
                ),
                line(view, "value", "screen.calculation.value", "screen.calculation.value-help"),
                test === "between" ? line(view, "second", "screen.calculation.second") : null,
              ),
        ),
    ...citedFields(view, inputs, names),
    // Until what is to be worked out is chosen, nothing says what there is to combine.
    table !== null && kind === "" ? null : figureFields(view, held, combinesIn(from, kind), inputs),
    layout(
      "acts",
      press({
        key: "look-at-figures",
        label: "screen.calculation.look",
        means: "screen.calculation.look-means",
        does: (given) => {
          const asked = askedFor(view, from, given);
          if ("missing" in asked) return remember({ tried: { missing: asked.missing } });
          remember({ tried: { args: trialOf(asked) } });
        },
      }),
    ),
    triedOn(view, held, inputs, names),
    ...(instead !== null ? [instead] : creating(view, from)),
  );
}
/** Creating the calculation that the form comes to, with how the member worked it out. */
function creating(view: CalculationView, from: From): readonly ViewPart[] {
  const { memory, remember, go } = view;
  const options = {
    label: "screen.calculation.work",
    tone: "primary",
    then: ({ written: { id } }: { readonly written: { readonly id: string } }) => {
      remember({ ...cleared(memory), form: "" });
      go(calculationAt(id));
    },
  } as const;
  return [
    field({
      name: at(view, "note"),
      label: "screen.calculation.note",
      help: "screen.calculation.note-help",
      takes: "lines",
      ownWords: true,
    }),
    whoReads(focusOf(view, from)),
    layout(
      "acts",
      act(OPS.createCalculation, {
        ...options,
        // The op takes no reason: the question and what counts say why.
        reason: "none",
        args: (given) => askedFor(view, from, given) as never,
        first: async (sent) => {
          tryAsSent(view, sent);
          return sent;
        },
      }),
    ),
  ];
}
/** Tries what is sent, as it is sent: where the sources differ it is refused, and their figures then stand in the form to
 *  choose among. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export function tryAsSent({ memory, remember }: CalculationView, asked: Readonly<Record<string, unknown>>): void {
  const args = trialOf(asked);
  const { tried } = memory;
  const isTried = tried !== null && "args" in tried && JSON.stringify(tried.args) === JSON.stringify(args);
  if (!isTried) remember({ tried: { args, sent: true } });
}
/** The terms that a calculation worked out again keeps, which the form doesn't ask anew. */
const ownTerms = ({ terms: { population, definition } }: Pick<Calculation, "terms">): ViewPart =>
  population === null && definition === null
    ? null
    : facts([
        ...(population === null ? [] : [["screen.calculation.population", written(population)] as const]),
        ...(definition === null ? [] : [["screen.calculation.definition", written(definition)] as const]),
      ]);

// ---- a spreadsheet of their own ----

// canon:gk4de2 — The workbook path: capture and declare, work in any spreadsheet program, upload, bind, recompute, note
export function aWorkbook(view: CalculationView): View {
  const { memory, remember, go } = view;
  return form(
    note("screen.calculation.workbook-says"),
    sourceIn(view, "workbook", "screen.calculation.workbook-document"),
    line(view, "question", "screen.calculation.question", "screen.calculation.question-help", true),
    periodFields(view),
    layout(
      "acts",
      act(OPS.addWorkbook, {
        label: "screen.calculation.add-workbook",
        tone: "primary",
        args: (given) => {
          const file = fileOf(view, memory.source.workbook.chosen?.passage.document ?? null);
          if ("missing" in file) return file;
          const question = given.typed(at(view, "question")).trim();
          if (question === "") return { missing: "screen.calculation.question-needed" };
          const when = periodGiven(view, given);
          if ("missing" in when) return when;
          return { capture: file.capture, question, period: when.period, focus: null } as never;
        },
        then: ({ written: { calculation } }) => {
          remember({ ...cleared(memory), form: "" });
          go(calculationAt(calculation));
        },
      }),
    ),
  );
}

/** A figure as a member writes it: digits alone, exact as they stand, with a comma between thousands and a point before a
 *  fraction, as the form says; anything else is left to a table. */
const plainFigure = (typed: string): object | null => {
  const digits = numberGiven(typed, "decimal_point");
  return digits === null
    ? null
    : { value: digits.replace("-", ""), sign: digits.startsWith("-") ? "-" : "+", precision: "exact", asRead: typed };
};

// canon:ttgdfy — Binding, of a workbook
export function tieAnInput(view: CalculationView, calculation: string): View {
  const { memory, remember } = view;
  const { tied } = memory;
  return form(
    line(view, "sheet", "screen.calculation.tie-sheet"),
    line(view, "range", "screen.calculation.tie-range", "screen.calculation.range-help"),
    menuAtOnce(
      at(view, "tied"),
      "screen.calculation.tied",
      [
        { value: "table", words: said("screen.calculation.tied-table") },
        { value: "figure", words: said("screen.calculation.tied-figure") },
      ],
      tied,
      (value) => remember({ tied: value }),
    ),
    tied === "table"
      ? together(
          chooseTable(view),
          line(view, "source-range", "screen.calculation.table-range", "screen.calculation.range-help"),
        )
      : null,
    tied === "figure"
      ? together(
          line(view, "figure", "screen.calculation.figure", "screen.calculation.figure-help"),
          sourceIn(view, "cites", "screen.calculation.figure-source"),
        )
      : null,
    layout(
      "acts",
      act(OPS.bindWorkbookInput, {
        label: "screen.calculation.tie",
        tone: "primary",
        args: (given) => {
          const typed = (name: string): string => given.typed(at(view, name)).trim();
          const [sheet, range] = [typed("sheet"), typed("range")];
          if (sheet === "" || range === "") return { missing: "screen.calculation.cells-needed" };
          if (tied === "table") {
            const { table } = memory;
            if (table === null || typed("source-range") === "") return { missing: "screen.calculation.table-needed" };
            return { calculation, sheet, range, source: { table: table.key, range: typed("source-range") } };
          }
          const figure = plainFigure(typed("figure"));
          const cites = memory.source.cites.chosen?.passage ?? null;
          if (tied !== "figure") return { missing: "screen.calculation.tied-needed" };
          if (figure === null) return { missing: "screen.calculation.figure-needed" };
          if (cites === null) return { missing: "screen.subject.source-needed" };
          return { calculation, sheet, range, source: { figure, cites } } as never;
        },
        then: () => remember(cleared(memory)),
      }),
    ),
  );
}

/** What a member says of how the spreadsheet was made. */
export function aNote(view: CalculationView, calculation: string): View {
  const { memory, remember } = view;
  const PARTS = ["purpose", "sources", "steps", "limitations"] as const;
  return form(
    ...PARTS.map((name) =>
      field({ name: at(view, name), label: `screen.calculation.note-${name}`, takes: "lines", ownWords: true }),
    ),
    layout(
      "acts",
      act(OPS.recordMethodNote, {
        label: "screen.calculation.record-note",
        tone: "primary",
        reason: "own",
        args: ({ typed }) => {
          const [purpose = "", sources = "", steps = "", limitations = ""] = PARTS.map((name) =>
            typed(at(view, name)).trim(),
          );
          return [purpose, sources, steps, limitations].includes("")
            ? { missing: "screen.calculation.note-needed" }
            : { calculation, purpose, sources, steps, limitations };
        },
        then: () => remember(cleared(memory)),
      }),
    ),
  );
}

// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export function aCheck(view: CalculationView, calculation: string): View {
  const { memory, remember } = view;
  return form(
    menu(
      at(view, "outcome"),
      "screen.calculation.outcome",
      (["agrees", "disagrees", "could_not_check"] as const).map((value) => ({
        value,
        words: said(codeWord("analysis", value)),
      })),
    ),
    line(view, "check-note", "screen.calculation.check-note", undefined, true),
    layout(
      "acts",
      act(OPS.recordSecondCheck, {
        label: "screen.calculation.record-check",
        tone: "primary",
        // The words written of the check are what the act keeps of why.
        reason: "own",
        args: ({ typed, chosen }) => {
          const outcome = chosen(at(view, "outcome"));
          return !outcome
            ? { missing: "screen.calculation.outcome-needed" }
            : { calculation, outcome, note: typed(at(view, "check-note")).trim() || null };
        },
        then: () => remember(cleared(memory)),
      }),
    ),
  );
}
