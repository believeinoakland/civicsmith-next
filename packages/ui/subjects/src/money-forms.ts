// What a member records on the Money trail: a figure read from a document, a figure held already brought into the trail,
// and a trail of their own; and the contract whose payments are set against what was committed.

import { codeWord } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { BalanceClass, Basis, DebtPart, MoneyFact, MoneyKind, Phase, Stage } from "@civicsmith/substrate-money";
import type { AmountCheck } from "@civicsmith/substrate-money-sums";
import {
  act,
  type Choice,
  called,
  field,
  form,
  type Given,
  hint,
  layout,
  link,
  type Phrase,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, chooseWhom, type Whom } from "./choosing.ts";
import { LEVELS } from "./money-figures.ts";
import { amountOf, cleared, hasMoved, type MoneyView, partySaid, type WhomKey } from "./money-page.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  gapless,
  inLine,
  menu,
  menuAtOnce,
  moneyAt,
  type Named,
  note,
  pager,
  spanGiven,
  timelineOf,
} from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

const KINDS = {
  revenue: "receipt",
  expenditure: "outlay",
  transfer: "outlay",
  allocation: "outlay",
  payment: "outlay",
  contribution: "outlay",
  gift: "outlay",
  income: "receipt",
  behested: "outlay",
  settlement: "outlay",
  debt: "outlay",
  balance: null,
  fee_charged: "receipt",
  other: null,
} as const satisfies Readonly<Record<MoneyKind, "receipt" | "outlay" | null>>;
const PHASES = ["proposed", "adopted", "adjusted", "actual"] as const satisfies readonly Phase[];
const STAGES = {
  outlay: ["encumbered", "incurred", "paid"],
  receipt: ["assessed", "collected"],
} as const satisfies Readonly<Record<string, readonly Stage[]>>;
const BASES = ["budgetary", "cash", "modified_accrual", "accrual", "undetermined"] as const satisfies readonly Basis[];
const DEBT = ["principal", "interest"] as const satisfies readonly DebtPart[];
const CLASSES = [
  "nonspendable",
  "restricted",
  "committed",
  "assigned",
  "unassigned",
  "net_investment_in_capital_assets",
  "unrestricted",
] as const satisfies readonly BalanceClass[];
const choicesOf = (codes: readonly Parameters<typeof codeWord<"money">>[1][]): readonly Choice[] =>
  codes.map((value) => ({ value, words: said(codeWord("money", value)) }));

const HOLDERS: readonly EntityKind[] = ["institution", "body", "office"];
/** What may be looked for in each place. */
export const kindsOf = (key: WhomKey): readonly EntityKind[] | null =>
  key === "body" ? HOLDERS : key === "contract" ? ["contract"] : null;
const whomIn = ({ memory, remember, readings }: MoneyView, key: WhomKey, label: Phrase, help: Phrase): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) =>
      remember({ whom: { ...memory.whom, [key]: stands }, ...(key === "of" && { turnedBrought: [] }) }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsOf(key),
    but: null,
  });

/** Whom the events that a figure may be tied to are looked for by: who paid, or else who was paid. */
export const eventsOf = ({ whom }: MoneyView["memory"]): string | null =>
  whom.payer.chosen?.id ?? whom.payee.chosen?.id ?? null;

/** One side as the form gives it: whom the source names, the words it wrote, and an account's code. */
function sideGiven(whom: Whom | null, asWritten: string, account: string): object {
  if (whom === null && asWritten === "" && account === "") return { stated: false };
  return {
    stated: true,
    ...(whom !== null && (whom.kind === "fund" ? { fund: whom.id } : { entity: whom.id })),
    ...(asWritten !== "" && { asWritten }),
    ...(account !== "" && { identifier: { space: "account", value: account } }),
  };
}

/** Reading a figure in, as its source prints it, with what the source says of it and nothing it doesn't. In a trail the
 *  figure then stands in the list, for the member to say whether it belongs; elsewhere its own page opens. */
