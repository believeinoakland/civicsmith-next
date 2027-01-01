// Choosing something the record holds by its name, or a passage by its words: a line to look by, and what it finds, each
// with the press that takes it.

import {
  type Ask,
  called,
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
  together,
  type View,
} from "@civicsmith/ui-shell";
import { quoted } from "./find-results.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, asText, documentNamed, kindNamed, line, namedAs, type Placed, placeOf } from "./parts.ts";

/** What is being looked for, and for which choice on the screen. */
export type Looking = { readonly for: string; readonly words: string } | null;
/** What was chosen: its id and what it is called; and of a passage, its place and its words. */
export type Chosen = {
  readonly id: string;
  readonly name: string;
  readonly place: Placed | null;
};
export type Among = "subjects" | "documents" | "passages" | "question_reading";
type Found = Answer<"search">;

/** How many of each part are shown, and how many are asked for. */
const MOST = 8;
const ASKED = 50;
/** What is asked while the member looks for something: only the parts of the record it may be in. */
export const lookedFor = (looking: Looking, among: readonly Among[]): Ask<Found> | null =>
  looking === null || looking.words === ""
    ? null
    : look(OPS.search, {
        ask: {
          query: looking.words,
          within: { in: "whole", from: null },
          only: null,
          lanes: among,
          on: null,
          join: null,
        },
        after: null,
        limit: ASKED,
      });

type Offered = Chosen & { readonly shown: View; readonly says: View };
/** Each thing found, by what it is and what choosing it takes; and whether that is all there is, as far as is known. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
function foundAmong(found: Found): { readonly shown: readonly Offered[]; readonly whole: boolean } {
  const each = found.lanes.map((lane) => offeredIn(found, lane));
  return {
    shown: each.flatMap((all) => all.slice(0, MOST)),
    whole:
      each.every((all) => all.length <= MOST) &&
      found.lanes.every((lane) =>
        lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
      ),
  };
}
function offeredIn({ documents }: Found, lane: Found["lanes"][number]): readonly Offered[] {
  if (!lane.searched) return [];
  switch (lane.of) {
    case "subjects":
      return lane.hits.map(({ subject }) => ({
        id: asText(subject.id),
        name: subject.label,
        place: null,
        shown: called(subject.label),
        says: said(kindNamed("subject")),
      }));
    case "documents":
      return documents
        .filter(({ document }) => lane.hits.some((hit) => hit.document === document))
        .map((held) => ({
          id: asText(held.document),
          name: namedAs(held),
          place: null,
          shown: documentNamed(held),
          says: said(kindNamed("document")),
        }));
    case "passages":
      return lane.hits.flatMap(({ document, place, excerpt }) => {
        const held = documents.find((one) => one.document === document);
        if (held === undefined || place === null || excerpt === null) return [];
        return [
          {
            id: asText(document),
            name: namedAs(held),
            place,
            shown: quoted(excerpt),
            says: line(documentNamed(held), placeOf(place)),
          },
        ];
      });
    // The team's questions are answered by their own lane, each by its words.
    case "records":
      return lane.lane !== "question_reading"
        ? []
        : lane.hits.map(({ found: { record, shown } }) => {
            const words = shown.find(({ part }) => part === "words")?.value;
            const name = typeof words === "string" ? words : "";
            return {
              id: asText(record),
              name,
              place: null,
              shown: name === "" ? said("screen.find.no-title") : called(name),
              says: said(kindNamed("inquiry")),
            };
          });
    default:
      return [];
  }
}

/** A line to look by for one choice (`name`), and what it found. `chosen` stands above it once something is. */
export function choosing(given: {
  readonly name: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly chosen: Chosen | null;
  readonly looking: Looking;
  readonly found: Reading<Found> | undefined;
  readonly look: (looking: Looking) => void;
  readonly choose: (chosen: Chosen | null) => void;
}): View {
  const { name, label, chosen, looking, look: search, choose } = given;
  if (chosen !== null)
    return layout(
      "stack",
      strong(said(label)),
      layout(
        "sheet",
        row({
          words: strong(called(chosen.name)),
          beneath: chosen.place === null ? null : placeOf(chosen.place),
          end: press({
            key: name,
            label: "screen.find.choose-another",
            means: "screen.find.choose-another-means",
            tone: "quiet",
            does: () => choose(null),
          }),
        }),
      ),
    );
  return layout(
    "stack",
    strong(said(label)),
    given.help === undefined ? null : layout("small", said(given.help)),
    searchBox(
      { name: `look-${name}`, label, most: 200 },
      press({
        key: name,
        label: "screen.find.look",
        means: "screen.find.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => search({ for: name, words: typed(`look-${name}`).trim() }),
      }),
    ),
    looking?.for !== name
      ? null
      : looking.words === ""
        ? layout("note", said("screen.find.look-words-needed"))
        : state(asked(given.found), (answer) => {
            const { shown: all, whole } = foundAmong(answer);
            return all.length === 0
              ? layout(
                  "small",
                  said({
                    key: whole ? "screen.find.look-none" : "screen.find.look-none-so-far",
                    values: { words: looking.words },
                  }),
                )
              : together(
                  layout(
                    "sheet",
                    ...all.map(({ shown, says, ...one }, at) =>
                      row({
                        key: `${one.id}-${at}`,
                        words: shown,
                        beneath: says,
                        end: press({
                          key: `${name}-${one.id}-${at}`,
                          label: "screen.find.choose-it",
                          means: "screen.find.choose-it-means",
                          does: () => {
                            search(null);
                            choose(one);
                          },
                        }),
                      }),
                    ),
                  ),
                  whole ? null : layout("small", said("screen.find.look-more")),
                );
          }),
  );
}
