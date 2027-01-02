// What Explore connections reads and remembers: the walks it asks for, and what the things they pass are called.

import { foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import { askChosen, type Chosen as ChosenRead } from "@civicsmith/ui-apart";
import {
  type Address,
  type Ask,
  called,
  each,
  type GraphThing,
  look,
  type Phrase,
  type Reading,
  type ScreenDesk,
  type ScreenView,
  said,
  taken,
  thing,
  type View,
} from "@civicsmith/ui-shell";
import { type Chosen, type Looking, lookedFor } from "./choosing.ts";
import { type Stated, statedAsks } from "./explore-joined.ts";
import { type Group, isSum, kindsOf, type Path, type Step, type Walked } from "./explore-kinds.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, isDocument, isQuestion, namedAs } from "./parts.ts";

/** Something a chain passes: its name, `null` where the record holds none; and what it is. */
export type Passed = {
  readonly id: string;
  readonly name: string | null;
  readonly is: GraphThing["is"];
  readonly person: boolean;
  readonly says: Phrase;
  /** Whether the record has nothing by this id that the caller may see, which is all it says of something hidden. */
  readonly absent?: true;
};
/** What each figure of money that a chain passes is called: its amount, how far it had gone and its period. */
export type Sums = { readonly sums: Answer<"factLabelsOf"> };
/** Whether money is recorded that somebody paid or received, or that is about them. */
type MoneyOn = { readonly moneyOn: boolean };
/** A walk, the sources of its declared steps (`joinedWalk`), and what the things it passes are called; and of one from
 *  which money is followed and nothing was found, whether any is recorded there all the same. */
export type Named<T> = {
  readonly given: T;
  readonly each: readonly Reading<readonly Passed[] | Stated | MoneyOn | Sums>[];
};

export type Reads = {
  /** What the start is called. */
  readonly start: readonly Passed[];
  /** What is joined to the center, two steps out at first; and every chain between the two ends. */
  readonly around: Named<Walked>;
  readonly between: Named<Walked>;
  /** Shorter paths between the ends of a chain the member built. */
  readonly shorter: Named<Walked>;
  /** The sources of the declared steps of that chain. */
  readonly stated: Stated;
  /** The figures of money in it. */
  readonly sums: Sums;
  readonly looked: Answer<"search">;
  readonly checked: Answer<"verifyChain">;
  /** The documents the steps of the chain that is opened cite. */
  readonly cited: { readonly given: unknown; readonly each: readonly Reading<HeldDocument>[] };
  /** What tells each end of the chain that a question is asked from, where it is a subject, from another of its name. */
  readonly apartFrom?: ChosenRead;
  readonly apartTo?: ChosenRead;
};

/** What a member set before a press of Explore. */
export type Settings = {
  readonly kinds: readonly string[];
  readonly on: string | null;
  readonly depth: number | null;
};
/** A chain something is opened for, and where on the screen it stands, since one chain may stand there twice. */
export type OpenedChain = { readonly at: string; readonly path: Path };
export type Memory = {
  /** The day it was in the team's zone as the screen was opened, `null` until that is known. */
  readonly today: string | null;
  readonly from: Chosen | null;
  readonly to: Chosen | null;
  readonly looking: Looking;
  /** The preset whose kinds stand ticked to begin with. */
  readonly preset: Group | null;
  readonly settings: Settings;
  /** The centers one after another, `[]` for the start alone; the steps that led from each to the next; and what each
   *  is called. */
  readonly trail: readonly string[];
  readonly steps: Readonly<Record<string, readonly Step[]>>;
  readonly kept: readonly Passed[];
  /** The chain that is checked, the one whose sources are shown, the one a source is attached to, and the passage. */
  readonly checking: OpenedChain | null;
  readonly opened: OpenedChain | null;
  readonly sourcing: string | null;
  readonly passage: Chosen | null;
  readonly attached: boolean;
  readonly keepMine: boolean;
  /** The chain a question is asked from, and the question once it is asked. */
  readonly asking: OpenedChain | null;
  readonly question: string | null;
};
export const BEGINS: Memory = {
  today: null,
  from: null,
  to: null,
  looking: null,
  preset: null,
  settings: { kinds: [], on: null, depth: null },
  trail: [],
  steps: {},
  kept: [],
  checking: null,
  opened: null,
  sourcing: null,
  passage: null,
  attached: false,
  keepMine: false,
  asking: null,
  question: null,
};
/** What goes with another start, end or setting. */
export const WALKED_ANEW = {
  trail: [],
  steps: {},
  checking: null,
  opened: null,
  sourcing: null,
  passage: null,
  attached: false,
  keepMine: false,
  asking: null,
} as const satisfies Partial<Memory>;

export type ExploreView = ScreenView<Reads, Memory>;

/** Where the member starts from: what they chose here, else what the screen was opened with. */
export const startOf = ({ subject }: Address, { from }: Memory): string | null => from?.id ?? subject;
export const trailOf = (address: Address, memory: Memory): readonly string[] => {
  const start = startOf(address, memory);
  return start === null ? [] : memory.trail.length === 0 ? [start] : memory.trail;
};

/** How far a walk goes where the member doesn't say: from one thing, and between two. */
export const FROM_ONE = 2;
export const BETWEEN = 8;
export const FARTHEST = 10;

/** The day the chains must hold on, as a moment of it: the one the member gave, else today where the team is. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
export const dayOf = ({ settings, today }: Pick<Memory, "settings" | "today">, now: () => number): string =>
  settings.on ?? today ?? dayIn("UTC", now());
/** The local day of a moment in a zone, `YYYY-MM-DD`. */
function dayIn(zone: string, at: number): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const of = (type: Intl.DateTimeFormatPartTypes): string => parts.find((part) => part.type === type)?.value ?? "";
  return `${of("year")}-${of("month")}-${of("day")}`;
}
/** Learns which day it is where the team is, once; in UTC where the team has stated no zone, or that can't be read, as
 *  everything the shell shows is then. */
