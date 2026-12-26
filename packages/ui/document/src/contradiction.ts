// The screen Two documents in tension: both sides in their own words, why they were set beside each other, what the
// record states of them, and how the matter stands. What a member does about it is in `settling.ts`; a side of which the
// other may not be seen, in `unseen.ts`.

import { type CodeIn, codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { NotAPolicy } from "@civicsmith/substrate-policies";
import {
  type Ask,
  called,
  day,
  each,
  empty,
  expunged,
  heading,
  layout,
  list,
  look,
  moment,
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
  taken,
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
  isProject,
  joined,
  line,
  onceEach,
  pageAt,
  projectNamed,
  type Standings,
  sentences,
  space,
  statedBy,
  type Turned,
  turning,
  valueOf,
  type WithProjects,
  withProjects,
} from "./parts.ts";
import { documentsFound, type Finds } from "./picking.ts";
import type { PiecesRead, With } from "./seen.ts";
import { acts } from "./settling.ts";
import { unseenConflict } from "./unseen.ts";

export type Candidate = Answer<"readCandidate">;
export type Side = Candidate["a"];
export type Conflict = Answer<"unseenConflicts">["items"][number];

/** To whom something is limited: the projects whose members alone may see it, or `null`, that everybody may. */
export type Limit = readonly string[] | null;

export type Reads = {
  readonly candidate: WithProjects<Candidate>;
  readonly history: Answer<"candidateHistory">;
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
  /** Of each side that is of a document or a rule, to whom it is limited. */
  readonly limited: With<Candidate, Limit>;
  /** The persons in no public role that the question the member is writing names. */
  readonly persons: Answer<"personsNamed">;
  /** The version the member concludes on, with its legs. */
  readonly concludedOn: With<Candidate, Answer<"readVersion">>;
  /** Of each document and rule that version rests on, the first 25, to whom it is limited. */
  readonly restsLimited: With<Candidate, With<Answer<"readVersion">, Limit>>;
  /** The persons in no public role whom the question it became names, where nobody has asked it yet. */
  readonly personsInIt: With<Candidate, With<Answer<"readQuestion">, Answer<"personsNamed">>>;
};
export type Memory = {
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
    together(said(codeWord("calc.standing", is.value)), called(": “"), written(is.words), called("”")),
    is.passage === null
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

/** One side as it is written, with where it is from, its date, its kind and how settled it is said to be. */
// canon:8x26f7 — Two documents in tension
export function sideShown(title: Phrase, one: Side, held: boolean): View {
  const { words, wordsAbsent, readInPart, date, kind, by } = one;
  const standing = settled(one);
  return layout(
    "box",
    strong(said(title)),
    whence(one),
    words !== null
      ? layout("passage", written(words))
      : wordsAbsent === null
        ? undetermined(said("screen.contradiction.no-words"))
        : wordsMissing(wordsAbsent),
    // canon:8ghvb1 — Undetermined is a first-class answer
    readInPart && wordsAbsent !== "not_read" ? layout("small", said("screen.document.more-stands-here")) : null,
    layout(
      "small",
      line(
        date === null
          ? null
          : "undetermined" in date
            ? together(said("screen.contradiction.dated"), space, unstated(date.undetermined))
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
    held ? null : tag("screen.contradiction.held-no-longer", { as: "attention" }),
  );
}

const bothSides = ({ a, b, held }: Candidate): View =>
  layout(
    "areas",
    sideShown("screen.contradiction.first", a, held.a),
    sideShown("screen.contradiction.second", b, held.b),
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
        paragraph(wordsOr(raised.reason)),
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
function resolvedAs(resolved: Resolved): View {
  const { kind, by, at } = resolved;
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
    ),
    { means: "screen.contradiction.stands-means" },
  );
}
/** What was done on it, newest first. */
function history({ memory, remember, readings }: TensionView): View {
  return section(
    "screen.contradiction.history",
    state(readings.history, ({ items, next }) =>
      together(
        items.length === 0
          ? empty()
          : layout(
              "sheet",
              ...items.map(({ act: id, did, by, at, words }) =>
                row({
                  key: id,
                  mark: withIcon("clock"),
                  words: said(codeWord("contradiction.candidate-act.did", did)),
                  beneath: [called(by), moment(at)],
                  ...(words !== null && { says: written(words) }),
                }),
              ),
            ),
        turning("history", memory.history, next, (to) => remember({ history: to })),
      ),
    ),
  );
}

// ---- the screen ----

const PAGE = 25;

/** What is asked of a side to tell to whom it is limited. Of a question nothing is: one that is limited is refused
 *  whatever the member says, and the refusal says what helps. */
const limitOf = ({ side, document }: Side): readonly Ask<Limit>[] =>
  "rule" in side ? [ruleLimit(asText(side.rule.norm))] : document === null ? [] : [documentLimit(document.id)];
const documentLimit = (document: string): Ask<Limit> =>
  taken(look(OPS.heldDocument, { document }), ({ limitedTo }) => limitedTo);
/** Of the rules a policy alone is ever limited, so one that is refused as no policy (`NO_POLICY`) is everybody's. */
const ruleLimit = (norm: string): Ask<Limit> =>
  taken(look(OPS.readPolicy, { policy: norm }), ({ norm: { notPublic } }) => notPublic?.releaseBy ?? null);
const NO_POLICY: NotAPolicy = "not_a_policy";

/** What each leg rests on that may be cited though it is limited, each thing once: those of which it is asked to whom
 *  they are limited, and whether there are others, of which no op tells it. What is published is everybody's to see, and
 *  for a question see `limitOf`. */
function limitsToTell({ basis }: Answer<"readVersion">): {
  readonly asked: readonly Ask<Limit>[];
  readonly untold: boolean;
} {
  const targets = onceEach(
    basis.legs.map(({ target }) => target),
    (target) =>
      target.kind === "content"
        ? asText(target.document)
        : target.kind === "standard"
          ? asText(target.norm)
          : valueOf(target),
  );
  const asked = targets.flatMap((target) =>
    target.kind === "content"
      ? [documentLimit(asText(target.document))]
      : target.kind === "standard"
        ? [ruleLimit(asText(target.norm))]
        : [],
  );
  return {
    asked: asked.slice(0, PAGE),
    untold:
      asked.length > PAGE ||
      targets.some(({ kind }) => kind === "calculation" || kind === "occurrence" || kind === "derived_connection"),
  };
}
/** Whether what the version concluded on rests on may be limited to projects that the question isn't, so that the act
 *  refuses unless the member says that they cite it all the same: it is, or is withheld from the member, or this screen
 *  can't tell. A question that is limited is so to the project it was asked in. */
// canon:cvxbqn — Informing once, at the act, is respect
export function mayRestOnLimited({ readings: { question, restsLimited } }: TensionView): boolean {
  const asked = question.is === "read" ? question.value.each[0] : undefined;
  const version = restsLimited.is === "read" ? restsLimited.value.each[0] : undefined;
  if (asked?.is !== "read" || version?.is !== "read") return false;
  const { limited, askedIn } = asked.value;
  const { given, each: told } = version.value;
  return (
    given.basis.withheld ||
    limitsToTell(given).untold ||
    told.some((one) =>
      one.is === "read"
        ? one.value !== null && !(limited && askedIn !== null && one.value.includes(asText(askedIn)))
        : one.is === "refused"
          ? one.refusal.code !== NO_POLICY
          : one.is === "unreached",
    )
  );
}

function asks(
  candidate: string,
  within: string | null,
  memory: Memory,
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
  return {
    candidate: withProjects(read, ({ waitsFor, asking, facts }) => [
      ...waitsFor,
      ...asking.flatMap(({ project: own, named }) => [own, ...named]),
      ...facts.flatMap(({ a, b }) => [a, b].flatMap((one) => ("from" in one ? [one.from] : []))).filter(isProject),
    ]),
    history: look(OPS.candidateHistory, { candidate, after: pageAt(memory.history), limit: PAGE }),
    question: each(read, asked),
    personsInIt: each(read, (one) =>
      asked(one).map((ask) =>
        each(ask, ({ state: stands, words, about }) =>
          stands === "surfaced" ? [look(OPS.personsNamed, { text: words, subjects: about })] : [],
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
    restsLimited: each(read, (one) => version(one).map((ask) => each(ask, (of) => limitsToTell(of).asked))),
    limited: each(read, ({ a, b }) => [a, b].flatMap(limitOf)),
    ...(memory.asked !== null && { persons: look(OPS.personsNamed, { text: memory.asked.words, subjects: [] }) }),
    ...(project !== null && {
      unseen: withProjects(
        look(OPS.unseenConflicts, { project, after: pageAt(memory.unseen), limit: 200 }),
        ({ items }) => items.find((one) => one.candidate === candidate)?.named ?? [],
      ),
      responses: withProjects(
        look(OPS.conflictResponses, { project, candidate, after: pageAt(memory.responses), limit: PAGE }),
        ({ items }) => items.map((one) => one.project),
      ),
    }),
    ...(finds !== null && {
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
    bothSides(candidate),
    whyTogether(view, candidate),
    standing(view, candidate),
    acts(view, candidate),
    history(view),
  );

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
    finds: null,
    history: [],
    unseen: [],
    responses: [],
    kind: null,
    version: null,
    versions: [],
    showing: {},
    asked: null,
  },
  asks: ({ subject, within }, memory) =>
    (subject === null ? {} : asks(subject, within, memory)) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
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
