// What the record joins to somebody or something, as a picture two steps out from whatever is its center.

import { codeWord } from "@civicsmith/edge-words";
import type { EntityKind } from "@civicsmith/substrate-entities";
import type { Capacity, LineKind } from "@civicsmith/substrate-organisations";
import type { Walked } from "@civicsmith/substrate-traverse";
import {
  type Ask,
  type Connection,
  type GraphThing,
  graph,
  layout,
  link,
  look,
  type Phrase,
  said,
  section,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { exploreFrom, type Ids, kindWord, type Named, type Names, named, note, wordFor } from "./parts.ts";
import type { Memory, Part } from "./person-page.ts";

/** How far a picture reaches. */
const STEPS = 2;
/** The most things in one picture, those joined to its center by the fewest steps first. */
const THINGS = 40;

type Hop = Walked["paths"][number]["hops"][number];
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

/** The ids of what the record holds begin with their kind: a document's, and a happening's. */
const isDocument = (id: string): boolean => id.startsWith("INFO-");
const isEvent = (id: string): boolean => id.startsWith("EVT-");
export const centerOf = ({ trail }: Memory, entity: string): string => trail.at(-1) ?? entity;

/** Asks what is joined to the center as things stand, and what each of it is called, the trail's things among it. */
export function askGraph(entity: string, memory: Memory, now: () => number): Ask<Named<Walked>> {
  const center = centerOf(memory, entity);
  return named(
    // The moment is the hour begun, so that drawing the screen again asks nothing new.
    look(OPS.explore, { from: center, to: null, kinds: null, at: hourBegun(now()), depth: STEPS }),
    (walked): Ids => {
      const all = [
        entity,
        ...memory.trail,
        ...stepsShown(center, walked).steps.flatMap(({ leaves, reaches }) => [leaves, reaches]),
      ];
      return { entities: all.filter((id) => !isDocument(id)), documents: all.filter(isDocument) };
    },
  );
}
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
  proceeding: "event",
  parcel: "unstated",
};

/** What a thing is called and is. One whose name the record doesn't have, or that isn't told, says so in the picture. */
function thingAt(names: Names, id: string, stopped: boolean): GraphThing {
  if (isDocument(id)) {
    const held = names.document(id);
    const name = typeof held === "string" ? null : (held.name ?? held.address);
    return { key: id, name, is: "document", card: [said("screen.subject.document-card")], stopped };
  }
  const known = names.entity(id);
  if (known !== null && known !== "unread")
    return { key: id, name: known.label, is: KINDS[known.kind], card: [kindWord(known.kind)], stopped };
  return { key: id, name: null, is: isEvent(id) ? "event" : "document", card: [], stopped };
}

const OWNER = "@civicsmith/";
/** The kind of line a step is drawn as, and its word. A line's kind carries its family before it, and a post its
 *  capacity after it. */
function drawnAs({ owner, kind, presented }: Hop): readonly [Connection["kind"], Phrase, Capacity | null] {
  const [family, name] = [kind.split("_")[0], kind.slice(kind.indexOf("_") + 1)];
  const word = (vocabulary: string, code: string): Phrase => wordFor(vocabulary, code) ?? "screen.explore.step-other";
  const from = owner.slice(OWNER.length);
  const drawn = ((): readonly [Connection["kind"], Phrase, Capacity | null] => {
    switch (from) {
      case "substrate-organisations":
        if (family === "identity") return ["same", word("organisations", name), null];
        return name.startsWith("holds_")
          ? ["position", codeWord("organisations", "holds" satisfies LineKind), name.slice("holds_".length) as Capacity]
          : ["position", word("organisations", name), null];
      case "substrate-entities":
        return ["lead", word("entities", kind), null];
      case "substrate-ties":
        return [kind === "step_source" ? "source" : "mention", word("ties", kind), null];
      case "substrate-time":
        return ["part", "screen.explore.kind-took-part", null];
      case "substrate-money":
        return ["money", "screen.explore.step-paid", null];
      default:
        return ["source", word("obligations", kind), null];
    }
  })();
  return presented.presented === "graded" ? drawn : ["lead", drawn[1], drawn[2]];
}

function connection(hop: Hop): Connection {
  const [kind, word, capacity] = drawnAs(hop);
  const [from, to] = hop.forward ? [hop.leaves, hop.reaches] : [hop.reaches, hop.leaves];
  const { presented } = hop;
  return {
    key: `${hop.owner} ${hop.id} ${from} ${to}`,
    from,
    to,
    kind,
    word: said(word),
    grade: presented.presented === "graded" ? presented.grade.letter : null,
    card: [
      capacity === null ? null : said(wordFor("organisations", capacity) ?? "screen.explore.step-other"),
      presented.presented === "graded" ? null : said("screen.explore.declared-means"),
      hop.cites.length === 0 ? null : said({ key: "screen.person.graph-cites", values: { count: hop.cites.length } }),
      hop.undetermined ? said("screen.person.graph-undated") : null,
    ].filter((one) => one !== null),
  };
}

/** The picture, and the way to look further. */
// canon:27322k — Person
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:mvv67h — No measure of how connected a person is, and no network measure across mixed kinds of link
export function connectionsOn({ entity, more, view: { memory, remember } }: Part): View {
  const center = centerOf(memory, entity.id);
  return section(
    "screen.person.connections",
    together(
      state(more.graph, ({ given, names }) => {
        const { steps, cut } = stepsShown(center, given);
        if (steps.length === 0 && memory.trail.length === 0) return note("screen.person.connections-none");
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
            steps: steps.map(connection),
            choose: (trail) => remember({ trail }),
          }),
          cut || given.truncated !== null ? note("screen.person.graph-cut") : null,
        );
      }),
      layout("acts", link(exploreFrom(center), said("screen.explore.title"), { as: "button" })),
    ),
    { means: "screen.explore.graph-means" },
  );
}
