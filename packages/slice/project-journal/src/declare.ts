// What the package declares: itself, its bundle types, and its ops with the parsers their arguments enter by.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType, type StateName } from "@civicsmith/kernel-record";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Holds } from "./acts.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  either,
  fields,
  flag,
  json,
  list,
  must,
  number,
  oneOf,
  orNull,
  parser,
  selected,
  text,
  wording,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-project-journal");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

const kindOf = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`);
export const PROJECT_MILESTONES_ID: IdKind<"PMILE"> = kindOf("PMILE");
export const PROJECT_SELECTION_ID: IdKind<"PSEL"> = kindOf("PSEL");
export const ACCOUNT_ID: IdKind<"PACCT"> = kindOf("PACCT");

export const PROJECT_JOURNAL_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PROJECT_MILESTONES_ID, PROJECT_SELECTION_ID, ACCOUNT_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-notice", "slice-project-stances", "slice-standing-acts"]
      .concat(["slice-inquiry", "slice-steps", "slice-understanding", "slice-content", "slice-find"])
      .concat(["substrate-entities", "substrate-time"])
      .map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

/** What a bundle is while it holds what members wrote, and what an account is once its author withdrew it. */
export const KEPT_STATE = "kept";
const WITHDRAWN_STATE = "withdrawn";
const typeOf = (name: Holds, kind: IdKind<string>, withdraws: boolean): BundleType =>
  must(
    declareBundleType(must(parseObjectTypeName(name), name), kind, [
      {
        version: 1,
        headings: [],
        machine: {
          states: withdraws ? [KEPT_STATE, WITHDRAWN_STATE] : [KEPT_STATE],
          legacyStates: [],
          transitions: withdraws ? [{ from: KEPT_STATE, to: WITHDRAWN_STATE, binds: true }] : [],
          retired: [],
          lowest: KEPT_STATE,
        },
      },
    ]),
    `the bundle type ${name}`,
  );
export const TYPE_OF: Readonly<Record<Holds, BundleType>> = Object.freeze({
  project_selection: typeOf("project_selection", PROJECT_SELECTION_ID, false),
  project_milestones: typeOf("project_milestones", PROJECT_MILESTONES_ID, false),
  project_account: typeOf("project_account", ACCOUNT_ID, true),
});
/** The state an account enters as its author withdraws it. */
export const WITHDRAWN: StateName = must(
  ((name) => (name === undefined ? { ok: false as const, code: "absent" } : { ok: true as const, value: name }))(
    TYPE_OF.project_account.schemas[0]?.machine.transitions[0]?.to,
  ),
  "the state of what was withdrawn",
);
export const PROJECT_JOURNAL_TYPES: readonly BundleType[] = Object.freeze(Object.values(TYPE_OF));

/** The questions of the interview, in the order they are asked. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
export const INTERVIEW_QUESTIONS: typeof C.INTERVIEW_QUESTIONS = Object.freeze([
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
] as const);

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. None here is refused because the project is closed, and none is without return. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung = "reversible",
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const RECALLED = ["interview", "shared_note", "claim"] as const;
const PAGE = { after: orNull(text), limit: number } satisfies Readonly<Record<string, Check>>;
const waited: Check = either(fields({ question: text }), fields({ step: text }));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  changeSelection: parser<ArgsOf<typeof C.changeSelection>>({
    project: text,
    add: either(list(selected), fields({ held: text, thoughMoved: flag })),
    remove: list(selected),
    why: orNull(text),
  }),
  undoSelection: parser<ArgsOf<typeof C.undoSelection>>({ project: text, change: text }),
  selection: parser<ArgsOf<typeof C.selection>>({ project: text, ...PAGE }),
  selectionHistory: parser<ArgsOf<typeof C.selectionHistory>>({ project: text, ...PAGE }),
  projectSkeleton: parser<ArgsOf<typeof C.projectSkeleton>>({ project: text, ...PAGE }),
  setMilestone: parser<ArgsOf<typeof C.setMilestone>>({
    project: text,
    milestone: orNull(text),
    name: wording,
    day: text,
    waitsFor: list(waited),
    reason: orNull(text),
    was: orNull(text),
  }),
  takeOffMilestone: parser<ArgsOf<typeof C.takeOffMilestone>>({
    project: text,
    milestone: text,
    item: orNull(waited),
    reason: text,
    was: text,
  }),
  remindMeOfMilestone: parser<ArgsOf<typeof C.remindMeOfMilestone>>({
    project: text,
    milestone: text,
    on: orNull(text),
  }),
  milestones: parser<ArgsOf<typeof C.milestones>>({ project: text, ...PAGE }),
  keepReport: parser<ArgsOf<typeof C.keepReport>>({
    project: text,
    question: orNull(text),
    text: wording,
    rests: list(text),
    corrects: orNull(text),
  }),
  reports: parser<ArgsOf<typeof C.reports>>({ project: text, question: orNull(text), ...PAGE }),
  keepInterview: parser<ArgsOf<typeof C.keepInterview>>({
    project: text,
    answers: list(fields({ to: oneOf(INTERVIEW_QUESTIONS), answer: wording })),
    step: orNull(text),
    corrects: orNull(text),
    acknowledged: list(text),
  }),
  shareNote: parser<ArgsOf<typeof C.shareNote>>({ project: text, note: text, acknowledged: list(text) }),
  withdrawAccount: parser<ArgsOf<typeof C.withdrawAccount>>({ project: text, account: text }),
  recordClaim: parser<ArgsOf<typeof C.recordClaim>>({
    project: text,
    text: wording,
    from: orNull(text),
    body: orNull(text),
    acknowledged: list(text),
  }),
  tieToClaim: parser<ArgsOf<typeof C.tieToClaim>>({
    project: text,
    claim: text,
    tie: either(fields({ step: text }), fields({ found: orNull(selected) })),
  }),
  accounts: parser<ArgsOf<typeof C.accounts>>({ project: text, kinds: orNull(list(oneOf(RECALLED))), ...PAGE }),
  keepOwnWords: parser<ArgsOf<typeof C.keepOwnWords>>({
    project: text,
    words: text,
    marks: list(fields({ sentence: text, as: oneOf(["fact", "opinion", "question", "own_doing"]), cites: list(json) })),
    language: text,
  }),
  ownWords: parser<ArgsOf<typeof C.ownWords>>({ project: text, ...PAGE }),
  ifTheyLeave: parser<ArgsOf<typeof C.ifTheyLeave>>({ project: text, member: orNull(text) }),
};

const said = shapes.text;
const PROJECT = { project: said("The project's id.") };
const PAGED = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
};

export const changeSelection: typeof C.changeSelection = act("change_selection", PARSE.changeSelection);
export const undoSelection: typeof C.undoSelection = act("undo_selection", PARSE.undoSelection);
export const selection: typeof C.selection = look("selection", PARSE.selection, {
  purpose: "Lists what a project selected as bearing on its work, by id or by passage, newest first.",
  args: shapes.record("Whose selection.", { ...PROJECT, ...PAGED }),
});
export const selectionHistory: typeof C.selectionHistory = look("selection_history", PARSE.selectionHistory, {
  purpose: "Lists each change of what a project selected, with who made it and why, newest first.",
  args: shapes.record("Whose selection.", { ...PROJECT, ...PAGED }),
});
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const projectSkeleton: typeof C.projectSkeleton = look("project_skeleton", PARSE.projectSkeleton, null);

export const setMilestone: typeof C.setMilestone = act("set_milestone", PARSE.setMilestone);
export const takeOffMilestone: typeof C.takeOffMilestone = act(
  "take_off_milestone",
  PARSE.takeOffMilestone,
  "reasoned",
);
export const remindMeOfMilestone: typeof C.remindMeOfMilestone = act(
  "remind_me_of_milestone",
  PARSE.remindMeOfMilestone,
);
export const milestones: typeof C.milestones = look("milestones", PARSE.milestones, {
  purpose:
    "Lists a project's milestones, those that stand first and by their day: what each waits for, and whether it is met.",
  args: shapes.record("Whose milestones.", { ...PROJECT, ...PAGED }),
});

export const keepReport: typeof C.keepReport = act("keep_report", PARSE.keepReport);
export const reports: typeof C.reports = look("reports", PARSE.reports, {
  purpose: "Lists the status reports members kept on a project or on one of its questions, newest first.",
  args: shapes.record("Which reports.", {
    ...PROJECT,
    question: shapes.orNull(said("The question's id, or null for every report of the project.")),
    ...PAGED,
  }),
});

export const keepInterview: typeof C.keepInterview = act("keep_interview", PARSE.keepInterview);
export const shareNote: typeof C.shareNote = act("share_note", PARSE.shareNote);
export const withdrawAccount: typeof C.withdrawAccount = act("withdraw_account", PARSE.withdrawAccount);
export const recordClaim: typeof C.recordClaim = act("record_claim", PARSE.recordClaim);
export const tieToClaim: typeof C.tieToClaim = act("tie_to_claim", PARSE.tieToClaim);
export const accounts: typeof C.accounts = look("accounts", PARSE.accounts, {
  purpose:
    "Lists what a project's members recall and shared, newest first: interviews, notes, and claims to find. None is evidence.",
  args: shapes.record("Which accounts.", {
    ...PROJECT,
    kinds: shapes.orNull(
      shapes.list("Which kinds, or null for all.", shapes.word("What an account is.", RECALLED), {
        most: RECALLED.length,
      }),
    ),
    ...PAGED,
  }),
});

// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const keepOwnWords: typeof C.keepOwnWords = act("keep_own_words", PARSE.keepOwnWords);
export const ownWords: typeof C.ownWords = look("own_words", PARSE.ownWords, null);
export const ifTheyLeave: typeof C.ifTheyLeave = look("if_they_leave", PARSE.ifTheyLeave, null);