// canon:81va3k — The member reads just the figures they need into money facts, each with its stage and period
export function readFigure(view: MoneyView, zone: string | null, held: readonly MoneyFact[], inTrail: boolean): View {
  const { memory, remember, readings, go } = view;
  const { made, kind, phase, stage } = memory;
  const at = (name: string): string => `${name}-${made}`;
  const line = (name: string, label: Phrase, help?: Phrase, ownWords = false): View =>
    field({ name: at(name), label, takes: "line", ...(help !== undefined && { help }), ...(ownWords && { ownWords }) });
  const family = kind in KINDS ? KINDS[kind as MoneyKind] : null;
  const stages: readonly Stage[] = family === null ? [...STAGES.outlay, ...STAGES.receipt] : STAGES[family];
  // An event is asked for only of money that was committed or moved, among those of whom it is of.
  const isTied = phase === "actual" && stage !== "";
  const eventIn = `event-${eventsOf(memory) ?? ""}`;
  const taken = (given: Given): Parameters<typeof act<never, never, never, never>>[1] | object => {
    const typed = (name: string): string => given.typed(at(name)).trim();
    const chosen = (name: string): string | null => given.chosen(at(name)) || null;
    if (typed("figure") === "") return { missing: "screen.money.figure-needed" };
    if (kind === "") return { missing: "screen.money.kind-needed" };
    if (phase === "") return { missing: "screen.money.phase-needed" };
    if (phase === "actual" && stage === "") return { missing: "screen.money.stage-needed" };
    const basis = chosen("basis");
    if (basis === null) return { missing: "screen.money.basis-needed" };
    const [label, from, to] = [typed("fiscal"), typed("from"), typed("to")];
    if (label === "" && from === "" && to === "") return { missing: "screen.money.period-needed" };
    const isDated = from !== "" || to !== "";
    if (isDated && zone === null) return { missing: "screen.subject.zone-needed" };
    const span = isDated ? spanGiven(from, to, zone ?? "") : null;
    if (isDated && span === null) return { missing: "screen.subject.date-form" };
    if (memory.source.chosen === null) return { missing: "screen.subject.source-needed" };
    const what = typed("buys");
    const event = isTied ? chosen(eventIn) : null;
    const { payer, payee, body, concern } = memory.whom;
    return {
      figure: typed("figure"),
      kind,
      phase,
      stage: phase === "actual" ? stage : null,
      adjusts: chosen("adjusts"),
      standing: null,
      basis,
      period: { period: span, fiscal: label === "" ? null : { label, body: body.chosen?.id ?? null } },
      debtPart: kind === "debt" ? chosen("debt") : null,
      payer: sideGiven(payer.chosen, typed("payer"), typed("payer-account")),
      payee: sideGiven(payee.chosen, typed("payee"), typed("payee-account")),
      balanceClass: kind === "balance" ? chosen("class") : null,
      buys: what === "" ? null : { what, quantity: typed("quantity") || null },
      concerns: [...(event === null ? [] : [event]), ...(concern.chosen === null ? [] : [concern.chosen.id])],
      source: { passage: memory.source.chosen.passage },
      method: "typed",
      inquiry: null,
    };
  };
  const adjustable = held.filter(({ withdrawn }) => withdrawn === null);
  return form(
    chooseSource({
      key: "source",
      label: "screen.money.source",
      stands: memory.source,
      change: (source) => remember({ source }),
      found: atTimes(readings.source),
    }),
    line("figure", "screen.money.figure", "screen.money.figure-help"),
    menuAtOnce(at("kind"), "screen.money.kind", choicesOf(Object.keys(KINDS) as MoneyKind[]), kind, (value) =>
      remember({ kind: value, stage: "" }),
    ),
    // canon:dpybr6 — Read just the figures you need, each with its stage and period
    menuAtOnce(
      at("phase"),
      "screen.money.phase",
      choicesOf(PHASES),
      phase,
      (value) => remember({ phase: value, stage: "" }),
      "screen.money.phase-help",
    ),
    phase === "actual"
      ? menuAtOnce(at("stage"), "screen.money.stage", choicesOf(stages), stage, (value) => remember({ stage: value }))
      : null,
    phase !== "adjusted" && !(adjustable.length > 0)
      ? null
      : adjustable.length === 0
        ? note("screen.money.adjusts-none")
        : menu(
            at("adjusts"),
            "screen.money.adjusts-which",
            adjustable.map((one) => ({
              value: one.id,
              words: inLine(
                called(amountOf(one)),
                said(codeWord("money", one.kind)),
                said(codeWord("money", one.stage ?? one.phase)),
              ),
            })),
            "screen.money.adjusts-help",
          ),
    menu(at("basis"), "screen.money.basis", choicesOf(BASES), "screen.money.basis-help"),
    line("fiscal", "screen.money.fiscal", "screen.money.fiscal-help"),
    whomIn(view, "body", "screen.money.fiscal-body", "screen.money.fiscal-body-help"),
    line("from", "screen.money.period-from", "screen.subject.date-help"),
    line("to", "screen.money.period-to", "screen.subject.date-help"),
    kind === "debt" ? menu(at("debt"), "screen.money.debt-part", choicesOf(DEBT)) : null,
    kind === "balance" ? menu(at("class"), "screen.money.balance-class", choicesOf(CLASSES)) : null,
    whomIn(view, "payer", "screen.money.payer", "screen.money.party-help"),
    line("payer", "screen.money.payer-written", "screen.money.written-help", true),
    line("payer-account", "screen.money.payer-account"),
    whomIn(view, "payee", "screen.money.payee", "screen.money.party-help"),
    line("payee", "screen.money.payee-written", "screen.money.written-help", true),
    line("payee-account", "screen.money.payee-account"),
    isTied ? itsEvent(view, at(eventIn), hasMoved(stage)) : null,
    line("buys", "screen.money.buys", "screen.money.buys-help", true),
    line("quantity", "screen.money.quantity"),
    whomIn(view, "concern", "screen.money.concerns", "screen.money.concerns-help"),
    layout(
      "acts",
      act(OPS.recordFact, {
        label: "screen.money.read",
        tone: "primary",
        args: (given) => taken(given) as never,
        then: ({ written: { fact } }) => {
          if (inTrail) remember({ ...cleared(memory), beside: [...memory.beside.filter((one) => one !== fact), fact] });
          else {
            remember({ ...cleared(memory), form: "" });
            go(moneyAt(fact));
          }
        },
      }),
    ),
    note(inTrail ? "screen.money.read-says" : "screen.money.read-opens"),
  );
}
/** The event it is tied to: one that the Timeline holds of who paid or was paid. Where the money moved, it says when; where
 *  it was only committed, spent or billed, it says of what it is, and what authorized it is followed from there. */
