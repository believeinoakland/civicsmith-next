// The figures, a row each: who paid whom, when it moved, how far it had gone, for which period, and by what source. A
// row opens on where the figure came from, what can't be told of it and what would help, and every act on it.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { MoneyFact, SetAct } from "@civicsmith/substrate-money";
import type { ReconcileDimension, Reconciled } from "@civicsmith/substrate-money-sums";
import {
  act,
  type Column,
  called,
  facts,
  fold,
  type Given,
  layout,
  link,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  table,
  tag,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { focusSent } from "./joined.ts";
import { withdrawnSaid } from "./money-aside.ts";
import { LEVELS } from "./money-checks.ts";
import {
  amountDoubt,
  amountOf,
  type Called,
  doubtsOf,
  hasMoved,
  isDocument,
  isEvent,
  isReadOnly,
  type Known,
  type MoneyView,
  partySaid,
  periodOf,
  sourceSaid,
  unread,
  yearDoubt,
} from "./money-page.ts";
import { settle, standingBrief, standingSaid, standingsSaid } from "./money-standing.ts";
import {
  actKey,
  mayAllBeOne,
  oneOrTwo,
  periodBrief,
  type Stands,
  stateBrief,
  statesOn,
  statesTogether,
  TAKEN_MOST,
} from "./money-states.ts";
import { tying } from "./money-tying.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  atTimes,
  dateShown,
  daysOf,
  documentNamed,
  documentThing,
  entityNamed,
  exploreFrom,
  figureText,
  findInDocument,
  gapless,
  gradeOf,
  inLine,
  moneyAt,
  note,
  projectAt,
  removedSaid,
  settingAside,
  timelineOf,
  wordFor,
} from "./parts.ts";
import { eventSaid } from "./timeline-page.ts";

/** A row: a figure, and the act by which it stands in the trail or out of it. */
export type Row = Known &
  Called & {
    /** `null` where nobody has said yet whether it belongs to the trail; `undefined` where there is no trail. */
    readonly act?: SetAct | null;
    /** The proposal by which the assistant would have it in the trail, while nobody has decided. */
    readonly proposed?: string | null;
    readonly adjustments?: readonly MoneyFact[];
    /** What is known of its other sources. */
    readonly stands?: Stands;
  };
const TABLE = "figures";

/** Why no event tells when a figure's money moved, as far as the member can see. */
type NoDay = "moved-untold" | "moved-withdrawn" | "moved-put-off" | "moved-canceled";

/** The day it moved, never its accounting period: of the first event with a day that it is tied to, the one tied last
 *  first, where that isn't put off or canceled. Another never stands in for that one, nor for one that was withdrawn.
 *  Else why there is none; `waiting` where one before it is still being read, or could not be. */
// canon:cypkr2 — Period, of an amount
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
function dated({ fact, names }: Row): { readonly day: View } | { readonly none: NoDay } | "waiting" {
  if (fact.dayWithdrawn === true) return { none: "moved-withdrawn" };
  for (const id of fact.concerns.filter(isEvent)) {
    const event = names.event(id);
    if (event === "waiting" || event === "unread") return "waiting";
    if (typeof event === "string" || event.when === null) continue;
    if (event.status === "canceled") return { none: "moved-canceled" };
    if (event.putOff) return { none: "moved-put-off" };
    return { day: link(timelineOf([id]), eventSaid({ event, names: null })) };
  }
  return { none: "moved-untold" };
}
/** Why there is no day, or `null`. */
const noDay = (row: Row): NoDay | null => {
  const day = dated(row);
  return typeof day !== "string" && "none" in day ? day.none : null;
};
/** Why the reading of a figure that a member typed from its document has the letter it has, and what would raise it. */
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
const readingSaid = ({ method, source, attestations }: MoneyFact): ViewPart =>
  method !== "typed" || !("passage" in source)
    ? null
    : said(attestations.length === 0 ? "screen.money.read-once" : "screen.money.read-vouched");
/** Whether money moved at all: a plan moved none, nor did what was only committed, spent on account or billed. */
const isMoved = ({ fact }: Row): boolean => hasMoved(fact.stage);

