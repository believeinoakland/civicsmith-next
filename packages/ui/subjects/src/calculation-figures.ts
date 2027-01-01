// What a member chooses of the figures of a calculation: over which period they are taken, how those of one period are
// made one, and which counts where sources give a figure in several states; what is suggested; and, where the sources
// differ, their figures side by side to choose among. And what is shown of it with every result.

import { codeWord } from "@civicsmith/edge-words";
import type {
  Calculation,
  FigureLeftOutWhy,
  FigurePeriod,
  FigureSaid,
  FiguresChosen,
  FigureTold,
  Input,
  InputFigures,
  ResolutionSuggested,
  TypedInText,
} from "@civicsmith/substrate-analysis";
import {
  type Ask,
  called,
  facts,
  fold,
  type Given,
  identifier,
  layout,
  link,
  look,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RefusalCame,
  row,
  said,
  sideBySide,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { periodSaid, STANDINGS, UNITS } from "./calculation-data.ts";
import { at, line } from "./calculation-fields.ts";
import { type CalculationView, inputSaid, type Period, type Tried } from "./calculation-page.ts";
import { countedDoubt, type Doubted, doubtsOf, type FactLabels, LABELS_MOST } from "./money-page.ts";
import { oneOrTwo, TAKEN_MOST } from "./money-states.ts";
import { OPS } from "./ops.ts";
import {
  dateShown,
  daysOf,
  figureText,
  gapless,
  inLine,
  menuAtOnce,
  moneyAt,
  type Names,
  note,
  passageNamed,
  removedSaid,
  screenOfDocument,
  spanGiven,
  wholeDaysOf,
  wordFor,
  zoneIn,
} from "./parts.ts";

type Recipe = NonNullable<Calculation["recipe"]>;
type Step = Recipe["steps"][number];
type Grouping = Extract<Step, { readonly op: "group" }>;
type Combining = NonNullable<FiguresChosen["combining"]>;
type Missing = { readonly missing: Phrase };

const COMBININGS = ["sum", "last", "first", "average", "highest", "lowest"] as const satisfies readonly Combining[];
const NATURAL = "natural";
/** The days that the calculation is worked out for. */
const WITHIN = "within";
const NAMED = "named";
/** The period that a calculation worked out again was taken over, which no menu lists as it stands. */
const KEPT = "kept";
/** The one that was suggested and that the member took. */
const TAKEN = "taken";
const NOTHING = "nothing";
/** Of a calculation of which nothing was chosen yet: its natural resolution stands, and nothing else. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export const UNCHOSEN: FiguresChosen = { resolution: { by: "natural" }, combining: null, states: null, named: [] };
const oneOf = <T extends string>(list: readonly T[], value: string): T | undefined => list.find((one) => one === value);

const daysSaid = (first: string, last: string): View =>
  first === last ? dateShown(first) : together(dateShown(first), called(" – "), dateShown(last));
/** A period that figures are combined over, a fiscal year with whose it is. */
export const overSaid = (over: Period): View =>
  over.unit === "named" ? daysSaid(over.start, over.end) : periodSaid(over);
/** How settled a figure is said to be. One is undetermined where its source doesn't say, and as well where nobody read it
 *  there, its row says otherwise, or a calculation's own figures have several: which, a result doesn't tell. */
// canon:8ghvb1 — Undetermined is a first-class answer
const standingPhrase = (standing: string | null): Phrase =>
  (standing === null || standing === "undetermined" ? null : wordFor("calc.standing", standing)) ??
  "screen.calculation.standing-unknown";
const standingWord = (standing: FigureTold["standing"]): View => said(standingPhrase(standing));

// ---- choosing ----

/** What a form combines: whether any figure is added up or otherwise made one, for which a way is needed; and whether a
 *  period can be asked for at all, which it can't of a share, whose part is of the very rows of its whole. `within`:
 *  whether its figures can be held to the days that it is worked out for, which then stands unless the member chooses
 *  otherwise. */
export type Combines = { readonly figures: boolean; readonly periods: boolean; readonly within: boolean };
export function combinesOf({ steps }: Recipe): Omit<Combines, "within"> {
  const figures = steps.some(
    (one) => one.op === "sum" || (one.op === "group" && one.over !== undefined && one.measure.op !== "count"),
  );
  return {
    figures,
    periods: figures || steps.some((one) => one.op === "count" || (one.op === "group" && one.over !== undefined)),
  };
}

/** Whether two spans are of the same days, each known by its first and its last. */
const isSameDays = (over: Period, value: string): boolean => {
  const days = wholeDaysOf(value);
  return over.unit === "named" && days !== null && over.start === days.start && over.end === days.end;
};
/** Whether what stands was held to the very days that it was worked out for. */
export const isHeldToIts = ({ resolution }: FiguresChosen, { value }: { readonly value: string }): boolean =>
  resolution.by !== "natural" && isSameDays(resolution.over, value);
/** Which period is chosen, as the menu has it: what the member chose here, the days it is worked out for where the
 *  figures can be held to them, or what the calculation was taken over. */
const overNow = ({ memory }: CalculationView, { resolution }: FiguresChosen, within: boolean): string =>
  memory.over || (within ? WITHIN : resolution.by === "natural" ? NATURAL : KEPT);
const combiningNow = ({ memory }: CalculationView, { combining }: FiguresChosen): string =>
  memory.combining || (combining ?? "");
const countingNow = ({ memory }: CalculationView, { states }: FiguresChosen): string =>
  memory.counting || (states === null ? NOTHING : states.by === "latest" ? "latest" : `standing-${states.standing}`);

/** What is asked of a calculation's figures. A total or a count is held to the days it is worked out for where its rows
 *  say theirs, and else the natural resolution stands; nothing else is chosen for the member. */
// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function figureFields(
  view: CalculationView,
  held: FiguresChosen | null,
  { figures, periods, within }: Combines,
  inputs: readonly Pick<Input, "name">[],
): View {
  const { memory, remember } = view;
  const stands = held ?? UNCHOSEN;
  const over = overNow(view, stands, within);
  // What was found of the figures was found by another choice, so it goes with that.
  const change = (some: Parameters<typeof remember>[0]): void => remember({ ...some, tried: null });
  return subsection(
    "screen.calculation.figures-choose",
    together(
      note("screen.calculation.figures-choose-says"),
      !periods
        ? note("screen.calculation.over-share")
        : menuAtOnce(
            at(view, "over"),
            "screen.calculation.over-period",
            [
              ...(within ? [{ value: WITHIN, words: said("screen.calculation.within") }] : []),
              { value: NATURAL, words: said("screen.calculation.over-natural") },
              ...(within || stands.resolution.by === "natural"
                ? []
                : [
                    {
                      value: KEPT,
                      words: together(said("screen.calculation.over-kept"), gapless, overSaid(stands.resolution.over)),
                    },
                  ]),
              ...(memory.taken === null
                ? []
                : [
                    {
                      value: TAKEN,
                      words: inLine(overSaid(memory.taken), said("screen.calculation.over-taken")),
                    },
                  ]),
              ...UNITS.map((value) => ({ value, words: said(codeWord("civil-time.period-unit", value)) })),
              { value: NAMED, words: said("screen.calculation.over-named") },
            ],
            over,
            (value) => change({ over: value }),
            "screen.calculation.over-help",
          ),
      over !== "fiscal_year"
        ? null
        : line(view, "over-body", "screen.calculation.over-body", "screen.calculation.over-body-help"),
      over !== NAMED
        ? null
        : together(
            line(view, "over-from", "screen.calculation.over-from", "screen.calculation.whole-help"),
            line(view, "over-to", "screen.calculation.over-to", "screen.calculation.whole-help"),
          ),
      !periods || !figures || over === NATURAL
        ? null
        : menuAtOnce(
            at(view, "combining"),
            "screen.calculation.combining",
            COMBININGS.map((value) => ({ value, words: said(codeWord("calc", value)) })),
            combiningNow(view, stands),
            (value) => change({ combining: value }),
            "screen.calculation.combining-help",
          ),
      !periods ? null : suggestion(view, stands, { figures, within }, inputs.length > 1),
      menuAtOnce(
        at(view, "counting"),
        "screen.calculation.counting",
        [
          { value: NOTHING, words: said("screen.calculation.counting-waits") },
          { value: "latest", words: said(codeWord("calc", "latest")) },
          ...[...STANDINGS, "undetermined" as const].map((value) => ({
            value: `standing-${value}`,
            words: countingSaid({ by: "standing", standing: value }),
          })),
        ],
        countingNow(view, stands),
        (value) => change({ counting: value }),
        "screen.calculation.counting-help",
      ),
      namedOf(view, stands).length === 0
        ? null
        : together(
            note({
              key: "screen.calculation.chosen-alone",
              values: { count: namedOf(view, stands).length },
            }),
            layout(
              "acts",
              press({
                key: "named-back",
                label: "screen.calculation.chosen-back",
                means: "screen.calculation.chosen-back-means",
                tone: "quiet",
                does: () => change({ named: [] }),
              }),
            ),
          ),
    ),
  );
}
const namedOf = ({ memory }: CalculationView, { named }: FiguresChosen): readonly string[] => memory.named ?? named;