export function begins({ ask, remember, now }: ScreenDesk<Memory>): () => void {
  let left = false;
  void ask(look(OPS.teamZone, {})).then((zone) => {
    if (!left) remember({ today: dayIn((zone.is === "read" ? zone.value.zone : null) ?? "UTC", now()) });
  });
  return () => {
    left = true;
  };
}

const IS: Readonly<Record<string, GraphThing["is"]>> = {
  person: "person",
  office: "office",
  fund: "fund",
  body: "organization",
  institution: "organization",
  source: "organization",
  movement: "organization",
  ordinance: "document",
  contract: "document",
  proceeding: "event",
};
/** What something with no name in the registry is, by the kind of its id. */
function byItsId(id: string): Omit<Passed, "id" | "name" | "person"> {
  if (isDocument(id)) return { is: "document", says: "screen.explore.a-document" };
  if (id.startsWith("EVT-")) return { is: "event", says: "screen.explore.an-event" };
  if (id.startsWith("MNY-")) return { is: "payment", says: "screen.explore.a-payment" };
  if (id.startsWith("STD-")) return { is: "document", says: "screen.explore.a-rule" };
  if (id.startsWith("DUT-")) return { is: "document", says: "screen.explore.a-duty" };
  if (isQuestion(id)) return { is: "unstated", says: "screen.find.kind-question" };
  return { is: "unstated", says: "screen.explore.not-named" };
}
export const unnamed = (id: string): Passed => ({ id, name: null, person: false, ...byItsId(id) });

/** The most things asked for one by one to say what they are called. */
const ONE_BY_ONE = 60;
/** What things are called: those of the registry in one ask, a document and an event by its own. */
export function namesOf(ids: readonly string[]): readonly Ask<readonly Passed[]>[] {
  const all = [...new Set(ids)];
  const registry = all.filter((id) => id.startsWith("ENT-")).slice(0, 500);
  return [
    ...(registry.length === 0
      ? []
      : [
          taken(look(OPS.labelsOf, { ids: registry }), (labels) =>
            labels.map(({ id, label, kind }) => ({
              id,
              name: label,
              is: (kind === null ? undefined : IS[kind]) ?? "unstated",
              person: kind === "person",
              says: label === null ? ("screen.explore.not-named" as const) : ("screen.find.kind-subject" as const),
              ...(label === null && kind === null && { absent: true as const }),
            })),
          ),
        ]),
    ...all
      .filter((id) => isDocument(id) || id.startsWith("EVT-"))
      .slice(0, ONE_BY_ONE)
      .map((id) =>
        isDocument(id)
          ? taken(look(OPS.heldDocument, { document: id }), (held) => [{ ...unnamed(id), name: namedAs(held) || null }])
          : taken(look(OPS.readEvent, { event: id }), ({ kind }) => [
              {
                ...unnamed(id),
                says: foreignCodeWord("@civicsmith/substrate-time" as never, kind) ?? byItsId(id).says,
              },
            ]),
      ),
  ];
}