/** The document it was read from, to look through for what the figure doesn't say. */
const lookIn = ({ fact }: Row): ViewPart =>
  "passage" in fact.source
    ? link(findInDocument(fact.source.passage.document), withIcon("search", said("screen.money.look-in-document")))
    : null;

/** The day that is a figure's whole period, as of a payment read from a row that gives its day; else `null`. */
const ownDay = ({ fact: { period } }: Row): string | null =>
  period.period?.precision === "day" ? period.period.value : null;
/** What to do where no event tells when the money moved and the figure has a day: how the one becomes the other. It is said
 *  alike where an event tied to it isn't there for the member to see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:cypkr2 — Period, of an amount
const dayHelps = ({ fact }: Row, day: string): View => {
  const [side] = [fact.payer, fact.payee].flatMap((party) => (party.stated ? (party.entity ?? []) : []));
  return together(
    layout(
      "note",
      together(said("screen.money.moved-day-is"), gapless, dateShown(day)),
      called(". "),
      said("screen.money.moved-day"),
    ),
    layout(
      "links",
      link(
        screenAddress(AT.timeline, { subject: side ?? null }),
        withIcon("timeline", said("screen.money.moved-record")),
      ),
    ),
  );
};

/** Beneath a figure: what would help with each thing that its source leaves open. A cell says only why, being narrow. */
function helped(row: Row): ViewPart {
  const { fact } = row;
  const isOpen = isMoved(row) && noDay(row) !== null;
  const sides = fact.payer.stated && fact.payee.stated;
  const day = isOpen ? ownDay(row) : null;
  const isToLookFor = !sides || (isOpen && day === null);
  return sides && !isOpen
    ? null
    : layout(
        "stack",
        sides ? null : note("screen.money.party-helps"),
        isOpen && day === null && fact.withdrawn === null ? note("screen.money.moved-helps") : null,
        isToLookFor ? layout("links", lookIn(row)) : null,
        day === null || fact.withdrawn !== null ? null : dayHelps(row, day),
      );
}

const side = (of: "payer" | "payee"): Pick<Column<Row>, "cell" | "undetermined"> => ({
  cell: (one: Row) => partySaid(one.names, one.fact[of]),
  undetermined: (one: Row) => (one.fact[of].stated ? null : said(`screen.money.${of}-not-stated`)),
});