/** What the system suggests, which is shown as that and holds only once the member takes it. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
function suggestion(
  view: CalculationView,
  stands: FiguresChosen,
  { figures, within }: Pick<Combines, "figures" | "within">,
  isSeveral: boolean,
): ViewPart {
  const { readings, memory, remember } = view;
  const asked = readings.suggested;
  if (asked === undefined || asked.is === "waiting") return null;
  const reading = asked.is === "read" ? asked.value : asked;
  if (reading === null || reading === undefined || reading.is === "waiting") return null;
  return state(reading as Reading<ResolutionSuggested>, (given) => {
    const now = overNow(view, stands, within);
    const over = given.over !== null && now === NATURAL ? given.over : null;
    const wants = figures && (over !== null || now !== NATURAL) && given.combining !== combiningNow(view, stands);
    const combining = wants ? given.combining : null;
    if (over === null && combining === null) return null;
    return layout(
      "box",
      paragraph(
        tag("screen.calculation.suggested", { as: "plain", means: "screen.calculation.suggested-means" }),
        gapless,
        strong(
          inLine(over === null ? null : overSaid(over), combining === null ? null : said(codeWord("calc", combining))),
        ),
      ),
      over === null
        ? null
        : layout(
            "small",
            said("screen.calculation.suggested-coarsest"),
            gapless,
            inLine(
              ...given.resolutions.map(({ input, over: of }) =>
                isSeveral ? together(called(input), called(": "), overSaid(of)) : overSaid(of),
              ),
            ),
          ),
      combining === null ? null : layout("small", said("screen.calculation.suggested-way")),
      layout(
        "acts",
        press({
          key: "take-suggestion",
          label: "screen.calculation.take-suggestion",
          means: "screen.calculation.take-suggestion-means",
          does: () =>
            remember({
              ...(over !== null && { over: TAKEN, taken: over }),
              combining: combining ?? memory.combining,
              tried: null,
            }),
        }),
      ),
    );
  });
}

/** What was chosen, as the acts take it; or what is missing of it. `held` is what the terms of a calculation worked out
 *  again say, `null` for a new one, and is kept as it stands where nothing was chosen anew. What is held to the days
 *  that it is worked out for follows them: `period` is the span that is given now. */
