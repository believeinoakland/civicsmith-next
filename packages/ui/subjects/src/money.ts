// Money trail: the figures one question needs, each with what its source says of it; one figure by itself; and the money
// of somebody or something the record follows.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Ask,
  called,
  heading,
  layout,
  link,
  look,
  moment,
  type RemovedFrom,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  taken,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { chooseWhom, lookForSource, lookForWhom } from "./choosing.ts";
import { asideOn, askAside } from "./money-aside.ts";
import { checksOn } from "./money-checks.ts";
import { figuresOn, type Row } from "./money-figures.ts";
import { bringIn, chooseContract, eventsOf, kindsOf, readFigure, startTrail } from "./money-forms.ts";
import { followed, pictureOn } from "./money-graph.ts";
import {
  askChecks,
  askFact,
  askKnown,
  askListed,
  askListedFact,
  askMoneyOf,
  askReadThere,
  BEGUN,
  type ChecksAt,
  checkKey,
  type FactAsked,
  type FormName,
  hasOthers,
  isDocument,
  isEvent,
  isFigure,
  isReadOnly,
  isTrail,
  type Known,
  latest,
  type Memory,
  type MoneyView,
  opens,
  type Reads,
  type SetRead,
  type WhomKey,
} from "./money-page.ts";
import { tiedTo } from "./money-tying.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  atTimes,
  bundled,
  calculationAt,
  ELSEWHERE,
  exploreFrom,
  gapless,
  inLine,
  isProject,
  kindWord,
  moneyAt,
  note,
  pager,
  placeZone,
  projectAt,
  removedSaid,
  wentIn,
  zoneIn,
} from "./parts.ts";
import { askEventsOf, type EventsRead } from "./timeline-page.ts";

const WHOM: readonly WhomKey[] = ["payer", "payee", "body", "concern", "holder", "contract", "of", "event"];
const TRAILS = 50;
/** The most figures of a trail that are read: each is asked for by itself. */
const IN_TRAIL = 100;

/** The figures of a trail: those an act names, the latest act on each governing; those the assistant proposed; and
 *  those read or brought in here since. */
const figuresIn = ({ acts, proposed }: SetRead["given"], beside: readonly string[]): readonly string[] => [
  ...new Set([...acts, ...proposed, ...beside.map((fact) => ({ fact }))].map(({ fact }) => fact as string)),
];
const askSet = (set: string, beside: readonly string[]): Ask<SetRead> =>
  bundled(look(OPS.readSet, { set, at: null }), (given) => {
    const read = figuresIn(given, beside).slice(0, IN_TRAIL);
    return Object.fromEntries(read.map((fact) => [fact, askListedFact(fact, read)]));
  });

/** What a figure read by itself is as a row. */
const rowOf = ({ given: { fact, adjustments, ...stands }, names, labels, sources }: FactAsked): Row => ({
  fact,
  names,
  adjustments,
  stands,
  ...(labels !== undefined && { labels }),
  ...(sources !== undefined && { sources }),
});
/** The figures of a list as rows, each that other sources state too, or may, as it was read by itself. */
function listed({ given: { given, names }, more }: NonNullable<Reads["facts"]>): readonly Row[] {
  return given.items.map((fact) => {
    const one = more[fact.id];
    if (one?.is === "read") return rowOf(one.value);
    if (!hasOthers(fact)) return { fact, names };
    return { fact, names, stands: one === undefined || one.is === "waiting" ? "waiting" : "unread" };
  });
}

/** The acts of the whole screen, above the table, and the form that stands open. */
function actsOn(
  view: MoneyView,
  given: {
    readonly forms: readonly (readonly [FormName, () => View])[];
    readonly primary: FormName;
  },
): View {
  const open = given.forms.find(([name]) => name === view.memory.form);
  return together(
    layout("acts", ...given.forms.map(([name]) => opens(view, name, FORMS[name], name === given.primary))),
    open === undefined ? null : section(FORMS[open[0]], open[1]()),
  );
}
const FORMS = {
  read: "screen.money.read",
  bring: "screen.money.bring",
  start: "screen.money.start",
  checks: "screen.money.checks",
} as const satisfies Readonly<Record<FormName, string>>;

/** The zone that a period's dates are read in: that of the team's place. */
const zoneOf = ({ readings }: MoneyView): string | null => {
  const zone = zoneIn(atTimes(readings.zone));
  return "zone" in zone ? zone.zone : null;
};