/** Money is walked from who paid to who was paid alone, so that what a figure is about, a contract above all, is joined
 *  to nothing by it. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const askMoneyOn = (entity: string): Ask<MoneyOn> =>
  taken(
    look(OPS.moneyOf, { entity, period: null, kinds: null, phases: null, withdrawn: false, after: null, limit: 1 }),
    ({ items }) => ({ moneyOn: items.length > 0 }),
  );
/** What came of that, `null` where it wasn't asked. */
export const moneyOnIn = (all: Named<Walked>["each"]): Reading<boolean> | null => {
  const [one] = all;
  if (one === undefined || one.is !== "read") return one ?? null;
  return "moneyOn" in one.value ? { is: "read", value: one.value.moneyOn } : null;
};

/** The most figures asked about at once. */
const SUMS = 500;
/** Asks what the figures of money are called that steps are of, none where no step is of one. */
// canon:dpybr6 — Read just the figures you need, each with its stage and period
const sumAsks = (steps: readonly Step[]): readonly Ask<Sums>[] => {
  const ids = [...new Set(steps.filter(isSum).map(({ id }) => asText(id)))];
  return Array.from({ length: Math.ceil(ids.length / SUMS) }, (_, at) =>
    taken(look(OPS.factLabelsOf, { ids: ids.slice(at * SUMS, (at + 1) * SUMS) }), (sums) => ({ sums })),
  );
};

/** The sources of a walk's declared steps, and then everything it names, with what it is called. `money` is whom the
 *  walk goes from, where money is among what is followed. */
const naming = (walk: Ask<Walked>, money: string | null = null): Ask<Named<Walked>> =>
  each<Walked, readonly Passed[] | Stated | MoneyOn | Sums>(walk, ({ paths, hubs, truncated }) => {
    if (money !== null && paths.length + hubs.length === 0 && truncated === null) return [askMoneyOn(money)];
    const hops = paths.flatMap((path) => path.hops);
    return [
      ...statedAsks(hops),
      ...sumAsks(hops),
      ...namesOf([
        ...hops.flatMap(({ leaves, reaches }) => [asText(leaves), asText(reaches)]),
        ...hubs.map(({ node }) => asText(node)),
      ]),
    ];
  });

/** The chain a member built by going from one center to the next. */
export const builtOf = (address: Address, memory: Memory): readonly Step[] =>
  trailOf(address, memory)
    .slice(1)
    .flatMap((key) => memory.steps[key] ?? []);

/** One step of a chain, as it is checked: derived again by its owner, or cited. */
const checkedAs = ({ hops }: Path): readonly unknown[] =>
  hops.map(({ derivation, id, kind, owner, leaves, reaches, forward }) =>
    derivation === null
      ? { derived: false, id, kind, owner }
      : { derived: true, id, kind, derivation, from: forward ? leaves : reaches, to: forward ? reaches : leaves },
  );

/** The two things that a chain joins. */
export const endsOf = ({ hops }: Pick<Path, "hops">): readonly [from: string, to: string] => [
  asText(hops[0]?.leaves ?? ""),
  asText(hops.at(-1)?.reaches ?? hops[0]?.leaves ?? ""),
];

/** What the steps of a chain cite, by the ids of documents. */
export const citedBy = (hops: readonly Step[]): readonly string[] => [
  ...new Set(hops.flatMap(({ cites }) => cites.map(asText)).filter(isDocument)),
];