export function figuresGiven(
  view: CalculationView,
  { typed }: Given,
  held: FiguresChosen | null,
  { figures, periods, within }: Combines,
  period: { readonly value: string },
): { readonly figures: FiguresChosen } | Missing {
  const { over, taken, combining: way, counting, named } = view.memory;
  const stands = held ?? UNCHOSEN;
  const isWithin = periods && overNow(view, stands, within) === WITHIN;
  const isMoved = isWithin && !isHeldToIts(stands, period);
  if (held !== null && !isMoved && [over, way, counting].every((one) => one === "") && named === null)
    return { figures: held };
  let { resolution, states } = stands;
  if (isMoved) {
    const { start, end } = wholeDaysOf(period.value) ?? { start: null, end: null };
    if (start === null || end === null) return { missing: "screen.calculation.within-needed" };
    resolution = { by: "asked", over: { unit: "named", start, end } };
  }
  if (periods && over === NATURAL) resolution = { by: "natural" };
  if (periods && over === TAKEN && taken !== null) resolution = { by: "accepted", over: taken };
  const unit = oneOf(UNITS, over);
  if (periods && unit !== undefined)
    resolution = {
      by: "asked",
      over: unit === "fiscal_year" ? { unit, body: typed(at(view, "over-body")).trim() || "*" } : { unit },
    };
  if (periods && over === NAMED) {
    const [start, end] = [typed(at(view, "over-from")).trim(), typed(at(view, "over-to")).trim()];
    if (![start, end].every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))
      return { missing: "screen.calculation.over-named-needed" };
    resolution = { by: "asked", over: { unit: "named", start, end } };
  }
  const combining =
    resolution.by === "natural" || !figures ? null : (oneOf(COMBININGS, combiningNow(view, stands)) ?? null);
  if (resolution.by !== "natural" && figures && combining === null)
    return { missing: "screen.calculation.combining-needed" };
  const standing = oneOf([...STANDINGS, "undetermined" as const], counting.replace(/^standing-/, ""));
  if (counting === NOTHING) states = null;
  if (counting === "latest") states = { by: "latest" };
  if (standing !== undefined) states = { by: "standing", standing };
  return { figures: { resolution, combining, states, named: namedOf(view, stands) } };
}

// ---- the steps that combine ----

/** The fields of a step that name a step or an input it reads. */
const READS = ["from", "part", "whole", "left", "right", "a", "b", "numerator", "denominator", "of", "crosswalk"];
const reads = (step: Step, name: string): boolean =>
  Object.entries(step).some(
    ([field, value]) =>
      READS.includes(field) &&
      (value === name || (typeof value === "object" && (value as { readonly input?: string }).input === name)),
  );

/** A recipe whose figures are combined as is chosen: each count and each sum of it is first taken period by period, and
 *  a step that did so before is written anew. What it groups by besides stays. `missing` where its steps can't be
 *  combined so. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export function combinedOver(
  recipe: Recipe,
  { resolution, combining }: Pick<FiguresChosen, "resolution" | "combining">,
): Recipe | Missing {
  const { steps, output } = recipe;
  /** The groupings that one sum alone reads, which that sum and its grouping are together. */
  const single = new Map<string, Grouping>();
  for (const one of steps) {
    if (one.op !== "group" || one.over === undefined || one.by.length > 0 || one.as === output) continue;
    const readers = steps.filter((other) => reads(other, one.as));
    const [reader] = readers;
    if (readers.length === 1 && reader?.op === "sum" && reader.field === one.measure.op) single.set(one.as, one);
  }
  const plain = steps
    .filter(({ as }) => !single.has(as))
    .map((one): Step => {
      const group = one.op === "sum" ? single.get(one.from) : undefined;
      if (group === undefined) return one;
      const { from, measure } = group;
      return measure.op === "count"
        ? { as: one.as, op: "count", from }
        : { as: one.as, op: "sum", from, field: measure.field };
    });
  const grouped = new Set(plain.flatMap((one) => (one.op === "group" && one.over !== undefined ? [one.as] : [])));
  if (resolution.by === "natural")
    return grouped.size > 0 ? { missing: "screen.calculation.steps-fixed" } : { ...recipe, steps: plain };
  const { over } = resolution;
  const taken = new Set([...recipe.inputs.map(({ name }) => name), ...steps.map(({ as }) => as)]);
  const fresh = (name: string): string => {
    const free = taken.has(name) ? fresh(`${name}_`) : name;
    taken.add(free);
    return free;
  };
  const measured = (field: string): Grouping["measure"] | null =>
    combining === null
      ? null
      : combining === "average"
        ? { op: combining, field, ...AVERAGED }
        : { op: combining, field };
  let isCombined = false;
  const made = plain.flatMap((one): readonly Step[] => {
    if (one.op === "group" && one.over !== undefined) {
      isCombined = true;
      const measure = one.measure.op === "count" ? one.measure : (measured(one.measure.field) ?? one.measure);
      return [{ ...one, over, measure }];
    }
    if ((one.op !== "sum" && one.op !== "count") || grouped.has(one.from)) return [one];
    const measure = one.op === "count" ? ({ op: "count" } as const) : measured(one.field);
    if (measure === null) return [one];
    isCombined = true;
    const as = fresh(`${one.as}_by_period`);
    return [
      { as, op: "group", from: one.from, by: [], over, measure },
      { as: one.as, op: "sum", from: as, field: measure.op },
    ];
  });
  return isCombined ? { ...recipe, method: "bio-calc/2", steps: made } : { missing: "screen.calculation.steps-fixed" };
}
/** How an average is rounded: as a ratio is of which nothing is said. */
const AVERAGED = { places: 12, mode: "half_even" } as const;

