// Which acts a duty covers, by the limits of an amount: the limits as the duty states them, how the amount of each act lies
// to them, the acts outside, and stating limits. How an act lies is told by the record alone, and never by a member.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { InForceTold, Norm } from "@civicsmith/substrate-norms";
import type {
  ConditionLimit,
  ConditionUndetermined,
  EventOutside,
  Obligation,
  Occurrence,
  Occurrences,
  TriggerCondition,
} from "@civicsmith/substrate-obligations";
import {
  type Ask,
  act,
  type Choice,
  called,
  each,
  facts,
  form,
  type Given,
  layout,
  link,
  look,
  type Missing,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  section,
  state,
  subsection,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { chooseSource, type Looking, lookForSource, NOWHERE, type Source } from "./choosing.ts";
import { dayTold, displacedBy } from "./due-working.ts";
import { choicesOf, KINDS, PHASES, STAGES } from "./money-forms.ts";
import { amountDoubt, amountOf, type FactLabels, type Known, LABELS_MOST, sourceSaid, unread } from "./money-page.ts";
import { figureNamed } from "./money-states.ts";
import { OPS } from "./ops.ts";
import {
  askEvent,
  atTimes,
  bundled,
  daysOf,
  type EventHeld,
  gapless,
  inLine,
  menu,
  menuAtOnce,
  moneyAt,
  note,
  only,
  realDay,
  timelineOf,
  utcDay,
} from "./parts.ts";
import { type Bundled, citations } from "./standard-page.ts";

/** The two limits that a condition may have. */
const ENDS = ["from", "upTo"] as const;
type End = (typeof ENDS)[number];

export type LimitsMemory = {
  /** Whether the form that states limits stands open, and how many times it was opened, so that its fields begin blank. */
  readonly isLimiting: boolean;
  readonly limitMade: number;
  /** The document or passage in which the figure of each limit was read. */
  readonly limitSource: Readonly<Record<End, Looking<Source>>>;
  /** Which amount counts, as far as another choice turns on it: `any` for whichever is held. */
  readonly limitKind: string;
  readonly limitPhase: string;
};
export const NO_LIMITS: Omit<LimitsMemory, "limitMade"> = {
  isLimiting: false,
  limitSource: { from: NOWHERE, upTo: NOWHERE },
  limitKind: "",
  limitPhase: "",
};
/** The figures read in a passage, by what each is called, and whether there are more. */
type FiguresIn = { readonly labels: Reading<FactLabels>; readonly more: boolean };
export type LimitsReads = { readonly [K in End as `limit-source-${K}`]?: SearchAnswer } & {
  readonly [K in End as `limit-figures-${K}`]?: FiguresIn;
};
type LimitsView = {
  readonly memory: LimitsMemory;
  readonly remember: (some: Partial<LimitsMemory>) => void;
  readonly readings: { readonly [K in keyof LimitsReads]: Reading<LimitsReads[K]> };
  readonly now: () => number;
};

// ---- what is asked ----

const askFigures = (passage: Source["passage"]): Ask<FiguresIn> =>
  taken(
    each(look(OPS.factsFromPassage, { passage, limit: LABELS_MOST }), ({ facts: ids }) =>
      ids.length === 0 ? [] : [look(OPS.factLabelsOf, { ids })],
    ),
    ({ given, each: [labels] }) => ({
      labels: labels ?? { is: "read", value: [] },
      more: given.more,
    }),
  );
export const askLimits = ({ isLimiting, limitSource }: LimitsMemory): object =>
  !isLimiting
    ? {}
    : Object.fromEntries(
        ENDS.flatMap((end): readonly (readonly [string, Ask<FiguresIn> | Ask<SearchAnswer>])[] => {
          const { words, chosen } = limitSource[end];
          if (chosen !== null) return [[`limit-figures-${end}`, askFigures(chosen.passage)]];
          return words === "" ? [] : [[`limit-source-${end}`, lookForSource(words)]];
        }),
      );

/** What a rule answers of each day that it was asked of, with what counts no more. */
export type Undone = readonly Reading<InForceTold>[];
/** The times a duty falls due, with what the amounts are called by which each lies within its limits or doesn't; of the
 *  one that is shown alone, the event matched to it, and what counts no more behind the rule that it rests on; and each
 *  rule that displaced what the duty rests on, or may have. */
export type Times = Occurrences & {
  readonly undone?: Reading<Undone>;
  readonly labels?: Reading<FactLabels>;
  readonly matched?: Reading<EventHeld>;
  readonly cited?: Reading<Bundled>;
};
/** The days on which a time's rule is asked what counts no more: the one that sets it off, as `Occurrence` has it, its
 *  trigger's or its due day where that comes first; the first and the last where it may be any of several, since what
 *  reversed a vote bears on every day from its own; and the day of the read where the trigger has none, as of which the
 *  answer shown stands then too. Where it may be any later day, or isn't known, the last day that there is, as the answer
 *  shown is asked of then; no first day is asked of where none is known. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function setOffOn(
  { trigger: { when }, due }: Pick<Occurrence, "trigger"> & Partial<Pick<Occurrence, "due">>,
  asOf: string,
): readonly string[] {
  if (when === null) return [asOf.slice(0, 10)];
  const dates = due === undefined || !("due" in due) ? [] : "candidates" in due.due ? due.due.candidates : [due.due];
  const spanOf = (value: string) => daysOf(value) ?? (["", "9999"] as const);
  const [on, by] = [spanOf(when.value), dates.map(({ value }) => spanOf(value))];
  const [first = ""] = [on, ...by].map(([from]) => from).sort();
  const dueBy = by.map(([, to]) => to).sort();
  const [last = ""] = [on[1], ...dueBy.slice(-1)].sort();
  return [...new Set([first, last === "9999" ? "9999-12-31" : realDay(last)])].filter((day) => day !== "");
}
/** What the rule behind a time answers of each of those days, with what counts no more: nothing else tells that of a duty.
 *  None where it rests on no rule. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
const askUndone = (obligation: string, asOf: string, days: readonly string[]): Ask<Undone> =>
  taken(
    each(look(OPS.readObligation, { obligation, at: asOf.slice(0, 10) }), ({ fields: { source } }) =>
      "norm" in source
        ? days.map((date) => look(OPS.inForceAt, { norm: source.norm, instrument: null, path: source.path, date }))
        : [],
    ),
    (read): Undone => read.each,
  );
export const askTimes = (
  args: {
    readonly obligation: string;
    readonly asOf: string;
    readonly from: string | null;
    readonly to: string | null;
  },
  /** The key of the one shown alone. */
  shown: string | null = null,
): Ask<Times> => {
  const amounts = ({ occurrences, undated, outside }: Occurrences): readonly MoneyFactId[] => [
    ...new Set([
      ...[...occurrences, ...undated].flatMap(({ derivation }) => derivation.heldAgainst?.facts ?? []),
      ...outside.flatMap(({ heldAgainst }) => heldAgainst),
    ]),
  ];
  type Beside = { readonly labels: FactLabels } | { readonly matched: EventHeld } | { readonly undone: Undone } | Norm;
  return taken(
    bundled<Occurrences, Readonly<Record<string, Beside>>>(look(OPS.occurrencesOf, args), (times) => {
      const ids = amounts(times);
      const all = [...times.occurrences, ...times.undated];
      const one = all.find(({ key }) => key === shown);
      // Of one that set nothing off too, since a later event may count no more by which the rule would have stood.
      const off = times.notOwed.find(({ key }) => key === shown);
      const force = one?.derivation.sourceInForce ?? off?.sourceInForce;
      const set = one ?? off;
      const days = set !== undefined && force !== undefined && "answer" in force ? setOffOn(set, args.asOf) : [];
      const event = one?.match?.event ?? one?.matchTakenBack?.match.event ?? null;
      return {
        ...(ids.length > 0 && {
          labels: taken(look(OPS.factLabelsOf, { ids: ids.slice(0, LABELS_MOST) }), (labels): Beside => ({ labels })),
        }),
        ...(event !== null && { matched: taken(askEvent(event, 0), (matched): Beside => ({ matched })) }),
        ...(days.length > 0 && {
          undone: taken(askUndone(args.obligation, args.asOf, days), (undone): Beside => ({ undone })),
        }),
        ...citations(all.flatMap(({ derivation }) => displacedBy(derivation.sourceInForce))),
      };
    }),
    ({ given, more }) => {
      const { labels, matched, undone } = more;
      return {
        ...given,
        ...(labels !== undefined && { labels: only(labels, (one) => ("labels" in one ? one.labels : null)) }),
        ...(matched !== undefined && { matched: only(matched, (one) => ("matched" in one ? one.matched : null)) }),
        ...(undone !== undefined && { undone: only(undone, (one) => ("undone" in one ? one.undone : null)) }),
        cited: { is: "read", value: { more } },
      };
    },
  );
};

