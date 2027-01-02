// What a member records on the Money trail: a figure read from a document, a figure held already brought into the trail,
// and a trail of their own; and the contract whose payments are set against what was committed.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type {
  BalanceClass,
  Basis,
  DebtPart,
  MoneyFact,
  MoneyKind,
  Party,
  Phase,
  SideLabel,
  Stage,
} from "@civicsmith/substrate-money";
import type { Event } from "@civicsmith/substrate-time";
import {
  act,
  type Choice,
  called,
  field,
  form,
  type Given,
  identifier,
  layout,
  link,
  type Phrase,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { chooseSource, chooseWhom, type Whom } from "./choosing.ts";
import { focusSent } from "./joined.ts";
import { checksOn } from "./money-checks.ts";
import {
  amountOf,
  cleared,
  doubtsOf,
  hasMoved,
  type MoneyView,
  partySaid,
  periodOf,
  readFrom,
  sourceSaid,
  uncountedInForm,
  type WhomKey,
} from "./money-page.ts";
import { standingBrief, standingFields, standingGiven } from "./money-standing.ts";
import { figureParts, periodBrief } from "./money-states.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  entityNamed,
  inLine,
  menu,
  menuAtOnce,
  moneyAt,
  type Named,
  type Names,
  note,
  pager,
  spanGiven,
  timelineOf,
  wentApart,
  wentIn,
} from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

export const KINDS = {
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
export const PHASES = ["proposed", "adopted", "adjusted", "actual"] as const satisfies readonly Phase[];
export const STAGES = {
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
export const choicesOf = (codes: readonly Parameters<typeof codeWord<"money">>[1][]): readonly Choice[] =>
  codes.map((value) => ({ value, words: said(codeWord("money", value)) }));

const HOLDERS: readonly EntityKind[] = ["institution", "body", "office"];
/** What may be looked for in each place. */
export const kindsOf = (key: WhomKey): readonly EntityKind[] | null =>
  key === "body" ? HOLDERS : key === "contract" ? ["contract"] : null;
export const whomIn = ({ memory, remember, readings }: MoneyView, key: WhomKey, label: Phrase, help: Phrase): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) =>
      remember({
        whom: { ...memory.whom, [key]: stands },
        ...(key === "of" && { turnedBrought: [] }),
        ...(key === "contract" && uncountedInForm(memory)),
      }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsOf(key),
    but: null,
  });

/** Whose events a figure may be tied to: of what it is about, as an award is of its contract; of who paid; and of who was
 *  paid. */