// ---- where the sources differ ----

/** One of the figures that a calculation waits for a member to choose among, as the refusal tells it. */
type Among = {
  readonly input: string;
  readonly fact: string | null;
  readonly figure: string | null;
  readonly period: string | null;
  readonly standing: string | null;
  readonly source: string | null;
  /** What of it the words cited weren't found to have, or those of the figure it was read from. */
  readonly lacks: Doubted;
};
type Waiting = { readonly reason: string; readonly among: readonly Among[] };
/** What a refusal tells that the words cited for a figure weren't found to have, by the names it tells it under, each of
 *  which may come twice. */
const LACKS = { not_in_text: "inText", not_in_text_beneath: "beneath" } as const;
const lackingIn = (lacks: readonly string[], name: keyof typeof LACKS): Among["lacks"] => {
  const [amount, period] = ["amount", "period"].map((one) => (lacks.includes(`${name} ${one}`) ? false : null));
  return amount === false || period === false
    ? { [LACKS[name]]: { amount: amount ?? null, period: period ?? null } }
    : {};
};
/** Reads them of the refusal: a reason begins each thing that is waited for, and an input each figure of it. */
function waitingIn({ facts: told = [] }: RefusalCame): { readonly things: readonly Waiting[]; readonly more: number } {
  const things: { reason: string; among: { said: Record<string, string | null>; lacks: string[] }[] }[] = [];
  let more = 0;
  for (const { name, value, code } of told) {
    const word = code ?? (value === null || value === undefined ? null : String(value));
    if (name === "reason") things.push({ reason: word ?? "", among: [] });
    else if (name === "more") more = Number(value);
    else if (name === "input") things.at(-1)?.among.push({ said: { input: word }, lacks: [] });
    else if (name in LACKS) things.at(-1)?.among.at(-1)?.lacks.push(`${name} ${word}`);
    else Object.assign(things.at(-1)?.among.at(-1)?.said ?? {}, { [name]: word });
  }
  return {
    more,
    things: things.map(({ reason, among }) => ({
      reason,
      among: among.map(({ said: one, lacks }) => ({
        input: one["input"] ?? "",
        fact: one["money_fact"] ?? null,
        figure: one["figure"] ?? null,
        period: one["period"] ?? null,
        standing: one["standing"] ?? null,
        source: one["source"] ?? null,
        lacks: { ...lackingIn(lacks, "not_in_text"), ...lackingIn(lacks, "not_in_text_beneath") },
      })),
    })),
  };
}
const UNSAID = "one_or_two_unsaid";
const idOf = ({ fact, input }: Among): string => fact ?? input;

/** What a form would be worked out from, as the member last looked: the figures that would count and those left out; or,
 *  where the sources differ and nobody has chosen, all of theirs beside each other, for the member to choose. */
export function triedOn(
  view: CalculationView,
  held: FiguresChosen | null,
  inputs: readonly Pick<Input, "name" | "ref">[],
  names: Names,
): ViewPart {
  const { memory, readings } = view;
  if (memory.tried === null) return null;
  if ("missing" in memory.tried) return note(memory.tried.missing);
  // What is tried is what the form came to: of a span, with what was chosen of its figures.
  const asked = memory.tried.args as Pick<Calculation, "period" | "terms">;
  const trial = (readings.trial ?? { is: "waiting" }) as Reading<Tried>;
  if (trial.is === "refused" && trial.refusal.code === "figures_wait")
    return differing(view, held ?? UNCHOSEN, waitingIn(trial.refusal), inputs, names);
  const instead = daysInstead(view, asked, trial);
  // Of one that was sent, the act itself says all else.
  if (memory.tried.sent === true) return instead;
  return together(
    instead,
    state(trial, ({ given: { results, targetRemoved = [], figuresRemoved = [] }, more }) =>
      together(
        note("screen.calculation.looked-says"),
        heldToSaid({ ...asked, inputs, results }),
        removedSaid([...targetRemoved, ...figuresRemoved], view.liking.language),
        ...(results.figures ?? []).map((one) => figuresOf(one, inputs, names, nameIn(more.labels))),
      ),
    ),
  );
}

