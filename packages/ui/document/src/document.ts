// The screen Document: one captured document whole. What it reads, and the order in which its parts stand.

import { foreignCodeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  each,
  heading,
  identifier,
  layout,
  look,
  moment,
  refreshed,
  type Screen,
  said,
  screenAddress,
  state,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { passagesMarked, questionsIn, whatCitesIt } from "./cited.ts";
import { cameFrom, thisCopy } from "./keeping.ts";
import { carriedLinks } from "./links.ts";
import { rereadAsked } from "./mending.ts";
import { isMatch, itNames, namedIds } from "./naming.ts";
import { citations, legsAsked } from "./newer.ts";
import { OPS } from "./ops.ts";
import { AT, isProject, namedAs, pageAt, space } from "./parts.ts";
import { documentsFound, subjectsFound, themesFound } from "./picking.ts";
import { isBeside, readFrom, readIt, UNITS } from "./reading.ts";
import { fingerprint, recordOfCopy } from "./record.ts";
import { BEGINS, type DocumentView, type ListName, type Memory, type Reads, turnedIn } from "./seen.ts";
import { atItsHead, howItStands, senderWrote } from "./standing.ts";
import { connections, documentsAt, drawnHere, inThemes, themesAt } from "./tied.ts";
import { versions } from "./versions.ts";

/** The most items of a list shown at once; and of one whose items are each asked about. */
const PAGE = 50;
const ASKED_ABOUT = 25;
/** The most ids whose names are asked for at once, and the most connections looked through for themes. */
const LABELS = 500;

function asks(document: string, memory: Memory): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const { open, finds, passage } = memory;
  const piecesOf = (one: string) =>
    each(look(OPS.contentOfDocument, { document: one, after: null, limit: ASKED_ABOUT }), ({ items }) =>
      items.map(({ address }) => look(OPS.readContent, { document: one, address })),
    );
  const others = (ids: readonly string[]) => ids.map((one) => look(OPS.heldDocument, { document: one }));
  const listed = (name: ListName, limit = PAGE) => ({ document, after: pageAt(turnedIn(memory, name)), limit });
  const from = readFrom(memory);
  return {
    document: each(look(OPS.heldDocument, { document }), ({ address, addressCut }) =>
      // What was cut back names no one document, so nothing else is a version of it.
      address === null || addressCut
        ? []
        : [look(OPS.heldAt, { at: { address }, after: pageAt(turnedIn(memory, "versions")), limit: PAGE })],
    ),
    // What is being read lands piece by piece, and others may ask for it to be read again.
    // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
    text: refreshed(look(OPS.textOf, { document })),
    words: refreshed(look(OPS.readText, { document, from, limit: UNITS })),
    unread: look(OPS.unreadOf, listed("unread")),
    resting: each(
      look(OPS.restingOn, { on: document, after: pageAt(turnedIn(memory, "resting")), limit: ASKED_ABOUT }),
      ({ items }) => questionsIn(items).map((question) => look(OPS.readQuestion, { question })),
    ),
    pieces: each(look(OPS.contentOfDocument, listed("pieces")), ({ items }) =>
      items.length === 0
        ? []
        : [look(OPS.marksOn, { sides: items.map(({ address }) => ({ passage: { document, address } })) })],
    ),
    links: each(look(OPS.linksOf, listed("links", ASKED_ABOUT)), ({ items }) =>
      items.flatMap(({ target }) => (target === null ? [] : [look(OPS.heldDocument, { document: target })])),
    ),
    parts: look(OPS.partsOf, listed("parts")),
    arrivals: look(OPS.sourcesOf, { document }),
    seen: look(OPS.observationsOf, listed("seen")),
    accounts: look(OPS.captureAccounts, { document }),
    ...(memory.judged !== null && { verdicts: look(OPS.linkVerdicts, { document, index: memory.judged }) }),
    ...(memory.view === "copies" &&
      memory.against !== null && {
        otherWords: look(OPS.readText, {
          document: memory.against.document,
          from: readFrom({ page: memory.page, on: [] }),
          limit: UNITS,
        }),
        change: look(
          OPS.compareCaptures,
          memory.against.earlier
            ? { before: memory.against.document, after: document }
            : { before: document, after: memory.against.document },
        ),
      }),
    ...(memory.holds === "pictures" && { pictures: look(OPS.picturesOf, listed("holds")) }),
    ...(isBeside(memory.holds) && { beside: look(OPS.besideText, { ...listed("holds"), what: memory.holds }) }),
    ...(memory.how === "readings" && { readings: look(OPS.readingsOf, listed("readings")) }),
    review: look(OPS.reviewForRelease, { document }),
    typings: look(OPS.typingsOf, listed("typings")),
    proposals: look(OPS.openReadingProposals, { request: null, ...listed("proposals", ASKED_ABOUT) }),
    noticed: each(
      look(OPS.restingOn, { on: document, after: pageAt(turnedIn(memory, "resting")), limit: ASKED_ABOUT }),
      ({ items }) =>
        legsAsked(items).map(({ question, leg }) =>
          look(OPS.newerCopiesNoticed, { question, version: null, leg: String(leg) }),
        ),
    ),
    names: each(look(OPS.resolutionsFor, { document }), (names) =>
      names.some(isMatch) ? [look(OPS.labelsOf, { ids: namedIds(names).slice(0, LABELS) })] : [],
    ),
    drawn: each(
      look(OPS.connectionsOf, { of: document, after: pageAt(turnedIn(memory, "drawn")), limit: ASKED_ABOUT }),
      ({ items }) => others(documentsAt(drawnHere(items), document)),
    ),
    asserted: each(look(OPS.asserted, { document, limit: PAGE }), ({ member, source, containment }) =>
      others(documentsAt([...member, ...source, ...containment], document)),
    ),
    placed: each(look(OPS.connectionsOf, { of: document, after: null, limit: LABELS }), ({ items }) =>
      themesAt(items, document).map((theme) => look(OPS.readTheme, { theme, limit: LABELS })),
    ),
    redactions: look(OPS.redactionsOf, { document }),
    photo: look(OPS.photoMarks, { document }),
    payers: look(OPS.myAi, { project: null }),
    ...(passage !== null && {
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: PAGE }),
    }),
    ...(open?.is === "piece" && { piece: look(OPS.readContent, { document, address: open.address }) }),
    ...(open?.is === "newer" && { newer: look(OPS.newerCopiesOf, { document, address: open.address }) }),
    ...(open?.is === "name" && {
      naming: look(OPS.documentsNaming, {
        names: open.key === null ? { label: open.label } : { key: open.key },
        after: null,
        limit: PAGE,
      }),
    }),
    ...(open?.is === "contradicts" && {
      mine: piecesOf(document),
      ...(finds?.for === "contradicts" && finds.chosen !== null && { theirs: piecesOf(finds.chosen.id) }),
    }),
    ...(finds !== null &&
      (finds.for === "who"
        ? { subjects: subjectsFound(finds.words) }
        : finds.for === "theme"
          ? { themes: themesFound(finds.words) }
          : { found: documentsFound(finds.words) })),
    ...(memory.reread !== null && {
      rereading: look(OPS.rereadCost, { documents: [rereadAsked(document, memory.reread)] }),
    }),
    ...(memory.transcribe !== null && {
      transcribing: look(OPS.transcriptionCost, { document, project: null, ...memory.transcribe }),
    }),
    ...(memory.how === "pages" && { pages: look(OPS.pagesOf, listed("pages")) }),
  };
}