/** A trail, with its figures, as a picture and as a table. */
function trailOn(view: MoneyView, set: string, { given: whole, more }: SetRead): View {
  const { memory, readings: asked } = view;
  const asides = atTimes(asked.proposedAside);
  const apart = new Set<string>(asides?.is === "read" ? asides.value.given.items.map(({ id }) => id) : []);
  // One set aside since the trail was read is told among those set aside alone.
  const given = { ...whole, proposed: whole.proposed.filter(({ proposal }) => !apart.has(proposal)) };
  const ids = figuresIn(given, memory.beside);
  const read = ids.flatMap((id): readonly Row[] => {
    const one = more[id];
    if (one?.is !== "read") return [];
    const proposed = given.proposed.find(({ fact }) => fact === id)?.proposal ?? null;
    return [{ ...rowOf(one.value), act: latest(given.acts, id), proposed }];
  });
  const readings = ids.slice(0, IN_TRAIL).map((id) => more[id]?.is ?? "waiting");
  const included = read.filter(({ act }) => act?.act === "include");
  const readOnly = isReadOnly(view);
  const puttingIn: readonly (readonly [FormName, () => View])[] = [
    [
      "read",
      () =>
        readFigure(
          view,
          zoneOf(view),
          read.map(({ fact }) => fact),
          true,
        ),
    ],
    ["bring", () => bringIn(view, set, new Set(ids))],
  ];
  return together(
    !readOnly || given.focus === null
      ? null
      : layout(
          "note",
          said("screen.money.trail-not-joined"),
          gapless,
          link(projectAt(given.focus), said("screen.money.to-project")),
        ),
    actsOn(view, {
      forms: [
        ...(readOnly ? [] : puttingIn),
        ["start", () => startTrail(view, given.focus)],
        ["checks", () => chooseContract(view)],
      ],
      primary: readOnly ? "start" : "read",
    }),
    pictureOn(view, included),
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    readings.includes("waiting") ? note("screen.money.reading") : null,
    readings.some((is) => is === "refused" || is === "unreached") ? note("screen.money.some-unread") : null,
    ids.length > IN_TRAIL ? note("screen.money.trail-cut") : null,
    figuresOn(view, set, read, "screen.money.trail-empty", given.removed),
    asideOn(view, given.acts),
  );
}

/** One figure by itself, or the figures of somebody or something: the same table, with no trail to put them in. */
const figures = (
  view: MoneyView,
  all: readonly Row[],
  picture: readonly Known[],
  removed: readonly RemovedFrom[] = [],
): View =>
  together(
    actsOn(view, {
      forms: [
        [
          "read",
          () =>
            readFigure(
              view,
              zoneOf(view),
              all.map(({ fact }) => fact),
              false,
            ),
        ],
        ["start", () => startTrail(view, null)],
        ["checks", () => chooseContract(view)],
      ],
      primary: "read",
    }),
    pictureOn(view, picture),
    figuresOn(view, null, all, "screen.money.none", removed),
  );

/** The trails begun in a project or in none, or the figures counted toward a contract, as rows that lead to each. */
const setsOn = (
  view: MoneyView,
  none: "screen.money.no-trails" | "screen.money.no-trails-apart" | "screen.money.no-attributions",
): View =>
  state(
    atTimes(view.readings.sets) ?? { is: "waiting" },
    ({ items, next }) =>
      together(
        layout(
          "sheet",
          ...items.map(({ id, label, by, at, included, purpose, removed }) =>
            row({
              key: id,
              mark: withIcon("money"),
              words: strong(link(moneyAt(id), written(label))),
              end: said(codeWord("money", purpose)),
              beneath: [
                said({ key: "screen.money.count", values: { count: included.length } }),
                together(said({ key: "screen.money.started-by", values: { member: by } }), gapless, moment(at)),
                removedSaid(removed, view.liking.language),
              ],
            }),
          ),
        ),
        pager("sets", view.memory.turnedSets, next, (turnedSets) => view.remember({ turnedSets })),
      ),
    { none: ({ items }) => items.length === 0 && view.memory.turnedSets.length === 0, empty: note(none) },
  );

/** Where nothing is named: beginning a trail, and looking up the money of somebody or something. */
function begin(view: MoneyView, project: string | null): View {
  const { memory, remember, readings, go } = view;
  return together(
    heading("screen.money.purpose", "screen.money.title", said("screen.money.says")),
    project === null
      ? section("screen.money.trails-apart", setsOn(view, "screen.money.no-trails-apart"))
      : section("screen.money.trails", setsOn(view, "screen.money.no-trails")),
    section("screen.money.start", startTrail(view, project)),
    section(
      "screen.money.look",
      chooseWhom({
        key: "whom-holder",
        label: "screen.money.look-whom",
        help: "screen.money.look-help",
        stands: memory.whom.holder,
        change: (stands) => {
          remember({ whom: { ...memory.whom, holder: stands } });
          if (stands.chosen !== null) go(moneyAt(stands.chosen.id));
        },
        found: atTimes(readings["whom-holder"]),
        kinds: null,
        but: null,
      }),
    ),
  );
}

