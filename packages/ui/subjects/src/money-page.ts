// What the parts of the Money trail share: what it reads and remembers, and what is told of one figure.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import type {
  AuthorityChain,
  FactLabel,
  FactListed,
  FactRead,
  FundTypeRead,
  MoneyFact,
  MoneySet,
  Party,
} from "@civicsmith/substrate-money";
import type { AmountCheck, Reconciled, SumChosenAsked } from "@civicsmith/substrate-money-sums";
import {
  type Ask,
  called,
  look,
  type Reading,
  type ScreenView,
  said,
  taken,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  type Bundle,
  bundled,
  dateShown,
  entityNamed,
  figureText,
  formButton,
  type Ids,
  inLine,
  type Named,
  type Names,
  named,
  namedWith,
  type Turned,
} from "./parts.ts";
import type { EventsRead } from "./timeline-page.ts";

/** The forms of the page. One stands open at a time. */
export type FormName = "read" | "bring" | "start" | "checks";
export type WhomKey = "payer" | "payee" | "body" | "concern" | "holder" | "contract" | "of";
export type Memory = {
  readonly form: FormName | "";
  /** How many times a form was sent, so that its fields begin blank for the next. */
  readonly made: number;
  readonly source: Looking<Source>;
  readonly whom: Readonly<Record<WhomKey, Looking<Whom>>>;
  /** What the form for a figure asks turns on these. */
  readonly kind: string;
  readonly phase: string;
  readonly stage: string;
  /** What the source is said to call a figure, and the passage that says so where it isn't the figure's own. */
  readonly settled: string;
  readonly settledBy: Looking<Source>;
  /** The figure held already of which that is being said; empty for none. */
  readonly settling: string;
  /** What the member chose for the sums of one check, by the check of a contract that it is chosen for (`checkKey`). */
  readonly counts: Readonly<Record<string, SumChosenAsked>>;
  /** The figures read or brought in here that no act of the trail names yet. */
  readonly beside: readonly string[];
  /** The figure whose authority is asked for, and the two that are compared; empty for none. */
  readonly chain: string;
  readonly pair: readonly [string, string] | null;
  /** What was the center of the graph, the center now last; empty while it is where most of the money came from. */
  readonly trail: readonly string[];
  /** The pages turned to: of the figures, of the trails, and of the figures that may be brought in. */
  readonly turned: Turned;
  readonly turnedSets: Turned;
  readonly turnedBrought: Turned;
};
export const BEGUN: Memory = {
  form: "",
  made: 0,
  source: NOWHERE,
  whom: {
    payer: NOWHERE,
    payee: NOWHERE,
    body: NOWHERE,
    concern: NOWHERE,
    holder: NOWHERE,
    contract: NOWHERE,
    of: NOWHERE,
  },
  kind: "",
  phase: "",
  stage: "",
  settled: "",
  settledBy: NOWHERE,
  settling: "",
  counts: {},
  beside: [],
  chain: "",
  pair: null,
  trail: [],
  turned: [],
  turnedSets: [],
  turnedBrought: [],
};
/** What a form leaves behind once it was sent or closed: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const cleared = ({ made, whom, counts }: Memory): Partial<Memory> => ({
  made: made + 1,
  // What was chosen for the sums of the contract named in the form was for the answer that goes with it.
  counts:
    whom.contract.chosen === null
      ? counts
      : Object.fromEntries(
          Object.entries(counts).filter(([key]) => !key.startsWith(checkKey(whom.contract.chosen?.id ?? "", ""))),
        ),
  source: NOWHERE,
  whom: BEGUN.whom,
  turnedBrought: [],
  kind: "",
  phase: "",
  stage: "",
  settled: "",
  settledBy: NOWHERE,
  settling: "",
});

/** What is remembered as the form about how settled a figure is opens beneath it, or closes: any other form is closed. */
export const settledAgain = (memory: Memory, settling: string): Partial<Memory> => ({
  ...cleared(memory),
  form: "",
  settling,
});

