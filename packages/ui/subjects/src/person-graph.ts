// What the record joins to somebody or something, as a picture two steps out from whatever is its center.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { Capacity, LineKind } from "@civicsmith/substrate-organisations";
import type { Walked } from "@civicsmith/substrate-traverse";
import {
  type Ask,
  type Connection,
  called,
  type GraphThing,
  graph,
  layout,
  link,
  look,
  type Reading,
  said,
  section,
  state,
  taken,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { doubtsOf, type FactLabels } from "./money-page.ts";
import { OPS } from "./ops.ts";
import {
  dateShown,
  exploreFrom,
  type Ids,
  inLine,
  kindWord,
  moneyAt,
  type Named,
  type Names,
  namedWith,
  note,
  only,
  UNTOLD,
  wentIn,
  wordFor,
} from "./parts.ts";
import { whenIt } from "./person-events.ts";
import type { Memory, Part } from "./person-page.ts";
import { askStated, documentsOf, type Hop, joined, type Stated, statedIds, type Told } from "./person-stated.ts";

/** How far a picture reaches. */
const STEPS = 2;
/** The most things in one picture, those joined to its center by the fewest steps first. */
const THINGS = 40;

/** The steps a picture shows, each once, with as many things as it may hold. */
function stepsShown(center: string, { paths }: Walked): { readonly steps: readonly Hop[]; readonly cut: boolean } {
  const things = new Set([center]);
  const steps = new Map<string, Hop>();
  let cut = false;
  for (const { hops } of paths)
    for (const hop of hops) {
      const adds = [hop.leaves, hop.reaches].filter((one) => !things.has(one));
      if (things.size + adds.length > THINGS) {
        cut = true;
        break;
      }
      for (const one of adds) things.add(one);
      steps.set(`${hop.owner} ${hop.id} ${[hop.leaves, hop.reaches].toSorted().join(" ")}`, hop);
    }
  return { steps: [...steps.values()], cut };
}

/** The ids of what the record holds begin with their kind: a document's, a happening's, and an entity's. */
const isDocument = (id: string): boolean => id.startsWith("INFO-");
const isEvent = (id: string): boolean => id.startsWith("EVT-");
const isEntity = (id: string): boolean => id.startsWith("ENT-");
/** What is of another kind is named by that kind, by what its id begins with. */
const OTHERS: Readonly<Record<string, readonly [WordKey, GraphThing["is"]]>> = {
  MNY: ["screen.explore.a-payment", "payment"],
  DUT: ["screen.explore.a-duty", "other"],
  STD: ["screen.explore.a-rule", "document"],
  THEME: ["screen.person.graph-theme", "other"],
};
export const centerOf = ({ trail }: Memory, entity: string): string => trail.at(-1) ?? entity;

/** Asks what is joined to the center as things stand, and what each of it is called, the trail's things among it. */
export type GraphRead = Named<Walked> & {
  /** What each figure of money that a step is of is called, and the passages attached to what was declared, where there
   *  is any of either; and where nothing is joined, whether money is recorded on the center all the same. */
  readonly beside?: readonly Reading<Beside>[];
};
type Beside = { readonly labels: FactLabels } | { readonly stated: Stated } | { readonly moneyOn: boolean };
export function askGraph(entity: string, memory: Memory, now: () => number): Ask<GraphRead> {
  const center = centerOf(memory, entity);
  return namedWith(
    // The moment is the hour begun, so that drawing the screen again asks nothing new.
    look(OPS.explore, { from: center, to: null, kinds: null, at: hourBegun(now()), depth: STEPS }),
    (walked): Ids => {
      const all = [
        entity,
        ...memory.trail,
        ...stepsShown(center, walked).steps.flatMap(({ leaves, reaches }) => [leaves, reaches]),
      ];
      return { entities: all.filter(isEntity), documents: all.filter(isDocument), events: all.filter(isEvent) };
    },
    (walked): readonly Ask<Beside>[] => {
      const { steps, cut } = stepsShown(center, walked);
      if (steps.length === 0)
        return !isEntity(center) || isMissed(center, walked, cut)
          ? []
          : [taken(askMoneyOn(center), (moneyOn) => ({ moneyOn }))];
      const [money, declared] = [steps.filter(isMoney).map(({ id }) => id as string), statedIds(steps)];
      return [
        ...(money.length === 0
          ? []
          : [taken(look(OPS.factLabelsOf, { ids: [...new Set(money)] }), (labels): Beside => ({ labels }))]),
        ...(declared.length === 0 ? [] : [taken(askStated(declared), (stated): Beside => ({ stated }))]),
      ];
    },
  );
}
/** Whether money is recorded that somebody paid or received, or that is about them. Money is walked from who paid to who
 *  was paid alone, so that what a figure is about, a contract above all, is joined to nothing by it. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const askMoneyOn = (entity: string): Ask<boolean> =>
  taken(
    look(OPS.moneyOf, { entity, period: null, kinds: null, phases: null, withdrawn: false, after: null, limit: 1 }),
    ({ items }) => items.length > 0,
  );
/** Whether the walk may have left something out: a center too common to walk, or a look that was cut, says nothing of
 *  what is there. */
const isMissed = (center: string, { truncated, hubs }: Walked, cut: boolean): boolean =>
  cut || truncated !== null || hubs.some(({ node }) => node === center);
const HOUR = 60 * 60 * 1_000;
const hourBegun = (now: number): string => new Date(now - (now % HOUR)).toISOString();

const KINDS: Readonly<Record<EntityKind, GraphThing["is"]>> = {
  person: "person",
  office: "office",
  institution: "organization",
  body: "organization",
  movement: "organization",
  fund: "fund",
  source: "document",
  ordinance: "document",
  contract: "document",
  proceeding: "other",
  parcel: "other",
};

/** What a thing is called and is. What wasn't read, or isn't the member's to see, is said to be that, and only what the
 *  record holds no name for is said to have none. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function thingAt(names: Names, id: string, stopped: boolean): GraphThing {
  const drawn = (name: GraphThing["name"], is: GraphThing["is"], card: GraphThing["card"] = []): GraphThing => ({
    key: id,
    name,
    is,
    card,
    stopped,
  });
  if (isDocument(id)) {
    const held = names.document(id);
    if (typeof held === "string")
      return drawn({ key: held === "unseen" ? "screen.subject.document-unseen" : UNTOLD[held] }, "document");
    return drawn(held.name ?? held.address ?? { key: "screen.subject.document-no-name" }, "document", [
      said("screen.subject.document-card"),
    ]);
  }
  if (isEvent(id)) {
    const event = names.event(id);
    if (typeof event === "string")
      return drawn({ key: event === "unseen" ? "screen.explore.an-event" : UNTOLD[event] }, "event");
    // An event goes by its kind; its card says when it was.
    return drawn({ key: codeWord("time", event.kind) }, "event", [whenIt(event)]);
  }
  if (isEntity(id)) {
    const known = names.entity(id);
    if (typeof known === "string") return drawn({ key: UNTOLD[known] }, "other");
    return known === null ? drawn(null, "other") : drawn(known.label, KINDS[known.kind], [kindWord(known.kind)]);
  }
  const [word, is] = OTHERS[id.slice(0, id.indexOf("-"))] ?? (["screen.shell.graph-other", "other"] as const);
  return drawn({ key: word }, is);
}

const OWNER = "@civicsmith/";
const isMoney = ({ owner }: Hop): boolean => owner === `${OWNER}substrate-money`;
/** What stands on a step of money: its amount, how far it had gone and its period; for it may only have been planned or
 *  committed, which is never told as paid. Where that isn't read it is a figure of money, and that is said. */
// canon:dpybr6 — Read just the figures you need, each with its stage and period
function moneySaid(id: string, labels: Reading<FactLabels>): View {
  const label = labels.is === "read" ? (labels.value.find((one) => one.id === id)?.label ?? null) : null;
  if (label === null)
    return inLine(
      said("screen.explore.step-paid"),
      said(labels.is === "waiting" ? "screen.shell.loading" : "screen.person.graph-stage-unread"),
    );
  const { figure, stage, phase, period } = label;
  const dates = period.period?.value ?? null;
  return inLine(
    called(figure),
    said(codeWord("money", stage ?? phase)),
    period.fiscal != null ? called(period.fiscal.label) : dates === null ? null : dateShown(dates),
  );
}
/** The lines that say that somebody holds or held an office, a post or a membership. */
const POSITIONS: ReadonlySet<string> = new Set([
  "holds",
  "post_in",
  "seat_on",
  "belongs_to",
] satisfies readonly LineKind[]);
const OWED: Readonly<Record<string, WordKey>> = {
  owes: "screen.explore.step-owes",
  owed_to: "screen.explore.step-owed-to",
  holds_power: "screen.explore.step-power",
  met_by: "screen.explore.step-met-by",
  used_in: "screen.explore.step-used-in",
};
/** A step as it is drawn: the kind of its line, its word, and what more its card says. */
type Drawn = { readonly kind: Connection["kind"]; readonly word: WordKey; readonly more?: WordKey | null };
/** How a step is drawn. A line's kind carries its family before it, and a post its capacity after it. What none of the
 *  kit's kinds is true of is drawn as another step, with its own word. */
function drawnAs({ hop: { owner, kind, presented }, states, untold }: Told): Drawn {
  const name = kind.slice(kind.indexOf("_") + 1);
  const word = (vocabulary: string, code: string): WordKey => wordFor(vocabulary, code) ?? "screen.explore.step-other";
  // What a passage states that was declared, by the kind declared, whichever of the two the walk gave.
  if (states?.kind) return { kind: "source", word: word("entities", states.kind) };
  const drawn = ((): Drawn => {
    switch (owner.slice(OWNER.length)) {
      case "substrate-organisations":
        if (name.startsWith("holds_"))
          return {
            kind: "position",
            word: codeWord("organisations", "holds" satisfies LineKind),
            more: codeWord("organisations", name.slice("holds_".length) as Capacity),
          };
        return { kind: POSITIONS.has(name) ? "position" : "other", word: word("organisations", name) };
      case "substrate-people":
        return { kind: "same", word: word("people", name) };
      case "substrate-entities":
        // The one kind of these that isn't declared: a document names somebody.
        return kind === "resolves_to"
          ? { kind: "mention", word: "screen.person.graph-names" }
          : { kind: "lead", word: word("entities", kind) };
      case "substrate-ties":
        return {
          kind: kind === "step_source" ? "source" : kind === "mentioned_together" ? "mention" : "other",
          word: word("ties", kind),
        };
      case "substrate-calendar":
        // Its one kind.
        return { kind: "other", word: "screen.explore.step-stage" };
      case "substrate-time": {
        if (kind === "event_concerns") return { kind: "other", word: "screen.explore.step-concerns" };
        const role = wordFor("time.role", name);
        return role === null
          ? { kind: "other", word: word("time", name) }
          : { kind: "part", word: "screen.explore.kind-took-part", more: role };
      }
      case "substrate-money":
        return { kind: "money", word: "screen.explore.step-paid" };
      default:
        return { kind: "other", word: OWED[kind] ?? "screen.explore.step-other" };
    }
  })();
  // Of what was declared it isn't known, until that is read, whether anything shows it.
  return presented.presented === "graded" ? drawn : { ...drawn, kind: untold === undefined ? "lead" : "other" };
}

function connection(told: Told, labels: Reading<FactLabels>): Connection {
  const { hop, states, untold, alone } = told;
  const { kind, word, more = null } = drawnAs(told);
  const source = states?.sources[0];
  const cites = states === undefined ? hop.cites : documentsOf(states);
  const [from, to] = hop.forward ? [hop.leaves, hop.reaches] : [hop.reaches, hop.leaves];
  const { presented } = hop;
  return {
    key: `${hop.owner} ${hop.id} ${from} ${to}`,
    from,
    to,
    kind,
    word: isMoney(hop) ? moneySaid(hop.id, labels) : said(word),
    // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
    // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
    grade:
      source !== undefined
        ? source.grade.letter
        : presented.presented === "graded"
          ? presented.grade.letter
          : presented.presented === "declared"
            ? presented.letter
            : null,
    card: [
      ...(isMoney(hop) && labels.is === "read"
        ? doubtsOf(labels.value.find((one) => one.id === hop.id)?.label ?? {})
        : []),
      more === null ? null : said(more),
      source === undefined ? null : said("screen.explore.stated"),
      alone ? said("screen.explore.stated-alone") : null,
      presented.presented === "declared" && source === undefined
        ? untold === undefined
          ? said("screen.explore.declared-means")
          : untold === "waiting"
            ? said("screen.shell.loading")
            : undetermined(said("screen.explore.stated-unread"))
        : null,
      presented.presented === "hunch" ? said("screen.explore.hunch-means") : null,
      cites.length === 0 ? null : said({ key: "screen.person.graph-cites", values: { count: cites.length } }),
      states?.more ? said("screen.explore.stated-more") : null,
      // What somebody declared is of no date, so that none of its passages is.
      hop.undetermined && states === undefined ? said("screen.person.graph-undated") : null,
    ].filter((one) => one !== null),
  };
}

/** That nothing is joined to whom the page is about; or that only money is recorded on them, with the way to it. */
function noneOn(entity: string, asked: Reading<Beside> | undefined): View {
  if (asked === undefined) return note("screen.person.connections-none");
  if (asked.is === "waiting") return note("screen.shell.loading");
  if (asked.is !== "read") return note("screen.person.connections-money-unread");
  return "moneyOn" in asked.value && asked.value.moneyOn
    ? together(
        note("screen.person.connections-money"),
        layout("links", link(moneyAt(entity), withIcon("money", said("screen.subject.money-of")))),
      )
    : note("screen.person.connections-none");
}

/** The picture, and the way to look further. */
// canon:27322k — Person
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:mvv67h — No measure of how connected a person is, and no network measure across mixed kinds of link
export function connectionsOn({ entity, more, view: { memory, remember, liking } }: Part): View {
  const center = centerOf(memory, entity.id);
  return section(
    "screen.person.connections",
    together(
      wentIn(more.graph, ({ given }) => given.removed, liking.language),
      state(more.graph, ({ given, names, beside = [] }) => {
        const { steps, cut } = stepsShown(center, given);
        // In the order asked: the figures first, where there are any.
        const [money, declared] = steps.some(isMoney) ? beside : [undefined, beside[0]];
        const labels = only(money, (one) => ("labels" in one ? one.labels : null));
        const stated = only(declared, (one) => ("stated" in one ? one.stated : null));
        const missed = isMissed(center, given, cut);
        if (steps.length === 0 && memory.trail.length === 0)
          return missed ? note("screen.person.connections-cut") : noneOn(entity.id, beside[0]);
        const stopped = new Set<string>([...given.atDepth, ...given.hubs.map(({ node }) => node)]);
        const things = new Set([
          center,
          entity.id,
          ...memory.trail,
          ...steps.flatMap(({ leaves, reaches }) => [leaves, reaches]),
        ]);
        return together(
          graph({
            trail: memory.trail.length === 0 ? [entity.id] : (memory.trail as [string, ...string[]]),
            things: [...things].map((id) => thingAt(names, id, stopped.has(id))),
            steps: joined(steps, stated).map((told) => connection(told, labels)),
            choose: (trail) => remember({ trail }),
          }),
          missed ? note("screen.person.graph-cut") : null,
        );
      }),
      layout("acts", link(exploreFrom(center), said("screen.explore.title"), { as: "button" })),
    ),
    { means: "screen.explore.graph-means" },
  );
}
