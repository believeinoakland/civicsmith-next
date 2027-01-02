// The screen Document: one captured document whole. What it reads, and the order in which its parts stand.

import { foreignCodeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  askAsked,
  askedHere,
  called,
  each,
  heading,
  identifier,
  layout,
  link,
  look,
  moment,
  needs,
  refreshed,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  taken,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { whyHere } from "./brought.ts";
import { passagesMarked, questionsIn, whatCitesIt } from "./cited.ts";
import { askFigures, figuresRead } from "./figures.ts";
import { actionsOf, cameFrom, matchedWith, removedForGood, thisCopy, wentForGood } from "./keeping.ts";
import { withLines } from "./lines.ts";
import { carriedLinks } from "./links.ts";
import { lookedThrough } from "./looked.ts";
import { rereadAsked } from "./mending.ts";
import { isMatch, itNames, namedIds, namedIn } from "./naming.ts";
import { citations, legsAsked } from "./newer.ts";
import { OPS } from "./ops.ts";
import { AT, FIND, isProject, namedAs, pageAt, space, standingOf, wentFrom, withProjects } from "./parts.ts";
import { askApart, documentsFound, subjectsFound, themesFound } from "./picking.ts";
import { pictured } from "./pictured.ts";
import { isBeside, readFrom, readIt, UNITS } from "./reading.ts";
import { fingerprint, recordOfCopy } from "./record.ts";
import {
  BEGINS,
  type DocumentView,
  type ListName,
  type Memory,
  type Reads,
  turnedIn,
  type WithSubjects,
} from "./seen.ts";
import { atItsHead, howItStands, senderWrote } from "./standing.ts";
import { type ReadOfIt, subjectsMeasured } from "./stating.ts";
import { connections, documentsAt, drawnHere, inThemes } from "./tied.ts";
import { versions } from "./versions.ts";

/** The most items of a list shown at once; and of one whose items are each asked about. */
const PAGE = 50;
const ASKED_ABOUT = 25;
/** The most parts of it that are asked for with what came of looking through each, as many as one page of them holds. */
const PARTS = 200;
/** The most ids whose names are asked for at once, and the most placements of a theme looked through for its own. */
const LABELS = 500;

/** The fields of this page in which a subject is looked for. */
const SUBJECTS: readonly string[] = ["who", "named", "figures"];

/** Asks for readings, and for what the entities are called that the figures they tell of are of. */
const withSubjects = <T>(ask: Ask<T>, says: (answer: T) => readonly ReadOfIt[]): Ask<WithSubjects<T>> =>
  taken(
    each(ask, (answer) => {
      const ids = subjectsMeasured(says(answer)).slice(0, LABELS);
      return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids })];
    }),
    ({ given, each: [called] }) => ({ ...given, called }),
  );