/** Where a sum is refused since its figures aren't all of one of the periods chosen, such as one quarter: that, and the
 *  way on, which is to take them over the very days that it is worked out for. It holds once the member takes it, and the
 *  result then names what lies outside. Nothing where they are taken over those days already, or the days aren't known. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
function daysInstead(
  { remember }: CalculationView,
  { period: { value }, terms: { figures } }: Pick<Calculation, "period" | "terms">,
  trial: Reading<Tried>,
): ViewPart {
  const isMixed =
    trial.is === "refused" && (trial.refusal.facts ?? []).some(({ name, code }) => name === "reason" && code === MIXED);
  const { start, end } = wholeDaysOf(value) ?? { start: null, end: null };
  if (!isMixed || figures === null || start === null || end === null || isHeldToIts(figures, { value })) return null;
  return layout(
    "box",
    paragraph(said("screen.calculation.periods-mixed")),
    paragraph(said("screen.calculation.days-instead"), gapless, strong(daysSaid(start, end))),
    layout(
      "acts",
      press({
        key: "days-instead",
        label: "screen.calculation.days-instead-take",
        means: "screen.calculation.days-instead-means",
        does: () => remember({ over: TAKEN, taken: { unit: NAMED, start, end }, tried: null }),
      }),
    ),
  );
}
/** The evaluator's word for a sum over figures of different periods. */
const MIXED = "sum_mixed_period";

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
function differing(
  view: CalculationView,
  stands: FiguresChosen,
  { things, more }: ReturnType<typeof waitingIn>,
  inputs: readonly Pick<Input, "name" | "ref">[],
  names: Names,
): View {
  const named = namedOf(view, stands);
  /** Chooses one by itself, or takes that back. Of one input's figures for a thing one counts, so another gives way. */
  const choose = (one: Among, among: readonly Among[]): void => {
    const id = idOf(one);
    const others = one.fact === null ? [] : among.filter(({ input }) => input === one.input).map(idOf);
    view.remember({
      named: named.includes(id)
        ? named.filter((other) => other !== id)
        : [...named.filter((other) => !others.includes(other)), id],
    });
  };
  return together(
    strong(said("screen.calculation.sources-differ")),
    note("screen.calculation.sources-differ-says"),
    ...things.map(({ reason, among }, nth) => {
      const why = wordFor("calc", reason) ?? wordFor("money-sums", reason);
      const isUnsaid = reason === UNSAID;
      const money = among.flatMap(({ fact }) => (fact === null ? [] : [fact]));
      const shown = among.map((one, place) => {
        const id = idOf(one);
        const ref = inputs.find(({ name }) => name === one.input);
        return {
          key: `${nth} ${place}`,
          standing: standingPhrase(one.standing),
          // By its name among what went in, where several did: two tables are told apart by nothing else.
          value: strong(
            inLine(
              inputs.length === 1 ? null : called(one.input),
              one.figure !== null ? called(one.figure) : ref === undefined ? null : inputSaid(ref, names),
            ),
          ),
          says: together(
            ...doubtsOf(one.lacks),
            inLine(
              one.period === null
                ? undetermined(said("screen.calculation.period-untold"))
                : together(
                    said("screen.calculation.period-of"),
                    gapless,
                    daysOf(one.period) === null ? called(one.period) : dateShown(one.period),
                  ),
              one.fact === null ? null : link(moneyAt(one.fact), said("screen.calculation.its-page")),
              one.source === null ? null : link(screenOfDocument(one.source), said("screen.calculation.its-source")),
            ),
            isUnsaid
              ? null
              : layout(
                  "acts",
                  press({
                    key: `choose-${nth}-${place}`,
                    label: "screen.calculation.choose-figure",
                    means: "screen.calculation.choose-figure-means",
                    on: named.includes(id),
                    does: () => choose(one, among),
                  }),
                ),
          ),
        };
      });
      return layout(
        "stack",
        isUnsaid ? note("screen.calculation.say-whether-same") : why === null ? null : layout("note", said(why)),
        shown.length >= 2 && shown.length <= 4
          ? sideBySide(shown.map(({ standing, value, says }) => ({ name: standing, value, says })))
          : layout(
              "sheet",
              ...shown.map(({ key, standing, value, says }) => row({ key, words: value, end: said(standing), says })),
            ),
        isUnsaid && money.length > 1 && money.length <= TAKEN_MOST ? layout("acts", ...oneOrTwo("waits", money)) : null,
      );
    }),
    more === 0 ? null : note({ key: "screen.calculation.more-differ", values: { count: more } }),
  );
}

// ---- shown with a result ----

/** Why a figure was left out, in the words of whoever has them. */
const whyLeftOut = (why: FigureLeftOutWhy): View =>
  said(
    why === "counted_once" || why === "adjusted_left_out" || why === "period_outside"
      ? codeWord("money-sums", why)
      : codeWord("calc", why),
  );
function periodOf(period: FigurePeriod | null): View {
  if (period === null) return undetermined(said("screen.calculation.period-untold"));
  if ("written" in period) return called(period.written);
  return "start" in period ? daysSaid(period.start, period.end) : dateShown(period.value);
}
/** What the money facts behind a result are called: the figure as it was read, where that is known; with what is said of
 *  one that the words cited for it weren't found to give, and of a result that counts such. */
type Name = {
  readonly of: (fact: string) => View;
  readonly doubts: (fact: string) => readonly ViewPart[];
  readonly counted: (facts: readonly string[]) => ViewPart;
};
export const nameIn = (labels: Reading<FactLabels> | undefined): Name => {
  const known = labels?.is === "read" ? labels.value : [];
  const labelOf = (fact: string) => known.find(({ id }) => id === fact)?.label ?? null;
  return {
    of: (fact) => {
      const label = labelOf(fact);
      return label === null
        ? said("screen.calculation.a-money-figure")
        : inLine(called(`${label.figure} ${label.currency}`), said(codeWord("money", label.kind)));
    },
    doubts: (fact) => doubtsOf(labelOf(fact) ?? {}),
    counted: (facts) => countedDoubt(facts, known),
  };
};
/** Asks what the money facts that a result lists are called, on either side. */
export function askLabels({ figures }: Calculation["results"]): Ask<FactLabels> | null {
  const ids = new Set(
    (figures ?? []).flatMap(({ listed, leftOut }) =>
      [...listed, ...leftOut.listed].flatMap(({ of }) => (of !== null && "fact" in of ? [of.fact as string] : [])),
    ),
  );
  return ids.size === 0 ? null : look(OPS.factLabelsOf, { ids: [...ids].slice(0, LABELS_MOST) });
}
/** How the id of a money fact begins, which no input is named by. */
const MONEY_FACT = "MNY-";
const whichOf = ({ of }: FigureTold, input: View, name: Name): View =>
  of === null
    ? input
    : "fact" in of
      ? link(moneyAt(of.fact), name.of(of.fact))
      : said({ key: "screen.calculation.row-number", values: { row: of.row } });