/** A figure as read, with what the figures that it may be one with, or was said not to be, are called. */
export type FactAsked = Named<FactRead> & { readonly labels?: FactLabels };
export type SetRead = Bundle<MoneySet, Readonly<Record<string, FactAsked>>>;
/** The checks of a contract, with what the figures that they name are called. */
export type ChecksRead = Bundle<readonly AmountCheck[], { readonly labels?: FactLabels }>;
export type FactLabels = readonly { readonly id: string; readonly label: FactLabel | null }[];
export type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type Reads = {
  readonly set?: SetRead;
  readonly fact?: FactAsked;
  /** The figures of somebody or something, with those read whole that other sources state too, or may. */
  readonly facts?: Bundle<Named<Page<FactListed>>, Readonly<Record<string, FactAsked>>>;
  readonly entity?: Entity;
  readonly fund?: FundTypeRead;
  /** The trails begun in a project, or in none; or, of a contract, the payments counted toward it. */
  readonly sets?: Page<MoneySet>;
  readonly checks?: ChecksRead;
  /** The checks of the contract that the member chose, apart from those of the contract that the page is of. */
  readonly chosenChecks?: ChecksRead;
  /** What authorized a figure, with each event and each document that it names, by its id. */
  readonly chain?: Bundle<AuthorityChain, Readonly<Record<string, EventsRead | HeldDocument>>>;
  readonly pair?: Reconciled;
  /** The figures of whom the member would bring into the trail. */
  readonly brought?: Named<Page<FactListed>>;
  /** What happened that the figure being read may be tied to. */
  readonly events?: EventsRead;
  /** The zone that a period's dates are read in: that of the team's place. */
  readonly zone?: string | null;
  readonly source?: SearchAnswer;
  readonly "settled-by"?: SearchAnswer;
} & { readonly [K in WhomKey as `whom-${K}`]?: Page<Entity> } & {
  /** The figures of each thing that was the graph's center. */
  readonly [K in `flow-${string}`]?: Named<Page<FactListed>>;
} & {
  /** The checks of a contract again, by what the member chose for one of them. */
  readonly [K in `counts-${string}`]?: ChecksRead;
};
export type MoneyView = ScreenView<Reads, Memory>;

/** The ids of what this screen is of begin with their kind. */
export const isTrail = (id: string): boolean => id.startsWith("MSR-");
export const isFigure = (id: string): boolean => id.startsWith("MNY-");
/** The stages at which money has moved. At any other it was promised, spent on account or billed, and may still move. */
// canon:dpybr6 — Read just the figures you need, each with its stage and period
export const hasMoved = (stage: string | null): boolean => stage === "paid" || stage === "collected";
export const isProject = (id: string): boolean => id.startsWith("PROJ-");
const isEntity = (id: string): boolean => id.startsWith("ENT-");
export const isEvent = (id: string): boolean => id.startsWith("EVT-");
export const isDocument = (id: string): boolean => id.startsWith("INFO-");

/** What the two sides of a figure name. */
const partyIds = (party: Party): readonly string[] =>
  party.stated ? [party.entity, party.fund, party.account].filter((id) => id !== null) : [];
export const factIds = (all: readonly MoneyFact[]): Ids => ({
  entities: all.flatMap(({ payer, payee, period, concerns }) => [
    ...partyIds(payer),
    ...partyIds(payee),
    ...(period.fiscal?.body == null ? [] : [period.fiscal.body]),
    ...concerns.filter(isEntity),
  ]),
  events: all.flatMap(({ concerns }) => concerns.filter(isEvent)),
  documents: all.flatMap(({ source, standing }) => [
    ...("passage" in source ? [source.passage.document] : []),
    ...("words" in standing && standing.passage !== null ? [standing.passage.document] : []),
  ]),
});
export const askFact = (fact: string): Ask<FactAsked> =>
  taken(
    namedWith(
      look(OPS.readFact, { fact }),
      ({ fact: one, adjustments, standings }) =>
        factIds([one, ...adjustments, ...standings.map(({ standing }) => ({ ...one, standing }))]),
      ({ states, mayBeOne }) => labelsOf([...states.others, ...mayBeOne.facts]),
    ),
    ({ beside: [labels], ...read }) => ({ ...read, ...(labels?.is === "read" && { labels: labels.value }) }),
  );
