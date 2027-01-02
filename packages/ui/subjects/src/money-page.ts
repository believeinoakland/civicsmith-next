// What the parts of the Money trail share: what it reads and remembers, and what is told of one figure.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { TeamFiscalYear } from "@civicsmith/kernel-instance";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Entity, EntityKind, Page, Removed } from "@civicsmith/substrate-entities";
import type {
  FactLabel,
  FactListed,
  FactRead,
  FundTypeRead,
  MoneyFact,
  MoneySet,
  Party,
  SetAct,
} from "@civicsmith/substrate-money";
import type { AmountCheck, AuthorityChain, Reconciled, SumChosenAsked } from "@civicsmith/substrate-money-sums";
import {
  type Ask,
  called,
  each,
  link,
  look,
  type OpRef,
  type Reading,
  type ScreenView,
  said,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Found, type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import { isOut } from "./joined.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  type Bundle,
  dateShown,
  entityNamed,
  figureText,
  formButton,
  type Ids,
  inLine,
  moneyAt,
  type Named,
  type Names,
  named,
  namedWith,
  note,
  passageNamed,
  type Turned,
} from "./parts.ts";
import type { EventsRead } from "./timeline-page.ts";

/** The forms of the page. One stands open at a time. */
export type FormName = "read" | "bring" | "start" | "checks";
export type WhomKey = "payer" | "payee" | "body" | "concern" | "holder" | "contract" | "of" | "event";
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
  /** The figure held already that is being tied to an event, and whom it names, whose events are offered. */
  readonly tying: { readonly fact: string; readonly of: readonly string[] } | null;
  /** What the member chose for the sums of one check, by the place, the contract and the check that it is chosen for
   *  (`checkKey`). */
  readonly counts: Readonly<Record<string, SumChosenAsked>>;
  /** The check for which they are giving a period that its length alone doesn't tell: by its two days, or a fiscal year;
   *  and whether what tells it was missing. */
  readonly naming: { readonly key: string; readonly unit: "named" | "fiscal_year"; readonly isMissing: boolean } | null;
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
  /** The document whose figures may be brought in, by a passage of it, and the page turned to of these. */
  readonly broughtFrom: Looking<Source>;
  readonly turnedRead: Turned;
  /** The page turned to of what was set aside of the trail's proposals. */
  readonly turnedAside: Turned;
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
    event: NOWHERE,
  },
  kind: "",
  phase: "",
  stage: "",
  settled: "",
  settledBy: NOWHERE,
  settling: "",
  tying: null,
  counts: {},
  naming: null,
  beside: [],
  chain: "",
  pair: null,
  trail: [],
  turned: [],
  turnedSets: [],
  turnedBrought: [],
  broughtFrom: NOWHERE,
  turnedRead: [],
  turnedAside: [],
};
/** What a form leaves behind once it was sent or closed: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const cleared = (memory: Memory): Partial<Memory> => ({
  made: memory.made + 1,
  ...uncountedInForm(memory),
  source: NOWHERE,
  whom: BEGUN.whom,
  turnedBrought: [],
  broughtFrom: NOWHERE,
  turnedRead: [],
  kind: "",
  phase: "",
  stage: "",
  settled: "",
  settledBy: NOWHERE,
  settling: "",
  tying: null,
});

/** What was chosen in the form for the sums of a contract is for the answer that stands there: it goes with the contract,
 *  and with the form. What was chosen on the page of a contract stays. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const uncountedInForm = ({ counts, naming }: Memory): Pick<Memory, "counts" | "naming"> => ({
  counts: Object.fromEntries(Object.entries(counts).filter(([key]) => !key.startsWith("form/"))),
  naming: naming?.key.startsWith("form/") ? null : naming,
});

/** What is remembered as the form about how settled a figure is opens beneath it, or closes: any other form is closed. */
export const settledAgain = (memory: Memory, settling: string): Partial<Memory> => ({
  ...cleared(memory),
  form: "",
  settling,
});