// ---- what it says ----

/** The condition of a duty, `null` where every event that starts it does. */
export const conditionOf = ({ trigger }: Obligation["fields"]): TriggerCondition | null =>
  (trigger.kind === "event" ? trigger.onlyWhere : undefined) ?? null;

const AMOUNT_UNTOLD: Readonly<Record<ConditionUndetermined, true>> = {
  amount_not_held: true,
  currency_differs: true,
  amount_unsettled: true,
  limit_not_held: true,
};
/** Whether it can't be told, by its amount, whether anything was asked at all. */
export const isAmountUntold = ({ reason }: Pick<Occurrence, "reason">): boolean =>
  reason !== null && reason in AMOUNT_UNTOLD;

/** The amounts by which an act was judged, each leading to its own page with its source; that none is held where there is
 *  none that the reader sees. */
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
const amountsSaid = (ids: readonly MoneyFactId[], labels: Reading<FactLabels> | undefined): View =>
  ids.length === 0
    ? undetermined(said("screen.due-date.amount-none"))
    : inLine(...ids.map((id) => figureNamed(labels?.is === "read" ? { labels: labels.value } : {}, id)));
/** The amount of what started a time it falls due, and how it lies to the limits; `null` of a duty without any. */
export function liesSaid({ derivation, reason }: Occurrence, labels: Reading<FactLabels> | undefined): View | null {
  const { heldAgainst } = derivation;
  if (heldAgainst === undefined) return null;
  const { facts: ids, lies } = heldAgainst;
  return inLine(
    amountsSaid(ids, labels),
    lies !== "undetermined"
      ? said(codeWord("obligations", lies))
      : // Where its state is undetermined by the amount, that says so already, with why.
        isAmountUntold({ reason })
        ? null
        : said("screen.due-date.lies-untold"),
  );
}

