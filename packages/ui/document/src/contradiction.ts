// The screen Two documents in tension: both sides in their own words, why they were set beside each other, what the
// record states of them, and how the matter stands. What a member does about it is in `settling.ts`; a side of which the
// other may not be seen, in `unseen.ts`.

import { type CodeIn, codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import { askPersons, type Chosen } from "@civicsmith/ui-apart";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  askedHere,
  called,
  day,
  each,
  empty,
  explained,
  expunged,
  heading,
  layout,
  link,
  list,
  look,
  moment,
  NOTHING_ASKED,
  origin,
  type Phrase,
  paragraph,
  type RowParts,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  tension,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { wordsMissing } from "./citing.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asText,
  documentAt,
  FIND,
  isProject,
  joined,
  line,
  matterFrom,
  pageAt,
  projectNamed,
  type Standings,
  sentences,
  space,
  statedBy,
  type Turned,
  turning,
  type WithProjects,
  wentFrom,
  withProjects,
} from "./parts.ts";
import { documentsFound, type Finds } from "./picking.ts";
import type { PiecesRead, With } from "./seen.ts";
import { acts, asksToDiffer, recommendedAside } from "./settling.ts";
import { unseenConflict } from "./unseen.ts";

export type Candidate = Answer<"readCandidate">;
export type Side = Candidate["a"];
export type Conflict = Answer<"unseenConflicts">["items"][number];

type Labels = Answer<"factLabelsOf">;

export type Reads = {
  /** The work that members asked for about the two. */
  readonly askedWork: AskedRead;
  readonly candidate: WithProjects<Candidate>;
  readonly history: Answer<"candidateHistory">;
  /** What was done on the question it was taken up as, whose reopening takes the two up again. */
  readonly onQuestion: With<Candidate, Answer<"questionHistory">>;
  /** What the project it was opened from is told, where the member may see one side alone. */
  readonly unseen: WithProjects<Answer<"unseenConflicts">>;
  readonly responses: WithProjects<Answer<"conflictResponses">>;
  /** The question it was taken up as; and how far each respect was looked into there. */
  readonly question: With<Candidate, Answer<"readQuestion">>;
  readonly looked: With<Candidate, Answer<"contradictionQuestion">>;
  /** The versions of that question, of which an accepted one is concluded on. */
  readonly versions: With<Candidate, Answer<"versionsOf">>;
  readonly found: Answer<"search">;
  /** The marked passages of a document named to show a difference. */
  readonly showing: PiecesRead;
  /** The persons in no public role that the question the member is writing names. */
  readonly persons: With<Answer<"personsNamed">, Chosen>;
  /** The version the member concludes on, with its legs. */
  readonly concludedOn: With<Candidate, Answer<"readVersion">>;
  /** What each amount among the sides is called, by which it is told whether the words cited for it give it; and of the
   *  side of a conflict whose other side the member may not see. */
  readonly amounts?: With<Candidate, Labels>;
  readonly unseenAmounts?: With<Answer<"unseenConflicts">, Labels>;
  /** The persons in no public role whom the question it became names, where nobody has asked it yet. */
  readonly personsInIt: With<Candidate, With<Answer<"readQuestion">, With<Answer<"personsNamed">, Chosen>>>;
};
export type Memory = {
  readonly askedWork: AskedMemory;
  readonly finds: Finds;
  readonly history: Turned;
  readonly unseen: Turned;
  readonly responses: Turned;
  /** What it turned out to be, as the member is about to conclude: which fields are drawn hangs on it. */
  readonly kind: string | null;
  /** The accepted version they conclude on, and the pages turned to of the question's versions. */
  readonly version: string | null;
  readonly versions: Turned;
  /** The pages turned to of the marked passages of each document, by its id. */
  readonly showing: Readonly<Record<string, Turned>>;
  /** The question the member last wrote here, by its field, to be told whom it names. */
  readonly asked: { readonly field: string; readonly words: string } | null;
  /** What was refused for resting on something limited: taking it up (`TAKING_UP`), or concluding on a version, by its
   *  name. There the member is asked whether they cite it all the same. */
  readonly refusedLimited: readonly string[];
};
export type TensionView = ScreenView<Reads, Memory>;
/** Where the member stands in the projects that what was read here names. */
export const standingsIn = ({ readings: { candidate, unseen, responses } }: TensionView): Standings =>
  [candidate, unseen, responses].flatMap((one) => (one?.is === "read" ? one.value.standings : []));