/** A figure, with the names of what it names. */
export type Known = { readonly fact: MoneyFact; readonly names: Names };
/** What is known of figures that something names by their ids: what each is called; and, of those that a member is to tell
 *  apart, the figure itself, with the document it was read from. One that is not among `sources` was not asked for. */
export type Called = {
  readonly labels?: FactLabels;
  readonly sources?: Readonly<Record<string, Reading<Known>>>;
};
/** A figure as read, with what is known of the others that its answer names. */
export type FactAsked = Named<FactRead> & Called;
export type SetRead = Bundle<MoneySet, Readonly<Record<string, FactAsked>>>;
/** One proposed, as its op answers it; and what was set aside of those for a trail, each with its figure. */
export type HeldProposal =
  (typeof OPS)["openMoneyProposals"] extends OpRef<infer _A, infer T, infer _C, infer _N>
    ? T extends Page<infer P>
      ? P
      : never
    : never;
export type AsideRead = Bundle<Page<HeldProposal>, Readonly<Record<string, Known>>>;
/** The checks of a contract, with what is known of the figures that they name. */
export type ChecksRead = { readonly given: readonly AmountCheck[] } & Called;
export type FactLabels = readonly { readonly id: string; readonly label: FactLabel | null }[];
/** Figures of a list, with what went from it. */
export type FactsListed = Page<FactListed> & Removed;
export type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type Reads = {
  readonly set?: SetRead;
  /** The reader's own projects, by which they take part in the one that a trail is of, or is begun in. */
  readonly projects?: readonly ProjectStanding[];
  /** Of a trail, what was proposed for it and set aside. */
  readonly proposedAside?: AsideRead;
  readonly fact?: FactAsked;
  /** The figures of somebody or something, with those read whole that other sources state too, or may. */
  readonly facts?: Bundle<Named<FactsListed>, Readonly<Record<string, FactAsked>>>;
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
  /** The figures of whom the member would bring into the trail; or those read in a document, and what went of these. */
  readonly brought?: Named<FactsListed>;
  readonly "bring-source"?: SearchAnswer;
  readonly "read-there"?: ReadThere;
  readonly "read-there-went"?: Removed["removed"];
  /** The zone that a period's dates are read in: that of the team's place. */
  readonly zone?: string | null;
  /** The fiscal year that the team stated as its own. */
  readonly "team-year"?: TeamFiscalYear;
  readonly source?: SearchAnswer;
  readonly "settled-by"?: SearchAnswer;
} & { readonly [K in WhomKey as `whom-${K}`]?: Found } & {
  /** The figures of each thing that was the graph's center. */
  readonly [K in `flow-${string}`]?: Named<FactsListed>;
} & {
  /** The checks of a contract again, by what the member chose for one of them. */
  readonly [K in `counts-${string}`]?: ChecksRead;
} & {
  /** What happened to each that the figure being read, or tied, names, which that figure may be tied to. */
  readonly [K in `events-${string}`]?: EventsRead;
} & {
  /** Each of the two that are compared: neither need stand on the page that the list is turned to. */
  readonly [K in `compared-${string}`]?: Known;
};

export type MoneyView = ScreenView<Reads, Memory>;
/** Whether the trail that the page is of is a project's in which the member takes no part: they read it, and every act in
 *  it would be refused to them. */
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export function isReadOnly({ readings }: MoneyView): boolean {
  const set = atTimes(readings.set);
  return isOut(readings.projects, set?.is === "read" ? set.value.given.focus : null);
}

/** The ids of what this screen is of begin with their kind. */
export const isTrail = (id: string): boolean => id.startsWith("MSR-");
export const isFigure = (id: string): boolean => id.startsWith("MNY-");
/** The stages at which money has moved. At any other it was promised, spent on account or billed, and may still move. */
// canon:dpybr6 — Read just the figures you need, each with its stage and period
export const hasMoved = (stage: string | null): boolean => stage === "paid" || stage === "collected";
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
/** Asks for a figure, and for what is known of the others that its answer names: of the first `most` of these, but those
 *  that are asked for beside it (`but`), the figure itself too, since its source tells it from another like it. */