const countingSaid = (states: FiguresChosen["states"]): View =>
  states === null
    ? said("screen.calculation.counting-none")
    : states.by === "latest"
      ? said(codeWord("calc", "latest"))
      : states.standing === "undetermined"
        ? said("screen.calculation.counting-undetermined")
        : together(said("screen.calculation.counting-standing"), gapless, standingWord(states.standing));
/** The three that are chosen of a calculation's figures, each under what it answers. */
const threeOf = ({ resolution, combining, states }: FiguresChosen) =>
  [
    [
      "screen.calculation.over-is",
      resolution.by === "natural"
        ? said(codeWord("calc", "natural"))
        : inLine(overSaid(resolution.over), said(codeWord("calc", resolution.by))),
    ],
    [
      "screen.calculation.combining-is",
      combining !== null
        ? said(codeWord("calc", combining))
        : said(
            resolution.by === "natural" ? "screen.calculation.combining-none" : "screen.calculation.combining-counted",
          ),
    ],
    ["screen.calculation.counting-is", countingSaid(states)],
  ] as const;

/** The same beside a result in a list, on one line. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const chosenInLine = ({ engine, terms: { figures } }: Pick<Calculation, "engine" | "terms">): ViewPart =>
  engine === "workbook" || figures === null
    ? null
    : inLine(...threeOf(figures).map(([label, value]) => together(said(label), called(": "), value)));

/** What was chosen of a calculation's figures: the three, and any chosen by itself, a money fact by its id and anything
 *  else by its name among what went in. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const chosenShown = (chosen: FiguresChosen): View =>
  facts([
    ...threeOf(chosen),
    ...(chosen.named.length === 0
      ? []
      : [
          [
            "screen.calculation.chosen-named",
            inLine(
              ...chosen.named.map((one) =>
                one.startsWith(MONEY_FACT) ? link(moneyAt(one), identifier(one)) : called(one),
              ),
            ),
          ] as const,
        ]),
  ]);

/** The figures of one input that a result was made from, and apart from them those left out, each with why. */
function figuresOf(
  { input, count, standings, span, unplaced, listed, leftOut, chosen }: InputFigures,
  inputs: readonly Pick<Input, "name" | "ref">[],
  names: Names,
  name: Name,
): View {
  const ref = inputs.find((one) => one.name === input);
  const what = ref === undefined ? called(input) : inputSaid(ref, names);
  const isListed = count === 0 || listed.length > 0;
  const told = (one: FigureTold, nth: number, says: ViewPart): View =>
    row({
      key: `${nth}`,
      words: whichOf(one, what, name),
      end: standingWord(one.standing),
      beneath: [periodOf(one.period), ...(one.of !== null && "fact" in one.of ? name.doubts(one.of.fact) : [])],
      says,
    });
  const first = (all: number, shown: number): ViewPart =>
    shown === 0 || shown === all
      ? null
      : note({ key: "screen.calculation.figures-first", values: { shown, count: all } });
  return layout(
    "stack",
    strong(inputs.length === 1 ? what : inLine(called(input), what)),
    layout(
      "note",
      inLine(
        said({ key: "screen.calculation.figures-counted", values: { count } }),
        ...Object.entries(standings).flatMap(([standing, of]) =>
          of === 0 || !isListed ? [] : [together(standingWord(standing as FigureTold["standing"]), called(`: ${of}`))],
        ),
        span === null ? null : together(said("screen.calculation.figures-span"), gapless, daysSaid(span.from, span.to)),
        unplaced === 0 ? null : said({ key: "screen.calculation.figures-unplaced", values: { count: unplaced } }),
      ),
    ),
    name.counted(listed.flatMap(({ of }) => (of !== null && "fact" in of ? [of.fact as string] : []))),
    listed.length === 0
      ? null
      : fold(
          `figures ${input}`,
          { key: "screen.calculation.figures-listed", values: { count: listed.length } },
          together(layout("sheet", ...listed.map((one, nth) => told(one, nth, null))), first(count, listed.length)),
        ),
    leftOut.count === 0
      ? null
      : together(
          note({ key: "screen.calculation.figures-left-out", values: { count: leftOut.count } }),
          layout("sheet", ...leftOut.listed.map((one, nth) => told(one, nth, whyLeftOut(one.why)))),
          first(leftOut.count, leftOut.listed.length),
        ),
    chosen === null ? null : together(note("screen.calculation.figures-own"), chosenShown(chosen)),
  );
}

/** How what a result counts lies to the dates that it is stated for, as far as it isn't simply within them.
 *  `beyond`: from when to when what is counted is, where that reaches outside; `unplaced`: how many figures have a day
 *  that isn't known; `unlooked`: nothing tells of some of it whether it lies within; `only`: a shorter or another period
 *  than those dates, which alone was counted. */
