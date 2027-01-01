// What the package declares: itself, its one bundle type, and its ops with the parsers their arguments enter by.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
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
import { TABLES } from "./tables.ts";
import {
  type Check,
  either,
  fields,
  list,
  must,
  number,
  oneOf,
  orNull,
  parser,
  text,
  wording,
  yesNo,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-projects");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const PROJECT_WORK_ID: IdKind<"PWORK"> = must(
  declareIdKind("PWORK", "opaque", null, false),
  "the id kind of a project's work",
);

export const PROJECTS_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PROJECT_WORK_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "kernel-authority"]
      .concat(["slice-project-stances", "slice-project-journal", "slice-inquiry", "slice-question-reading"])
      .concat(["slice-steps", "slice-understanding", "slice-aspirations", "slice-case-drafts", "slice-publication"])
      .concat(["slice-public-read", "slice-operations", "slice-standing-acts"])
      .concat(["substrate-entities", "substrate-calendar", "substrate-money", "substrate-money-sums"])
      .concat(["substrate-ties"])
      .concat(["intake-capture"])
      .map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

export const WORK_TYPE: BundleType = must(
  declareBundleType(must(parseObjectTypeName("project_work"), "project_work"), PROJECT_WORK_ID, [
    {
      version: 1,
      headings: [],
      machine: {
        states: ["open", "closed"],
        legacyStates: [],
        // canon:97q32s — A member authors every transition that binds
        transitions: [
          { from: "open", to: "closed", binds: true },
          { from: "closed", to: "open", binds: true },
        ],
        retired: [],
        lowest: "open",
      },
    },
  ]),
  "the bundle type of a project's work",
);
export const WORK_STATE = { open: "open" as StateName, closed: "closed" as StateName } as const;
export const PROJECTS_TYPES: readonly BundleType[] = Object.freeze([WORK_TYPE]);

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung = "reasoned",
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
/** A read, for whoever the gate lets in, the assistant in a run over the project among them: with what it is for and
 *  what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const classes = ["interface", "assistant"] as const;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const PAGE = { after: orNull(text), limit: number } satisfies Readonly<Record<string, Check>>;
const need: Check = either(
  fields({
    needs: oneOf("flow"),
    progression: text,
    of: text,
    through: orNull(text),
    ofKind: orNull(text),
    amount: orNull(
      fields({
        min: orNull(text),
        max: orNull(text),
        currency: text,
        kind: orNull(text),
        phase: orNull(text),
        from: orNull(text),
        to: orNull(text),
      }),
    ),
    stages: list(text),
    letter: orNull(text),
    share: number,
  }),
  fields({ needs: oneOf("evidence"), question: text, capture: orNull(text), connection: orNull(text) }),
);

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  closeProject: parser<ArgsOf<typeof C.closeProject>>({
    project: text,
    as: oneOf("resolved", "superseded", "abandoned"),
    why: orNull(text),
    supersededBy: orNull(text),
  }),
  reopenProject: parser<ArgsOf<typeof C.reopenProject>>({ project: text, reason: text }),
  projectLife: parser<ArgsOf<typeof C.projectLife>>({ project: text, ...PAGE }),
  projectStage: parser<ArgsOf<typeof C.projectStage>>({ project: text }),
  caseReadiness: parser<ArgsOf<typeof C.caseReadiness>>({ project: text, ...PAGE }),
  stateObjective: parser<ArgsOf<typeof C.stateObjective>>({
    project: text,
    statement: wording,
    scope: fields({ about: list(text), from: orNull(text), to: orNull(text) }),
    reason: orNull(text),
    acknowledged: list(text),
    was: orNull(text),
  }),
  setCondition: parser<ArgsOf<typeof C.setCondition>>({
    project: text,
    needs: list(need),
    reason: text,
    acknowledged: list(text),
    was: orNull(text),
  }),
  objectiveHistory: parser<ArgsOf<typeof C.objectiveHistory>>({ project: text, ...PAGE }),
  progressOf: parser<ArgsOf<typeof C.progressOf>>({ project: text }),
  instancesOf: parser<ArgsOf<typeof C.instancesOf>>({
    project: text,
    need: text,
    state: orNull(oneOf("meets", "short", "undetermined")),
    ...PAGE,
  }),
  gapsOf: parser<ArgsOf<typeof C.gapsOf>>({ project: text, ...PAGE }),
  draftReport: parser<ArgsOf<typeof C.draftReport>>({ project: text, question: orNull(text), ...PAGE }),
  watchWork: parser<ArgsOf<typeof C.watchWork>>({ project: text, watched: yesNo, reason: text }),
  readProject: parser<ArgsOf<typeof C.readProject>>({ project: text }),
  flagsOn: parser<ArgsOf<typeof C.flagsOn>>({ project: text, ...PAGE }),
  lookedAtFlag: parser<ArgsOf<typeof C.lookedAtFlag>>({ project: text, on: text, note: wording, seen: text }),
  startFrom: parser<ArgsOf<typeof C.startFrom>>({ project: text, from: text, reason: text }),
  wordsKept: parser<ArgsOf<typeof C.wordsKept>>({ project: text, ...PAGE }),
  expungeFromProject: parser<ArgsOf<typeof C.expungeFromProject>>({
    project: text,
    what: either(fields({ acts: list(text) }), fields({ purged: text })),
    ground: either(
      fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
      fields({ ground: oneOf("court_order"), order: text }),
      fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
    ),
    reason: text,
  }),
};

const said = shapes.text;
const PROJECT = { project: said("The project's id.") };
const PAGED = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
};

export const closeProject: typeof C.closeProject = act("close_project", PARSE.closeProject);
export const reopenProject: typeof C.reopenProject = act("reopen_project", PARSE.reopenProject);
export const projectLife: typeof C.projectLife = look("project_life", PARSE.projectLife, {
  purpose: "Tells whether a project is open or closed, and each time it was closed or opened again, newest first.",
  args: shapes.record("Which project.", { ...PROJECT, ...PAGED }),
});
export const projectStage: typeof C.projectStage = look("project_stage", PARSE.projectStage, {
  purpose: "Tells how far a project has come, what earned each stage, and what one not reached would take.",
  args: shapes.record("Which project.", PROJECT),
});
export const caseReadiness: typeof C.caseReadiness = look("case_readiness", PARSE.caseReadiness, {
  purpose: "Lists a project's cases, each with how ready it is by its own evidence.",
  args: shapes.record("Whose cases.", { ...PROJECT, ...PAGED }),
});
export const stateObjective: typeof C.stateObjective = act("state_objective", PARSE.stateObjective);
export const setCondition: typeof C.setCondition = act("set_condition", PARSE.setCondition);
export const objectiveHistory: typeof C.objectiveHistory = look("objective_history", PARSE.objectiveHistory, {
  purpose: "Lists every objective and condition a project had, with who wrote each, when and why, newest first.",
  args: shapes.record("Whose objective.", { ...PROJECT, ...PAGED }),
});
export const progressOf: typeof C.progressOf = look("progress_of", PARSE.progressOf, {
  purpose:
    "Tells how far the record has come toward a project's condition, need by need, worked out from the record now. `removed` names a document from which something was removed that an instance was judged by, a stage or an amount of it, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which project.", PROJECT),
});
export const instancesOf: typeof C.instancesOf = look("instances_of", PARSE.instancesOf, {
  purpose:
    "Lists the instances of a flow that one need of a project's condition reads, those that fall short first. `removed` names a document from which something was removed that an instance was judged by, a stage or an amount of it, and the day: say so, and that the answer is what is left. `unfound` names figures counted whose amount or day wasn't found in the words cited for them, or for the figure one was read from: say that the total rests on what members entered.",
  args: shapes.record("Which need, and which of its instances.", {
    ...PROJECT,
    need: said("The need's key, as the project's progress gives it."),
    state: shapes.orNull(
      shapes.word("Only instances that stand so, or null for any.", ["meets", "short", "undetermined"]),
    ),
    ...PAGED,
  }),
});
export const gapsOf: typeof C.gapsOf = look("gaps_of", PARSE.gapsOf, {
  purpose:
    "Lists what a project's condition needs that the record doesn't hold yet: the work list. `removed` is as `progress_of` has it.",
  args: shapes.record("Whose gaps.", { ...PROJECT, ...PAGED }),
});
export const draftReport: typeof C.draftReport = look("draft_report", PARSE.draftReport, {
  purpose:
    "Drafts a status report from the record: what was done, found, waits and is missing since the last one kept for the same.",
  args: shapes.record("What the report is on.", {
    ...PROJECT,
    question: shapes.orNull(said("The id of a question the project draws on, or null for all its work.")),
    ...PAGED,
  }),
});
export const watchWork: typeof C.watchWork = act("watch_work", PARSE.watchWork, "reversible");
export const readProject: typeof C.readProject = look("read_project", PARSE.readProject, {
  purpose:
    "Tells what a project set out to establish, what would decide it, how far the record has come, and what goes on in it.",
  args: shapes.record("Which project.", PROJECT),
});
export const flagsOn: typeof C.flagsOn = look("flags_on", PARSE.flagsOn, {
  purpose: "Lists what of a project's own work is to be looked at again, since something it cites moved.",
  args: shapes.record("Whose flags.", { ...PROJECT, ...PAGED }),
});
export const lookedAtFlag: typeof C.lookedAtFlag = act("looked_at_flag", PARSE.lookedAtFlag);
export const startFrom: typeof C.startFrom = act("start_from", PARSE.startFrom, "reversible");
export const wordsKept: typeof C.wordsKept = look("words_kept", PARSE.wordsKept, {
  purpose: "Lists every text that members wrote in a project, those replaced since among them, newest first.",
  args: shapes.record("Whose words.", { ...PROJECT, ...PAGED }),
});
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromProject: typeof C.expungeFromProject = act(
  "expunge_from_project",
  PARSE.expungeFromProject,
  "terminal",
  { asksPassword: true },
);