export const askFact = (fact: string, most = SOURCES_MOST, but: readonly string[] = []): Ask<FactAsked> => {
  const others = ({ states: { states, others: apart, said: acts }, mayBeOne }: FactRead): readonly string[] =>
    [
      ...states.map((one) => one.fact),
      ...mayBeOne.facts,
      ...apart,
      ...acts.flatMap(({ facts }) => facts as readonly string[]),
    ].filter((id) => id !== fact);
  const told = (read: FactRead): readonly string[] =>
    others(read)
      .filter((id) => !but.includes(id))
      .slice(0, most);
  return taken(
    namedWith(
      look(OPS.readFact, { fact }),
      ({ fact: one, adjustments, standings, ties }) => {
        const ids = factIds([one, ...adjustments, ...standings.map(({ standing }) => ({ ...one, standing }))]);
        return { ...ids, events: [...(ids.events ?? []), ...ties.map(({ event }) => event)] };
      },
      (read) => askCalled(others(read), told(read)),
    ),
    ({ beside, ...read }) => ({ ...read, ...calledBy(others(read.given), told(read.given), beside) }),
  );
};
/** The most figures that are read by themselves so that a member can tell them apart: on a figure's own page and of a
 *  contract's checks; and for each figure of a list. */
const SOURCES_MOST = 100;
const SOURCES_LISTED = 10;
/** A figure with the document it was read from alone. */
export const askKnown = (fact: string): Ask<Known> =>
  taken(
    named(look(OPS.readFact, { fact }), ({ fact: one }) => ({ documents: factIds([one]).documents ?? [] })),
    ({ given, names }) => ({ fact: given.fact, names }),
  );
/** Asks what figures are called, and for some of them the figure itself; and what is known by the answers. */
const askCalled = (all: readonly string[], whole: readonly string[]): readonly Ask<FactLabels | Known>[] => [
  ...labelsOf(all),
  ...[...new Set(whole)].map(askKnown),
];
function calledBy(
  all: readonly string[],
  whole: readonly string[],
  came: readonly Reading<FactLabels | Known>[],
): Called {
  const [labels, sources] = all.length === 0 ? [undefined, came] : [came[0], came.slice(1)];
  return {
    ...(labels?.is === "read" && { labels: labels.value as FactLabels }),
    sources: Object.fromEntries([...new Set(whole)].map((id, nth) => [id, sources[nth] as Reading<Known>])),
  };
}
/** Asks what figures are called, where there are any. */
const labelsOf = (all: readonly string[]): readonly Ask<FactLabels>[] => {
  const ids = [...new Set(all)].slice(0, LABELS_MOST);
  return ids.length === 0 ? [] : [look(OPS.factLabelsOf, { ids })];
};
/** The most figures whose names one call takes (`factLabelsOf` of `substrate/money`). */
export const LABELS_MOST = 500;
export const FIGURES = 50;
const askPage = (entity: string, after: string | null): Ask<FactsListed> =>
  look(OPS.moneyOf, { entity, period: null, kinds: null, phases: null, withdrawn: true, after, limit: FIGURES });
export const askMoneyOf = (entity: string, after: string | null = null): Ask<Named<FactsListed>> =>
  named(askPage(entity, after), ({ items }) => factIds(items));
/** The figures read in a document that no table's row gave, those of the page turned to with what each is called, and with
 *  the names of whom the money of each comes from and goes to: one amount to one supplier is no other's. */