export const eventsOf = ({ whom }: Pick<MoneyView["memory"], "whom">): readonly string[] => [
  ...new Set([whom.concern, whom.payer, whom.payee].flatMap(({ chosen }) => (chosen === null ? [] : [chosen.id]))),
];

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
  // An event is asked for only of money that was committed or moved, among those of what the figure names. What was chosen
  // among other events doesn't stand for these.
  const isTied = phase === "actual" && stage !== "";
  const eventIn = `event-${eventsOf(memory).join("-")}`;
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
    const settled = standingGiven(view, given, memory.source.chosen);
    if ("missing" in settled) return settled;
    const what = typed("buys");
    const event = isTied ? chosen(eventIn) : null;
    const { payer, payee, body, concern } = memory.whom;
    return {
      figure: typed("figure"),
      kind,
      phase,
      stage: phase === "actual" ? stage : null,
      adjusts: chosen("adjusts"),
      standing: settled.standing,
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
        : menuApart(
            at("adjusts"),
            "screen.money.adjusts-which",
            adjustable.map((one) => ({
              id: one.id,
              words: inLine(
                called(amountOf(one)),
                said(codeWord("money", one.kind)),
                said(codeWord("money", one.stage ?? one.phase)),
                periodBrief(one.period),
              ),
            })),
            "screen.money.adjusts-help",
            { alike: "screen.money.alike-choices", at: moneyAt },
          ),
    standingFields(view, "screen.money.standing-passage-above"),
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
    line("buys", "screen.money.buys", "screen.money.buys-help", true),
    line("quantity", "screen.money.quantity"),
    whomIn(view, "concern", "screen.money.concerns", "screen.money.concerns-help"),
    isTied
      ? itsEvent(view, at(eventIn), hasMoved(stage), {
          of: eventsOf(memory),
          help: hasMoved(stage) ? "screen.money.moved-help" : "screen.money.its-event-help",
          none: "screen.money.events-none",
          but: null,
        })
      : null,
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
/** The event it is tied to: one that the Timeline holds of whom is given (`of`), each once, but for one left out (`but`).
 *  Where the money moved, it says when; where it was only committed, spent or billed, it says of what it is, and what
 *  authorized it is followed from there. */
export function itsEvent(
  view: MoneyView,
  name: string,
  moved: boolean,
  {
    of,
    help,
    none,
    but,
  }: { readonly of: readonly string[]; readonly help: Phrase; readonly none: Phrase; readonly but: string | null },
): View {
  const [first] = of;
  if (first === undefined) return note(moved ? "screen.money.moved-whom" : "screen.money.its-event-whom");
  const asked = of.map((id) => atTimes(view.readings[`events-${id}`]) ?? ({ is: "waiting" } as const));
  const read = asked.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const offered = new Map(
    read.toReversed().flatMap(({ given, names }) => given.items.map((event) => [event.id, { event, names }] as const)),
  );
  const [isWaiting, isUnread] = [
    asked.some(({ is }) => is === "waiting"),
    asked.some(({ is }) => is === "refused" || is === "unreached"),
  ];
  const isCut = read.some(({ given }) => given.more);
  if (but !== null) offered.delete(but as Event["id"]);
  const choices = [...offered.values()]
    .toSorted((one, other) => dayIn(one.event).localeCompare(dayIn(other.event)))
    .map((one) => ({ id: one.event.id as string, words: eventSaid(one) }));
  return together(
    choices.length === 0
      ? null
      : menuApart(name, moved ? "screen.money.moved" : "screen.money.its-event", choices, help, {
          alike: "screen.money.alike-events",
          at: (id) => timelineOf([id]),
        }),
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    isWaiting ? note("screen.timeline.events-waiting") : null,
    isUnread ? note("screen.timeline.events-unread") : null,
    isCut ? note("screen.money.moved-more") : null,
    offered.size > 0 || isWaiting || isUnread || isCut ? null : note(none),
    layout(
      "links",
      link(
        timelineOf([first]),
        withIcon("timeline", said(moved ? "screen.money.moved-record" : "screen.money.its-event-record")),
      ),
    ),
  );
}

/** What an event is put in its order by: those with no day last. */
const dayIn = ({ when }: Pick<Event, "when">): string => when?.value ?? "9999";

/** Which of some that a member is to choose among read just as another of them does, so that only a number tells them
 *  apart: two payments of one amount to one supplier on one day, or two awards of a day. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function readAlike(
  all: readonly { readonly id: string; readonly words: View | readonly ViewPart[] }[],
): ReadonlySet<string> {
  const byWords = new Map<string, readonly string[]>();
  for (const { id, words } of all) {
    // Where a name leads and what its card says are no words of it: two suppliers of one name read alike.
    const read = JSON.stringify(words, (name, value: unknown) =>
      ["attributes", "id", "card"].includes(name) ? undefined : value,
    );
    byWords.set(read, [...(byWords.get(read) ?? []), id]);
  }
  return new Set([...byWords.values()].filter((ids) => ids.length > 1).flat());
}

/** Choosing one of what the record holds. Those that read alike have their numbers beside them, and beneath the menu each
 *  of these leads to its own page, so that nobody has to choose one blind. */
function menuApart(
  name: string,
  label: Phrase,
  choices: readonly { readonly id: string; readonly words: View }[],
  help: Phrase,
  { alike: says, at }: { readonly alike: Phrase; readonly at: (id: string) => string },
): View {
  const alike = readAlike(choices);
  return together(
    menu(
      name,
      label,
      choices.map(({ id, words }) => ({ value: id, words: alike.has(id) ? inLine(words, identifier(id)) : words })),
      help,
    ),
    alike.size === 0
      ? null
      : together(note(says), layout("links", ...[...alike].map((id) => link(at(id), identifier(id))))),
  );
}

/** Putting a figure that isn't in the trail yet in it, or leaving it out. */
const inOrOut = (set: string, fact: string): View =>
  layout(
    "acts",
    ...(["include", "exclude"] as const).map((is) =>
      act(OPS.actInSet, {
        key: is,
        label: is === "include" ? "screen.money.include" : "screen.money.leave-out",
        args: ({ reason }) => ({ set, fact, act: is, reason }),
      }),
    ),
  );

/** Figures the record holds already, of somebody or something, or read in a document, each of which can be put in the
 *  trail or left out. */
// canon:tkg27c — The member starts a money trail and includes or leaves out each item with a reason
export function bringIn(view: MoneyView, set: string, known: ReadonlySet<string>): View {
  const { readings, memory, remember } = view;
  const toBring = (items: readonly MoneyFact[]): readonly MoneyFact[] =>
    items.filter(({ id, withdrawn }) => withdrawn === null && !known.has(id));
  return together(
    whomIn(view, "of", "screen.money.bring-whom", "screen.money.bring-help"),
    wentIn(
      atTimes(readings.brought),
      ({ given: { items, removed } }) => [
        ...removed,
        ...toBring(items).flatMap(({ standingRemoved }) => standingRemoved),
      ],
      view.liking.language,
    ),
    memory.whom.of.chosen === null
      ? null
      : state(
          atTimes(readings.brought) ?? { is: "waiting" },
          ({ given: { items, next }, names }: Named<{ items: readonly MoneyFact[]; next: string | null }>) => {
            const others = toBring(items).map((fact) => ({
              id: fact.id as string,
              figure: called(amountOf(fact)),
              doubts: doubtsOf(fact),
              words: inLine(
                said(codeWord("money", fact.kind)),
                said(codeWord("money", fact.stage ?? fact.phase)),
                fromAndTo(partyOf(names, fact.payer), partyOf(names, fact.payee)),
                periodOf(fact, names),
                standingBrief(fact.standing),
                sourceSaid({ fact, names }),
              ),
            }));
            const alike = readAlike(others.map(({ id, figure, words }) => ({ id, words: [figure, words] })));
            return together(
              others.length === 0
                ? note(
                    items.length === 0 && memory.turnedBrought.length === 0
                      ? "screen.money.bring-none"
                      : "screen.money.bring-all",
                  )
                : layout(
                    "sheet",
                    ...others.map(({ id, figure, words, doubts }) =>
                      row({
                        key: id,
                        mark: withIcon("money"),
                        words: strong(link(moneyAt(id), figure)),
                        beneath: inLine(words, alike.has(id) ? identifier(id) : null, ...doubts),
                        says: inOrOut(set, id),
                      }),
                    ),
                  ),
              alike.size === 0 ? null : note("screen.money.alike-figures"),
              pager("brought", memory.turnedBrought, next, (turnedBrought) => remember({ turnedBrought })),
            );
          },
        ),
    chooseSource({
      key: "bring-source",
      label: "screen.money.bring-source",
      help: "screen.money.bring-source-help",
      stands: memory.broughtFrom,
      change: (broughtFrom) => remember({ broughtFrom, turnedRead: [] }),
      found: atTimes(readings["bring-source"]),
    }),
    memory.broughtFrom.chosen === null ? null : readThere(view, set, known),
  );
}
type Side = { readonly stated: boolean; readonly said: View | null };
/** From whom the money of a figure comes and to whom it goes, each by its word: of either its source may say nothing. */
// canon:6cneqw — A party the source does not state reads "not stated in this source"
const fromAndTo = (from: Side, to: Side): View => {
  const told = (word: WordKey, { stated, said: whom }: Side, none: WordKey): ViewPart =>
    stated && whom === null ? null : together(said(word), called(": "), whom ?? said(none));
  return inLine(
    told("screen.money.column-from", from, "screen.money.payer-not-stated"),
    told("screen.money.column-to", to, "screen.money.payee-not-stated"),
  );
};
/** One side of a figure by its short name: whom it names, or as its source wrote it. */
const sideOf = (names: Names, side: SideLabel): Side => ({
  stated: side.stated,
  said: !side.stated
    ? null
    : "entity" in side
      ? entityNamed(names, side.entity)
      : side.asWritten === null
        ? null
        : called(side.asWritten),
});
const partyOf = (names: Names, party: Party): Side => ({ stated: party.stated, said: partySaid(names, party) });

/** The figures read in the document chosen, those too that name nobody, which no list by whose money it is has. */
function readThere({ readings, memory, remember, liking }: MoneyView, set: string, known: ReadonlySet<string>): View {
  return together(
    wentApart(atTimes(readings["read-there-went"]), liking.language),
    state(atTimes(readings["read-there"]) ?? { is: "waiting" }, ({ facts, more, labels }) => {
      if (facts.length === 0) return note("screen.money.bring-source-none");
      const page = readFrom(facts, after(memory.turnedRead));
      const last = page.at(-1);
      const others = page.filter((id) => !known.has(id));
      return together(
        others.length === 0
          ? note("screen.money.bring-source-all")
          : state(labels, ({ given, names }) => {
              const rows = others.map((id) => {
                const { words, beneath } = figureParts({ labels: given }, id);
                const label = given.find((one) => one.id === id)?.label ?? null;
                const sides = label === null ? null : fromAndTo(sideOf(names, label.payer), sideOf(names, label.payee));
                return { id, words, beneath: [sides, ...beneath] };
              });
              const alike = readAlike(rows.map(({ id, words, beneath }) => ({ id, words: [words, ...beneath] })));
              return together(
                layout(
                  "sheet",
                  ...rows.map(({ id, words, beneath }) =>
                    // One of whoever is chosen above may be of this document too, so each list has rows of its own.
                    row({
                      key: `read-${id}`,
                      mark: withIcon("money"),
                      words,
                      beneath: [...beneath, alike.has(id) ? identifier(id) : null],
                      says: inOrOut(set, id),
                    }),
                  ),
                ),
                alike.size === 0 ? null : note("screen.money.alike-figures"),
              );
            }),
        pager(
          "read-there",
          memory.turnedRead,
          last === undefined || last === facts.at(-1) ? null : last,
          (turnedRead) => remember({ turnedRead }),
        ),
        more ? note("screen.money.bring-source-more") : null,
      );
    }),
    note("screen.money.bring-source-rows"),
  );
}

// canon:b8nxwe — Start a money trail
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
export function startTrail({ memory, remember, go, readings }: MoneyView, of: string | null): View {
  const project = focusSent(readings.projects, of);
  const name = `label-${memory.made}`;
  return form(
    note("screen.money.start-says"),
    project !== null ? note("screen.money.start-who-sees") : of !== null ? note("screen.money.start-not-joined") : null,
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

// canon:43kvbx — The member compares what was committed with what was paid on a contract, change orders included
export const chooseContract = (view: MoneyView): View =>
  together(
    whomIn(view, "contract", "screen.money.contract", "screen.money.contract-help"),
    view.memory.whom.contract.chosen === null
      ? null
      : section(
          "screen.money.checks",
          checksOn(
            view,
            { contract: view.memory.whom.contract.chosen.id, at: "form" },
            atTimes(view.readings.chosenChecks),
          ),
        ),
  );
