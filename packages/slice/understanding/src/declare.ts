// What the package declares: itself, its id kind, its limits, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  declareWorkKind,
  type OpenProposalsAsked,
  openProposalsShape,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  type Check,
  either,
  flag,
  ground,
  KINDS,
  listOf,
  matter,
  must,
  number,
  orNull,
  parser,
  reasonGiven,
  record,
  refuse,
  STATED,
  text,
  word,
  wording,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-understanding");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const HYPOTHESIS_ID: IdKind<"HYP"> = must(
  declareIdKind("HYP", "opaque", null, false),
  "the id kind of a hypothesis",
);

export const UNDERSTANDING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([HYPOTHESIS_ID]),
  dependsOn: Object.freeze(
    [
      "intake-withholding",
      "kernel-dimension",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-citing",
      "slice-content",
      "slice-inquiry",
      "slice-question-reading",
      "slice-steps",
      "substrate-entities",
      "substrate-interest-checks",
      "substrate-money",
      "substrate-money-sums",
      "substrate-obligations",
      "substrate-patterns",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- limits ----

export const UNDERSTANDING_PAGE_MAX: typeof C.UNDERSTANDING_PAGE_MAX = 200;
export const TEXT_MAX: typeof C.TEXT_MAX = Object.freeze({ statement: 4000, reason: 2000, note: 100000 });
export const ABOUT_MAX: typeof C.ABOUT_MAX = 50;
export const SIDE_BY_SIDE_MAX: typeof C.SIDE_BY_SIDE_MAX = 20;
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const FALSE_ALARMS_MAX: typeof C.FALSE_ALARMS_MAX = "0.20";

// ---- ops ----

/** What an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that can never be undone always says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, admitted to a member's session and to the assistant, which is told what it is for and what it takes. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  return must(
    declareOp<A, "one", T, K, LookNature>({ ...base, name, classes, nature: "look", parse: parses, model }),
    `the op ${name}`,
  );
};
/** An op that proposes, admitted to a member's session and to the assistant, or to the assistant alone. */
const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, K, ProposeNature> =>
  must(
    declareOp<A, "one", T, K, ProposeNature>({
      ...base,
      name,
      classes,
      nature: "propose",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );
/** A read of what is a member's own, admitted to their session alone. */
const ownLook = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const paged = { after: orNull(text), limit: number };
/** Arguments in one of the envelopes of `kernel/work`, which `envelope` reads, and what this package asks beside them. */
const enveloped =
  <E extends object, B extends object>(
    envelope: (input: unknown) => Outcome<E, "arguments_malformed">,
    beside: Readonly<Record<string, Check>>,
    holds: (envelope: E) => boolean = () => true,
  ) =>
  (input: unknown): Outcome<E & B, "arguments_malformed"> => {
    if (typeof input !== "object" || input === null) return parser<E & B>({})(input);
    const entries = Object.entries(input);
    const read = envelope(Object.fromEntries(entries.filter(([key]) => !Object.hasOwn(beside, key))));
    const more = parser<B>(beside)(Object.fromEntries(entries.filter(([key]) => Object.hasOwn(beside, key))));
    if (!read.ok) return read;
    if (!more.ok) return more;
    return holds(read.value) ? accept({ ...read.value, ...more.value }) : refuse("arguments_malformed");
  };
const hypothesisTaken = record({ ...STATED, statement: text });
type Taking = Acceptance<C.HypothesisTaken>;
/** Whether what a member states in place of a proposal's words is of its shape. */
const isTaking = ({ taken }: Taking): boolean => taken.uptake === "as_proposed" || hypothesisTaken(taken.content);
const hypothesisProposed = record({
  ...STATED,
  question: text,
  project: orNull(text),
  statement: text,
  how: text,
  from: listOf(record({ matter, contributes: text })),
});
const said = { ...STATED, statement: wording, acknowledged: listOf(text) };
const subjects = listOf(either(record({ entity: text }), record({ document: text })));
const NOTICED_STATES = ["open", "adopted", "asked", "deferred", "set_aside"] as const;
const isSome = (value: unknown): boolean => Array.isArray(value) && value.length > 0;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  holdHypothesis: parser<ArgsOf<typeof C.holdHypothesis>>({
    ...said,
    question: text,
    project: orNull(text),
    fromFinding: orNull(text),
  }),
  reviseHypothesis: parser<ArgsOf<typeof C.reviseHypothesis>>({
    ...said,
    hypothesis: text,
    reason: reasonGiven,
    was: orNull(text),
  }),
  withdrawHypothesis: parser<ArgsOf<typeof C.withdrawHypothesis>>({ hypothesis: text, reason: reasonGiven }),
  hypotheses: parser<ArgsOf<typeof C.hypotheses>>({ question: text, withdrawn: flag, ...paged }),
  readHypothesis: parser<ArgsOf<typeof C.readHypothesis>>({ hypothesis: text, ...paged }),
  sayBearing: parser<ArgsOf<typeof C.sayBearing>>({
    hypothesis: text,
    weighed: either(record({ leg: text }), matter),
    bears: orNull(word("for", "against", "neither")),
    why: orNull(reasonGiven),
  }),
  weighSideBySide: parser<ArgsOf<typeof C.weighSideBySide>>({ question: text, hypotheses: listOf(text), ...paged }),
  proposeHypothesis: enveloped<ArgsOf<typeof C.proposeHypothesis>, object>(parseProposed, {}, ({ proposal }) =>
    hypothesisProposed(proposal),
  ),
  askForHypotheses: parser<ArgsOf<typeof C.askForHypotheses>>({ question: text }),
  openHypothesisProposals: enveloped<OpenProposalsAsked, { readonly question: string | null }>(
    parseOpenProposalsAsked,
    { question: orNull(text) },
  ),
  readHypothesisProposal: parser<ArgsOf<typeof C.readHypothesisProposal>>({ proposal: text }),
  takeUpHypothesis: enveloped<Taking, Omit<ArgsOf<typeof C.takeUpHypothesis>, keyof Taking>>(
    parseAcceptance,
    { project: orNull(text), acknowledged: listOf(text) },
    isTaking,
  ),
  takeUpHypothesisForTeam: enveloped<Taking, Omit<ArgsOf<typeof C.takeUpHypothesisForTeam>, keyof Taking>>(
    parseAcceptance,
    { reason: reasonGiven, acknowledged: listOf(text) },
    isTaking,
  ),
  setHypothesisAside: parseSettingAside,
  writeNote: parser<ArgsOf<typeof C.writeNote>>({ text }),
  reviseNote: parser<ArgsOf<typeof C.reviseNote>>({ note: text, text, was: text }),
  deleteNote: parser<ArgsOf<typeof C.deleteNote>>({ note: text }),
  noteBecame: parser<ArgsOf<typeof C.noteBecame>>({ note: text, made: text }),
  notes: parser<ArgsOf<typeof C.notes>>(paged),
  noticedFindings: parser<ArgsOf<typeof C.noticedFindings>>({
    project: orNull(text),
    states: orNull(listOf(word(...NOTICED_STATES))),
    ...paged,
  }),
  readNoticed: parser<ArgsOf<typeof C.readNoticed>>({ finding: text, project: orNull(text), ...paged }),
  noticedDecisions: parser<ArgsOf<typeof C.noticedDecisions>>({
    project: orNull(text),
    finding: orNull(text),
    ...paged,
  }),
  decideNoticed: parser<ArgsOf<typeof C.decideNoticed>>({
    finding: text,
    project: orNull(text),
    decide: word("adopted", "deferred", "set_aside"),
    reason: orNull(reasonGiven),
  }),
  askOfNoticed: parser<ArgsOf<typeof C.askOfNoticed>>({
    finding: text,
    words: wording,
    about: subjects,
    project: orNull(text),
    acknowledged: listOf(text),
  }),
  surfaceNoticed: parser<ArgsOf<typeof C.surfaceNoticed>>({ finding: text, words: text, about: subjects }),
  hypothesisWords: parser<ArgsOf<typeof C.hypothesisWords>>({ hypothesis: text, ...paged }),
  expungeFromHypotheses: parser<ArgsOf<typeof C.expungeFromHypotheses>>({
    // One that names nothing asks for nothing.
    what: either(record({ purged: text }), (value) => {
      const named = value as { readonly acts?: unknown; readonly proposals?: unknown };
      return (
        record({ acts: listOf(text), proposals: listOf(text) })(value) &&
        (isSome(named.acts) || isSome(named.proposals))
      );
    }),
    ground,
    reason: text,
  }),
};

export const pageShapes: Readonly<Record<"after" | "limit", ArgumentShape>> = {
  after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: UNDERSTANDING_PAGE_MAX }),
};

export const holdHypothesis: typeof C.holdHypothesis = act("hold_hypothesis", PARSE.holdHypothesis, "reversible");
export const reviseHypothesis: typeof C.reviseHypothesis = act(
  "revise_hypothesis",
  PARSE.reviseHypothesis,
  "reversible",
);
export const withdrawHypothesis: typeof C.withdrawHypothesis = act(
  "withdraw_hypothesis",
  PARSE.withdrawHypothesis,
  "reversible",
);
export const hypotheses: typeof C.hypotheses = look("hypotheses", PARSE.hypotheses, {
  purpose:
    "Lists what members suppose about a question, oldest first. Each is a hypothesis: a member's supposition with no grade, never a fact, and nothing rests on it.",
  args: shapes.record("Which hypotheses.", {
    question: shapes.text("The question's id."),
    withdrawn: shapes.flag("Whether to include those that were withdrawn."),
    ...pageShapes,
  }),
});
export const readHypothesis: typeof C.readHypothesis = look("read_hypothesis", PARSE.readHypothesis, {
  purpose:
    "Reads one hypothesis a member holds, and all that was done on it, newest first. It is a supposition with no grade, never a fact.",
  args: shapes.record("Which hypothesis.", { hypothesis: shapes.text("The hypothesis' id."), ...pageShapes }),
});
export const sayBearing: typeof C.sayBearing = act("say_bearing", PARSE.sayBearing, "reversible");
export const weighSideBySide: typeof C.weighSideBySide = look("weigh_side_by_side", PARSE.weighSideBySide, {
  purpose:
    "Sets hypotheses of one question side by side: for each piece of evidence, how members said it bears on each, and what nobody has weighed yet. It names no likeliest.",
  args: shapes.record("Which hypotheses.", {
    question: shapes.text("The question's id."),
    hypotheses: shapes.list("The ids of the hypotheses to compare, all of that question.", shapes.text("An id."), {
      least: 1,
      most: SIDE_BY_SIDE_MAX,
    }),
    ...pageShapes,
  }),
});

// ---- the system's own hypotheses ----

const matterShape = shapes.either("Something the record holds, or a passage of a document.", [
  shapes.record("Something the record holds, by its id.", { record: shapes.text("Its id.") }),
  shapes.record("A passage of a document.", {
    piece: shapes.record("The passage.", {
      document: shapes.text("The document's id."),
      address: shapes.text("The passage's address, as a read of the document gave it."),
    }),
  }),
]);
export const proposeHypothesis: typeof C.proposeHypothesis = propose("propose_hypothesis", PARSE.proposeHypothesis, {
  purpose:
    "Proposes a hypothesis that might explain what a question holds. It is kept apart, marked as machine work, and is nobody's until a member takes it up. Say how it was worked out and what each thing contributes; never say how likely, important or suspicious anything is.",
  args: proposedShape(
    shapes.record("The hypothesis.", {
      question: shapes.text("The question's id."),
      project: shapes.orNull(shapes.text("Always null: the run says which project it is over.")),
      kind: shapes.word(
        "That one thing led to another, that two are the same, that two are connected, that something went from one to the other, or anything else.",
        KINDS,
      ),
      statement: shapes.text("What is supposed, in plain words, at most 4,000 characters."),
      joins: shapes.orNull(
        shapes.record("The two different things it joins, in order. Null is allowed for the kind other alone.", {
          from: matterShape,
          to: matterShape,
        }),
      ),
      about: shapes.list("What else it is about.", matterShape, { most: ABOUT_MAX }),
      how: shapes.text("How it was worked out, at most 4,000 characters."),
      from: shapes.list(
        "Each thing it was worked out from.",
        shapes.record("One thing.", {
          matter: matterShape,
          contributes: shapes.text("What it contributes to the hypothesis, at most 2,000 characters."),
        }),
        { least: 1, most: ABOUT_MAX },
      ),
    }),
  ),
});
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const HYPOTHESIS_WORK: typeof C.HYPOTHESIS_WORK = must(
  declareWorkKind<{ readonly question: string }, C.HypothesisProposal>("hypotheses", proposeHypothesis, false),
  "the kind of work by which hypotheses are asked for",
);
export const askForHypotheses: typeof C.askForHypotheses = act(
  "ask_for_hypotheses",
  PARSE.askForHypotheses,
  "reversible",
);
export const openHypothesisProposals: typeof C.openHypothesisProposals = look(
  "open_hypothesis_proposals",
  PARSE.openHypothesisProposals,
  {
    purpose:
      "Lists the hypotheses proposed that no member has decided on, oldest first, each with how it was worked out. None is a member's hypothesis, and none is a fact.",
    args: {
      ...openProposalsShape,
      properties: {
        ...openProposalsShape.properties,
        question: shapes.orNull(shapes.text("The question's id, or null for those of any question.")),
      },
      required: [...openProposalsShape.required, "question"],
    },
  },
);
export const readHypothesisProposal: typeof C.readHypothesisProposal = look(
  "read_hypothesis_proposal",
  PARSE.readHypothesisProposal,
  {
    purpose:
      "Reads one proposed hypothesis: what it supposes, how it was worked out and from what, and what members decided of it.",
    args: shapes.record("Which proposal.", { proposal: shapes.text("The proposal's id.") }),
  },
);
export const takeUpHypothesis: typeof C.takeUpHypothesis = act(
  "take_up_hypothesis",
  PARSE.takeUpHypothesis,
  "reversible",
);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpHypothesisForTeam: typeof C.takeUpHypothesisForTeam = act(
  "take_up_hypothesis_for_team",
  PARSE.takeUpHypothesisForTeam,
  "reasoned",
  { asksPassword: false },
);
export const setHypothesisAside: typeof C.setHypothesisAside = act(
  "set_hypothesis_aside",
  PARSE.setHypothesisAside,
  "terminal",
  { asksPassword: false },
);

// ---- what the system noticed ----

const projectShape = (what: string) => shapes.orNull(shapes.text(what));
export const noticedFindings: typeof C.noticedFindings = look("noticed_findings", PARSE.noticedFindings, {
  purpose:
    "Lists what the system's own checks noticed that nobody asked for, by its newest instance. Each is a hint and never a fact. A source named in `unread` could not be read, so what it noticed is not known.",
  args: shapes.record("Which findings.", {
    project: projectShape("The project's id, or null for what belongs to no project."),
    states: shapes.orNull(
      shapes.list(
        "Those nobody decided on, or those last decided so; null for any.",
        shapes.word("One.", NOTICED_STATES),
      ),
    ),
    ...pageShapes,
  }),
});
export const readNoticed: typeof C.readNoticed = look("read_noticed", PARSE.readNoticed, {
  purpose:
    "Reads one thing the system's checks noticed, with every instance of it, newest first, how it was derived and how often its check is wrong. It is a hint and never a fact.",
  args: shapes.record("Which finding.", {
    finding: shapes.text(
      "The finding's key, or the name that a question's origin gives for the finding it was made from.",
    ),
    project: projectShape("The project whose decision to answer, or null for the one made outside any."),
    ...pageShapes,
  }),
});
export const noticedDecisions: typeof C.noticedDecisions = look("noticed_decisions", PARSE.noticedDecisions, {
  purpose:
    "Lists what members of a project decided of what the system's checks noticed, newest first, earlier decisions too, each with its reason and what the finding said then.",
  args: shapes.record("Which decisions.", {
    project: projectShape("The project's id, or null for what was decided outside any."),
    finding: shapes.orNull(shapes.text("The finding's key, or null for every finding.")),
    ...pageShapes,
  }),
});
export const decideNoticed: typeof C.decideNoticed = act("decide_noticed", PARSE.decideNoticed, "reversible");
export const askOfNoticed: typeof C.askOfNoticed = act("ask_of_noticed", PARSE.askOfNoticed, "reversible");
export const surfaceNoticed: typeof C.surfaceNoticed = propose(
  "surface_noticed",
  PARSE.surfaceNoticed,
  {
    purpose:
      "Raises one question from something the system's checks noticed, for all its instances together. It stands as surfaced until a member asks it, and decides nothing of the finding.",
    args: shapes.record("The question.", {
      finding: shapes.text("The finding's key, as `noticed_findings` answers it."),
      words: shapes.text("The question, in one line of plain words."),
      about: shapes.list(
        "What the question is about.",
        shapes.either("A person, body, office or place, or a document.", [
          shapes.record("Something in the registry.", { entity: shapes.text("Its id.") }),
          shapes.record("A document.", { document: shapes.text("Its id.") }),
        ]),
      ),
    }),
  },
  ["assistant"],
);

// ---- every text kept, and removing what may not be held ----

export const hypothesisWords: typeof C.hypothesisWords = look("hypothesis_words", PARSE.hypothesisWords, {
  purpose:
    "Lists every text members wrote on a hypothesis and on what bears on it, replaced and taken back ones too, newest first, each with the act that wrote it.",
  args: shapes.record("Which hypothesis.", { hypothesis: shapes.text("The hypothesis' id."), ...pageShapes }),
});
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromHypotheses: typeof C.expungeFromHypotheses = act(
  "expunge_from_hypotheses",
  PARSE.expungeFromHypotheses,
  "terminal",
  { asksPassword: true },
);

// ---- a member's private notes ----

export const writeNote: typeof C.writeNote = act("write_note", PARSE.writeNote, "reversible");
export const reviseNote: typeof C.reviseNote = act("revise_note", PARSE.reviseNote, "reversible");
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const deleteNote: typeof C.deleteNote = act("delete_note", PARSE.deleteNote, "terminal", { asksPassword: true });
export const noteBecame: typeof C.noteBecame = act("note_became", PARSE.noteBecame, "reversible");
export const notes: typeof C.notes = ownLook("notes", PARSE.notes);