export type ReadThere = {
  readonly facts: readonly string[];
  /** Whether more were read in it than are given at once. */
  readonly more: boolean;
  readonly labels: Reading<Named<FactLabels>>;
};
/** The figures of the page that begins after one of them. */
export const readFrom = (facts: readonly string[], after: string | null): readonly string[] => {
  const from = after === null ? 0 : facts.indexOf(after) + 1;
  return facts.slice(from, from + FIGURES);
};
const NOBODY_NAMED: Named<FactLabels> = {
  given: [],
  names: { entity: () => null, document: () => "unseen", event: () => "unseen" },
};
// canon:81va3k — The member reads just the figures they need into money facts, each with its stage and period
export const askReadThere = (document: string, after: string | null): Ask<ReadThere> =>
  taken(
    each(
      look(OPS.factsFromPassage, {
        passage: { document, extent: { kind: "document", ref: "document" } },
        limit: LABELS_MOST,
      }),
      ({ facts }) =>
        labelsOf(readFrom(facts, after)).map((ask) =>
          named(ask, (labels) => ({
            entities: labels.flatMap(({ label }) =>
              label === null
                ? []
                : [label.payer, label.payee].flatMap((side) => (side.stated && "entity" in side ? [side.entity] : [])),
            ),
          })),
        ),
    ),
    ({ given, each: [labels] }) => ({ ...given, labels: labels ?? { is: "read", value: NOBODY_NAMED } }),
  );
/** A figure of a list, those that the list shows (`beside`) having their source there already. */
export const askListedFact = (fact: string, beside: readonly string[]): Ask<FactAsked> =>
  askFact(fact, SOURCES_LISTED, beside);
