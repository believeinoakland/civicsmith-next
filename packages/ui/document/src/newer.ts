// The citations that rest on a document, each asked about on its own: whether a newer copy exists, how the passage stands
// there, and moving the citation or keeping it. Nothing moves by itself.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  changed,
  empty,
  layout,
  list,
  paragraph,
  press,
  type RowParts,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { limitedKnowingly } from "./citing.ts";
import { OPS } from "./ops.ts";
import { asText, documentAt, line, placeOf } from "./parts.ts";
import type { DocumentView, Reads } from "./seen.ts";

type Leg = Reads["noticed"]["given"]["items"][number];
type Survival = NonNullable<Extract<Reads["noticed"]["each"][number], { is: "read" }>["value"][number]["survives"]>;

/** The legs asked about: those that still rest here, in a question's live basis. One in a version a member wrote is
 *  moved on the question's own page, since that writes another version beside it. */
export const legsAsked = (legs: readonly Leg[]): readonly Leg[] =>
  legs.filter(({ live, version }) => live && version === null);

/** How the passage stands in a newer copy, by its words alone. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
function survival(survives: Survival | null): View {
  if (survives === null) return undetermined(said("screen.document.not-compared"));
  const { grade } = survives;
  if (grade === "undetermined") return undetermined(said(codeWord("content", survives.why)));
  const word = codeWord("content", grade);
  if (grade === "A") return strong(said(word));
  if (grade === "B") return line(strong(said(word)), placeOf(survives.at));
  return grade === "C" ? line(changed(word), placeOf(survives.at)) : changed(word);
}

type Cites = { readonly question: string; readonly leg: string; readonly address: string | null };

/** One newer copy, for one citation, and what a member does about it. It is moved only to a place where the words were
 *  found; anywhere else the passage is cited anew. */
// canon:h3ek58 — Acts sit under what they act on, never in a distant toolbar
function offered(
  view: DocumentView,
  { question, leg, address }: Cites,
  newer: string,
  survives: Survival | null,
  noticed: boolean,
): View {
  const document = view.address.subject;
  const key = `${question}-${leg}-${newer}`;
  const found = survives !== null && (survives.grade === "A" || survives.grade === "B" || survives.grade === "C");
  return layout(
    "stack",
    paragraph(line(documentAt(newer, "screen.document.open-newer"), survival(survives))),
    layout(
      "acts",
      !found || address === null || document === null
        ? null
        : act(OPS.adoptNewerCopy, {
            key,
            label: "screen.document.move-citation",
            args: ({ ticked }) => ({
              question,
              leg,
              where: { in: "live" as const },
              document: newer,
              place: "at" in survives ? survives.at : null,
              limited: ticked("move-limited").includes("yes"),
            }),
            // The same place there is the one cited here, which only the passage itself tells.
            first: async (args, _, send) => {
              if (survives.grade !== "A") return args;
              const { place } = await send(OPS.readContent, { document, address });
              return { ...args, place };
            },
          }),
      noticed
        ? act(OPS.keepCited, {
            key,
            label: "screen.document.keep-citation",
            args: () => ({ question, leg, document: newer, reason: null }),
          })
        : null,
    ),
  );
}

/** What a member asked of one citation: every newer copy, or that none is held, or that it can't be told. */
// canon:02fp31 — See the versions the record holds of one address
const askedOf = (view: DocumentView, cites: Cites): View =>
  state(view.readings.newer, ({ historyRead, newer, more }) =>
    !historyRead
      ? undetermined(said("screen.document.newer-untold"))
      : newer.length === 0
        ? empty("screen.document.newer-none")
        : together(
            ...newer.map(({ document, survives }) => offered(view, cites, document, survives, false)),
            more ? layout("small", said("screen.document.newer-more")) : null,
          ),
  );

function citationRow(view: DocumentView, leg: Leg, notices: Reads["noticed"]["each"][number] | undefined): RowParts {
  const { memory, readings, remember } = view;
  const { question } = leg;
  const read =
    readings.resting.is === "read"
      ? readings.resting.value.each.find((one) => one.is === "read" && one.value.question === question)
      : undefined;
  const shown = read?.is === "read" ? read.value : null;
  const target = shown?.basis.legs.find((one) => one.leg === leg.leg)?.target;
  const address = target?.kind === "content" ? asText(target.address) : null;
  const cites = { question, leg: leg.leg, address };
  const opened = memory.open?.is === "newer" && memory.open.question === question && memory.open.leg === leg.leg;
  return {
    key: `citation-${question}-${leg.leg}`,
    mark: withIcon("question"),
    words: thing({
      kind: "question",
      id: question,
      name: shown === null ? said("screen.document.a-question") : written(shown.words),
      card: [said("screen.document.question-card")],
    }),
    beneath: said(codeWord("basis", leg.role)),
    says: layout(
      "stack",
      ...(notices === undefined
        ? []
        : [
            state(notices, (all) =>
              list(all.map(({ document, survives }) => offered(view, cites, document, survives, true))),
            ),
          ]),
      address === null
        ? null
        : press({
            key: `${question}-${leg.leg}`,
            label: "screen.document.ask-newer",
            means: "screen.document.ask-newer-means",
            tone: "quiet",
            on: opened,
            does: () => remember({ open: opened ? null : { is: "newer", question, leg: String(leg.leg), address } }),
          }),
      opened ? askedOf(view, cites) : null,
    ),
  };
}

/** The citations, a row for each. */
// canon:a91wgz — Document
export function citations(view: DocumentView): View {
  return section(
    "screen.document.citations",
    together(
      layout("note", said("screen.document.citations-says")),
      state(view.readings.noticed, ({ given: { items }, each }) => {
        const legs = legsAsked(items);
        return legs.length === 0
          ? empty("screen.document.citations-none")
          : together(
              layout("sheet", ...legs.map((leg, at) => row(citationRow(view, leg, each[at])))),
              limitedKnowingly(view, "move-limited"),
            );
      }),
    ),
    { means: "screen.document.citations-means" },
  );
}
