// What the parts of the Money trail share: what it reads and remembers, and what is told of one figure.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import type { AuthorityChain, FactRead, FundTypeRead, MoneyFact, MoneySet, Party } from "@civicsmith/substrate-money";
import type { AmountCheck, Reconciled } from "@civicsmith/substrate-money-sums";
import {
  type Ask,
  called,
  look,
  type Reading,
  type ScreenView,
  said,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  type Bundle,
  dateShown,
  entityNamed,
  figureText,
  formButton,
  type Ids,
  inLine,
  type Named,
  type Names,
  named,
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
export const cleared = ({ made }: Memory): Partial<Memory> => ({
  made: made + 1,
  source: NOWHERE,
  whom: BEGUN.whom,
  turnedBrought: [],
  kind: "",
  phase: "",
  stage: "",
});

export type FactAsked = Named<FactRead>;
export type SetRead = Bundle<MoneySet, Readonly<Record<string, FactAsked>>>;
export type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type Reads = {
  readonly set?: SetRead;
  readonly fact?: FactAsked;
  readonly facts?: Named<Page<MoneyFact>>;
  readonly entity?: Entity;
  readonly fund?: FundTypeRead;
  /** The trails begun in a project, or in none; or, of a contract, the payments counted toward it. */
  readonly sets?: Page<MoneySet>;
  readonly checks?: readonly AmountCheck[];
  /** The checks of the contract that the member chose, apart from those of the contract that the page is of. */
  readonly chosenChecks?: readonly AmountCheck[];
  /** What authorized a figure, with each event and each document that it names, by its id. */
  readonly chain?: Bundle<AuthorityChain, Readonly<Record<string, EventsRead | HeldDocument>>>;
  readonly pair?: Reconciled;
  /** The figures of whom the member would bring into the trail. */
  readonly brought?: Named<Page<MoneyFact>>;
  /** What happened that the figure being read may be tied to. */
  readonly events?: EventsRead;
  /** The zone that a period's dates are read in: that of the team's place. */
  readonly zone?: string | null;
  readonly source?: SearchAnswer;
} & { readonly [K in WhomKey as `whom-${K}`]?: Page<Entity> } & {
  /** The figures of each thing that was the graph's center. */
  readonly [K in `flow-${string}`]?: Named<Page<MoneyFact>>;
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
  documents: all.flatMap(({ source }) => ("passage" in source ? [source.passage.document] : [])),
});
export const askFact = (fact: string): Ask<FactAsked> =>
  named(look(OPS.readFact, { fact }), ({ fact: one, adjustments }) => factIds([one, ...adjustments]));
export const FIGURES = 50;
export const askMoneyOf = (entity: string, after: string | null = null): Ask<Named<Page<MoneyFact>>> =>
  named(
    look(OPS.moneyOf, { entity, period: null, kinds: null, phases: null, withdrawn: true, after, limit: FIGURES }),
    ({ items }) => factIds(items),
  );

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
