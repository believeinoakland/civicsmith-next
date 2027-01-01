// Finding a document that the team holds, by a few of its words, and choosing it, in a form that asks for one.

import {
  type Ask,
  called,
  field,
  layout,
  look,
  type Phrase,
  press,
  type Reading,
  said,
  searchBox,
  state,
  strong,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, heldCalled, small, way } from "./parts.ts";

/** What a screen keeps of it: the words looked for, and whether the last press came with nothing typed; and the document
 *  chosen. */
export type Finding = {
  readonly looked: string;
  readonly empty?: boolean;
  readonly document: { readonly id: string; readonly name: string } | null;
};
type FindingView = {
  readonly memory: Finding;
  readonly readings: { readonly found?: Reading<Answer<"search"> | undefined> };
  readonly remember: (change: Finding) => void;
};

const OFFERED = 25;
/** What a screen asks for it, as `found`. */
export const searchFor = (looked: string): Ask<Answer<"search">> =>
  look(OPS.search, {
    ask: {
      ...{ query: looked, within: { in: "whole", from: null }, only: null },
      ...{ lanes: ["documents"], on: null, join: null },
    },
    after: null,
    limit: OFFERED,
  } as unknown as Taken<"search">);

/** The search and the choice. `forget` is what else the screen forgets once another is looked for or chosen. */
export function findingDocument(
  { memory, readings, remember }: FindingView,
  name: string,
  { label, help, forget }: { readonly label: Phrase; readonly help: Phrase; readonly forget?: () => void },
): View {
  // What is remembered of the one chosen is plain words; among those offered each says too when it came in.
  const named = (one: Answer<"search">["documents"][number]): string =>
    one.name?.trim() || one.address || one.uncaptured || "";
  const change = (to: Finding): void => {
    remember(to);
    forget?.();
  };
  return layout(
    "stack",
    strong(said(label)),
    small(said(help)),
    searchBox(
      { name, label },
      press({
        key: name,
        label: "screen.document.find",
        means: "screen.document.find-means",
        icon: "search",
        does: ({ typed }) => {
          const looked = typed(name).trim();
          change({ looked, empty: looked === "", document: null });
        },
      }),
    ),
    memory.empty === true ? layout("note", said("screen.find.look-words-needed")) : null,
    memory.looked === ""
      ? null
      : state(asked(readings.found), ({ documents }) => {
          const all = documents.map((one) => ({ id: String(one.document), name: named(one), words: heldCalled(one) }));
          return all.length === 0
            ? small(said("screen.document.none-found"))
            : field({
                name: `${name}-one`,
                label: "screen.document.choose-one",
                takes: {
                  one: all.map((one) => ({
                    value: one.id,
                    words: one.words,
                  })),
                },
                choices: "menu",
                atOnce: {
                  stands: memory.document?.id ?? "",
                  choose: (id) => change({ looked: memory.looked, document: all.find((one) => one.id === id) ?? null }),
                },
              });
        }),
    memory.document === null
      ? null
      : small(said("screen.document.chosen"), called(" "), called(memory.document.name || memory.document.id)),
    small(
      said("screen.docket.not-captured"),
      called(" "),
      layout("links", way("/app/add", "screen.docket.capture-first")),
    ),
  );
}