const columns = (withTrail: boolean): readonly [Column<Row>, ...Column<Row>[]] => [
  {
    heading: "screen.money.column-figure",
    cell: (row) => {
      const { fact } = row;
      const states = stateBrief(row);
      const named = thing({
        kind: "money",
        id: fact.id,
        name: together(
          said(codeWord("money", fact.kind)),
          fact.withdrawn === null ? null : together(gapless, tag("screen.money.withdrawn", { as: "attention" })),
        ),
        card: [called(amountOf(fact)), said("screen.money.figure-card")],
      });
      return states === null ? named : layout("stack", named, layout("small", states));
    },
    sortedBy: ({ fact }) => fact.kind,
  },
  { heading: "screen.money.column-from", ...side("payer") },
  { heading: "screen.money.column-to", ...side("payee") },
  {
    heading: "screen.money.column-moved",
    means: "screen.money.column-moved-means",
    cell: (row) => {
      if (!isMoved(row))
        return said(row.fact.phase === "actual" ? "screen.money.no-money-yet" : "screen.money.no-money-moved");
      const day = dated(row);
      return day === "waiting" ? said("screen.subject.name-waiting") : "day" in day ? day.day : null;
    },
    undetermined: (row) => {
      const why = isMoved(row) ? noDay(row) : null;
      return why === null ? null : said(`screen.money.${why}`);
    },
  },
  {
    heading: "screen.money.column-stage",
    means: "screen.money.column-stage-means",
    cell: ({ fact }) => said(codeWord("money", fact.stage ?? fact.phase)),
    sortedBy: ({ fact }) => fact.stage ?? fact.phase,
  },
  {
    heading: "screen.money.column-period",
    means: "screen.money.column-period-means",
    cell: ({ fact, names }) => {
      const doubt = yearDoubt(fact);
      return doubt === null ? periodOf(fact, names) : together(periodOf(fact, names), layout("small", doubt));
    },
    undetermined: ({ fact: { period }, names }) =>
      "undetermined" in period
        ? said(codeWord("money", period.undetermined.why))
        : periodOf({ period }, names) === null
          ? said("screen.money.period-none")
          : null,
    sortedBy: ({ fact: { period } }) => period.period?.value ?? "",
  },
  {
    heading: "screen.money.column-amount",
    means: "screen.money.column-amount-means",
    figures: true,
    cell: ({ fact }) => {
      const doubt = amountDoubt(fact);
      return together(
        called(amountOf(fact)),
        layout("small", standingBrief(fact.standing)),
        doubt === null ? null : layout("small", doubt),
      );
    },
    sortedBy: ({ fact: { figure } }) =>
      "value" in figure ? Number(figure.value) * (figure.sign === "-" ? -1 : 1) : Number(figure.low),
  },
  {
    heading: "screen.money.column-source",
    means: "screen.money.column-source-means",
    cell: ({ fact }) => gradeOf(fact.grade.reading, readingSaid(fact)),
    sortedBy: ({ fact }) => fact.grade.reading.letter ?? "Z",
  },
  ...(withTrail
    ? [
        {
          heading: "screen.money.column-trail",
          cell: ({ act: stands, proposed }: Row) =>
            stands == null
              ? proposed != null
                ? origin({ by: "machine", facts: said("screen.money.proposed") })
                : said("screen.money.not-yet")
              : inLine(said(codeWord("money", stands.act)), written(stands.reason)),
          sortedBy: ({ act: stands }: Row) => stands?.act ?? "",
        } satisfies Column<Row>,
      ]
    : []),
];

/** Where the figure came from: its passage, a table's row, or another figure; and how it was read. */
function cameFrom(row: Row): View {
  const { method, by, at } = row.fact;
  return layout(
    "small",
    sourceSaid(row),
    called(" · "),
    said(codeWord("money", method)),
    called(" · "),
    said({ key: "screen.money.entered-by", values: { member: by } }),
    gapless,
    moment(at),
  );
}

/** What else its source says of it: each its own fact, left out where the source doesn't say. */
function told({ fact, names }: Row): ViewPart {
  const { payer, payee, basis, debtPart, balanceClass, buys, concerns, adjusts } = fact;
  const partsOf = (party: typeof payer, name: "payer" | "payee"): readonly (readonly [Phrase, ViewPart])[] =>
    !party.stated
      ? []
      : (
          [
            ["fund", party.fund === null ? null : entityNamed(names, party.fund)],
            ["account", party.account === null ? null : entityNamed(names, party.account)],
            ["written", party.asWritten === null ? null : written(party.asWritten)],
            [
              "identifier",
              party.identifier === null
                ? null
                : inLine(
                    ...[wordFor("screen.subject", `space-${party.identifier.space}`)].flatMap((word) =>
                      word === null ? [] : [said(word)],
                    ),
                    called(party.identifier.value),
                  ),
            ],
          ] as const
        ).flatMap(([what, shown]) => (shown === null ? [] : [[SIDES[name][what], shown] as const]));
  const others = concerns.filter((id) => !isEvent(id));
  const rows: readonly (readonly [Phrase, ViewPart])[] = [
    [codeWord("money", "standing"), standingSaid(names, fact.standing)],
    ["screen.money.basis", said(codeWord("money", basis))],
    ...partsOf(payer, "payer"),
    ...partsOf(payee, "payee"),
    ...(debtPart === null ? [] : [["screen.money.debt-part", said(codeWord("money", debtPart))] as const]),
    ...(balanceClass === null ? [] : [["screen.money.balance-class", said(codeWord("money", balanceClass))] as const]),
    ...(buys === null
      ? []
      : [
          [
            "screen.money.buys",
            inLine(written(buys.what), buys.quantity === null ? null : called(figureText(buys.quantity))),
          ] as const,
        ]),
    ...(others.length === 0
      ? []
      : [
          [
            "screen.money.concerns",
            inLine(
              ...others.map((id) => (id.startsWith("ENT-") ? entityNamed(names, id) : said("screen.money.a-line"))),
            ),
          ] as const,
        ]),
    ...(adjusts === null
      ? []
      : [["screen.money.adjusts", link(moneyAt(adjusts), said("screen.money.another-figure"))] as const]),
  ];
  return facts(rows);
}
const SIDES = {
  payer: {
    fund: "screen.money.payer-fund",
    account: "screen.money.payer-account",
    written: "screen.money.payer-written",
    identifier: "screen.money.payer-identifier",
  },
  payee: {
    fund: "screen.money.payee-fund",
    account: "screen.money.payee-account",
    written: "screen.money.payee-written",
    identifier: "screen.money.payee-identifier",
  },
} as const satisfies Readonly<Record<"payer" | "payee", Readonly<Record<string, WordKey>>>>;