/** Asks what figures are called, where there are any. */
const labelsOf = (all: readonly string[]): readonly Ask<FactLabels>[] => {
  const ids = [...new Set(all)].slice(0, LABELS_MOST);
  return ids.length === 0 ? [] : [look(OPS.factLabelsOf, { ids })];
};
/** The most figures whose names one call takes (`factLabelsOf` of `substrate/money`). */
const LABELS_MOST = 500;
export const FIGURES = 50;
const askPage = (entity: string, after: string | null): Ask<Page<FactListed>> =>
  look(OPS.moneyOf, { entity, period: null, kinds: null, phases: null, withdrawn: true, after, limit: FIGURES });
export const askMoneyOf = (entity: string, after: string | null = null): Ask<Named<Page<FactListed>>> =>
  named(askPage(entity, after), ({ items }) => factIds(items));
/** The same, with each figure read whole that another source states too, or may: how they stand is told there alone. */
export const askListed = (entity: string, after: string | null): Ask<NonNullable<Reads["facts"]>> =>
  taken(
    namedWith(
      askPage(entity, after),
      ({ items }) => factIds(items),
      ({ items }) => items.filter(hasOthers).map(({ id }) => askFact(id)),
    ),
    ({ given, names, beside }) => ({
      given: { given, names },
      more: Object.fromEntries(
        given.items
          .filter(hasOthers)
          .flatMap(({ id }, nth) => (beside[nth] === undefined ? [] : [[id, beside[nth]] as const])),
      ),
    }),
  );
export const hasOthers = ({ otherStates, mayBeOne }: FactListed): boolean =>
  otherStates.length > 0 || mayBeOne.facts.length > 0;

/** By what a member's choice for the sums of one check is known: the contract and the check. */
export const checkKey = (contract: string, check: string): string => `${contract}/${check}`;
export const askChecks = (contract: string, chosen: SumChosenAsked | null): Ask<ChecksRead> =>
  bundled(look(OPS.contractChecks, { contract, chosen }), (all): { readonly labels?: Ask<FactLabels> } => {
    const [labels] = labelsOf(all.flatMap(figuresIn));
    return labels === undefined ? {} : { labels };
  });
/** Every figure that a check names: those a member has to say something of first. */
const figuresIn = (one: AmountCheck): readonly string[] => [
  ...("undetermined" in one ? one.waitsOn : []).flatMap((waits) =>
    waits.why === "one_or_two_unsaid"
      ? waits.facts
      : waits.why === "period_asked_unread"
        ? []
        : waits.states.map(({ fact }) => fact),
  ),
  ...one.leftOut.map(({ fact }) => fact),
  ...one.counted,
];

/** A figure as its source prints it, or in full where it doesn't say how that was. */
export const amountOf = ({ figure }: Pick<MoneyFact, "figure">): string => figure.asRead ?? figureText(figure);
/** Who a side is, as the source states it: whom the record knows it as, with its fund; or the words it wrote. */
// canon:xp2zmd — Parties, of a money fact
export function partySaid(names: Names, party: Party): View | null {
  if (!party.stated) return null;
  const known = [party.entity, party.fund, party.account].filter((id) => id !== null);
  if (known.length > 0) return inLine(...known.map((id) => entityNamed(names, id)));
  if (party.asWritten !== null) return called(party.asWritten);
  return party.identifier === null ? null : called(party.identifier.value);
}
/** The accounting period, by the source's own name for it; or by its dates. */
// canon:cypkr2 — Period, of an amount
export const periodOf = ({ period }: Pick<MoneyFact, "period">, names: Names): View | null =>
  period.fiscal != null
    ? inLine(called(period.fiscal.label), period.fiscal.body === null ? null : entityNamed(names, period.fiscal.body))
    : period.period === null
      ? null
      : dateShown(period.period.value);

export const opens = (
  view: MoneyView,
  name: FormName,
  label: Parameters<typeof formButton>[3],
  primary = false,
): View =>
  formButton(view.memory.form, (form) => view.remember({ ...cleared(view.memory), form }), name, label, primary);
/** Why a reading that stands beside others has nothing to show. */
export const unread = (reading: Reading<unknown> | undefined): View =>
  reading === undefined || reading.is === "waiting"
    ? said("screen.shell.loading")
    : undetermined(said("screen.money.unread"));