function asks(
  { subject: document, within }: { readonly subject: string; readonly within: string | null },
  memory: Memory,
  now: () => number,
): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const { open, finds, passage, stating } = memory;
  const isSubject = finds !== null && SUBJECTS.includes(finds.for);
  const marked = (one: string, name: ListName) =>
    refreshed(look(OPS.contentOfDocument, { ...listed(name, ASKED_ABOUT), document: one }));
  // How far a passage's place was read changes as the document is read further, beside the text that shows it.
  // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
  const read = ({ document, address, readInPart }: { document: string; address: string; readInPart: boolean }) => {
    const asked = look(OPS.readContent, { document, address });
    return readInPart ? refreshed(asked) : asked;
  };
  const piecesOf = (one: string, name: ListName) => each(marked(one, name), ({ items }) => items.map(read));
  const others = (ids: readonly string[]) => ids.map((one) => look(OPS.heldDocument, { document: one }));
  const listed = (name: ListName, limit = PAGE) => ({ document, after: pageAt(turnedIn(memory, name)), limit });
  // Beside another copy both begin at one place, however far the member read on in this one.
  // canon:02fp31 — See the versions the record holds of one address
  const from = readFrom(memory.view === "copies" ? { page: memory.page, on: [] } : memory);
  // What a look at the source found settles by itself after the act was answered.
  // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
  const settling = <T>(ask: Ask<T>): Ask<T> => (memory.lookedNow ? refreshed(ask) : ask);
  return {
    document: each(settling(look(OPS.heldDocument, { document })), ({ address, addressCut }) =>
      // What was cut back names no one document, so nothing else is a version of it.
      address === null || addressCut
        ? []
        : [settling(look(OPS.heldAt, { at: { address }, after: pageAt(turnedIn(memory, "versions")), limit: PAGE }))],
    ),
    limits: each(look(OPS.heldDocument, { document }), ({ limitedTo }) => (limitedTo ?? []).map(standingOf)),
    confided: each(look(OPS.heldDocument, { document }), ({ limitedTo }) =>
      limitedTo === null
        ? []
        : [
            withProjects(look(OPS.limitedDocuments, { document, mine: false, after: null, limit: 1 }), ({ items }) =>
              items.flatMap((one) => one.limitedTo),
            ),
          ],
    ),
    looked: lookedThrough(document),
    askedWork: askAsked({ kind: "document", id: document }, memory.askedWork),
    ...((memory.confiding === "share" || memory.confiding === "limit" || (within !== null && isProject(within))) && {
      ownProjects: look(OPS.ownProjects, {}),
    }),
    ...(memory.confiding === "share" && {
      bearings: look(OPS.limitedBearings, { document }),
      listed: each(look(OPS.directory, { after: null, limit: PAGE }), () =>
        memory.listedOn.map((after) => look(OPS.directory, { after, limit: PAGE })),
      ),
    }),
    ...(memory.confiding === "hand" &&
      memory.handle !== null && {
        members: look(OPS.membersByHandle, { beginning: memory.handle || null, after: null, limit: PAGE }),
      }),
    // A member learns that a later state is held as soon as somebody says what the figures here are.
    // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
    brought: each(refreshed(look(OPS.whyBroughtIn, { documents: [document] })), ([why]) =>
      others([...new Set((why?.later ?? []).map((one) => one.document))].slice(0, ASKED_ABOUT)),
    ),
    // What is being read lands piece by piece, and others may ask for it to be read again.
    // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
    text: refreshed(look(OPS.textOf, { document })),
    words: refreshed(look(OPS.readText, { document, from, limit: UNITS })),
    ...(memory.view === "page" && {
      lines: withLines(document, look(OPS.readText, { document, from, limit: UNITS }), memory.page),
    }),
    unread: look(OPS.unreadOf, listed("unread")),
    resting: each(
      look(OPS.restingOn, { on: document, after: pageAt(turnedIn(memory, "resting")), limit: ASKED_ABOUT }),
      ({ items }) => questionsIn(items).map((question) => look(OPS.readQuestion, { question })),
    ),
    pieces: each(marked(document, "pieces"), ({ items }) =>
      items.length === 0
        ? []
        : [look(OPS.marksOn, { sides: items.map(({ address }) => ({ passage: { document, address } })) })],
    ),
    inPart: each(marked(document, "pieces"), ({ items }) => items.filter(({ readInPart }) => readInPart).map(read)),
    links: each(look(OPS.linksOf, listed("links", ASKED_ABOUT)), ({ items }) =>
      items.flatMap(({ target }) => (target === null ? [] : [look(OPS.heldDocument, { document: target })])),
    ),
    parts: look(OPS.partsOf, listed("parts")),
    arrivals: look(OPS.sourcesOf, { document }),
    genuine: look(OPS.shownGenuineStated, { document, after: null, limit: 1 }),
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
    proposals: withSubjects(
      look(OPS.openReadingProposals, { request: null, ...listed("proposals", ASKED_ABOUT) }),
      ({ items }) => items.map(({ proposal }) => proposal.proposes),
    ),
    proposalsAside: withSubjects(
      look(OPS.openReadingProposals, { request: null, aside: true, ...listed("proposalsAside", ASKED_ABOUT) }),
      ({ items }) => items.map(({ proposal }) => proposal.proposes),
    ),
    stated: withSubjects(look(OPS.statedReadings, listed("stated", ASKED_ABOUT)), ({ items }) =>
      items.map(({ holds }) => holds),
    ),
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
    // What was asked for is looked through in the background.
    // canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
    interpreted: refreshed(look(OPS.interpretedParts, { document, after: null, limit: PARTS })),
    figures: askFigures(document),
    namesWent: look(OPS.referencesRemoved, { document }),
    figuresWent: taken(look(OPS.factsRemoved, { document }), ({ removed }) => removed),
    tablesWent: taken(look(OPS.tablesRemoved, { document }), ({ removed }) => removed),
    datesWent: look(OPS.datesRemoved, { document }),
    drawn: each(
      look(OPS.connectionsOf, { of: document, after: pageAt(turnedIn(memory, "drawn")), limit: ASKED_ABOUT }),
      ({ items }) => others(documentsAt(drawnHere(items), document)),
    ),
    asserted: each(look(OPS.asserted, { document, limit: PAGE }), ({ member, source, containment }) =>
      others(documentsAt([...member, ...source, ...containment], document)),
    ),
    placed: each(look(OPS.themesOf, { document }), ({ themes }) =>
      themes.slice(0, ASKED_ABOUT).map((theme) => look(OPS.readTheme, { theme, limit: LABELS })),
    ),
    matched: each(look(OPS.matchesRecorded, listed("matched", ASKED_ABOUT)), ({ items }) =>
      others([...new Set(items.map((one) => matchedWith(one, document)))]),
    ),
    origins: look(OPS.originsDeclared, { document }),
    // Why a copy was refused, and that one can be used, come after the asking.
    redactions: refreshed(look(OPS.redactionsOf, { document })),
    wentForGood: settling(look(OPS.removalTold, { document })),
    letters: each(refreshed(look(OPS.lettersQuoting, { document })), ({ letters }) =>
      actionsOf(letters)
        .slice(0, ASKED_ABOUT)
        .map((action) => look(OPS.readAction, { action })),
    ),
    ...(memory.isHeldBack && {
      holdsOn: each(look(OPS.heldDocument, { document }), ({ limitedTo }) =>
        (limitedTo ?? []).map((project) =>
          refreshed(look(OPS.litigationHolds, { on: { project }, released: false, after: null, limit: ASKED_ABOUT })),
        ),
      ),
    }),
    watches: withProjects(
      settling(
        look(OPS.watches, {
          which: "all",
          project: null,
          address: null,
          document,
          after: null,
          limit: ASKED_ABOUT,
        }),
      ),
      ({ items }) => items.map(({ project }) => project),
    ),
    saving: look(OPS.archiveSaving, {}),
    needs: needs({ kind: "document", id: document }),
    photo: look(OPS.photoMarks, { document }),
    payers: look(OPS.myAi, { project: null }),
    ...(passage !== null && {
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: PAGE }),
    }),
    ...(open?.is === "arrival" && { sourceParts: look(OPS.sourcePartStanding, {}) }),
    ...(open?.is === "piece" && { piece: refreshed(look(OPS.readContent, { document, address: open.address })) }),
    ...(open?.is === "newer" && { newer: look(OPS.newerCopiesOf, { document, address: open.address }) }),
    ...(open?.is === "name" && {
      naming: each(
        look(OPS.documentsNaming, {
          names: open.key === null ? { label: open.label } : { key: open.key },
          after: pageAt(turnedIn(memory, "naming")),
          limit: ASKED_ABOUT,
        }),
        ({ items }) => others(namedIn(items, document)),
      ),
    }),
    ...(open?.is === "contradicts" && {
      mine: piecesOf(document, "mine"),
      ...(finds?.for === "contradicts" &&
        finds.chosen !== null && { theirs: piecesOf(finds.chosen.id, `theirs-${finds.chosen.id}`) }),
    }),
    ...askApart(
      [
        ...[...(isSubject && finds.chosen !== null ? [finds.chosen] : []), ...stating.of].map(({ id }) => id),
        ...(memory.wrong === null ? [] : [memory.wrong.entity]),
      ],
      now,
    ),
    ...(finds !== null &&
      finds.words !== "" &&
      (isSubject
        ? { subjects: subjectsFound(finds.words, now) }
        : finds.for === "theme"
          ? { themes: themesFound(finds.words) }
          : { found: documentsFound(finds.words) })),
    ...(memory.reread !== null && {
      rereading: look(OPS.rereadCost, { documents: [rereadAsked(document, memory.reread)] }),
    }),
    ...(memory.transcribe !== null && {
      transcribing: look(OPS.transcriptionCost, { document, project: null, ...memory.transcribe }),
      ais: look(OPS.aiCatalog, { project: null }),
    }),
    ...(memory.how === "pages" && { pages: look(OPS.pagesOf, listed("pages")) }),
  };
}

