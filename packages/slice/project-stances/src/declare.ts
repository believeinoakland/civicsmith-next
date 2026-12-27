// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import type { PackageDeclaration, ProjectScope } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { AXES } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { nameOf, PACKAGE_NAME, PROJECT_BAR_ID, STANCE_ID } from "./ids.ts";
import { PROJECTS_PAGE_MAX } from "./pages.ts";
import { STANCE, STATES } from "./stance-table.ts";
import { TABLES } from "./tables.ts";
import { type Check, isObject, json, must, number, orNull, parser, text } from "./values.ts";

export const PROJECT_STANCES_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PROJECT_BAR_ID, STANCE_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-notice",
      "slice-bias",
      "slice-citing",
      "slice-import-lens",
      "slice-inquiry",
      "slice-publication",
      "slice-question-reading",
      "slice-reevaluation",
    ].map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. Each can be undone by another, but for what its record keeps. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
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
/** A read, by a member or by the assistant in a run over the project, as the gate lets each. */
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes: ["interface", "assistant"], nature: "look", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const among =
  (...words: readonly (string | null)[]): Check =>
  (value) =>
    words.includes(value as string | null);
/** A bar sets a letter on at least one axis, and capture has no D. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
const bar: Check = (value) =>
  isObject(value) &&
  Object.keys(value).length === 2 &&
  among("A", "B", "C", null)(value.capture) &&
  among("A", "B", "C", "D", null)(value.connection) &&
  (value.capture !== null || value.connection !== null);

const flag: Check = (value) => typeof value === "boolean";
/** The mark of a machine's draft beside a text, which is stated for every text, `null` for none. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
const mark: Check = (value) => parseDraftMark(value).ok;
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    parser(checks)(value).ok;
const wording = fields({ words: text, drafted: mark });
/** What an absence of a falsifier is said by. What is stated is judged by the act, which says what is wrong with it. */
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
const falsifier: Check = (value) =>
  fields({ stated: text })(value) || fields({ none: (none) => none === true })(value) || fields({})(value);
const effect: Check = (value) =>
  fields({ did: among("lowered"), axis: among(...AXES), to: among("A", "B", "C", "D") })(value) ||
  fields({ did: among("excluded", "inference_refused") })(value);
const states: Check = (value) => Array.isArray(value) && value.every(among(...STATES));
const ACT = { project: text, question: text, was: text };
const PAGED = { project: text, after: orNull(text), limit: number };

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  declareBar: parser<ArgsOf<typeof C.declareBar>>({
    project: text,
    bar: orNull(bar),
    reason: text,
    was: orNull(text),
  }),
  projectBar: parser<ArgsOf<typeof C.projectBar>>(PAGED),
  drawOn: parser<ArgsOf<typeof C.drawOn>>({ project: text, question: text }),
  setStance: parser<ArgsOf<typeof C.setStance>>({ ...ACT, to: among(...STANCE.setStance.to), reason: text }),
  standOn: parser<ArgsOf<typeof C.standOn>>({ ...ACT, version: orNull(text), reason: text }),
  // What is answered of an office is judged by the act, which says what is wrong with it.
  conclude: parser<ArgsOf<typeof C.conclude>>({
    ...ACT,
    version: text,
    falsifier,
    falsifierDrafted: mark,
    againstOffice: json,
    comment: orNull(wording),
    limited: flag,
    seen: orNull(text),
  }),
  withdrawConclusion: parser<ArgsOf<typeof C.withdrawConclusion>>({ ...ACT, reason: text }),
  lookedAgain: parser<ArgsOf<typeof C.lookedAgain>>({ ...ACT, note: wording, seen: text }),
  applyInProject: parser<ArgsOf<typeof C.applyInProject>>({
    ...ACT,
    leg: orNull(text),
    statement: fields({ set: text, statement: text }),
    effect: orNull(effect),
  }),
  stances: parser<ArgsOf<typeof C.stances>>({ ...PAGED, states: orNull(states) }),
  readStance: parser<ArgsOf<typeof C.readStance>>({ ...PAGED, question: text }),
  whereEvidenceStands: parser<ArgsOf<typeof C.whereEvidenceStands>>(PAGED),
};

const said = shapes.text;
/** The shape of every page's own arguments. */
export const PAGE = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: PROJECTS_PAGE_MAX }),
};
export const PROJECT = said("The project's id.");

export const declareBar: typeof C.declareBar = act("declare_bar", PARSE.declareBar, "reasoned");
export const projectBar: typeof C.projectBar = look("project_bar", PARSE.projectBar, {
  purpose: "Reads the standard of evidence a project declared, the team's default beside it, and each it had before.",
  args: shapes.record("Which project.", { project: PROJECT, ...PAGE }),
});

export const drawOn: typeof C.drawOn = act("draw_on_question", PARSE.drawOn, "reversible");
export const setStance: typeof C.setStance = act("set_stance", PARSE.setStance, "reasoned");
export const standOn: typeof C.standOn = act("stand_on_version", PARSE.standOn, "reversible");
export const conclude: typeof C.conclude = act("conclude_for_project", PARSE.conclude, "reasoned");
export const withdrawConclusion: typeof C.withdrawConclusion = act(
  "withdraw_project_conclusion",
  PARSE.withdrawConclusion,
  "reasoned",
);
export const lookedAgain: typeof C.lookedAgain = act("looked_again", PARSE.lookedAgain, "reasoned");
export const applyInProject: typeof C.applyInProject = act("apply_in_project", PARSE.applyInProject, "reversible");
export const stances: typeof C.stances = look("project_stances", PARSE.stances, {
  purpose:
    "Lists the questions a project draws on, with where the project itself stands on each, the last changed first.",
  args: shapes.record("Which project's, and which of them.", {
    project: PROJECT,
    states: shapes.orNull(
      shapes.list(
        "Those that stand so, or null for every one but those the project left.",
        shapes.word("Where the project stands on a question.", STATES),
      ),
    ),
    ...PAGE,
  }),
});
export const readStance: typeof C.readStance = look("read_project_stance", PARSE.readStance, {
  purpose:
    "Reads where a project stands on one question: its conclusion, how strong the evidence reads under its lens, what is to be looked at again, and every act on it. `removed` of the reading names a document from which something was removed that the evidence is read by, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which project and question.", {
    project: PROJECT,
    question: said("The question's id."),
    ...PAGE,
  }),
});
export const whereEvidenceStands: typeof C.whereEvidenceStands = look(
  "where_evidence_stands",
  PARSE.whereEvidenceStands,
  {
    purpose:
      "Reads how the evidence stands on each question a project draws on: its strength beside the project's bar, and how many legs support the claim and cut against it. `removed` names a document from which something was removed that this evidence is read by, and the day: say so, and that the answer is what is left.",
    args: shapes.record("Which project.", { project: PROJECT, ...PAGE }),
  },
);
