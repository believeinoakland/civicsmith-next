// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { type Check, fields, listOf, must, parser, text } from "./values.ts";

export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-case-signing");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CASE_SIGNING_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "kernel-credentials"]
      .concat("slice-case-drafts", "slice-case-preparation", "slice-project-stances", "slice-projects")
      .concat("slice-public-docket", "slice-publication", "slice-question-reading")
      .map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false, classes: ["interface"] } as const;

/** The one act whose effect leaves the team and can't be undone, which every signing and every going on with one is. */
// canon:17htym — Publication is one-way
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
const publishing = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight: { rung: "irreversible", neverUndone: true, effectOutside: true },
      asksPassword: true,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** An act by which nothing leaves the team and which another takes back. */
const act = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight: { rung: "reversible", neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const flag: Check = (value) => typeof value === "boolean";
const NAMED = { project: text, preparation: text };
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  whatToSign: parser<ArgsOf<typeof C.whatToSign>>(NAMED),
  signCase: parser<ArgsOf<typeof C.signCase>>({
    ...NAMED,
    signing: text,
    signatures: fields({
      case: text,
      findings: listOf(fields({ finding: text, signature: text })),
      evidence: listOf(fields({ material: text, signature: text })),
    }),
  }),
  openRequests: parser<ArgsOf<typeof C.openRequests>>(NAMED),
  goOnPublishing: parser<ArgsOf<typeof C.goOnPublishing>>({ ...NAMED, stamp: text }),
  signings: parser<ArgsOf<typeof C.signings>>({
    project: text,
    after: (value) => value === null || text(value),
    limit: (value) => typeof value === "number",
  }),
  askToSign: parser<ArgsOf<typeof C.askToSign>>({ project: text, draft: text, ask: flag }),
  askedToSign: parser<ArgsOf<typeof C.askedToSign>>({ project: text, draft: text }),
  judgeThinking: parser<ArgsOf<typeof C.judgeThinking>>({
    ...NAMED,
    things: listOf(fields({ thing: text, tells: flag, stamp: text })),
  }),
  thinkingJudged: parser<ArgsOf<typeof C.thinkingJudged>>({ ...NAMED, things: listOf(text) }),
};

export const whatToSign: typeof C.whatToSign = look("what_to_sign", PARSE.whatToSign);
export const openRequests: typeof C.openRequests = look("open_requests", PARSE.openRequests);
export const signCase: typeof C.signCase = publishing("sign_case", PARSE.signCase);
export const goOnPublishing: typeof C.goOnPublishing = publishing("go_on_publishing", PARSE.goOnPublishing);
export const signings: typeof C.signings = look("signings", PARSE.signings);
export const askToSign: typeof C.askToSign = act("ask_to_sign", PARSE.askToSign);
export const askedToSign: typeof C.askedToSign = look("asked_to_sign", PARSE.askedToSign);
export const judgeThinking: typeof C.judgeThinking = act("judge_thinking", PARSE.judgeThinking);
export const thinkingJudged: typeof C.thinkingJudged = look("thinking_judged", PARSE.thinkingJudged);
