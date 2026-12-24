// What this package declares: its package, and its ops with the parsers their arguments enter by from outside.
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
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PREPARATION_ID } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import type { ArgsOf } from "./runs.ts";
import * as S from "./shapes.ts";
import { type Parser, parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  "found-calc",
  "found-civil-time",
  "found-id-spaces",
  "found-jurisdictions",
  "found-passages",
  "found-redaction",
  "intake-acquisition",
  "intake-capture",
  "intake-fetch",
  "intake-file-safety",
  "intake-sources",
  "kernel-authority",
  "kernel-grammar",
  "kernel-notice",
  "kernel-ops",
  "kernel-provenance",
  "kernel-record",
  "kernel-scheduler",
  "kernel-store",
  "slice-basis",
  "slice-bias",
  "slice-case-document",
  "slice-case-drafts",
  "slice-content",
  "slice-contradiction",
  "slice-docket",
  "slice-import",
  "slice-inquiry",
  "slice-looks",
  "slice-network",
  "slice-projects",
  "slice-public-read",
  "slice-publication",
  "slice-registers",
  "slice-understanding",
  "substrate-analysis",
  "substrate-entities",
  "substrate-money",
  "substrate-norms",
  "substrate-obligations",
  "substrate-organisations",
  "substrate-standards",
  "substrate-ties",
  "substrate-time",
];

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export const CASE_PREPARATION_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PREPARATION_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<ProjectScope>;

// ---- the ops ----

/** The kinds of object an act names: a draft, which is `slice/case-drafts`' own name; a prepared case; and a request. */
export const DRAFT_TARGET = "case_draft";
export const PREPARATION_TARGET = "prepared_case";
export const ASK_TARGET = "credit_request";

const SESSION: readonly CallerClass[] = ["interface"];
const rung = (one: Rung, more: Partial<Weight> = {}): Weight =>
  ({ rung: one, neverUndone: false, effectOutside: false, ...more }) as Weight;
const base = (name: string, target: string | null) =>
  ({ owner: PACKAGE_NAME, name, applies: "one", target, dryRun: false, classes: SESSION }) as const;
const parsed = <A, Codes extends string>(parse: Parser<A>) => parse as (input: unknown) => Outcome<A, Codes>;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  target: string | null,
  weight: Weight,
  parse: Parser<A>,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name, target),
      nature: "authored",
      weight,
      asksPassword,
      parse: parsed(parse),
    }),
    `the op ${name}`,
  );
}
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({ ...base(name, null), nature: "look", parse: parsed(parse) }),
    `the op ${name}`,
  );
}

const { flag, list, orNull, text } = S;
const ofDraft = { project: text, draft: text };
const paged = { after: orNull(text), limit: S.number };
const asShown = { document: text, shown: text };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  credits: parser<ArgsOf<typeof C.credits>>({ ...ofDraft, ...paged }),
  askForCredits: parser<ArgsOf<typeof C.askForCredits>>(ofDraft),
  creditAsked: parser<ArgsOf<typeof C.creditAsked>>({ ask: text }),
  chooseCredit: parser<ArgsOf<typeof C.chooseCredit>>({
    on: S.mine,
    credit: S.record({ level: S.word("team", "project", "cover", "name") }),
    reason: text,
  }),
  readyEvidence: parser<ArgsOf<typeof C.readyEvidence>>({ ...ofDraft, after: orNull(text) }),
  leaveOutOfCase: parser<ArgsOf<typeof C.leaveOutOfCase>>({
    ...ofDraft,
    document: text,
    what: S.word("timestamp", "archived_copy", "signed_accounts"),
    leftOut: flag,
  }),
  sayHowTheyKnow: parser<ArgsOf<typeof C.sayHowTheyKnow>>({ ...ofDraft, material: text, knows: S.knows }),
  homeDetails: parser<ArgsOf<typeof C.homeDetails>>({ ...ofDraft, document: text }),
  checkHomeDetails: parser<ArgsOf<typeof C.checkHomeDetails>>({
    ...ofDraft,
    ...asShown,
    notPersonal: list(text),
    marked: list(S.toCover),
  }),
  leaveVisible: parser<ArgsOf<typeof C.leaveVisible>>({
    ...ofDraft,
    ...asShown,
    detail: S.either(S.record({ found: text }), S.record({ marked: S.toCover })),
    reason: orNull(text),
  }),
  acknowledgeForCase: parser<ArgsOf<typeof C.acknowledgeForCase>>({ ...ofDraft, shown: text, of: S.acknowledging }),
  checkCase: parser<ArgsOf<typeof C.checkCase>>({ ...ofDraft, opens: S.opens }),
  prepareCase: parser<ArgsOf<typeof C.prepareCase>>({
    ...ofDraft,
    opens: S.opens,
    over: text,
    noUndeclaredTie: flag,
  }),
  preparedCases: parser<ArgsOf<typeof C.preparedCases>>({ project: text, ...paged }),
  readPrepared: parser<ArgsOf<typeof C.readPrepared>>({ project: text, preparation: text }),
  endHold: parser<ArgsOf<typeof C.endHold>>({ project: text, preparation: text, reason: text }),
  expungeFromPreparation: parser<ArgsOf<typeof C.expungeFromPreparation>>({
    project: text,
    places: list(S.place),
    ground: S.ground,
    reason: text,
  }),
  expungeMyCredit: parser<ArgsOf<typeof C.expungeMyCredit>>({ on: S.mine, ground: S.ground, reason: text }),
};

