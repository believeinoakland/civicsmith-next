// What Explore connections reads and remembers: the walks it asks for, and what the things they pass are called.

import { foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import {
  type Address,
  type Ask,
  called,
  each,
  type GraphThing,
  look,
  type Phrase,
  type Reading,
  type ScreenView,
  said,
  taken,
  thing,
  type View,
} from "@civicsmith/ui-shell";
import { type Chosen, type Looking, lookedFor } from "./choosing.ts";
import { type Group, type Hop, kindsOf, type Path, type Walked } from "./explore-kinds.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, isDocument, isQuestion, namedAs } from "./parts.ts";

/** Something a chain passes: its name, `null` where the record holds none; and what it is. */
export type Passed = {
  readonly id: string;
  readonly name: string | null;
  readonly is: GraphThing["is"];
  readonly person: boolean;
  readonly says: Phrase;
};
export type Named<T> = { readonly given: T; readonly each: readonly Reading<readonly Passed[]>[] };

export type Reads = {
  /** What the start is called. */
  readonly start: readonly Passed[];
  /** What is joined to the center, two steps out at first; and every chain between the two ends. */
  readonly around: Named<Walked>;
  readonly between: Named<Walked>;
  /** Shorter paths between the ends of a chain the member built. */
  readonly shorter: Named<Walked>;
  readonly looked: Answer<"search">;
  readonly checked: Answer<"verifyChain">;
  /** The documents the steps of the chain that is opened cite. */
  readonly cited: { readonly given: unknown; readonly each: readonly Reading<HeldDocument>[] };
};

/** What a member set before a press of Explore. */
export type Settings = {
  readonly kinds: readonly string[];
  readonly on: string | null;
  readonly depth: number | null;
};
export type Memory = {
  readonly from: Chosen | null;
  readonly to: Chosen | null;
  readonly looking: Looking;
  /** The preset whose kinds stand ticked to begin with. */
  readonly preset: Group | null;
  readonly settings: Settings;
  /** The centers one after another, `[]` for the start alone; the steps that led from each to the next; and what each
   *  is called. */
  readonly trail: readonly string[];
  readonly steps: Readonly<Record<string, readonly Hop[]>>;
  readonly kept: readonly Passed[];
  /** The chain that is checked, the one whose sources are shown, the one a source is attached to, and the passage. */
  readonly checking: Path | null;
  readonly opened: Path | null;
  readonly sourcing: string | null;
  readonly passage: Chosen | null;
  readonly attached: boolean;
  readonly keepMine: boolean;
  readonly asking: string | null;
  readonly question: string | null;
};
export const BEGINS: Memory = {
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

/** The day the chains must hold on, as a moment of it. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
export const dayOf = ({ on }: Settings, now: () => number): string => on ?? new Date(now()).toISOString().slice(0, 10);
const momentOf = (settings: Settings, now: () => number): string => `${dayOf(settings, now)}T12:00:00.000Z`;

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

/** Everything a walk names, with what it is called. */
const naming = (walk: Ask<Walked>): Ask<Named<Walked>> =>
  each(walk, ({ paths, hubs }) =>
    namesOf([
      ...paths.flatMap(({ hops }) => hops.flatMap(({ leaves, reaches }) => [asText(leaves), asText(reaches)])),
      ...hubs.map(({ node }) => asText(node)),
    ]),
  );

/** The chain a member built by going from one center to the next. */
export const builtOf = (address: Address, memory: Memory): readonly Hop[] =>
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

/** What the steps of a chain cite, by the ids of documents. */
export const citedBy = (hops: readonly Hop[]): readonly string[] => [
  ...new Set(hops.flatMap(({ cites }) => cites.map(asText)).filter(isDocument)),
];
export const keyOf = ({ hops }: Pick<Path, "hops">): string => hops.map(({ id }) => id).join(" ");

export function asks(address: Address, memory: Memory, now: () => number) {
  const { to, settings, looking, checking, opened } = memory;
  const start = startOf(address, memory);
  const trail = trailOf(address, memory);
  const center = trail.at(-1);
  const [kinds, at] = [kindsOf(settings.kinds), momentOf(settings, now)];
  const built = builtOf(address, memory);
  const inquiry = start !== null && isQuestion(start) ? start : null;
  const walk = (from: string, end: string | null, depth: number) =>
    naming(look(OPS.explore, { from, to: end, kinds, at, depth, inquiry }));
  const looked = lookedFor(looking, looking?.for === "passage" ? ["passages"] : ["subjects", "documents", "team"]);
  return {
    ...(start !== null && { start: firstOf(start) }),
    ...(center !== undefined && {
      around: walk(center, null, to === null ? (settings.depth ?? FROM_ONE) : FROM_ONE),
    }),
    ...(start !== null && to !== null && { between: walk(start, to.id, settings.depth ?? BETWEEN) }),
    ...(start !== null &&
      center !== undefined &&
      built.length > 1 && { shorter: walk(start, center, Math.min(built.length, FARTHEST)) }),
    ...(looked !== null && { looked }),
    ...(checking !== null && { checked: look(OPS.verifyChain, { chain: checkedAs(checking) }) }),
    ...(start !== null &&
      opened !== null && {
        cited: each(look(OPS.labelsOf, { ids: [start] }), () =>
          citedBy(opened.hops)
            .slice(0, ONE_BY_ONE)
            .map((document) => look(OPS.heldDocument, { document })),
        ),
      }),
  };
}
/** What one thing alone is called. */
const firstOf = (id: string): Ask<readonly Passed[]> =>
  namesOf([id])[0] ?? taken(look(OPS.labelsOf, { ids: [id] }), () => [unnamed(id)]);

/** What things are called, among all that was read here. */
export function passedIn({ readings, memory }: ExploreView): (id: string) => Passed {
  const { start, around, between, shorter } = readings;
  const read = [around, between, shorter]
    .flatMap((one) => (one?.is === "read" ? one.value.each : []))
    .flatMap((one) => (one.is === "read" ? one.value : []));
  const all = new Map(
    [...memory.kept, ...(start?.is === "read" ? start.value : []), ...read].map((one) => [one.id, one]),
  );
  return (id) => all.get(id) ?? unnamed(id);
}

/** Something a chain passes, by its name, which leads to its page. */
export function passedShown({ id, name, says }: Passed): View {
  if (name === null) return said(says);
  const kind = isDocument(id) ? "document" : id.startsWith("ENT-") ? "entity" : isQuestion(id) ? "question" : "record";
  return thing({ kind, id, name: called(name), card: [called(name), said(says)] });
}