function itsEvent(view: MoneyView, name: string, moved: boolean): View {
  const of = eventsOf(view.memory);
  if (of === null) return note(moved ? "screen.money.moved-whom" : "screen.money.its-event-whom");
  return together(
    state(atTimes(view.readings.events) ?? { is: "waiting" }, ({ given: { items, more }, names }) =>
      items.length === 0
        ? note("screen.money.moved-none")
        : together(
            menu(
              name,
              moved ? "screen.money.moved" : "screen.money.its-event",
              items.map((event) => ({ value: event.id, words: eventSaid({ event, names }) })),
              moved ? "screen.money.moved-help" : "screen.money.its-event-help",
            ),
            more ? note("screen.money.moved-more") : null,
          ),
    ),
    layout(
      "links",
      link(
        timelineOf([of]),
        withIcon("timeline", said(moved ? "screen.money.moved-record" : "screen.money.its-event-record")),
      ),
    ),
  );
}

/** Figures the record holds already, of somebody or something, each of which can be put in the trail or left out. */
// canon:tkg27c — The member starts a money trail and includes or leaves out each item with a reason
export function bringIn(view: MoneyView, set: string, known: ReadonlySet<string>): View {
  const { readings, memory, remember } = view;
  return together(
    whomIn(view, "of", "screen.money.bring-whom", "screen.money.bring-help"),
    memory.whom.of.chosen === null
      ? null
      : state(
          atTimes(readings.brought) ?? { is: "waiting" },
          ({ given: { items, next }, names }: Named<{ items: readonly MoneyFact[]; next: string | null }>) => {
            const others = items.filter(({ id, withdrawn }) => withdrawn === null && !known.has(id));
            return together(
              others.length === 0
                ? note(
                    items.length === 0 && memory.turnedBrought.length === 0
                      ? "screen.money.bring-none"
                      : "screen.money.bring-all",
                  )
                : layout(
                    "sheet",
                    ...others.map((fact) =>
                      row({
                        key: fact.id,
                        mark: withIcon("money"),
                        words: strong(link(moneyAt(fact.id), called(amountOf(fact)))),
                        beneath: inLine(
                          said(codeWord("money", fact.kind)),
                          said(codeWord("money", fact.stage ?? fact.phase)),
                          partySaid(names, fact.payer),
                          partySaid(names, fact.payee),
                        ),
                        says: layout(
                          "acts",
                          ...(["include", "exclude"] as const).map((is) =>
                            act(OPS.actInSet, {
                              key: is,
                              label: is === "include" ? "screen.money.include" : "screen.money.leave-out",
                              args: ({ reason }) => ({ set, fact: fact.id, act: is, reason }),
                            }),
                          ),
                        ),
                      }),
                    ),
                  ),
              pager("brought", memory.turnedBrought, next, (turnedBrought) => remember({ turnedBrought })),
            );
          },
        ),
  );
}