// ---- the two sides ----

/** What isn't stated, with why. */
export const unstated = (why: "not_stated" | "several" | "not_read"): View => undetermined(said(UNSTATED[why]));
const UNSTATED = {
  not_stated: "screen.contradiction.not-stated",
  several: "screen.contradiction.several-stated",
  not_read: "screen.contradiction.not-read",
} as const;

/** That it can't be told of when a document is, with why. Where nobody has recorded a date of it, whatever its words say,
 *  that is the reason; `document` leads to where one is read and recorded. */
// canon:8ghvb1 — Undetermined is a first-class answer
const undated = (why: "not_stated" | "several" | "not_read", document: string | null): View =>
  why !== "not_stated"
    ? unstated(why)
    : together(
        undetermined(said("screen.contradiction.no-date")),
        document === null
          ? null
          : [
              space,
              link(screenAddress(FIND.findIn, { subject: document }), said("screen.contradiction.look-for-date")),
            ],
      );

/** What a document says it is, by the word its kind has. */
function kindWord(value: string): View | null {
  const word = foreignCodeWord("@civicsmith/found-recognisers" as never, value);
  return word === null ? null : said(word);
}
/** A date as a document states it: a day written out, and one less exact as it stands. */
const dateShown = (value: string): View => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? day(value) : called(value));

/** Where a side is from: a document, by its name; a question; or a rule or an amount of the record. */
function whence({ side, document }: Side): View {
  if (document !== null)
    return thing({
      kind: "document",
      id: document.id,
      name: document.title === null ? said("screen.intake.no-name") : called(document.title),
      card: [said("screen.intake.document-card")],
    });
  const question =
    "claim" in side ? asText(side.claim.question) : "conclusion" in side ? asText(side.conclusion.question) : null;
  return question === null
    ? said("rule" in side ? "screen.contradiction.a-rule" : "screen.contradiction.an-amount")
    : thing({
        kind: "question",
        id: question,
        name: said("claim" in side ? "screen.contradiction.a-claim" : "screen.contradiction.a-conclusion"),
        card: [said("screen.document.question-card")],
      });
}

/** How settled its source says that a side is, in the source's own words, with the document that says so where it is
 *  another than the side's own; nothing for what has none. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
function settled({ standing: is, document }: Side): View | null {
  if (is === null) return null;
  if ("undetermined" in is) return unsettled(is.undetermined);
  return line(
    together(
      said(codeWord("calc.standing", is.value)),
      ...(is.words === null ? [] : [called(": “"), written(is.words), called("”")]),
    ),
    is.words === null
      ? null
      : is.passage === null
        ? said("screen.money.standing-in-row")
        : is.passage.document === document?.id
          ? null
          : together(
              said("screen.contradiction.stated-by"),
              space,
              documentAt(is.passage.document, "screen.document.another-document"),
            ),
  );
}
/** That it can't be told how settled a side is, with why. */
const unsettled = (why: keyof typeof UNSTATED): View =>
  why === "several" ? unstated(why) : undetermined(said(codeWord("money", why)));