/** What authorized it, as far as the record tells: each step, and how far it was looked for. */
// canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
// canon:n3kccs — A hub is named "too common to walk" by its measured size
function authority({ readings, liking }: MoneyView): View {
  return subsection(
    "screen.money.authority",
    state(atTimes(readings.chain) ?? { is: "waiting" }, ({ given: { chains, level, removed }, more }) => {
      const named = (id: string): View => {
        const one = more[id];
        const came = one?.is === "read" && "names" in one.value ? one.value : null;
        const event = came?.given.items[0];
        return event === undefined
          ? unread(one)
          : link(timelineOf([id]), eventSaid({ event, names: came?.names ?? null }));
      };
      /** What a step cites: each document by its name, and anything else as a count. */
      const cited = (cites: readonly string[]): readonly ViewPart[] => {
        const others = cites.filter((id) => !isDocument(id)).length;
        return [
          ...cites.filter(isDocument).map((id) => {
            const one = more[id];
            return one?.is === "read" && !("names" in one.value) ? documentThing(id, one.value) : unread(one);
          }),
          others === 0 ? null : said({ key: "screen.person.graph-cites", values: { count: others } }),
        ];
      };
      return layout(
        "stack",
        removedSaid(removed, liking.language),
        chains.length === 0 ? note("screen.money.authority-no-event") : null,
        ...chains.map(({ event, hops, held, cut }) =>
          layout(
            "stack",
            strong(named(event)),
            // Each step names what was authorized, since several may have authorized one and the same.
            ...hops.map((hop) =>
              paragraph(
                inLine(
                  together(named(hop.to), gapless, said("screen.money.authorized-by"), gapless, named(hop.from)),
                  gradeOf(hop.grade),
                  ...cited(hop.cites),
                ),
              ),
            ),
            held ? null : note("screen.money.authority-none"),
            cut === null ? null : undetermined(said(codeWord("money-sums", cut))),
          ),
        ),
        note(LEVELS[level]),
      );
    }),
  );
}
const include = (set: string, fact: string, label: "include" | "exclude", then?: () => void): View =>
  act(OPS.actInSet, {
    key: label,
    label: label === "include" ? "screen.money.include" : "screen.money.leave-out",
    ...(label === "include" && { tone: "primary" }),
    args: ({ reason }) => ({ set, fact, act: label, reason }),
    ...(then !== undefined && { then }),
  });

/** What a figure that the assistant proposed for a trail, and that nobody spoke of, waits by; `null` for any other. */
const waitingIn = ({ act: stands, proposed }: Row): string | null => (stands == null ? (proposed ?? null) : null);
/** What is done about a figure in a trail: put in or left out; or, of one that waits, the proposal taken up, so that what
 *  became of it is kept with it. */