const LIMIT = {
  from: ["screen.due-date.limit-over", "screen.due-date.limit-least"],
  upTo: ["screen.due-date.limit-under", "screen.due-date.limit-most"],
} as const satisfies Readonly<Record<End, readonly [WordKey, WordKey]>>;

/** What a duty's limits are, as its fields state them, each with its figure and where that was read; and the way to state
 *  them, or to take them away. Nothing is shown of a duty that no event starts. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
export function limitsOn(
  view: LimitsView,
  { id, fields, withdrawn }: Obligation,
  figureOf: (limit: string) => Reading<Known> | undefined,
): ViewPart {
  if (fields.trigger.kind !== "event") return null;
  const { memory, remember } = view;
  const condition = conditionOf(fields);
  return section(
    "screen.due-date.limits",
    together(
      condition === null ? note("screen.due-date.limits-none") : note("screen.due-date.limits-say"),
      condition === null
        ? null
        : facts([
            ...ENDS.flatMap((end) => {
              const limit = condition[end];
              return limit === null
                ? []
                : [[LIMIT[end][limit.including ? 1 : 0], figureSaid(limit, figureOf(limit.limit))] as const];
            }),
            ["screen.due-date.limit-of", whichAmount(condition)],
          ]),
      withdrawn !== null
        ? null
        : layout(
            "acts",
            press({
              key: "open-limits",
              label: memory.isLimiting ? "screen.timeline.close-form" : "screen.due-date.limits-state",
              means: memory.isLimiting ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
              does: () => remember({ ...NO_LIMITS, limitMade: memory.limitMade + 1, isLimiting: !memory.isLimiting }),
            }),
            condition === null
              ? null
              : act(OPS.reviseObligation, {
                  key: "limits-off",
                  label: "screen.due-date.limits-off",
                  tone: "quiet",
                  args: ({ reason }) => ({ obligation: id, changes: { trigger: triggerWith(fields, null) }, reason }),
                  first: (args, _, send) => onceRead(view, id, args, null, send),
                }),
          ),
      withdrawn === null && memory.isLimiting ? stating(view, id, fields, condition !== null) : null,
    ),
  );
}
function figureSaid({ limit }: ConditionLimit, known: Reading<Known> | undefined): View {
  if (known?.is === "refused" && known.refusal.code === "fact_unknown")
    return undetermined(said("screen.due-date.limit-unseen"));
  if (known?.is !== "read") return unread(known);
  const { fact } = known.value;
  return inLine(
    link(moneyAt(limit), called(amountOf(fact))),
    sourceSaid(known.value),
    amountDoubt(fact),
    fact.withdrawn === null ? null : undetermined(said(codeWord("obligations", "limit_not_held"))),
  );
}
const whichAmount = ({ of: { kind, phase, stage } }: TriggerCondition): View =>
  kind === null && phase === null && stage === null
    ? said("screen.due-date.limit-any")
    : inLine(...[kind, stage ?? phase].map((code) => (code === null ? null : said(codeWord("money", code)))));

/** The acts of which the amount doesn't tell whether they set the duty running, apart from the others, since nothing
 *  warns of them; `null` where there is none. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const untoldOn = (rows: readonly View[]): ViewPart =>
  rows.length === 0
    ? null
    : subsection(
        "screen.due-date.amounts-untold",
        note("screen.due-date.amounts-untold-say"),
        layout("sheet", ...rows),
      );

/** The acts whose amount lies outside the limits, with that amount and what a member had matched to each. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export const outsideOn = (
  all: readonly (EventOutside & { readonly labels: Reading<FactLabels> | undefined })[],
): ViewPart =>
  all.length === 0
    ? null
    : subsection(
        "screen.due-date.outside",
        note("screen.due-date.outside-says"),
        layout(
          "sheet",
          ...all.map(({ key, trigger, match, heldAgainst, labels }) =>
            row({
              key,
              mark: withIcon("clock"),
              words: link(
                timelineOf([trigger.ref]),
                inLine(
                  trigger.label === null ? said(codeWord("obligations", trigger.kind)) : called(trigger.label),
                  trigger.when === null ? null : dayTold(trigger.when),
                ),
              ),
              beneath: [
                amountsSaid(heldAgainst, labels),
                match === null ? null : together(said("screen.due-date.outside-match"), gapless, written(match.reason)),
              ],
            }),
          ),
        ),
      );

// ---- stating limits ----

/** A trigger by an event with the condition given, or with none. */
function triggerWith({ trigger }: Obligation["fields"], onlyWhere: TriggerCondition | null): object {
  const { onlyWhere: _, ...rest } = trigger as Extract<typeof trigger, { readonly kind: "event" }>;
  return onlyWhere === null ? rest : { ...rest, onlyWhere };
}
type Revising = { readonly obligation: string; readonly changes: unknown; readonly reason: string };
/** The act takes the whole trigger, so what another member changed of it since the page was read is kept. */
async function onceRead(
  { now }: LimitsView,
  obligation: string,
  args: Revising,
  onlyWhere: TriggerCondition | null,
  send: (op: typeof OPS.readObligation, args: { obligation: string; at: string }) => Promise<Obligation>,
): Promise<Revising | Missing> {
  const { fields } = await send(OPS.readObligation, { obligation, at: utcDay(now()) });
  return fields.trigger.kind === "event"
    ? { ...args, changes: { trigger: triggerWith(fields, onlyWhere) } }
    : { missing: "screen.due-date.limits-gone" };
}