/** The document's name, with what it is, when it came in and from where. */
// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
function headed({ readings: { document, text } }: DocumentView): View {
  if (document.is !== "read") return heading("screen.document.purpose", "screen.document.title");
  const { given: held } = document.value;
  const type = text.is === "read" ? (text.value.reading?.profile.kind.type ?? null) : null;
  const kind = type === null ? null : foreignCodeWord("@civicsmith/found-recognisers" as never, type);
  const says = [
    ...(kind === null ? [] : [said(kind), called(" · ")]),
    said("screen.intake.entered"),
    space,
    moment(held.entered),
    ...(held.address === null ? [] : [called(" · "), identifier(held.address)]),
  ];
  const name = namedAs(held);
  return heading(
    "screen.document.purpose",
    name === "" ? "screen.intake.no-name" : { thing: written(name), card: [said("screen.intake.document-card")] },
    says,
  );
}

// canon:a91wgz — Document
export const document: Screen<Reads, Memory> = {
  id: "document",
  at: AT.document,
  frame: "working",
  title: "screen.document.title",
  place: "projects",
  opens: ["document"],
  path: ({ address: { within } }) =>
    within === null
      ? []
      : [
          isProject(within)
            ? {
                words: said("screen.document.back-to-project"),
                to: screenAddress(["app", "project", ":subject"], { subject: within }),
              }
            : {
                words: said("screen.document.back-to-question"),
                to: screenAddress(["app", "question", ":subject"], { subject: within }),
              },
        ],
  memory: BEGINS,
  asks: ({ subject }, memory) =>
    (subject === null ? {} : asks(subject, memory)) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    if (view.address.subject === null)
      return together(
        heading("screen.document.purpose", "screen.document.title"),
        layout("note", said("screen.document.none-named")),
      );
    return together(
      headed(view),
      state(view.readings.document, ({ given: held }) =>
        together(
          atItsHead(view, held),
          howItStands(view, held),
          senderWrote(held),
          readIt(view, held),
          versions(view, held),
          citations(view),
          recordOfCopy(view, held),
          fingerprint(held),
          whatCitesIt(view),
          passagesMarked(view),
          carriedLinks(view),
          itNames(view, held.document),
          connections(view, held.document),
          inThemes(view, held.document),
          thisCopy(view, held),
          cameFrom(view, held),
        ),
      ),
    );
  },
};