export type HeldTo = {
  readonly beyond: { readonly from: string; readonly to: string } | null;
  readonly unplaced: number;
  readonly unlooked: boolean;
  readonly only: { readonly start: string; readonly end: string } | null;
};
/** Tells how what a result counts lies to the dates that it is stated for. A result's dates are what a member wrote, and
 *  hold nothing by themselves: so this stands beside the result wherever it is shown with its dates. The rule, by what
 *  the result itself tells (`InputFigures`), of each input of which anything is counted (`count` above 0):
 *  1. its `span` begins before the first of the dates or ends after the last: `beyond`, with the span of all such inputs;
 *  2. `unplaced` is above 0: their days aren't known, and are counted together (`unplaced`);
 *  3. neither a `span` nor anything `unplaced`, as of a set, a sample or a list of uses: `unlooked`. So too where the
 *     dates can't be read as whole days, or the result doesn't tell its figures (`results.figures` is `null`). And so of
 *     an input that is a calculation itself: its span is only what a member stated it for. Where all that it counted was
 *     held to a period named by its days that lies within these dates, nothing needs saying of it, whatever it is
 *     stated for.
 *  4. And of the whole result: where its figures were taken over a period named by its days that isn't these dates,
 *     `only` that was counted.
 *  Several may hold at once. Where none does, or the result is no value, nothing needs saying: all of these are empty. */
// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:8ghvb1 — Undetermined is a first-class answer
export function heldTo({
  period,
  inputs,
  results: { value, figures },
  terms,
}: {
  readonly period: { readonly value: string };
  readonly inputs: readonly Pick<Input, "name" | "ref">[];
  readonly results: Pick<Calculation["results"], "value" | "figures">;
  readonly terms: { readonly figures: FiguresChosen | null };
}): HeldTo {
  if ("undetermined" in value) return { beyond: null, unplaced: 0, unlooked: false, only: null };
  const dates = wholeDaysOf(period.value);
  const isWorkedOut = ({ input }: InputFigures): boolean => {
    const ref = inputs.find(({ name }) => name === input)?.ref;
    return ref !== undefined && "calculation" in ref;
  };
  const isHeldWithin = ({ chosen }: InputFigures): boolean => {
    const held = chosen === null || chosen.resolution.by === "natural" ? null : chosen.resolution.over;
    return (
      held?.unit === "named" &&
      dates !== null &&
      (dates.start === null || held.start >= dates.start) &&
      (dates.end === null || held.end <= dates.end)
    );
  };
  const counted = (figures ?? []).filter((one) => one.count > 0 && !(isWorkedOut(one) && isHeldWithin(one)));
  const spans = counted.flatMap(({ span }) => (span === null ? [] : [span]));
  const [from = "", to = ""] = [
    spans.map((one) => one.from).sort()[0],
    spans
      .map((one) => one.to)
      .sort()
      .at(-1),
  ];
  const isBeyond = (span: { readonly from: string; readonly to: string }): boolean =>
    dates !== null &&
    ((dates.start !== null && span.from < dates.start) || (dates.end !== null && span.to > dates.end));
  const over =
    terms.figures === null || terms.figures.resolution.by === "natural" ? null : terms.figures.resolution.over;
  return {
    beyond: spans.some(isBeyond) ? { from, to } : null,
    unplaced: counted.reduce((all, one) => all + one.unplaced, 0),
    unlooked:
      figures === null ||
      (dates === null && counted.length > 0) ||
      counted.some((one) => one.span === null && one.unplaced === 0) ||
      counted.some((one) => isWorkedOut(one) && one.span !== null && !isBeyond(one.span)),
    only: over?.unit === "named" && !isSameDays(over, period.value) ? { start: over.start, end: over.end } : null,
  };
}
/** The same in words, beneath the result, one line for each; nothing where nothing needs saying. */
export const heldToSaid = (of: Parameters<typeof heldTo>[0]): ViewPart => {
  const { beyond, unplaced, unlooked, only } = heldTo(of);
  const lines = [
    beyond === null
      ? null
      : together(said("screen.calculation.held-beyond"), gapless, daysSaid(beyond.from, beyond.to)),
    unplaced === 0
      ? null
      : said(
          unplaced === 1
            ? "screen.calculation.held-unplaced-one"
            : { key: "screen.calculation.held-unplaced", values: { count: unplaced } },
        ),
    unlooked ? said("screen.calculation.held-unlooked") : null,
    only === null ? null : together(said("screen.calculation.held-only"), gapless, daysSaid(only.start, only.end)),
  ].filter((one) => one !== null);
  return lines.length === 0 ? null : together(...lines.map((one) => layout("note", one)));
};
/** Whether the page says by itself that a result doesn't tell the figures behind it (`figuresShown`). */
export const isUntold = ({ engine, terms, results }: Pick<Calculation, "engine" | "terms" | "results">): boolean =>
  engine !== "workbook" && terms.figures !== null && results.figures === null;