export function asks(address: Address, memory: Memory, now: () => number) {
  const { to, settings, looking, checking, opened, asking } = memory;
  const start = startOf(address, memory);
  const trail = trailOf(address, memory);
  const center = trail.at(-1);
  const [kinds, at] = [kindsOf(settings.kinds), `${dayOf(memory, now)}T12:00:00.000Z`];
  // Nothing is walked until the day to walk on is known.
  const walks = memory.today !== null || settings.on !== null;
  const built = builtOf(address, memory);
  const [[stated], [sums]] = [statedAsks(built), sumAsks(built)];
  const inquiry = start !== null && isQuestion(start) ? start : null;
  const [from, end] = asking === null ? [] : endsOf(asking.path);
  const walk = (from: string, end: string | null, depth: number, money: string | null = null) =>
    naming(look(OPS.explore, { from, to: end, kinds, at, depth, inquiry }), money);
  const followsMoney = settings.kinds.length === 0 || settings.kinds.includes("money" satisfies Group);
  const looked = lookedFor(
    looking,
    looking?.for === "passage" ? ["passages"] : ["subjects", "documents", "question_reading"],
  );
  return {
    ...(start !== null && { start: firstOf(start, dayOf(memory, now)) }),
    ...(walks &&
      center !== undefined && {
        around: walk(
          center,
          null,
          to === null ? (settings.depth ?? FROM_ONE) : FROM_ONE,
          followsMoney && center.startsWith("ENT-") ? center : null,
        ),
      }),
    ...(walks && start !== null && to !== null && { between: walk(start, to.id, settings.depth ?? BETWEEN) }),
    ...(walks &&
      start !== null &&
      center !== undefined &&
      built.length > 1 && { shorter: walk(start, center, Math.min(built.length, FARTHEST)) }),
    ...(stated !== undefined && { stated }),
    ...(sums !== undefined && { sums }),
    ...(looked !== null && { looked }),
    ...(checking !== null && { checked: look(OPS.verifyChain, { chain: checkedAs(checking.path) }) }),
    ...(start !== null &&
      opened !== null && {
        cited: each(look(OPS.labelsOf, { ids: [start] }), () =>
          citedBy(opened.path.hops)
            .slice(0, ONE_BY_ONE)
            .map((document) => look(OPS.heldDocument, { document })),
        ),
      }),
    ...(from?.startsWith("ENT-") && { apartFrom: askChosen(from, now) }),
    ...(end?.startsWith("ENT-") && { apartTo: askChosen(end, now) }),
  };
}
/** What one thing alone is called. One of a kind that is called by its kind alone is read at its keeper, who refuses one
 *  that isn't there, or is hidden; `day` is the one that a duty is read on. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function firstOf(id: string, day: string): Ask<readonly Passed[]> {
  const itself = (): readonly Passed[] => [unnamed(id)];
  if (id.startsWith("MNY-")) return taken(look(OPS.readFact, { fact: id }), itself);
  if (id.startsWith("STD-")) return taken(look(OPS.readNorm, { norm: id }), itself);
  if (id.startsWith("DUT-")) return taken(look(OPS.readObligation, { obligation: id, at: day }), itself);
  if (isQuestion(id)) return taken(look(OPS.readQuestion, { question: id }), itself);
  return namesOf([id])[0] ?? taken(look(OPS.labelsOf, { ids: [id] }), itself);
}

/** What things are called, among all that was read here. */
export function passedIn({ readings, memory }: ExploreView): (id: string) => Passed {
  const { start, around, between, shorter } = readings;
  const read = [around, between, shorter]
    .flatMap((one) => (one?.is === "read" ? one.value.each : []))
    .flatMap((one) =>
      one.is === "read" && !("steps" in one.value) && !("moneyOn" in one.value) && !("sums" in one.value)
        ? one.value
        : [],
    );
  const all = new Map(
    [...memory.kept, ...(start?.is === "read" ? start.value : []), ...read].map((one) => [one.id, one]),
  );
  return (id) => all.get(id) ?? unnamed(id);
}

type Sum = NonNullable<Sums["sums"][number]["label"]>;
/** What a figure of money that a step is of is called, as it was read among all that was read here: while anything is
 *  still awaited it may be that. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function sumsIn({ readings }: ExploreView): (id: string) => Reading<Sum> {
  const { around, between, shorter, sums } = readings;
  const each = [around, between, shorter].flatMap((one) => (one?.is === "read" ? one.value.each : []));
  const all = new Map(
    [...each, ...(sums === undefined ? [] : [sums])].flatMap((one) =>
      one.is === "read" && "sums" in one.value ? one.value.sums.map(({ id, label }) => [id, label] as const) : [],
    ),
  );
  const isAwaited = [...each, sums].some((one) => one?.is === "waiting");
  return (id) => {
    const label = all.get(id);
    return label ? { is: "read", value: label } : isAwaited && label === undefined ? { is: "waiting" } : UNREAD;
  };
}
const UNREAD = { is: "unreached" } as const;

/** Something a chain passes, by its name, which leads to its page. */
export function passedShown({ id, name, says }: Passed): View {
  if (name === null) return said(says);
  const kind = isDocument(id) ? "document" : id.startsWith("ENT-") ? "entity" : isQuestion(id) ? "question" : "record";
  return thing({ kind, id, name: called(name), card: [called(name), said(says)] });
}