// canon:3c03sk — Proposal
function inTheTrail(view: MoneyView, set: string, row: Row): readonly ViewPart[] {
  if (isReadOnly(view)) return [];
  const { memory, remember } = view;
  const { fact, act: stands } = row;
  const proposed = waitingIn(row);
  const then = (): void => remember({ beside: memory.beside.filter((one) => one !== fact.id) });
  if (proposed !== null)
    return [
      act(OPS.acceptMoneyProposal, {
        label: "screen.money.include",
        tone: "primary",
        args: ({ reason }) => ({ proposal: proposed, taken: { uptake: "as_proposed" }, reason }) as never,
        then,
      }),
    ];
  return (["include", "exclude"] as const).map((is) => (stands?.act === is ? null : include(set, fact.id, is, then)));
}
/** Setting aside one that waits. */
function settingAsideIn(view: MoneyView, row: Row): ViewPart {
  const { memory, remember, offers } = view;
  const proposed = waitingIn(row);
  if (proposed === null || isReadOnly(view) || !offers(OPS.setAsideMoneyProposal)) return null;
  return settingAside(proposed, (reasonIn) =>
    act(OPS.setAsideMoneyProposal, {
      reason: "own",
      args: (given) => ({ proposal: proposed, reason: reasonIn(given) }),
      then: () => remember({ beside: memory.beside.filter((one) => one !== row.fact.id) }),
    }),
  );
}

/** What went with a passage of a letter, of a figure, its other states and what adjusts it: how settled one was may so be
 *  read as it stood earlier. */
const wentOf = ({ fact, adjustments = [], stands }: Row): readonly RemovedFrom[] => [
  ...[fact, ...adjustments].flatMap(({ standingRemoved }) => standingRemoved),
  ...(typeof stands !== "object"
    ? []
    : [
        ...stands.removed,
        ...stands.states.removed,
        ...stands.states.states.flatMap(({ standingRemoved }) => standingRemoved),
      ]),
];

const ADD = ["app", "add", ":subject"];
const DOCUMENT = ["app", "document", ":subject", ":within"];
const REQUEST_RECORDS = ["app", "request-records", ":subject"];
/** What a member who isn't sure of a figure can do next, each where it is done: the office's own copy of the document, or
 *  its record; and a check or a hunch, both in a question that cites the passage. Whoever sees
 *  a figure read from a passage sees its document too (`substrate/money`). One drawn from another figure or a table's row
 *  names no document here to lead to. The project is the trail's own, where the member may see it. */
// canon:ctghwy — Money trail
export function nextSteps({ readings }: MoneyView, { source, withdrawn }: MoneyFact): ViewPart {
  if (!("passage" in source) || withdrawn !== null) return null;
  const set = atTimes(readings.set);
  const project = focusSent(readings.projects, set?.is === "read" ? set.value.given.focus : null);
  return fold(
    "sure",
    "screen.money.sure",
    together(
      note("screen.money.own-copy-says"),
      layout(
        "links",
        link(screenAddress(ADD, { subject: project }), said("screen.money.own-copy")),
        link(screenAddress(REQUEST_RECORDS, { subject: project }), said("screen.start-action.request-records")),
      ),
      note("screen.money.in-question-says"),
      layout(
        "links",
        link(
          screenAddress(DOCUMENT, { subject: source.passage.document, within: project }),
          said("screen.money.to-document"),
        ),
        project === null
          ? link("/app/projects", said("screen.projects.title"))
          : link(projectAt(project), said("screen.money.in-question")),
      ),
    ),
  );
}

/** What its row leaves to say, once opened, of whether the words cited give the figure: that it can't be told; the year
 *  that they don't name, where the row says only that the period is undetermined; and what to do where one wasn't found. */
// canon:8ghvb1 — Undetermined is a first-class answer
function foundOrNot({ fact }: Row): readonly ViewPart[] {
  const { inText, period, withdrawn } = fact;
  // One read from another figure cites no words: of its year, what the words of that one lack.
  if (inText === undefined) return "undetermined" in period ? [yearDoubt(fact)] : [];
  return [
    inText.amount === null ? undetermined(said("screen.money.amount-untold")) : null,
    "undetermined" in period ? yearDoubt(fact) : null,
    inText.period === null ? undetermined(said("screen.money.year-untold")) : null,
    withdrawn === null && [inText.amount, inText.period].includes(false) ? note("screen.money.not-found-help") : null,
  ];
}

