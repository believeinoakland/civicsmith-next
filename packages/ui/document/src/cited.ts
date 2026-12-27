// What rests on a document: the questions that cite it, by their words; and the passages of it that can be cited, each
// with what conflicts with it wherever it is shown.

import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import {
  empty,
  expunged,
  grade,
  layout,
  origin,
  paragraph,
  press,
  type RowParts,
  row,
  said,
  section,
  state,
  subsection,
  tag,
  tension,
  thing,
  together,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { besidePassage, pieceOpened } from "./citing.ts";
import { heldWhy, joined, placeOf, RUNNING, sentences, space, turning, wentFrom } from "./parts.ts";
import { type DocumentView, type Pieces, type PiecesRead, type Resting, turnedIn, turner } from "./seen.ts";

// ---- questions ----

type Leg = Resting["given"]["items"][number];
type Question = Resting["each"][number];
/** The questions a page of legs is of, each once, in the order they come: what is asked of that page. */
export const questionsIn = (legs: readonly Leg[]): readonly string[] => [
  ...new Set(legs.map(({ question }) => question)),
];

/** One question, with everything of it that rests here. */
function questionRow(id: string, legs: readonly Leg[], read: Question | undefined): RowParts {
  const words = read?.is === "read" ? read.value.words : null;
  const live = legs.filter((leg) => leg.live);
  const roles = [...new Set((live.length === 0 ? legs : live).map(({ role }) => role))];
  return {
    key: `question-${id}`,
    mark: withIcon("question"),
    words: thing({
      kind: "question",
      id,
      name: words === null ? said("screen.document.a-question") : written(words),
      card: [said("screen.document.question-card")],
    }),
    beneath: [
      joined(roles.map((role) => said(codeWord("contradiction", role)))),
      live.length > 0 ? null : said("screen.document.no-longer-rests"),
      read?.is === "read" && read.value.published ? tag("screen.document.published-finding") : null,
    ],
  };
}

/** What rests on the document, as far as the member may see it. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function whatCitesIt(view: DocumentView): View {
  return section(
    "screen.document.cited-by",
    state(view.readings.resting, ({ given: { items, next }, each }) => {
      const turned = turnedIn(view.memory, "resting");
      return together(
        items.length === 0
          ? empty("screen.document.cited-by-none")
          : layout(
              "sheet",
              ...questionsIn(items).map((id, at) =>
                row(
                  questionRow(
                    id,
                    items.filter(({ question }) => question === id),
                    each[at],
                  ),
                ),
              ),
            ),
        turning("resting", turned, next, turner(view, "resting")),
        layout("note", said("screen.document.cited-by-says")),
      );
    }),
    { means: "screen.document.cited-by-means" },
  );
}

// ---- passages, and what is said beside them ----

type Piece = Pieces["given"]["items"][number];
type Marks = Extract<Pieces["each"][number], { is: "read" }>["value"][number];
type Mark = Marks["marks"][number];

/** What is said beside a passage because of what it conflicts with, and the way to see both sides. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
// canon:2v9g0g — "In tension": a claim that conflicts with another in the team's record, opened to see both sides
export function markShown(mark: Mark): View {
  const word = said(
    mark.mark === "explained"
      ? codeWord("contradiction", "explained")
      : codeWord("contradiction.side-mark.mark", mark.mark),
  );
  const both = thing({
    kind: "contradiction",
    id: mark.candidate,
    name: said("screen.document.see-both"),
    card: [said("screen.document.contradiction-card")],
  });
  switch (mark.mark) {
    // The other side is not this member's to see, so there is no way to both.
    case "unseen":
    case "found_wrong_unseen":
      return tension(word);
    case "stale":
      return sentences(
        word,
        said({ key: "screen.document.member-wrote", values: { member: mark.by } }),
        mark.reason === null ? expunged : written(mark.reason),
        both,
      );
    case "explained":
    case "qualified":
      return sentences(
        word,
        mark.difference === null || mark.difference.words === null ? null : written(mark.difference.words),
        mark.said === null ? null : written(mark.said),
        both,
      );
    default:
      return together(tension(word), space, both);
  }
}

function pieceRow(
  view: DocumentView,
  piece: Piece,
  read: PiecesRead["each"][number] | undefined,
  side: Marks | undefined,
): RowParts {
  const { marks = [], more = false, removed = [] } = side ?? {};
  const { memory, remember } = view;
  const { address, place, madeBy, stale, current, typed, heldFrom, standing, hidden, part, machineRead } = piece;
  const opened = memory.open?.is === "piece" && memory.open.address === address;
  const beside = besidePassage(piece, read);
  const says: ViewPart[] = [
    // Opened, its words say it themselves.
    opened ? pieceOpened(view) : beside === null ? null : layout("small", beside),
    ...marks.map((mark) => paragraph(markShown(mark))),
    more ? said("screen.document.more-marks") : null,
    wentFrom(view, removed),
  ].filter((one) => one !== null);
  return {
    key: `piece-${address}`,
    mark: madeBy === "assistant" ? origin({ by: "machine" }) : withIcon("capture"),
    words: placeOf(place),
    beneath: [
      standing.mayClaim === null
        ? null
        : grade({
            scale: standing.axis === "testimony" ? "testimony" : "capture",
            letter: standing.mayClaim,
            short: true,
          }),
      part === null || RUNNING.has(part) ? null : said(codeWord("text", part)),
      machineRead ? tag("screen.document.machine-read") : null,
      typed ? said("screen.document.typed") : null,
      stale && !current ? tag("screen.document.read-otherwise-since", { as: "attention" }) : null,
      hidden ? said("screen.document.hidden") : null,
      heldFrom === null ? null : heldWhy(heldFrom),
    ],
    ...(says.length > 0 && { says: layout("stack", ...says) }),
    end: press({
      key: address,
      label: "screen.document.open-passage",
      means: "screen.document.open-passage-means",
      tone: "quiet",
      on: opened,
      does: () => remember({ open: opened ? null : { is: "piece", address } }),
    }),
  };
}

/** Every passage of it that somebody marked to be cited: that one was is part of the shared record, and for what is
 *  told to nobody. */
export function passagesMarked(view: DocumentView): View {
  return subsection(
    "screen.document.passages",
    state(view.readings.pieces, ({ given: { items, next }, each: [read] }) => {
      const { memory, readings } = view;
      const turned = turnedIn(memory, "pieces");
      const asked = readings.inPart.is === "read" ? readings.inPart.value.each : [];
      const wordsOf = (address: string) => asked.find((one) => one.is === "read" && one.value.address === address);
      return together(
        items.length === 0
          ? empty("screen.document.passages-none")
          : layout(
              "sheet",
              ...items.map((piece, at) => {
                const side = read?.is === "read" ? read.value[at] : undefined;
                return row(pieceRow(view, piece, wordsOf(piece.address), side));
              }),
            ),
        // Marks that could not be read are not said to be none.
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        marksUnread(read),
        turning("pieces", turned, next, turner(view, "pieces")),
        layout("note", said("screen.document.passages-say")),
      );
    }),
  );
}
const marksUnread = (read: Reading<unknown> | undefined): View | null =>
  read === undefined || read.is === "read"
    ? null
    : read.is === "refused"
      ? turnedAway(said("screen.document.marks-unread"))
      : read.is === "unreached"
        ? undetermined(said("screen.document.marks-unread-because"))
        : null;