/** Of somebody or something: what it is, what the record holds of its money, and, of a contract, its amounts compared. */
function moneyOn(view: MoneyView, id: string): View {
  const { readings, memory, remember } = view;
  const entity = atTimes(readings.entity);
  const known = entity?.is === "read" ? entity.value : null;
  const fund = atTimes(readings.fund);
  const isContract = known?.kind === "contract";
  return together(
    heading(
      "screen.money.purpose",
      known === null ? "screen.money.title" : { thing: called(known.label), card: [kindWord(known.kind)] },
      known === null
        ? null
        : inLine(
            said("screen.money.of-this"),
            kindWord(known.kind),
            known.kind !== "fund"
              ? null
              : fund?.is === "read"
                ? said(codeWord("money", fund.value.type))
                : fund?.is === "refused" && fund.refusal.code === "fund_type_absent"
                  ? said("screen.money.fund-type-none")
                  : null,
          ),
    ),
    entity !== undefined && entity.is !== "read"
      ? state(entity, () => null)
      : together(
          wentIn(fund, ({ removed }) => removed, view.liking.language),
          isContract
            ? section("screen.money.checks", checksOn(view, { contract: id, at: "page" }, atTimes(readings.checks)))
            : null,
          isContract ? section("screen.money.attributions", setsOn(view, "screen.money.no-attributions")) : null,
          state(atTimes(readings.facts) ?? { is: "waiting" }, (facts) => {
            const all = listed(facts);
            return together(
              figures(view, all, all, facts.given.given.removed),
              pager("figures", memory.turned, facts.given.given.next, (turned) => remember({ turned })),
            );
          }),
          waysOn(id),
        ),
  );
}

