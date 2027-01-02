// Looking for something the team holds by its words, to draw on it, to add it to what the project selected, or to say what an
// objective is about: a line to
// look by, and what it finds, each with the act that takes it.

import { type Apart, alikeIn, apartIn, apartSaid, askWho, kindWord, type WhoTold } from "@civicsmith/ui-apart";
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
import { type Answer, OPS } from "./ops.ts";
import { line } from "./parts.ts";

/** What is being looked for: for what, and by which words. */
export type Looking = { readonly for: "question" | "selected" | "about" | "flow"; readonly words: string } | null;
/** What was found; and, by their ids, who those are today that share a name with another of them. */
export type Found = Answer<"search"> & { readonly who?: Readonly<Record<string, Reading<WhoTold>>> };
type Lane = Found["lanes"][number];
type Subject = Extract<Lane, { readonly of: "subjects" }>["hits"][number]["subject"];

const subjectsIn = (lanes: readonly Lane[]): readonly Subject[] =>
  lanes.flatMap((lane) => (lane.searched && lane.of === "subjects" ? lane.hits.map(({ subject }) => subject) : []));
/** Who each of the subjects found is today that shares a name with another found, where that can be asked. */
// canon:b2hfhj — There is one entity per person across every role and every source
const whoAsked = (lanes: readonly Lane[], now: () => number) =>
  alikeIn(subjectsIn(lanes)).flatMap((one) => {
    const ask = askWho(one, now);
    return ask === null ? [] : [{ id: String(one.id), ask }];
  });

const LANES = {
  question: ["question_reading"],
  selected: ["documents", "subjects", "question_reading"],
  about: ["subjects"],
  flow: ["calendar"],
} as const;
/** How many are asked for. */
const ASKED = 50;

export const lookedFor = (looking: Looking, now: () => number): Ask<Found> | null =>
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
          ({ lanes }) => whoAsked(lanes, now).map(({ ask }) => ask),
        ),
        ({ given, each: who }): Found => ({
          ...given,
          who: Object.fromEntries(
            whoAsked(given.lanes, now).map(({ id }, nth) => [id, who[nth] ?? ({ is: "waiting" } as const)]),
          ),
        }),
      );

type Offered = { readonly id: string; readonly name: View; readonly kind: View; readonly apart?: Apart };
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
          kind: said("screen.find.kind-document"),
        };
      });
    case "subjects": {
      const apart = apartIn({ items: subjectsIn([lane]), ...(found.who !== undefined && { who: found.who }) });
      return lane.hits.map(({ subject: { id, label, kind } }) => {
        const tells = apart.get(id);
        return {
          id: String(id),
          name: called(label),
          kind: tells === undefined ? said("screen.find.kind-subject") : kindWord(kind),
          ...(tells !== undefined && { apart: tells }),
        };
      });
    }
    case "records":
      // The team's questions are answered by their own lane, each by its words.
      if (lane.lane === "question_reading")
        return lane.hits.map(({ found: { record, shown } }) => {
          const words = shown.find(({ part }) => part === "words")?.value;
          return {
            id: String(record),
            name: typeof words === "string" ? called(words) : said("screen.find.no-title"),
            kind: said("screen.find.kind-question"),
          };
        });
      return lane.hits
        .filter(({ found: { type } }) => String(type) === "progression")
        .map(({ found: { record, shown } }) => {
          const name = shown.find(({ part }) => part === "name")?.value;
          const key = String(record).replace(/^progression:/, "");
          return {
            id: key,
            name: called(typeof name === "string" ? name : key),
            kind: said("screen.objective.a-flow"),
          };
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
                    ...all.map(({ id, name, kind, apart }) =>
                      row({
                        key: `${of}-${id}`,
                        words: strong(name),
                        beneath: line(kind, apart === undefined ? null : apartSaid(apart)),
                        end: already.includes(id) ? said("screen.project.there-already") : given.take(id),
                      }),
                    ),
                  ),
                  whole ? null : layout("small", said("screen.find.look-more")),
                );
          }),
  );
}