/** Asks what those sides that are amounts are called, where there are any. */
const askAmounts = (sides: readonly Side[]): readonly Ask<Labels>[] => {
  const ids = sides.flatMap(({ side }) => ("amount" in side ? [asText(side.amount)] : []));
  return ids.length === 0 ? [] : [look(OPS.factLabelsOf, { ids })];
};
/** That a side's amount wasn't found in the words cited for it, or in those of the figure that it was read from, or that
 *  this could not be read: it stands here as the side's own words. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function amountUnfound({ readings: { amounts, unseenAmounts } }: TensionView, { side }: Side): View | null {
  if (!("amount" in side)) return null;
  const [read] = [amounts, unseenAmounts].flatMap((one) => (one?.is === "read" ? (one.value?.each ?? []) : []));
  if (read === undefined || read.is === "waiting") return null;
  if (read.is !== "read") return undetermined(said("screen.money.not-found-unread"));
  const label = read.value.find(({ id }) => id === asText(side.amount))?.label;
  if (label?.inText?.amount === false) return said("screen.money.amount-not-found");
  return label?.beneath?.amount === false ? said("screen.money.amount-not-found-beneath") : null;
}

/** One side as it is written, with where it is from, its date, its kind and how settled it is said to be. */
// canon:8x26f7 — Two documents in tension
export function sideShown(view: TensionView, title: Phrase, one: Side, held: boolean): View {
  const { words, wordsAbsent, readInPart, date, kind, by, standingRemoved = [] } = one;
  const standing = settled(one);
  const unfound = amountUnfound(view, one);
  return layout(
    "box",
    strong(said(title)),
    whence(one),
    words !== null
      ? layout("passage", written(words))
      : wordsAbsent === null
        ? undetermined(said("screen.contradiction.no-words"))
        : wordsMissing(wordsAbsent),
    unfound === null ? null : layout("small", unfound),
    // canon:8ghvb1 — Undetermined is a first-class answer
    readInPart && wordsAbsent !== "not_read" ? layout("small", said("screen.document.more-stands-here")) : null,
    layout(
      "small",
      line(
        date === null
          ? null
          : "undetermined" in date
            ? together(
                said("screen.contradiction.dated"),
                space,
                one.document === null ? unstated(date.undetermined) : undated(date.undetermined, one.document.id),
              )
            : together(said("screen.contradiction.dated"), space, dateShown(date.value.value)),
        kind === null
          ? null
          : "undetermined" in kind
            ? together(said("screen.contradiction.kind-of-document"), space, unstated(kind.undetermined))
            : (kindWord(kind.value) ?? undetermined(said("screen.contradiction.kind-unworded"))),
        by === null ? null : said({ key: "screen.contradiction.held-by", values: { member: by } }),
      ),
    ),
    standing === null ? null : layout("small", standing),
    wentFrom(view, standingRemoved),
    held ? null : tag("screen.contradiction.held-no-longer", { as: "attention" }),
  );
}

const bothSides = (view: TensionView, { a, b, held }: Candidate): View =>
  layout(
    "areas",
    sideShown(view, "screen.contradiction.first", a, held.a),
    sideShown(view, "screen.contradiction.second", b, held.b),
  );

// ---- why they stand beside each other ----

const wordsOr = (words: string | null): View => (words === null ? expunged : written(words));

/** Whoever set them beside each other, and why: a machine's judgment is a proposal, said to be the machine's, and never
 *  that they do contradict each other. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const whoRaised = ({ raised }: Candidate): View =>
  raised.by === "machine"
    ? layout(
        "stack",
        origin({
          by: "machine",
          facts: together(said("screen.contradiction.judged-on"), space, moment(raised.at)),
        }),
        paragraph(said("screen.contradiction.machine-judged"), space, said(codeWord("contradiction", raised.label))),
        paragraph(explained(raised.reason)),
      )
    : layout(
        "stack",
        paragraph(
          said({ key: "screen.contradiction.member-raised", values: { member: raised.member } }),
          space,
          moment(raised.at),
        ),
        paragraph(wordsOr(raised.reason)),
      );

/** What the record states of both that bears on how they may differ, each with what states it. It is the documents' word
 *  and answers nothing. */
