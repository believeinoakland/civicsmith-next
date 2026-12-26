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
import type * as C from "../contract.ts";
import { nameOf, PACKAGE_NAME, PROJECT_BAR_ID, STANCE_ID } from "./ids.ts";
import { PROJECTS_PAGE_MAX } from "./pages.ts";
import { TABLES } from "./tables.ts";
import { type Check, isObject, must, number, orNull, parser, text } from "./values.ts";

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

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  declareBar: parser<ArgsOf<typeof C.declareBar>>({
    project: text,
    bar: orNull(bar),
    reason: text,
    was: orNull(text),
  }),
  projectBar: parser<ArgsOf<typeof C.projectBar>>({ project: text, after: orNull(text), limit: number }),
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