// canon:b8nxwe — Start a money trail
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
export function startTrail({ memory, remember, go }: MoneyView, project: string | null): View {
  const name = `label-${memory.made}`;
  return form(
    note("screen.money.start-says"),
    field({ name, label: "screen.money.label", help: "screen.money.label-help", takes: "line", ownWords: true }),
    layout(
      "acts",
      act(OPS.createSet, {
        label: "screen.money.start",
        tone: "primary",
        args: ({ typed, reason }) => {
          const label = typed(name).trim();
          return label === ""
            ? { missing: "screen.money.label-needed" }
            : { purpose: "trail", label, concerns: null, focus: project, reason };
        },
        then: ({ written: { set } }) => {
          remember({ ...cleared(memory), form: "" });
          go(moneyAt(set));
        },
      }),
    ),
  );
}

/** What the amounts on one contract show when they are set beside each other, and how far they were looked for. */
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
export const checksOn = (checks: Reading<readonly AmountCheck[]> | undefined): View =>
  state(
    checks ?? { is: "waiting" },
    (all) =>
      together(
        layout(
          "sheet",
          ...all.map((one) =>
            row({
              key: one.check,
              mark: withIcon("money"),
              words: strong(said(codeWord("money-sums", one.check))),
              beneath:
                "undetermined" in one
                  ? [undetermined(said(codeWord("money-sums", one.undetermined))), said(LEVELS.meaning)]
                  : one.noticed === null
                    ? [said("screen.money.check-nothing"), said(LEVELS.meaning)]
                    : [
                        hint(together(called(one.noticed.derivation), called(" · "), called(one.noticed.denominator))),
                        together(called(one.noticed.derivation), gapless, called(one.noticed.denominator)),
                        said(LEVELS[one.noticed.level]),
                      ],
            }),
          ),
        ),
        note("screen.money.checks-ask"),
      ),
    { none: (all) => all.length === 0, empty: note("screen.money.checks-none") },
  );
// canon:43kvbx — The member compares what was committed with what was paid on a contract, change orders included
export const chooseContract = (view: MoneyView): View =>
  together(
    whomIn(view, "contract", "screen.money.contract", "screen.money.contract-help"),
    view.memory.whom.contract.chosen === null
      ? null
      : section("screen.money.checks", checksOn(atTimes(view.readings.chosenChecks))),
  );