/** What opens beneath a figure. */
// canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
function panel(view: MoneyView, set: string | null, row: Row): View {
  const { memory, remember, me } = view;
  const { fact, names, adjustments = [] } = row;
  const hasVouched = [fact.by, ...fact.attestations.map(({ by }) => by)].some((by) => by === me?.member);
  return layout(
    "stack",
    helped(row),
    // The source's own name for a period stands, also where which dates it means can't be told.
    "undetermined" in fact.period
      ? note({ key: "screen.money.period-untold", values: { label: fact.period.fiscal.label } })
      : null,
    cameFrom(row),
    ...foundOrNot(row),
    withdrawnSaid(fact),
    removedSaid(wentOf(row), view.liking.language),
    told(row),
    standingsSaid(row, typeof row.stands === "object" ? row.stands.standings : undefined),
    settle(view, fact),
    tying(view, row, typeof row.stands === "object" ? row.stands.ties : undefined),
    fact.phase === "actual" ? null : note("screen.money.planned"),
    statesOn(row),
    // canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
    adjustments.length === 0
      ? null
      : subsection(
          "screen.money.adjustments",
          ...adjustments.map((one) =>
            inLine(
              together(link(moneyAt(one.id), called(amountOf(one))), gapless, said(codeWord("money", one.kind))),
              amountDoubt(one),
            ),
          ),
          note("screen.money.adjustments-apart"),
        ),
    // canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
    fact.grade.parties === null
      ? note("screen.money.parties-ungraded")
      : paragraph(together(said("screen.money.parties-grade"), gapless, gradeOf(fact.grade.parties.weaker))),
    fact.attestations.length === 0
      ? null
      : said({
          key: "screen.money.vouched",
          values: { members: fact.attestations.map(({ by }) => String(by)).join(", ") },
        }),
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    "passage" in fact.source && names.document(fact.source.passage.document) === "unread"
      ? documentNamed(names, fact.source.passage.document)
      : null,
    memory.chain === fact.id ? authority(view) : null,
    layout(
      "acts",
      ...(set === null ? [] : inTheTrail(view, set, row)),
      press({
        key: "chain",
        label: memory.chain === fact.id ? "screen.money.authority-close" : "screen.money.authority-ask",
        means: "screen.money.authority-means",
        does: () => remember({ chain: memory.chain === fact.id ? "" : fact.id }),
      }),
      // The one who typed it can't vouch for their own typing, and nobody vouches twice.
      fact.withdrawn !== null || hasVouched || fact.method !== "typed"
        ? null
        : act(OPS.attestFigure, { args: () => ({ fact: fact.id }) }),
      fact.withdrawn !== null
        ? null
        : act(OPS.withdrawMoneyFact, { tone: "quiet", args: ({ reason }) => ({ fact: fact.id, reason }) }),
    ),
    set === null ? null : settingAsideIn(view, row),
    nextSteps(view, fact),
    layout(
      "links",
      ...[fact.payer, fact.payee].flatMap((party) => {
        const id = party.stated ? (party.fund ?? party.entity) : null;
        return id === null
          ? []
          : [link(moneyAt(id), together(withIcon("money", said("screen.money.of")), gapless, entityLabel(row, id)))];
      }),
      link(exploreFrom(fact.id), withIcon("connection", said("screen.subject.connections-to"))),
    ),
  );
}
const entityLabel = ({ names }: Row, id: string): View => {
  const known = names.entity(id);
  return typeof known === "string" || known === null ? said("screen.subject.no-name") : called(known.label);
};

const NEVER_DIFFER: ReadonlySet<ReconcileDimension> = new Set(["kind", "phase", "stage", "currency"]);
/** A period as `reconcile` shows one that is a single day. */
const A_DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Whether two figures can never be recorded as one amount, by what `substrate/money` always holds apart: another kind,
 *  phase, stage or currency, another day where the period of each is one, or another way of counting where both state
 *  theirs. Of longer periods only `substrate/money` can tell whether they may be one. */