// canon:8x26f7 — Two documents in tension
function factRow(
  { what, a, b, same }: Candidate["facts"][number],
  sides: Pick<Candidate, "a" | "b">,
  standings: Standings,
): RowParts {
  /** The side whose own document states it, by its name on this screen. */
  const named = (id: string): Phrase =>
    id === sides.a.document?.id
      ? "screen.contradiction.first"
      : id === sides.b.document?.id
        ? "screen.contradiction.second"
        : "screen.document.a-document";
  const value = (one: typeof a): View =>
    "undetermined" in one
      ? what === "standing"
        ? unsettled(one.undetermined)
        : what === "document_date"
          ? undated(one.undetermined, null)
          : unstated(one.undetermined)
      : together(
          what === "document_kind"
            ? (kindWord(one.value) ?? undetermined(said("screen.contradiction.kind-unworded")))
            : what === "standing"
              ? said(codeWord("calc.standing", one.value as CodeIn<"calc.standing">))
              : dateShown(one.value),
          space,
          said("screen.contradiction.stated-by"),
          space,
          statedBy(one.from, named(one.from), standings),
        );
  return {
    key: `fact-${what}`,
    mark: withIcon(what === "document_date" ? "timeline" : "document"),
    words: line(value(a), value(b)),
    beneath: said(codeWord("contradiction.respect-fact.what", what)),
    end: said(
      same === null
        ? "screen.contradiction.fact-untold"
        : same
          ? "screen.contradiction.fact-same"
          : "screen.contradiction.fact-differs",
    ),
  };
}

function whyTogether(view: TensionView, candidate: Candidate): View {
  const { joined: by, saidToConflict, facts } = candidate;
  return section(
    "screen.contradiction.why",
    together(
      by === null
        ? null
        : paragraph(
            said(codeWord("contradiction", by.key)),
            ...("question" in by.through
              ? [
                  space,
                  thing({
                    kind: "question",
                    id: by.through.question,
                    name: said("screen.contradiction.the-question"),
                    card: [said("screen.document.question-card")],
                  }),
                ]
              : []),
          ),
      whoRaised(candidate),
      saidToConflict === null
        ? null
        : paragraph(
            sentences(
              said({ key: "screen.contradiction.said-to", values: { member: saidToConflict.by } }),
              moment(saidToConflict.at),
              wordsOr(saidToConflict.reason),
            ),
          ),
      facts.length === 0
        ? null
        : together(
            layout("sheet", ...facts.map((one) => row(factRow(one, candidate, standingsIn(view))))),
            layout("note", said("screen.contradiction.facts-say")),
          ),
    ),
    { means: "screen.contradiction.why-means" },
  );
}

// ---- how it stands ----

/** What binds the team in it, in a sentence for each weight. */
// canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
const BINDS = {
  lead: "screen.contradiction.binds-lead",
  duty: "screen.contradiction.binds-duty",
  plurality: "screen.contradiction.binds-plurality",
} as const;

/** How a member said the two differ, and whether anything shows it. */
const differs = ({ respects, words, shown, by, at }: NonNullable<Candidate["difference"]>): View =>
  layout(
    "box",
    paragraph(said({ key: "screen.contradiction.member-said", values: { member: by } }), space, moment(at)),
    list(respects.map(({ respect }) => said(codeWord("contradiction", respect)))),
    words === null ? null : paragraph(written(words)),
    layout("small", said(shown ? "screen.contradiction.is-shown" : "screen.contradiction.not-shown")),
  );

type Resolved = NonNullable<Candidate["resolved"]>;
/** The way to where what was done is set beside the rule that the other side states. What is concluded here says nothing of
 *  whether the rule was followed. */
// canon:537qee — Obligation against act is routed to the determination
const besideTheRule = (question: string): View =>
  layout(
    "note",
    said("screen.contradiction.matter-says"),
    space,
    link(matterFrom(question), withIcon("standard", said("screen.matter.new-title"))),
  );