/** How many figures were included in a trail, and how many of these were withdrawn since, where each was read: the picture
 *  leaves those out. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
function countSaid({ given: { included }, more }: SetRead): View {
  const read = included.flatMap(({ fact }) => {
    const one = more[fact];
    return one?.is === "read" ? [one.value.given.fact] : [];
  });
  const withdrawn = read.filter((fact) => fact.withdrawn !== null).length;
  return read.length < included.length || withdrawn === 0
    ? said({ key: "screen.money.count", values: { count: included.length } })
    : said({ key: "screen.money.count-withdrawn", values: { count: included.length, withdrawn } });
}

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
const waysOn = (id: string | null): ViewPart =>
  layout(
    "links",
    link("/app/find", withIcon("search", said("screen.money.search"))),
    id === null ? null : link(exploreFrom(id), withIcon("connection", said("screen.subject.connections-to"))),
    link(ELSEWHERE.registers, withIcon("search", said("screen.people.registers"))),
  );

// canon:ctghwy — Money trail
export const moneyTrail: Screen<Reads, Memory> = {
  id: "money",
  at: AT.money,
  frame: "working",
  title: "screen.money.title",
  place: "projects",
  opens: ["money", "money_set"],
  memory: BEGUN,
  asks: ({ subject }, memory, _me, _beside, now) => {
    const {
      form,
      whom,
      source,
      settledBy,
      counts,
      naming,
      chain,
      pair,
      trail,
      turned,
      turnedSets,
      turnedBrought,
      beside,
    } = memory;
    const contract = form === "checks" ? (whom.contract.chosen?.id ?? null) : null;
    const events = [
      ...new Set([...(form === "read" && memory.phase === "actual" ? eventsOf(memory) : []), ...tiedTo(memory)]),
    ];
    const readIn = form === "bring" ? (memory.broughtFrom.chosen?.passage.document ?? null) : null;
    const isOf = subject !== null && !isTrail(subject) && !isFigure(subject) && !isProject(subject);
    return {
      ...(subject !== null &&
        isTrail(subject) && {
          set: askSet(subject, beside),
          proposedAside: askAside(subject, memory.turnedAside),
        }),
      ...(subject !== null && (isTrail(subject) || isProject(subject)) && { projects: look(OPS.ownProjects, {}) }),
      ...(subject !== null && isFigure(subject) && { fact: askFact(subject) }),
      ...(isOf && {
        entity: look(OPS.readEntity, { entity: subject }),
        facts: askListed(subject, after(turned)),
        fund: look(OPS.fundTypeOf, { fund: subject }),
      }),
      ...((subject === null || isOf || isProject(subject)) && {
        sets: look(OPS.setsOf, {
          concerns: isOf ? subject : null,
          focus: isOf ? null : subject,
          purpose: isOf ? "attribution" : "trail",
          after: after(turnedSets),
          limit: TRAILS,
        }),
      }),
      ...(isOf && { checks: askChecks(subject, null) }),
      ...(contract !== null && { chosenChecks: askChecks(contract, null) }),
      ...Object.fromEntries(
        Object.entries(counts).flatMap(([key, chosen]) => {
          const asked = (at: ChecksAt, of: string | null) =>
            of !== null && key.startsWith(checkKey(at, of, "")) ? [[`counts-${key}`, askChecks(of, chosen)]] : [];
          return [...asked("page", isOf ? subject : null), ...asked("form", contract)];
        }),
      ),
      ...(chain !== "" && {
        chain: bundled(look(OPS.authorityChain, { fact: chain }), ({ chains }) =>
          Object.fromEntries(
            [
              ...new Set(
                chains.flatMap(({ event, hops }) => [
                  event,
                  ...hops.flatMap(({ from, to, cites }) => [from, to, ...cites]),
                ]),
              ),
            ].flatMap((id): readonly (readonly [string, Ask<EventsRead | HeldDocument>])[] =>
              isEvent(id)
                ? [[id, askEventsOf(id)]]
                : isDocument(id)
                  ? [[id, look(OPS.heldDocument, { document: id })]]
                  : [],
            ),
          ),
        ),
      }),
      ...(pair !== null && {
        pair: look(OPS.reconcile, { a: pair[0], b: pair[1] }),
        ...Object.fromEntries(pair.map((id) => [`compared-${id}`, askKnown(id)])),
      }),
      ...(form === "bring" &&
        whom.of.chosen !== null && { brought: askMoneyOf(whom.of.chosen.id, after(turnedBrought)) }),
      ...(readIn !== null && {
        "read-there": askReadThere(readIn, after(memory.turnedRead)),
        "read-there-went": taken(look(OPS.factsRemoved, { document: readIn }), ({ removed }) => removed),
      }),
      ...(memory.broughtFrom.words !== "" &&
        memory.broughtFrom.chosen === null && { "bring-source": lookForSource(memory.broughtFrom.words) }),
      ...(form === "read" && { zone: placeZone(now) }),
      ...((naming?.unit === "fiscal_year" ||
        Object.values(counts).some(
          ({ resolution }) => resolution?.by === "asked" && resolution.over?.unit === "fiscal_year",
        )) && {
        "team-year": look(OPS.teamFiscalYear, {}),
      }),
      ...Object.fromEntries(events.map((id) => [`events-${id}`, askEventsOf(id)])),
      ...(source.words !== "" && source.chosen === null && { source: lookForSource(source.words) }),
      ...(settledBy.words !== "" && settledBy.chosen === null && { "settled-by": lookForSource(settledBy.words) }),
      ...Object.fromEntries(
        WHOM.flatMap((key) =>
          whom[key].words === "" || whom[key].chosen !== null
            ? []
            : [[`whom-${key}`, lookForWhom(whom[key].words, kindsOf(key), now)]],
        ),
      ),
      ...Object.fromEntries(followed(trail).map((key) => [`flow-${key}`, askMoneyOf(key)])),
    } as ReturnType<Screen<Reads, Memory>["asks"]>;
  },
  named: ({ readings }) => {
    const set = atTimes(readings.set);
    const entity = atTimes(readings.entity);
    return set?.is === "read"
      ? called(set.value.given.label)
      : entity?.is === "read"
        ? called(entity.value.label)
        : null;
  },
  draw: (view) => {
    const id = view.address.subject;
    const { readings } = view;
    if (id === null || isProject(id)) return begin(view, id);
    if (isTrail(id)) {
      const set = atTimes(readings.set) ?? { is: "waiting" };
      const given = set.is === "read" ? set.value.given : null;
      return together(
        heading(
          "screen.money.purpose",
          given === null
            ? "screen.money.title"
            : { thing: called(given.label), card: [said(codeWord("money", given.purpose))] },
          given === null || set.is !== "read"
            ? null
            : inLine(
                said(codeWord("money", given.purpose)),
                countSaid(set.value),
                said({ key: "screen.money.started-by", values: { member: given.by } }),
                given.reason === null ? null : written(given.reason),
              ),
        ),
        state(set, (value) => trailOn(view, id, value)),
        // canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
        layout("links", link(calculationAt(id), withIcon("finding", said("screen.money.total")))),
        waysOn(null),
      );
    }
    if (isFigure(id)) {
      const fact = atTimes(readings.fact) ?? { is: "waiting" };
      return together(
        heading("screen.money.purpose", "screen.money.one-figure", said("screen.money.one-says")),
        state(fact, (value) => figures(view, [rowOf(value)], [{ fact: value.given.fact, names: value.names }])),
        waysOn(null),
      );
    }
    return moneyOn(view, id);
  },
};