const neverOne = (told: Reconciled): boolean =>
  told.consistent === false &&
  told.differs.some(
    ({ dimension, a, b }) =>
      NEVER_DIFFER.has(dimension) ||
      (dimension === "period" && A_DAY.test(a) && A_DAY.test(b)) ||
      (dimension === "basis" && a !== "undetermined" && b !== "undetermined"),
  );

/** How two that are set side by side stand as states of a figure: which is the earlier, or why this isn't told; and
 *  the ways to say whether they are one amount. Both are offered wherever nobody has said, also where a longer period
 *  or a side tells the two apart, for a member may know better. Of two that can never be one nothing is asked, since
 *  nothing is open. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
function relatedOn(pair: readonly [string, string], two: readonly Reading<Known>[], told: Reconciled): View {
  const { related } = told;
  const never = neverOne(told);
  const isSettled = never && related.figure === "undetermined";
  const known = two.map((one) => (one.is === "read" ? one.value : null));
  const isStanding = known.every((one) => one?.fact.withdrawn === null);
  return layout(
    "stack",
    related.figure === "undetermined"
      ? never
        ? note("screen.money.never-one")
        : undetermined(said(codeWord("money-sums", related.why)))
      : note(codeWord("money-sums", related.figure)),
    related.figure === "one" ? earlierOf(pair, two, related.earlier) : null,
    isStanding && !isSettled
      ? layout(
          "acts",
          ...oneOrTwo("pair", pair, { one: related.figure !== "one" && !never, two: related.figure !== "two" }),
        )
      : null,
  );
}
function earlierOf(
  pair: readonly [string, string],
  two: readonly Reading<Known>[],
  earlier: Extract<Reconciled["related"], { readonly figure: "one" }>["earlier"],
): View {
  if (earlier === "undetermined") {
    // Of one withdrawn no order is told, whatever the dates: until both are read, neither reason can be given.
    if (two.some((one) => one.is === "read" && one.value.fact.withdrawn !== null))
      return note("screen.money.compared-withdrawn");
    return two.every((one) => one.is === "read")
      ? note("screen.money.state-order-untold")
      : unread(two.find((one) => one.is !== "read"));
  }
  const one = two[pair.indexOf(earlier)];
  return paragraph(
    inLine(
      together(
        said("screen.money.compared-earlier"),
        gapless,
        link(
          moneyAt(earlier),
          one?.is === "read" ? called(amountOf(one.value.fact)) : said("screen.money.another-figure"),
        ),
      ),
      one?.is === "read" ? sourceSaid(one.value) : unread(one),
    ),
  );
}

/** The two that are picked, set side by side: each as its row has it, or, where the list was turned since, as it was read
 *  by itself. */
// canon:9yxrmk — Reconciling, of two readings
// canon:vg7kd8 — Amounts at different precision are not a contradiction
function compared({ memory, readings, remember, liking }: MoneyView, all: readonly Row[]): ViewPart {
  if (memory.pair === null) return null;
  const { pair } = memory;
  const two = pair.map((id): Reading<Known> => {
    const row = all.find(({ fact }) => fact.id === id);
    return row !== undefined ? { is: "read", value: row } : (atTimes(readings[`compared-${id}`]) ?? { is: "waiting" });
  });
  const valueOf = (dimension: string, value: string): View => {
    // A plan has no stage: it moved no money.
    if (dimension === "stage" && value === "") return said("screen.money.no-money-moved");
    if (dimension === "period" && daysOf(value) !== null) return dateShown(value);
    const word = wordFor(dimension === "standing" ? "calc.standing" : "money", value);
    return word === null ? called(value) : said(word);
  };
  return subsection(
    "screen.money.compared",
    inLine(...two.map((one) => (one.is === "read" ? called(amountOf(one.value.fact)) : unread(one)))),
    ...two.map((one) => {
      const doubts = one.is === "read" ? doubtsOf(one.value.fact) : [];
      return one.is !== "read" || doubts.length === 0
        ? null
        : paragraph(inLine(called(amountOf(one.value.fact)), periodBrief(one.value.fact.period), ...doubts));
    }),
    state(atTimes(readings.pair) ?? { is: "waiting" }, (told) =>
      together(
        removedSaid(told.removed, liking.language),
        relatedOn(pair, two, told),
        told.consistent === true
          ? note("screen.money.compared-agree")
          : told.consistent === "undetermined"
            ? undetermined(said("screen.money.compared-period"))
            : layout(
                "stack",
                note("screen.money.compared-differ"),
                facts(
                  told.differs.map(({ dimension, a, b }) => [
                    codeWord("money-sums", dimension),
                    together(
                      valueOf(dimension, a),
                      called("; "),
                      said("screen.money.against"),
                      gapless,
                      valueOf(dimension, b),
                    ),
                  ]),
                ),
              ),
      ),
    ),
    layout(
      "acts",
      press({
        key: "compared-close",
        label: "screen.money.compared-close",
        means: "screen.money.compared-close-means",
        tone: "quiet",
        does: () => remember({ pair: null }),
      }),
    ),
  );
}