function resolvedAs(resolved: Resolved): View {
  const { kind, by, at, question } = resolved;
  return layout(
    "box",
    paragraph(strong(said(codeWord("contradiction", kind)))),
    kind === "corrected"
      ? together(
          paragraph(
            said(resolved.wrong === "a" ? "screen.contradiction.first-wrong" : "screen.contradiction.second-wrong"),
            ...(resolved.error === null ? [] : [space, said(codeWord("contradiction", resolved.error))]),
          ),
          paragraph(wordsOr(resolved.reason)),
        )
      : kind === "conflict_of_norms"
        ? paragraph(
            said(
              resolved.reconciledBy === null
                ? "screen.contradiction.not-reconciled"
                : codeWord("contradiction", resolved.reconciledBy),
            ),
          )
        : null,
    kind === "obligation_against_act" && question !== null ? besideTheRule(asText(question)) : null,
    layout(
      "small",
      said({ key: "screen.contradiction.by", values: { member: asText(by) } }),
      space,
      moment(asText(at)),
    ),
  );
}

function standing(view: TensionView, candidate: Candidate): View {
  const { question } = view.readings;
  const { weight, state: stands, difference, resolved, takenUp, dismissed, waitsFor } = candidate;
  const asked = question.is === "read" ? question.value.each[0] : undefined;
  return section(
    "screen.contradiction.stands",
    together(
      paragraph(
        weight === "lead"
          ? tag(codeWord("contradiction.weight", weight))
          : tension(said(codeWord("contradiction.weight", weight))),
        space,
        said(codeWord("contradiction", stands)),
      ),
      stands === "open" ? paragraph(said(BINDS[weight])) : null,
      stands === "explained" && difference !== null ? differs(difference) : null,
      resolved === null ? null : resolvedAs(resolved as Resolved),
      resolved !== null && resolved.kind === "differ" && difference !== null ? differs(difference) : null,
      dismissed === null
        ? null
        : layout(
            "box",
            paragraph(strong(said(codeWord("contradiction", dismissed.as)))),
            dismissed.words === null ? null : paragraph(written(dismissed.words)),
            layout(
              "small",
              said({ key: "screen.contradiction.by", values: { member: dismissed.by } }),
              space,
              moment(dismissed.at),
            ),
          ),
      takenUp === null
        ? null
        : paragraph(
            sentences(
              said({ key: "screen.contradiction.taken-up-by", values: { member: takenUp.by } }),
              moment(takenUp.at),
              thing({
                kind: "question",
                id: takenUp.question,
                name: asked?.is === "read" ? written(asked.value.words) : said("screen.contradiction.its-question"),
                card: [said("screen.document.question-card")],
              }),
            ),
          ),
      waitsFor.length === 0
        ? null
        : paragraph(
            said("screen.contradiction.waits-for"),
            space,
            joined(waitsFor.map((one) => projectNamed(one, standingsIn(view)))),
          ),
      // While the page asks how the two differ they stand there.
      asksToDiffer(candidate) ? null : recommendedAside(candidate),
    ),
    { means: "screen.contradiction.stands-means" },
  );
}
/** One thing done on it, or on the question it was taken up as. */
type Done = { readonly key: string; readonly words: Phrase; readonly by: string | null; readonly at: string } & {
  readonly says: string | null;
};
/** When the question it was taken up as was reopened, each time; and whether that could be told. */
function reopenings({ readings: { onQuestion } }: TensionView): {
  readonly done: readonly Done[];
  readonly isTold: boolean;
} {
  if (onQuestion.is === "waiting") return { done: [], isTold: true };
  const [read] = onQuestion.is === "read" ? onQuestion.value.each : [];
  if (read === undefined || read.is === "waiting") return { done: [], isTold: onQuestion.is === "read" };
  if (read.is !== "read") return { done: [], isTold: false };
  const done = read.value.items.flatMap(({ did, by, at, reason }, n): Done[] =>
    did === "reopened"
      ? [{ key: `question-${n}`, words: "screen.contradiction.question-reopened", by, at, says: reason }]
      : [],
  );
  return { done, isTold: read.value.next === null };
}
/** What was done on it, newest first; among the latest of that, when its question was reopened. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
function history(view: TensionView): View {
  const { memory, remember, readings } = view;
  return section(
    "screen.contradiction.history",
    state(readings.history, ({ items, next }) => {
      const reopened = memory.history.length === 0 ? reopenings(view) : { done: [], isTold: true };
      const own = items.map(
        ({ act: key, did, by, at, words }): Done => ({
          key,
          words: codeWord("contradiction.candidate-act.did", did),
          by,
          at,
          says: words,
        }),
      );
      const done = [...own, ...reopened.done].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
      return together(
        done.length === 0
          ? empty()
          : layout(
              "sheet",
              ...done.map(({ key, words, by, at, says }) =>
                row({
                  key,
                  mark: withIcon("clock"),
                  words: said(words),
                  beneath: [by === null ? null : called(by), moment(at)],
                  ...(says !== null && { says: written(says) }),
                }),
              ),
            ),
        // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
        reopened.isTold ? null : layout("small", said("screen.contradiction.question-acts-untold")),
        turning("history", memory.history, next, (to) => remember({ history: to })),
      );
    }),
  );
}

// ---- the screen ----

const PAGE = 25;
/** The most acts on its question that are looked through for its reopening: as many as one answer gives
 *  (`INQUIRY_PAGE_MAX` of `slice/question-reading`). */