const ANY = "any";
const orAny = (words: WordKey, choices: readonly Choice[]): readonly Choice[] => [
  { value: ANY, words: said(words) },
  ...choices,
];
/** Stating the limits: a lower one, an upper one or both, each a figure read in a document; and which amount of an act
 *  counts. Nothing is chosen beforehand, and whether an act lies within is asked of nobody. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function stating(view: LimitsView, obligation: string, fields: Obligation["fields"], hasLimits: boolean): View {
  const { memory, remember } = view;
  const { limitKind: kind, limitPhase: phase, limitMade } = memory;
  const at = (name: string): string => `limit-${name}-${limitMade}`;
  // By what was chosen before it, so that a stage of one kind is never taken for another's.
  const stageIn = at(`stage-${kind}-${phase}`);
  const family = kind in KINDS ? KINDS[kind as keyof typeof KINDS] : null;
  const stages = family === null ? [...STAGES.outlay, ...STAGES.receipt] : STAGES[family];
  const condition = ({ chosen }: Given): TriggerCondition | { readonly missing: Phrase } => {
    const limits = ENDS.map((end): ConditionLimit | null | Missing => {
      const source = memory.limitSource[end].chosen;
      if (source === null) return null;
      const [figure, exact] = [chosen(figureIn(at, end, source)), chosen(at(`exact-${end}`))];
      if (!figure) return { missing: "screen.due-date.limit-figure-needed" };
      if (!exact) return { missing: "screen.due-date.limit-exact-needed" };
      return { limit: figure as MoneyFactId, including: exact === "yes" };
    });
    const [from = null, upTo = null] = limits;
    if (from !== null && "missing" in from) return from;
    if (upTo !== null && "missing" in upTo) return upTo;
    if (from === null && upTo === null) return { missing: "screen.due-date.limit-needed" };
    const stage = phase === "actual" ? chosen(stageIn) : ANY;
    if (kind === "" || phase === "" || !stage) return { missing: "screen.due-date.limit-of-needed" };
    const given = <T extends string>(code: string): T | null => (code === ANY ? null : (code as T));
    return { from, upTo, of: { kind: given(kind), phase: given(phase), stage: given(stage) } };
  };
  return form(
    note(hasLimits ? "screen.due-date.limits-replace" : "screen.due-date.limits-help"),
    ...ENDS.map((end) => limitFields(view, at, end)),
    menuAtOnce(
      at("kind"),
      "screen.money.kind",
      orAny("screen.due-date.any-kind", choicesOf(Object.keys(KINDS) as (keyof typeof KINDS)[])),
      kind,
      (value) => remember({ limitKind: value }),
      "screen.due-date.limit-of-help",
    ),
    menuAtOnce(
      at("phase"),
      "screen.money.phase",
      orAny("screen.due-date.any-phase", choicesOf(PHASES)),
      phase,
      (value) => remember({ limitPhase: value }),
    ),
    phase === "actual"
      ? menu(stageIn, "screen.money.stage", orAny("screen.due-date.any-stage", choicesOf(stages)))
      : null,
    layout(
      "acts",
      act(OPS.reviseObligation, {
        key: "limits",
        label: "screen.due-date.limits-do",
        tone: "primary",
        args: (given) => {
          const onlyWhere = condition(given);
          return "missing" in onlyWhere
            ? onlyWhere
            : { obligation, changes: { trigger: triggerWith(fields, onlyWhere) }, reason: given.reason };
        },
        first: async (args, given, send) => {
          const onlyWhere = condition(given);
          return "missing" in onlyWhere ? onlyWhere : onceRead(view, obligation, args, onlyWhere, send);
        },
        then: () => remember({ ...NO_LIMITS, limitMade: limitMade + 1 }),
      }),
    ),
  );
}
/** The field of a limit's figure has its source in its name: a figure of one document is never taken for another's. */
const figureIn = (at: (name: string) => string, end: End, { passage }: Source): string =>
  at(`figure-${end}-${passage.document}-${passage.extent.ref}`);
