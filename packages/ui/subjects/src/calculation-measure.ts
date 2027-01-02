// Comparing the acts of a table: what the member wants to know, which acts count of it, and working it out. The recipe is
// made by `substrate/like-cases` alone, and the words that go with the result are Civicsmith's; the question is the
// member's.

import { codeWord, say, type WordKey } from "@civicsmith/edge-words";
import type { Calculation } from "@civicsmith/substrate-analysis";
import type { LikeGroup, MeasureAsked, MeasureKind, MeasureOf, MeasureRead } from "@civicsmith/substrate-like-cases";
import {
  act,
  facts,
  field,
  form,
  type Given,
  layout,
  type Missing,
  press,
  said,
  state,
  subsection,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { type CellAt, cellText, columnNamed, columnText, type WithCells } from "./acts-cells.ts";
import { whoReads } from "./calculation-asking.ts";
import { askedOn, countedOn, endingWord, headingsOf, madeOf, measuredIn, tiedSaid } from "./calculation-behind.ts";
import { at, line } from "./calculation-fields.ts";
import { type CalculationView, cleared, isRead } from "./calculation-page.ts";
import { focusSent } from "./joined.ts";
import { OPS } from "./ops.ts";
import { atTimes, calculationAt, menuAtOnce, note } from "./parts.ts";
import { DECIDED } from "./power-page.ts";

/** The questions, in the order they are offered. */
const QUESTIONS = {
  outcome_share: "screen.calculation.measure-outcome_share",
  consistency: "screen.calculation.measure-consistency",
  before_after: "screen.calculation.measure-before_after",
  reasons_missing: "screen.calculation.measure-reasons_missing",
  reasons_repeated: "screen.calculation.measure-reasons_repeated",
  waiver_share: "screen.calculation.measure-waiver_share",
} as const satisfies Readonly<Record<MeasureKind, WordKey>>;
const KINDS = Object.keys(QUESTIONS) as readonly MeasureKind[];
/** How the acts of a duty can have ended, which is how its occurrences stand. */
const STATES = ["met", "met_late", "overdue"] as const;

/** What the form asks of a table, as it is filled in; or what it lacks. */
function askedIn(view: CalculationView, table: string, { ticked, typed }: Given): MeasureAsked | Missing {
  const { kind, within, asked } = view.memory.measuring;
  // One group of like cases is asked about by its button, and nothing of it is filled in here.
  if (within.length > 0 && asked !== null) return asked;
  const measures = ((): MeasureOf | Missing => {
    switch (kind) {
      case "":
        return { missing: "screen.calculation.measure-what-needed" };
      case "outcome_share":
      case "before_after": {
        const given = ticked(at(view, "ended"));
        const ended = DECIDED.filter((one) => given.includes(one));
        if (ended.length === 0) return { missing: "screen.calculation.measure-ended-needed" };
        if (ended.length === DECIDED.length) return { missing: "screen.calculation.measure-ended-all" };
        if (kind === "outcome_share") return { kind, ended };
        const day = typed(at(view, "day"));
        return day === "" ? { missing: "screen.calculation.measure-day-needed" } : { kind, ended, day };
      }
      case "consistency": {
        const alike = [...ticked(at(view, "alike"))].sort();
        return alike.length === 0 ? { missing: "screen.calculation.measure-alike-needed" } : { kind, alike };
      }
      default:
        return { kind };
    }
  })();
  return "missing" in measures ? measures : { table: table as MeasureAsked["table"], measures, within: [] };
}

/** What stands recorded with a result: what counts, among which acts, and what the measure means. */
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
function termsOf(
  { given: { measure } }: WithCells<MeasureRead>,
  heading: (column: string) => string | null,
): { readonly counts: string; readonly population: string; readonly definition: string } {
  const { measures, within, by } = measure;
  const columns = (all: readonly string[]): string =>
    all.map((column) => columnText(column, heading(column))).join(", ");
  const ways = "ended" in measures ? measures.ended.map((one) => say(endingWord(by, one))).join(", ") : "";
  return {
    counts: say({
      key: `screen.calculation.measure-counts-${measures.kind}`,
      values: {
        ways,
        columns: "alike" in measures ? columns(measures.alike) : "",
        day: "day" in measures ? measures.day : "",
      },
    }),
    // By what cases are alike and not by whose: the values are ids, which the recipe holds.
    population:
      within.length === 0
        ? say("screen.calculation.measure-population")
        : say({
            key: "screen.calculation.measure-population-within",
            values: { columns: columns(within.map(({ column }) => column)) },
          }),
    definition: say(codeWord("like-cases.definition", measures.kind)),
  };
}

/** The form: what is asked, which acts count of it, the question in the member's words, and working it out. */
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function comparing(view: CalculationView, table: string, of: string | null): View {
  const { memory, remember, readings, go } = view;
  const focus = focusSent(readings.projects, of);
  const { measuring, tried } = memory;
  const { kind, within, asked } = measuring;
  const isOfGroup = within.length > 0;
  const heading = headingsOf(isRead(atTimes(readings.columns) ?? measuredIn(view).columns));
  const counted = asked === null ? undefined : (atTimes(readings.counted) ?? ({ is: "waiting" } as const));
  return form(
    isOfGroup ? note("screen.calculation.measure-otherwise-more") : whatIsAsked(view, kind, table),
    tried !== null && "missing" in tried ? note(tried.missing) : null,
    counted === undefined
      ? null
      : state(counted, (read) => {
          const terms = termsOf(read, heading);
          return [
            subsection(
              "screen.calculation.measure-counted",
              askedOn(read, heading),
              countedOn(read.given.acts),
              tiedSaid(read.given),
              madeOf(read, null, heading),
            ),
            line(view, "question", "screen.calculation.question", "screen.calculation.measure-question-help", true),
            subsection(
              "screen.calculation.measure-recorded",
              facts([
                ["screen.calculation.counts", written(terms.counts)],
                ["screen.calculation.population", written(terms.population)],
                ["screen.calculation.definition", written(terms.definition)],
              ]),
            ),
            whoReads(view, of),
            layout(
              "acts",
              act(OPS.createCalculation, {
                label: "screen.calculation.work",
                tone: "primary",
                // The op takes no reason: the question says why.
                reason: "none",
                args: (given) => {
                  const now = askedIn(view, table, given);
                  if ("missing" in now) return now;
                  // What counts stands before the result, so it is looked at for just what is sent.
                  if (JSON.stringify(now) !== JSON.stringify(asked))
                    return { missing: "screen.calculation.measure-look-needed" };
                  const question = given.typed(at(view, "question")).trim();
                  if (question === "") return { missing: "screen.calculation.question-needed" };
                  return {
                    question,
                    terms: { ...terms, measuresOn: null, figures: null },
                    ...{ period: null, kind: now.measures.kind, inputs: [], recipe: null, threshold: null },
                    ...{ methodNote: null, evidenceOf: [], focus },
                  };
                },
                // canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
                first: async (args, _given, send) => ({
                  ...args,
                  ...(await send(OPS.composeMeasure, { asked: asked as never })).give,
                }),
                then: ({ written: { id } }) => {
                  remember({ ...cleared(memory), form: "" });
                  go(calculationAt(id));
                },
              }),
            ),
          ];
        }),
  );
}

/** The question to choose, and only what it needs. */
function whatIsAsked(view: CalculationView, kind: MeasureKind | "", table: string): View {
  const { remember, readings } = view;
  const isByEnding = kind === "outcome_share" || kind === "before_after";
  return together(
    menuAtOnce(
      at(view, "measure"),
      "screen.calculation.measure-what",
      KINDS.map((value) => ({ value, words: said(QUESTIONS[value]) })),
      kind,
      (value) => {
        const chosen = KINDS.find((one) => one === value) ?? "";
        const measures: MeasureOf | null =
          chosen === "reasons_missing" || chosen === "reasons_repeated" || chosen === "waiver_share"
            ? { kind: chosen }
            : null;
        remember({
          tried: null,
          measuring: {
            kind: chosen,
            within: [],
            asked: measures === null ? null : { table: table as MeasureAsked["table"], measures, within: [] },
          },
        });
      },
    ),
    isByEnding
      ? field({
          name: at(view, "ended"),
          label: "screen.calculation.measure-ended",
          takes: { any: DECIDED.map((value) => ({ value, words: said(codeWord("office-acts", value)) })) },
          choices: "plain",
        })
      : null,
    kind === "before_after"
      ? field({
          name: at(view, "day"),
          label: "screen.calculation.measure-day",
          help: "screen.calculation.measure-day-help",
          takes: "day",
        })
      : null,
    kind === "consistency"
      ? state(atTimes(readings.columns) ?? { is: "waiting" }, ({ columns }) =>
          field({
            name: at(view, "alike"),
            label: "screen.calculation.measure-alike",
            help: "screen.calculation.measure-alike-help",
            takes: { any: columns.map((one) => ({ value: one.column, words: columnNamed(one.column, one.called) })) },
            choices: "plain",
          }),
        )
      : null,
    isByEnding || kind === "consistency"
      ? layout(
          "acts",
          press({
            key: "which-count",
            label: "screen.calculation.measure-look",
            means: "screen.calculation.measure-look-means",
            does: (given) => {
              const asked = askedIn(view, table, given);
              const { measuring } = view.memory;
              if ("missing" in asked) remember({ tried: asked, measuring: { ...measuring, asked: null } });
              else remember({ tried: null, measuring: { ...measuring, asked } });
            },
          }),
        )
      : null,
  );
}

/** Beneath a group of like cases, asking of it alone how often its acts ended in any way but the commonest. One with no
 *  commonest ending has none that ended otherwise. */
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
export const otherwise =
  (view: CalculationView, is: Calculation, table: string) =>
  (read: WithCells<MeasureRead>, heading: (column: string) => string | null) =>
  ({ values, commonest }: LikeGroup, cells: readonly CellAt[]): ViewPart => {
    if (commonest === null) return null;
    const { memory, remember } = view;
    const { by, within: already } = read.given.measure;
    const within = [
      ...already.filter(({ column }) => !cells.some(([one]) => one === column)),
      ...cells.map(([column, value]) => ({ column, value })),
    ];
    const isOpen = memory.form === "measure" && JSON.stringify(memory.measuring.within) === JSON.stringify(within);
    const all: readonly string[] = by === "state" ? STATES : DECIDED;
    const ended = all.filter((one) => one !== commonest && one !== "other");
    const measures: MeasureOf = { kind: "outcome_share", ended };
    const group = cells.map(
      ([column, value]) => `${columnText(column, heading(column))}: ${cellText(read, column, value)}`,
    );
    return together(
      layout(
        "acts",
        press({
          key: `otherwise ${JSON.stringify(values)}`,
          label: isOpen ? "screen.timeline.close-form" : "screen.calculation.measure-otherwise",
          means: isOpen
            ? "screen.timeline.closes-form"
            : { key: "screen.calculation.measure-otherwise-means", values: { group: group.join("; ") } },
          does: () =>
            remember({
              ...cleared(memory),
              form: isOpen ? "" : "measure",
              ...(!isOpen && {
                measuring: {
                  kind: measures.kind,
                  within,
                  asked: { table: table as MeasureAsked["table"], measures, within },
                },
              }),
            }),
        }),
      ),
      isOpen ? comparing(view, table, is.focus) : null,
    );
  };