const ACTS = 200;

function asks(
  candidate: string,
  within: string | null,
  memory: Memory,
  now: () => number,
): { readonly [K in keyof Reads]?: Ask<Reads[K]> } {
  const read = look(OPS.readCandidate, { candidate });
  const project = within !== null && isProject(within) ? within : null;
  const { finds } = memory;
  /** The question it was taken up as, and the version of it that the member concludes on. */
  const asked = ({ takenUp }: Candidate) =>
    takenUp === null ? [] : [look(OPS.readQuestion, { question: takenUp.question })];
  const version = ({ takenUp }: Candidate) =>
    takenUp === null || memory.version === null
      ? []
      : [look(OPS.readVersion, { question: takenUp.question, version: memory.version })];
  const unseen = (of: string) => look(OPS.unseenConflicts, { project: of, after: pageAt(memory.unseen), limit: 200 });
  return {
    candidate: withProjects(read, ({ waitsFor, asking, facts }) => [
      ...waitsFor,
      ...asking.flatMap(({ project: own, named }) => [own, ...named]),
      ...facts.flatMap(({ a, b }) => [a, b].flatMap((one) => ("from" in one ? [one.from] : []))).filter(isProject),
    ]),
    askedWork: askAsked({ kind: "contradiction", id: candidate }, memory.askedWork),
    history: look(OPS.candidateHistory, { candidate, after: pageAt(memory.history), limit: PAGE }),
    onQuestion: each(read, ({ takenUp }) =>
      takenUp === null ? [] : [look(OPS.questionHistory, { question: takenUp.question, after: null, limit: ACTS })],
    ),
    question: each(read, asked),
    personsInIt: each(read, (one) =>
      asked(one).map((ask) =>
        each(ask, ({ state: stands, words, about }) =>
          stands === "surfaced" ? [askPersons(look(OPS.personsNamed, { text: words, subjects: about }), now)] : [],
        ),
      ),
    ),
    looked: each(read, ({ takenUp, state: stands }) =>
      takenUp === null || stands !== "taken_up"
        ? []
        : [look(OPS.contradictionQuestion, { question: takenUp.question })],
    ),
    versions: each(read, ({ takenUp, state: stands }) =>
      takenUp === null || stands !== "taken_up"
        ? []
        : [look(OPS.versionsOf, { question: takenUp.question, after: pageAt(memory.versions), limit: PAGE })],
    ),
    concludedOn: each(read, version),
    amounts: each(read, ({ a, b }) => askAmounts([a, b])),
    ...(memory.asked !== null && {
      persons: askPersons(look(OPS.personsNamed, { text: memory.asked.words, subjects: [] }), now),
    }),
    ...(project !== null && {
      unseen: withProjects(
        unseen(project),
        ({ items }) => items.find((one) => one.candidate === candidate)?.named ?? [],
      ),
      unseenAmounts: each(unseen(project), ({ items }) =>
        askAmounts(items.filter((one) => one.candidate === candidate).map(({ side }) => side)),
      ),
      responses: withProjects(
        look(OPS.conflictResponses, { project, candidate, after: pageAt(memory.responses), limit: PAGE }),
        ({ items }) => items.map((one) => one.project),
      ),
    }),
    ...(finds !== null &&
      finds.words !== "" && {
        found: documentsFound(finds.words),
        ...(finds.chosen !== null && {
          showing: each(
            look(OPS.contentOfDocument, {
              document: finds.chosen.id,
              after: pageAt(memory.showing[finds.chosen.id] ?? []),
              limit: PAGE,
            }),
            ({ items }) => items.map(({ document, address }) => look(OPS.readContent, { document, address })),
          ),
        }),
      }),
  };
}