const ACT = rung("reversible");
const REASONED = rung("reasoned");
const GONE = rung("terminal", { neverUndone: true });

export const credits: typeof C.credits = look("case_credits", PARSE.credits);
export const askForCredits: typeof C.askForCredits = authored(
  "ask_for_case_credits",
  DRAFT_TARGET,
  ACT,
  PARSE.askForCredits,
);
export const creditAsked: typeof C.creditAsked = look("case_credit_asked", PARSE.creditAsked);
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export const chooseCredit: typeof C.chooseCredit = authored("choose_case_credit", null, REASONED, PARSE.chooseCredit);
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const readyEvidence: typeof C.readyEvidence = authored(
  "ready_case_evidence",
  DRAFT_TARGET,
  rung("reversible", { effectOutside: true }),
  PARSE.readyEvidence,
);
export const leaveOutOfCase: typeof C.leaveOutOfCase = authored(
  "leave_out_of_case",
  DRAFT_TARGET,
  ACT,
  PARSE.leaveOutOfCase,
);
export const sayHowTheyKnow: typeof C.sayHowTheyKnow = authored(
  "say_how_source_knows",
  DRAFT_TARGET,
  ACT,
  PARSE.sayHowTheyKnow,
);
export const homeDetails: typeof C.homeDetails = look("case_home_details", PARSE.homeDetails);
export const checkHomeDetails: typeof C.checkHomeDetails = authored(
  "check_case_home_details",
  DRAFT_TARGET,
  ACT,
  PARSE.checkHomeDetails,
);
export const leaveVisible: typeof C.leaveVisible = authored(
  "leave_home_address_visible",
  DRAFT_TARGET,
  REASONED,
  PARSE.leaveVisible,
);
export const acknowledgeForCase: typeof C.acknowledgeForCase = authored(
  "acknowledge_for_case",
  DRAFT_TARGET,
  REASONED,
  PARSE.acknowledgeForCase,
);
export const checkCase: typeof C.checkCase = look("check_case", PARSE.checkCase);
export const prepareCase: typeof C.prepareCase = authored("prepare_case", DRAFT_TARGET, ACT, PARSE.prepareCase);
export const preparedCases: typeof C.preparedCases = look("prepared_cases", PARSE.preparedCases);
export const readPrepared: typeof C.readPrepared = look("read_prepared_case", PARSE.readPrepared);
export const endHold: typeof C.endHold = authored("end_case_hold", PREPARATION_TARGET, REASONED, PARSE.endHold);
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeFromPreparation: typeof C.expungeFromPreparation = authored(
  "expunge_from_case_preparation",
  null,
  GONE,
  PARSE.expungeFromPreparation,
  true,
);
export const expungeMyCredit: typeof C.expungeMyCredit = authored(
  "expunge_my_case_credit",
  null,
  GONE,
  PARSE.expungeMyCredit,
  true,
);
