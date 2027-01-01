// Looking for something the team holds by its words, to draw on it, to add it to what the project selected, or to say what an
// objective is about: a line to
// look by, and what it finds, each with the act that takes it.

import {
  type Ask,
  called,
  each,
  layout,
  look,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  searchBox,
  state,
  strong,
  taken,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { askKnown, type Known, knownSaid } from "./known.ts";
import { type Answer, OPS } from "./ops.ts";

/** What is being looked for: for what, and by which words. */
export type Looking = { readonly for: "question" | "selected" | "about" | "flow"; readonly words: string } | null;
/** What was found; and, by their ids, what tells those apart that share a name with another of them. */
export type Found = Answer<"search"> & { readonly known?: Readonly<Record<string, Reading<Known>>> };
type Lane = Found["lanes"][number];
type Subject = Extract<Lane, { readonly of: "subjects" }>["hits"][number]["subject"];

const folded = (name: string): string => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
/** The subjects found that share a name with another found, by what they are called or by another name of theirs. */
// canon:b2hfhj — There is one entity per person across every role and every source
function alikeIn(lanes: readonly Lane[]): readonly string[] {
  const all: readonly Subject[] = lanes.flatMap((lane) =>
    lane.searched && lane.of === "subjects" ? lane.hits.map(({ subject }) => subject) : [],
  );
  const names = all.map(({ id, label, aliases }) => ({ id, names: new Set([label, ...aliases].map(folded)) }));
  return names
    .filter((one) => names.some((other) => other.id !== one.id && [...one.names].some((name) => other.names.has(name))))
    .map(({ id }) => String(id));
}

const LANES = {
  question: ["team"],
  selected: ["documents", "subjects", "team"],
  about: ["subjects"],
  flow: ["calendar"],
} as const;
/** How many are asked for: among what the team wrote only its questions are offered, and others may come first. */
const ASKED = 50;

export const lookedFor = (looking: Looking): Ask<Found> | null =>
  looking === null || looking.words === ""
    ? null
    : taken(
        each(
          look(OPS.search, {
            ask: {
              query: looking.words,
              within: { in: "whole", from: null },
              only: null,
              lanes: LANES[looking.for],
              on: null,
              join: null,
            },
            after: null,
            limit: ASKED,
          }),
          ({ lanes }) => alikeIn(lanes).map(askKnown),
        ),
        ({ given, each: known }): Found => ({
          ...given,
          known: Object.fromEntries(
            alikeIn(given.lanes).map((id, nth) => [id, known[nth] ?? ({ is: "waiting" } as const)]),
          ),
        }),
      );

type Offered = { readonly id: string; readonly name: View; readonly kind: Phrase; readonly known?: Reading<Known> };
function offered(found: Found, lane: Lane): readonly Offered[] {
  if (!lane.searched) return [];
  switch (lane.of) {
    case "documents":
      return lane.hits.map(({ document }) => {
        const held = found.documents.find((one) => one.document === document);
        const name = held?.name?.trim() || held?.address || held?.uncaptured || "";
        return {
          id: String(document),
          name: name === "" ? said("screen.intake.no-name") : called(name),
          kind: "screen.find.kind-document",
        };
      });
    case "subjects":
      return lane.hits.map(({ subject }) => {
        const id = String(subject.id);
        const known = found.known?.[id];
        return {
          id,
          name: called(subject.label),
          kind: "screen.find.kind-subject",
          ...(known !== undefined && { known }),
        };
      });
    case "team":
      return lane.hits
        .filter(({ type }) => type === "inquiry")
        .map(({ item, title }) => ({
          id: String(item),
          name: title === null ? said("screen.find.no-title") : called(title),
          kind: "screen.find.kind-question",
        }));
    case "records":
      return lane.hits
        .filter(({ found: { type } }) => String(type) === "progression")
        .map(({ found: { record, shown } }) => {
          const name = shown.find(({ part }) => part === "name")?.value;
          const key = String(record).replace(/^progression:/, "");
          return { id: key, name: called(typeof name === "string" ? name : key), kind: "screen.objective.a-flow" };
        });
    default:
      return [];
  }
}

/** The line and what it found, less what is there `already`; `take` is the act on one of them. That nothing was found is
 *  told from that not everything was looked through. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function choosing(given: {
  readonly of: NonNullable<Looking>["for"];
  readonly label: Phrase;
  readonly looking: Looking;
  readonly found: Reading<Found>;
  readonly already: readonly string[];
  readonly look: (looking: Looking) => void;
  readonly take: (id: string) => View;
}): View {
  const { of, label, looking, already } = given;
  return layout(
    "stack",
    searchBox(
      { name: `look-${of}`, label, most: 200 },
      press({
        key: of,
        label: "screen.find.look",
        means: "screen.find.look-means",
        icon: "search",
        does: ({ typed }) => given.look({ for: of, words: typed(`look-${of}`).trim() }),
        tone: "primary",
      }),
    ),
    looking?.for !== of
      ? null
      : looking.words === ""
        ? layout("note", said("screen.find.look-words-needed"))
        : state(given.found, (found) => {
            const all = found.lanes.flatMap((lane) => offered(found, lane));
            const whole = found.lanes.every((lane) =>
              lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
            );
            const none = whole ? "screen.find.look-none" : "screen.find.look-none-so-far";
            return all.length === 0
              ? layout("small", said({ key: none, values: { words: looking.words } }))
              : together(
                  layout(
                    "sheet",
                    ...all.map(({ id, name, kind, known }) =>
                      row({
                        key: `${of}-${id}`,
                        words: strong(name),
                        beneath: (known === undefined ? null : knownSaid(known)) ?? said(kind),
                        end: already.includes(id) ? said("screen.project.there-already") : given.take(id),
                      }),
                    ),
                  ),
                  whole ? null : layout("small", said("screen.find.look-more")),
                );
          }),
  );
}
