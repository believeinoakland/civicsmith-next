// What this package declares: itself, and its ops with the parsers their arguments enter by from outside. A parser checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { CANDIDATE_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import * as S from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...[
    "grammar",
    "store",
    "ops",
    "record",
    "members",
    "authority",
    "scheduler",
    "work",
    "notice",
    "dimension",
    "passages",
  ].map((name) => `kernel-${name}`),
  ...["file-safety", "interpretation", "review", "text", "withholding"].map((name) => `intake-${name}`),
  ...["datasets", "entities", "money", "money-sums", "norms", "time"].map((name) => `substrate-${name}`),
  ...["basis", "citing", "content", "inquiry", "question-reading"].map((name) => `slice-${name}`),
];

export const CONTRADICTION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CANDIDATE_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];

/** What an op whose act a member makes weighs: its rung, whether nothing undoes it. */
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name),
      classes: SESSION,
      nature: "authored",
      weight,
      asksPassword,
      parse: parse as (input: unknown) => Outcome<A, Codes>,
    }),
    `the op ${name}`,
  );
}

function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      classes,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

const { text, flag, orNull, list, number, record, parser } = S;
const candidate = text;
const page = { after: orNull(text), limit: number };
/** The parser of each op's arguments, by the op. */
export const PARSE = {
  readCandidate: parser<ArgsOf<typeof C.readCandidate>>({ candidate }),
  candidates: parser<ArgsOf<typeof C.candidates>>({
    about: orNull(S.about),
    weights: orNull(list(S.word("lead", "duty", "plurality"))),
    states: orNull(list(S.word("open", "explained", "taken_up", "resolved", "dismissed"))),
    order: S.word("newest", "stated_date"),
    ...page,
  }),
  candidateHistory: parser<ArgsOf<typeof C.candidateHistory>>({ candidate, ...page }),
  marksOn: parser<ArgsOf<typeof C.marksOn>>({ sides: list(S.side) }),
  unseenConflicts: parser<ArgsOf<typeof C.unseenConflicts>>({ project: text, ...page }),
  askToResolve: parser<ArgsOf<typeof C.askToResolve>>({ project: text, candidate, words: orNull(text) }),
  respondToConflict: parser<ArgsOf<typeof C.respondToConflict>>({
    project: text,
    candidate,
    text,
    share: record({ cover: flag, reach: orNull(text) }),
  }),
  conflictResponses: parser<ArgsOf<typeof C.conflictResponses>>({ project: text, candidate, ...page }),
  expungeFromCandidate: parser<ArgsOf<typeof C.expungeFromCandidate>>({
    candidate,
    words: list(S.expunged, 1),
    ground: S.ground,
    reason: text,
  }),
};

export const readCandidate: typeof C.readCandidate = look("read_candidate", PARSE.readCandidate);
export const candidates: typeof C.candidates = look("candidates", PARSE.candidates);
export const candidateHistory: typeof C.candidateHistory = look("candidate_history", PARSE.candidateHistory);
export const marksOn: typeof C.marksOn = look("marks_on", PARSE.marksOn);
export const unseenConflicts: typeof C.unseenConflicts = look("unseen_conflicts", PARSE.unseenConflicts, SESSION);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const askToResolve: typeof C.askToResolve = authored(
  "ask_to_resolve",
  PARSE.askToResolve,
  rung("terminal", true),
  false,
);
export const respondToConflict: typeof C.respondToConflict = authored(
  "respond_to_conflict",
  PARSE.respondToConflict,
  rung("terminal", true),
  false,
);
export const conflictResponses: typeof C.conflictResponses = look(
  "conflict_responses",
  PARSE.conflictResponses,
  SESSION,
);
export const expungeFromCandidate: typeof C.expungeFromCandidate = authored(
  "expunge_from_candidate",
  PARSE.expungeFromCandidate,
  rung("terminal", true),
  true,
);