const figureChoice = ({ id, label }: FactLabels[number]): readonly Choice[] =>
  label === null
    ? []
    : [
        {
          value: id,
          words: inLine(
            called(label.figure),
            said(codeWord("money", label.kind)),
            said(codeWord("money", label.stage ?? label.phase)),
            amountDoubt(label),
          ),
        },
      ];
/** One limit: the document that states it, which of the figures read there it is, and whether just that amount counts. */
function limitFields({ memory, remember, readings }: LimitsView, at: (name: string) => string, end: End): View {
  const stands = memory.limitSource[end];
  const { chosen } = stands;
  return together(
    chooseSource({
      key: `limit-source-${end}`,
      label: `screen.due-date.limit-source-${end === "from" ? "from" : "up-to"}`,
      stands,
      change: (source) => remember({ limitSource: { ...memory.limitSource, [end]: source } }),
      found: atTimes(readings[`limit-source-${end}`]),
    }),
    chosen === null
      ? null
      : state(atTimes(readings[`limit-figures-${end}`]) ?? { is: "waiting" }, ({ labels, more }) =>
          state(labels, (all) =>
            all.length === 0
              ? note("screen.due-date.limit-figures-none")
              : together(
                  menu(figureIn(at, end, chosen), "screen.due-date.limit-figure", all.flatMap(figureChoice)),
                  more ? note("screen.subject.choose-more") : null,
                ),
          ),
        ),
    chosen === null
      ? null
      : menu(at(`exact-${end}`), "screen.due-date.limit-exact", [
          { value: "yes", words: said(`screen.due-date.limit-exact-${end === "from" ? "least" : "most"}`) },
          { value: "no", words: said(`screen.due-date.limit-exact-${end === "from" ? "over" : "under"}`) },
        ]),
  );
}