const whole = (view: TensionView, candidate: Candidate): View =>
  together(
    wentFrom(view, candidate.removed),
    bothSides(view, candidate),
    whyTogether(view, candidate),
    standing(view, candidate),
    acts(view, candidate),
    askedBesides(view, candidate),
    history(view),
  );
/** What was asked for about the two that no part of this page asks for as they stand: once they are decided, how they may
 *  differ is asked nowhere, and what was asked before stands here. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
function askedBesides(view: TensionView, candidate: Candidate): View | null {
  const besides = askedHere(view, { but: asksToDiffer(candidate) ? ["respects"] : [] });
  return besides === null ? null : section("screen.shell.asked-besides", besides);
}

/** Whether the member was answered as one who may not see both sides. What stands behind that isn't told apart. */
const notShown = ({ readings: { candidate } }: TensionView): boolean =>
  candidate.is === "refused" && candidate.refusal.code === "candidate_unknown";

// canon:8x26f7 — Two documents in tension
export const contradiction: Screen<Reads, Memory> = {
  id: "contradiction",
  at: AT.contradiction,
  frame: "working",
  title: "screen.contradiction.title",
  place: "projects",
  opens: ["contradiction"],
  path: ({ address: { within } }) =>
    within === null || !isProject(within)
      ? []
      : [
          {
            words: said("screen.document.back-to-project"),
            to: screenAddress(["app", "project", ":subject"], { subject: within }),
          },
        ],
  memory: {
    askedWork: NOTHING_ASKED,
    finds: null,
    history: [],
    unseen: [],
    responses: [],
    kind: null,
    version: null,
    versions: [],
    showing: {},
    asked: null,
    refusedLimited: [],
  },
  asks: ({ subject, within }, memory, _me, _beside, now) =>
    (subject === null ? {} : asks(subject, within, memory, now)) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { address, readings } = view;
    if (address.subject === null)
      return together(
        heading("screen.contradiction.purpose", "screen.contradiction.title"),
        layout("note", said("screen.contradiction.none-named")),
      );
    // canon:y0s1z3 — Be told of a conflict with a record I cannot see, ask to resolve it, and respond
    if (notShown(view) && address.within !== null && isProject(address.within))
      return unseenConflict(view, address.subject, address.within);
    return together(
      heading("screen.contradiction.purpose", "screen.contradiction.title", said("screen.contradiction.says")),
      state(readings.candidate, (candidate) => whole(view, candidate)),
    );
  },
};