/** That a figure, a table or a date read from it went. This page lists none of these, so it is told once, at its head. */
function readingsWent(view: DocumentView): View {
  const { figuresWent, tablesWent, datesWent } = view.readings;
  const all = [figuresWent, tablesWent, datesWent];
  const untold = all.find(({ is }) => is === "refused" || is === "unreached");
  return together(
    wentFrom(
      view,
      all.flatMap((one) => (one.is === "read" ? one.value : [])),
    ),
    untold === undefined ? null : state(untold, () => null),
  );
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

/** What was asked for about it, which nothing on this page asks for. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
function askedAbout(view: DocumentView): View | null {
  const asked = askedHere(view, { but: [] });
  return asked === null ? null : section("screen.shell.asked-besides", asked);
}

/** The ways to looking through it, for whatever the member came from, and to the public registers, for the project they
 *  came from. */
// canon:a91wgz — Document
const waysFrom = ({ address: { subject, within } }: DocumentView): View =>
  layout(
    "acts",
    link(screenAddress(FIND.findIn, { subject, within }), withIcon("search", said("screen.find-in.title")), {
      as: "button",
    }),
    link(
      screenAddress(FIND.registers, { subject: within !== null && isProject(within) ? within : null }),
      withIcon("search", said("screen.registers.title")),
      { as: "button" },
    ),
  );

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
  asks: ({ subject, within }, memory, _me, _beside, now) =>
    (subject === null ? {} : asks({ subject, within }, memory, now)) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    if (view.address.subject === null)
      return together(
        heading("screen.document.purpose", "screen.document.title"),
        layout("note", said("screen.document.none-named")),
      );
    if (view.memory.expunged !== null) return together(headed(view), removedForGood(view.memory.expunged));
    const went = wentForGood(view);
    if (went !== null) return together(headed(view), went);
    return together(
      headed(view),
      state(view.readings.document, ({ given: held }) =>
        together(
          atItsHead(view, held),
          whyHere(view, held),
          howItStands(view, held),
          readingsWent(view),
          senderWrote(held),
          waysFrom(view),
          pictured(view),
          readIt(view, held),
          versions(view, held),
          citations(view),
          recordOfCopy(view, held),
          fingerprint(held),
          whatCitesIt(view),
          passagesMarked(view),
          carriedLinks(view),
          itNames(view, held.document),
          figuresRead(view),
          connections(view, held.document),
          inThemes(view, held.document),
          thisCopy(view, held),
          cameFrom(view, held),
          askedAbout(view),
        ),
      ),
    );
  },
};