/** What always stands with a result: what was chosen of its figures, those it was made from with their periods, and those
 *  left out. What lies between their periods is not remarked on. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function figuresShown(
  {
    engine,
    terms,
    results,
    inputs,
  }: Pick<Calculation, "engine"> & {
    readonly terms: Pick<Calculation["terms"], "figures">;
    readonly results: Pick<Calculation["results"], "figures">;
    readonly inputs: readonly Pick<Input, "name" | "ref">[];
  },
  names: Names,
  labels: Reading<FactLabels> | undefined,
): ViewPart {
  if (engine === "workbook" || terms.figures === null) return null;
  return subsection(
    "screen.calculation.figures",
    together(
      chosenShown(terms.figures),
      results.figures === null
        ? note("screen.calculation.figures-untold")
        : together(...results.figures.map((one) => figuresOf(one, inputs, names, nameIn(labels)))),
    ),
  );
}

// ---- what is said of a figure that is cited ----

/** What a member read of a cited figure, and what they did not find said. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const figureSaid = (says: FigureSaid | null | undefined): ViewPart =>
  says === null || says === undefined
    ? undetermined(said("screen.calculation.cited-unsaid"))
    : inLine(
        says.measures === null ? null : written(says.measures),
        says.period === null ? undetermined(said("screen.calculation.period-untold")) : dateShown(says.period.value),
        standingWord(says.standing.standing),
        "words" in says.standing ? written(says.standing.words) : null,
      );

/** What is said of a figure typed in that the words cited for it weren't found to give, or its year or day, and how to go
 *  on; or that it can't be told whether they do. Nothing of one they give. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
export const typedDoubts = ({ amount, period }: Partial<TypedInText> = {}): readonly ViewPart[] => [
  amount === false ? said("screen.calculation.figure-not-found") : null,
  period === false ? said("screen.money.year-not-found") : null,
  amount === false || period === false ? said("screen.calculation.not-found-help") : null,
  amount === null ? undetermined(said("screen.calculation.figure-untold")) : null,
  period === null ? undetermined(said("screen.money.year-untold")) : null,
];

type CitedRef = Extract<Input["ref"], { readonly figure: unknown }>;
/** The figures cited among some inputs, each by its place among them. */
const citedIn = (inputs: readonly Pick<Input, "name" | "ref">[]) =>
  inputs.flatMap(({ name, ref }, nth) => ("figure" in ref ? [{ name, ref: ref as CitedRef, nth }] : []));

/** What is asked of each figure that is cited: what it measures, its own period, and what its source says of it. */
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
export const citedFields = (
  view: CalculationView,
  inputs: readonly Pick<Input, "name" | "ref">[],
  names: Names,
): readonly ViewPart[] =>
  citedIn(inputs).map(({ name, ref, nth }) => {
    const { memory, remember } = view;
    const settled = memory.cited[name] ?? "";
    const isAnew = memory.anew.includes(name);
    const isSaid = ref.says !== null && ref.says !== undefined;
    return subsection(
      "screen.calculation.cited",
      together(
        paragraph(inLine(called(figureText(ref.figure)), passageNamed(names, ref.cites))),
        layout("note", figureSaid(isAnew ? null : ref.says)),
        !isSaid
          ? null
          : together(
              isAnew ? null : note("screen.calculation.cited-kept"),
              layout(
                "acts",
                press({
                  key: `cited-anew-${nth}`,
                  label: "screen.calculation.cited-anew",
                  means: "screen.calculation.cited-anew-means",
                  tone: "quiet",
                  on: isAnew,
                  does: () =>
                    remember({
                      anew: isAnew ? memory.anew.filter((one) => one !== name) : [...memory.anew, name],
                      tried: null,
                    }),
                }),
              ),
            ),
        line(view, `measures-${nth}`, "screen.calculation.cited-measures", "screen.calculation.cited-measures-help"),
        line(view, `cited-from-${nth}`, "screen.calculation.cited-from", "screen.subject.date-help"),
        line(view, `cited-to-${nth}`, "screen.calculation.cited-to", "screen.subject.date-help"),
        menuAtOnce(
          at(view, `cited-standing-${nth}`),
          "screen.calculation.cited-standing",
          [
            ...STANDINGS.map((value) => ({ value, words: standingWord(value) })),
            { value: "undetermined", words: said(codeWord("calc.standing", "undetermined")) },
          ],
          settled,
          (value) => remember({ cited: { ...memory.cited, [name]: value }, tried: null }),
          "screen.calculation.standing-help",
        ),
        oneOf(STANDINGS, settled) === undefined
          ? null
          : line(
              view,
              `cited-words-${nth}`,
              "screen.calculation.standing-words",
              "screen.calculation.standing-words-help",
            ),
      ),
    );
  });

/** The inputs with what was written there of each cited figure: what is left blank stays as it was said before, unless
 *  the member took that back, whereupon only what is written now is said. */
export function inputsSaid(
  view: CalculationView,
  { typed }: Given,
  inputs: readonly Pick<Input, "name" | "ref">[],
): { readonly inputs: readonly Pick<Input, "name" | "ref">[] } | Missing {
  const all = inputs.map(({ name, ref }) => ({ name, ref }));
  for (const { name, ref, nth } of citedIn(inputs)) {
    const text = (field: string): string => typed(at(view, `${field}-${nth}`)).trim();
    const [measures, from, to] = [text("measures"), text("cited-from"), text("cited-to")];
    const settled = view.memory.cited[name] ?? "";
    const isAnew = view.memory.anew.includes(name);
    if ([measures, from, to, settled].every((one) => one === "")) {
      if (isAnew) all[nth] = { name, ref: { ...ref, says: null } };
      continue;
    }
    const before: FigureSaid = (isAnew ? null : ref.says) ?? {
      measures: null,
      period: null,
      standing: { standing: "undetermined" },
    };
    let { period, standing } = before;
    if (from !== "" || to !== "") {
      const zone = zoneIn(view.readings.zone as Reading<string | null> | undefined);
      if (!("zone" in zone)) return zone;
      const given = spanGiven(from, to, zone.zone);
      if (given === null) return { missing: "screen.subject.date-form" };
      period = given as NonNullable<FigureSaid["period"]>;
    }
    const known = oneOf(STANDINGS, settled);
    if (known !== undefined) {
      const words = text("cited-words");
      if (words === "") return { missing: "screen.calculation.cited-words-needed" };
      standing = { standing: known, words };
    }
    if (settled === "undetermined") standing = { standing: "undetermined" };
    all[nth] = { name, ref: { ...ref, says: { measures: measures || before.measures, period, standing } } };
  }
  return { inputs: all };
}