/** The table, with what stands under it. `removed` is what went from the list itself, told with what went from its
 *  figures, a letter once. */
// canon:be8w1b — A table's rows are acted on where they are
// canon:crp4qq — Include or leave out each item, with a reason
export function figuresOn(
  view: MoneyView,
  set: string | null,
  all: readonly Row[],
  empty: Phrase,
  removed: readonly RemovedFrom[],
): View {
  const { remember } = view;
  /** Each figure of the list has its source there, for those of the others that name it. */
  const shown = Object.fromEntries(all.map((one) => [one.fact.id, { is: "read", value: one } as const]));
  const isProposed = (id: string): boolean =>
    all.some(({ fact, act: stands, proposed }) => fact.id === id && proposed != null && stands == null);
  /** The same act on every figure picked, with one reason for them all. */
  const each = (picked: readonly string[], is: "include" | "exclude"): ViewPart =>
    set === null || isReadOnly(view)
      ? null
      : act(OPS.actInSet, {
          key: actKey(`picked-${is}`, picked),
          label: is === "include" ? "screen.money.include" : "screen.money.leave-out",
          args: ({ reason }) =>
            picked.some(isProposed)
              ? { missing: "screen.money.picked-proposed" }
              : { set, fact: picked[0] ?? "", act: is, reason },
          every: (args) => picked.map((fact) => ({ item: fact, args: { ...args, fact } })),
          names: (id) => {
            const one = all.find(({ fact }) => fact.id === id)?.fact;
            return one === undefined ? null : called(amountOf(one));
          },
        });
  return together(
    removedSaid([...removed, ...all.flatMap(wentOf)], view.liking.language),
    table<Row>({
      name: TABLE,
      rows: statesTogether(all),
      key: ({ fact }) => fact.id,
      columns: columns(set !== null),
      panel: (row) => panel(view, set, { ...row, sources: { ...row.sources, ...shown } }),
      undetermined: ({ fact }) => fact.basis === "undetermined",
      hold: {
        // canon:pzv6rp — The member compares two sources of one figure; the screen names any difference (basis, period or rounding)
        acts: (picked) => [
          each(picked, "include"),
          each(picked, "exclude"),
          ...(picked.length < 2 || picked.length > TAKEN_MOST
            ? []
            : oneOrTwo("picked", picked, {
                one: mayAllBeOne(all.flatMap(({ fact }) => (picked.includes(fact.id) ? [fact] : []))),
                two: true,
              })),
          picked.length === 2
            ? press({
                key: "compare",
                label: "screen.money.compare",
                means: "screen.money.compare-means",
                tone: "primary",
                does: ({ picked: chosen }: Given) => {
                  const [a, b] = chosen(TABLE);
                  if (a !== undefined && b !== undefined) remember({ pair: [a, b] });
                },
              })
            : said("screen.money.compare-two"),
        ],
      },
      empty: said(empty),
    }),
    compared(view, all),
    note("screen.money.tension"),
  );
}