/** The same, with each figure read whole that another source states too, or may: how they stand is told there alone. */
export const askListed = (entity: string, after: string | null): Ask<NonNullable<Reads["facts"]>> =>
  taken(
    namedWith(
      askPage(entity, after),
      ({ items }) => factIds(items),
      ({ items }) =>
        items.filter(hasOthers).map(({ id }) =>
          askListedFact(
            id,
            items.map((one) => one.id),
          ),
        ),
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

/** Where a contract's checks are drawn: on its own page, or in the form that names one. */
export type ChecksAt = "page" | "form";
/** By what a member's choice for the sums of one check is known: the place, since what is chosen in one holds for the
 *  answer there alone; the contract; and the check. */
export const checkKey = (at: ChecksAt, contract: string, check: string): string => `${at}/${contract}/${check}`;
export const askChecks = (contract: string, chosen: SumChosenAsked | null): Ask<ChecksRead> => {
  const all = (checks: readonly AmountCheck[]): readonly string[] => [
    ...checks.flatMap(toTellApart),
    ...checks.flatMap(({ untied = [] }) => untied),
    ...checks.flatMap(({ counted }) => counted),
  ];
  const told = (checks: readonly AmountCheck[]): readonly string[] =>
    [...new Set(checks.flatMap(toTellApart))].slice(0, SOURCES_MOST);
  return taken(
    each(look(OPS.contractChecks, { contract, chosen }), (checks) => askCalled(all(checks), told(checks))),
    ({ given, each: came }) => ({ given, ...calledBy(all(given), told(given), came) }),
  );
};
/** The figures of a check that a member has to say something of first, and those that were left out. */
const toTellApart = (one: AmountCheck): readonly string[] => [
  ...("undetermined" in one ? one.waitsOn : []).flatMap((waits): readonly string[] =>
    waits.why === "one_or_two_unsaid"
      ? waits.facts
      : waits.why === "period_asked_unread"
        ? []
        : waits.states.map(({ fact }) => fact),
  ),
  ...one.leftOut.map(({ fact }) => fact),
];

/** The act on a figure of a trail that governs, `null` where nobody spoke of it. */
export const latest = (acts: readonly SetAct[], fact: string): SetAct | null =>
  acts.findLast((one) => one.fact === fact) ?? null;

/** A figure as its source prints it, or in full where it doesn't say how that was. */
export const amountOf = ({ figure }: Pick<MoneyFact, "figure">): string => figure.asRead ?? figureText(figure);
/** What is told of whether the words cited give a figure, or the figure that it was read from. */
export type Doubted = Pick<FactLabel, "inText" | "beneath">;
/** What is said at once of an amount that the words cited for it weren't found to give, or, of one read from another
 *  figure, that those of the other weren't; nothing of any other. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const amountDoubt = ({ inText, beneath }: Doubted): View | null =>
  inText?.amount === false
    ? said("screen.money.amount-not-found")
    : beneath?.amount === false
      ? said("screen.money.amount-not-found-beneath")
      : null;
/** The same of its year or day, where they name another. */
export const yearDoubt = ({ inText, beneath }: Doubted): View | null =>
  inText?.period === false
    ? said("screen.money.year-not-found")
    : beneath?.period === false
      ? said("screen.money.year-not-found-beneath")
      : null;
/** Both, for a place that gives the amount with its period. */
export const doubtsOf = (of: Doubted): readonly View[] =>
  [amountDoubt(of), yearDoubt(of)].filter((one) => one !== null);
/** That a result counts amounts that weren't found, or that were read from such, by the labels of what it counts; one not
 *  read yet counts for nothing. */
export function countedDoubt(counted: readonly string[], labels: FactLabels | undefined): ViewPart {
  const ids = new Set(counted);
  const count = (labels ?? []).filter(
    ({ id, label }) => ids.has(id) && (label?.inText ?? label?.beneath)?.amount === false,
  ).length;
  return count === 0
    ? null
    : note(count === 1 ? "screen.money.sum-not-found-one" : { key: "screen.money.sum-not-found", values: { count } });
}
/** Who a side is, as the source states it: whom the record knows it as, with its fund; or the words it wrote. */
// canon:xp2zmd — Parties, of a money fact
export function partySaid(names: Names, party: Party): View | null {
  if (!party.stated) return null;
  const known = [party.entity, party.fund, party.account].filter((id) => id !== null);
  if (known.length > 0) return inLine(...known.map((id) => entityNamed(names, id)));
  if (party.asWritten !== null) return called(party.asWritten);
  return party.identifier === null ? null : called(party.identifier.value);
}
/** Where a figure was read: its passage; another figure; or a row of a table. */
export const sourceSaid = ({ fact: { source }, names }: Known): View =>
  "passage" in source
    ? passageNamed(names, source.passage)
    : "fact" in source
      ? link(moneyAt(source.fact), said("screen.money.another-figure"))
      : together(
          said({ key: "screen.money.table-row", values: { row: source.tableRow.row } }),
          source.tableRow.use === undefined
            ? null
            : together(called(" · "), undetermined(said("screen.money.table-use-untold"))),
        );
/** The accounting period, by the source's own name for it; or by its dates. */
// canon:cypkr2 — Period, of an amount
export const periodOf = ({ period }: Pick<MoneyFact, "period">, names: Names): View | null =>
  period.fiscal != null
    ? inLine(called(period.fiscal.label), period.fiscal.body === null ? null : entityNamed(names, period.fiscal.body))
    : period.period === null
      ? null
      : dateShown(period.period.value);

/** The acts that stand in a form, for a guide that looks for one. */
const ACTS: Partial<Readonly<Record<FormName, readonly { readonly name: string }[]>>> = {
  read: [OPS.recordFact],
  bring: [OPS.actInSet],
  start: [OPS.createSet],
};
export const opens = (
  view: MoneyView,
  name: FormName,
  label: Parameters<typeof formButton>[3],
  primary = false,
): View =>
  formButton(
    view.memory.form,
    (form) => view.remember({ ...cleared(view.memory), form }),
    name,
    label,
    primary,
    ACTS[name],
  );
/** Why a reading that stands beside others has nothing to show. */
export const unread = (reading: Reading<unknown> | undefined): View =>
  reading === undefined || reading.is === "waiting"
    ? said("screen.shell.loading")
    : undetermined(said("screen.money.unread"));
