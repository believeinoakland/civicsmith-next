// What case-drafts declares: its package, its ops with the parsers their arguments enter by from outside, and its kind of
// work.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  declareWorkKind,
  type OpenProposalsAsked,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type SettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { CASE_DRAFT_ID, GRANT_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import type { ArgsOf } from "./runs.ts";
import * as S from "./shapes.ts";
import { beside, type Parser, parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  "found-civil-time",
  "found-jurisdictions",
  "intake-file-safety",
  "intake-inbox",
  "intake-sources",
  "intake-withholding",
  "kernel-authority",
  "kernel-grammar",
  "kernel-notice",
  "kernel-ops",
  "kernel-scheduler",
  "kernel-store",
  "kernel-work",
  "slice-bias",
  "slice-case-document",
  "slice-inquiry",
  "slice-public-read",
  "slice-publication",
];

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export const CASE_DRAFTS_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([CASE_DRAFT_ID, GRANT_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<ProjectScope>;

// ---- the ops ----

/** The kinds of object an act names: a draft, a grant, and an item of the inbox, which is `intake/sources`' own name. */
export const DRAFT_TARGET = "case_draft";
export const GRANT_TARGET = "review_grant";
export const ITEM_TARGET = "inbox_item";

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];
/** A reader outside the team comes with no credential, or signed in as a member who has not joined the project. */
const OUTSIDE: readonly CallerClass[] = ["interface", "stranger"];

const rung = (one: Rung, more: Partial<Weight> = {}): Weight =>
  ({ rung: one, neverUndone: false, effectOutside: false, ...more }) as Weight;

const base = (name: string, target: string | null) =>
  ({ owner: PACKAGE_NAME, name, applies: "one", target, dryRun: false }) as const;
const parsed = <A, Codes extends string>(parse: Parser<A>) => parse as (input: unknown) => Outcome<A, Codes>;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  target: string | null,
  weight: Weight,
  parse: Parser<A>,
  classes: readonly CallerClass[] = SESSION,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name, target),
      classes,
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
  classes: readonly CallerClass[],
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name, null),
      classes,
      nature: "look",
      parse: parsed(parse),
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

const { list, orNull, record, text, word } = S;
const project = text;
const ofDraft = { project, draft: text };
const paged = { after: orNull(text), limit: S.number };
const link = { project, grant: text, secret: text };

const asked = S.either(
  record({ ...ofDraft, is: word("account"), framings: list(S.framing) }),
  record({ ...ofDraft, is: word("what_changed", "flags") }),
);

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  startDraft: parser<ArgsOf<typeof C.startDraft>>({ project, case: orNull(text), title: orNull(text) }),
  writeDraft: parser<ArgsOf<typeof C.writeDraft>>({ ...ofDraft, parts: list(S.partWrite) }),
  setDraftCase: parser<ArgsOf<typeof C.setDraftCase>>({ ...ofDraft, case: orNull(text), from: S.stands }),
  drawCopy: parser<ArgsOf<typeof C.drawCopy>>(ofDraft),
  setDraftAside: parser<ArgsOf<typeof C.setDraftAside>>(ofDraft),
  takeUpDraft: parser<ArgsOf<typeof C.takeUpDraft>>(ofDraft),
  drafts: parser<ArgsOf<typeof C.drafts>>({ project, ...paged }),
  readDraft: parser<ArgsOf<typeof C.readDraft>>(ofDraft),
  keptVersions: parser<ArgsOf<typeof C.keptVersions>>({ ...ofDraft, ...paged }),
  readReviewCopy: parser<ArgsOf<typeof C.readReviewCopy>>(ofDraft),
  exportReviewCopy: parser<ArgsOf<typeof C.exportReviewCopy>>({
    ...ofDraft,
    credit: orNull(word("team", "project", "cover", "name")),
    told: word("what_leaves_cannot_be_revoked"),
  }),
  grantReview: parser<ArgsOf<typeof C.grantReview>>({ ...ofDraft, recipient: text, lastDay: orNull(text) }),
  revokeReview: parser<ArgsOf<typeof C.revokeReview>>({ project, grant: text }),
  grants: parser<ArgsOf<typeof C.grants>>({ ...ofDraft, ...paged }),
  openReviewCopy: parser<ArgsOf<typeof C.openReviewCopy>>(link),
  sendReading: parser<ArgsOf<typeof C.sendReading>>({ ...link, sent: S.sent }),
  commentOnDraft: parser<ArgsOf<typeof C.commentOnDraft>>({ ...ofDraft, on: orNull(S.part), text }),
  commentsOnDraft: parser<ArgsOf<typeof C.commentsOnDraft>>({ ...ofDraft, ...paged }),
  acknowledgeStatement: parser<ArgsOf<typeof C.acknowledgeStatement>>({ ...ofDraft, statement: text, words: text }),
  recordReading: parser<ArgsOf<typeof C.recordReading>>({ project, item: text }),
  proposeDrafting: ((input) => {
    const read = parseProposed<C.Drafting>(input);
    if (!read.ok) return read;
    return S.isDrafting(read.value.proposal) ? read : { ok: false, code: "arguments_malformed" };
  }) as Parser<ArgsOf<typeof C.proposeDrafting>>,
  askForDrafting: ((input) =>
    asked(input) ? { ok: true, value: input } : { ok: false, code: "arguments_malformed" }) as Parser<
    ArgsOf<typeof C.askForDrafting>
  >,
  openDraftings: beside<ArgsOf<typeof C.openDraftings>, OpenProposalsAsked>({ project }, parseOpenProposalsAsked),
  takeUpDrafting: beside<ArgsOf<typeof C.takeUpDrafting>, Acceptance<C.Drafting>>(
    { project, over: text },
    parseAcceptance,
  ),
  setDraftingAside: beside<ArgsOf<typeof C.setDraftingAside>, SettingAside>({ project }, parseSettingAside),
  expungeFromDraft: parser<ArgsOf<typeof C.expungeFromDraft>>({
    ...ofDraft,
    places: list(S.place),
    ground: S.ground,
    reason: text,
  }),
};

const ACT = rung("reversible");

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
export const startDraft: typeof C.startDraft = authored("start_case_draft", null, ACT, PARSE.startDraft);
export const writeDraft: typeof C.writeDraft = authored("write_case_draft", DRAFT_TARGET, ACT, PARSE.writeDraft);
export const setDraftCase: typeof C.setDraftCase = authored("set_draft_case", DRAFT_TARGET, ACT, PARSE.setDraftCase);
export const drawCopy: typeof C.drawCopy = authored("draw_review_copy", DRAFT_TARGET, ACT, PARSE.drawCopy);
export const setDraftAside: typeof C.setDraftAside = authored(
  "set_case_draft_aside",
  DRAFT_TARGET,
  ACT,
  PARSE.setDraftAside,
);
export const takeUpDraft: typeof C.takeUpDraft = authored("take_up_case_draft", DRAFT_TARGET, ACT, PARSE.takeUpDraft);
export const drafts: typeof C.drafts = look("case_drafts", PARSE.drafts, LOOKERS);
export const readDraft: typeof C.readDraft = look("read_case_draft", PARSE.readDraft, LOOKERS);
export const keptVersions: typeof C.keptVersions = look("kept_draft_versions", PARSE.keptVersions, SESSION);
export const readReviewCopy: typeof C.readReviewCopy = look("read_review_copy", PARSE.readReviewCopy, SESSION);
export const exportReviewCopy: typeof C.exportReviewCopy = look("export_review_copy", PARSE.exportReviewCopy, SESSION);
// An owner takes a grant back by `revokeReview`; what a reader read or saved meanwhile stays with them.
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const grantReview: typeof C.grantReview = authored(
  "grant_review",
  DRAFT_TARGET,
  rung("reversible", { effectOutside: true }),
  PARSE.grantReview,
);
export const revokeReview: typeof C.revokeReview = authored(
  "revoke_review",
  GRANT_TARGET,
  rung("terminal"),
  PARSE.revokeReview,
);
export const grants: typeof C.grants = look("review_grants", PARSE.grants, SESSION);
export const openReviewCopy: typeof C.openReviewCopy = look("open_review_copy", PARSE.openReviewCopy, OUTSIDE);
export const sendReading: typeof C.sendReading = authored("send_review_reading", null, ACT, PARSE.sendReading, OUTSIDE);
export const commentOnDraft: typeof C.commentOnDraft = authored(
  "comment_on_case_draft",
  DRAFT_TARGET,
  ACT,
  PARSE.commentOnDraft,
);
export const commentsOnDraft: typeof C.commentsOnDraft = look("comments_on_case_draft", PARSE.commentsOnDraft, SESSION);
export const acknowledgeStatement: typeof C.acknowledgeStatement = authored(
  "acknowledge_statement",
  DRAFT_TARGET,
  rung("reasoned"),
  PARSE.acknowledgeStatement,
);
export const recordReading: typeof C.recordReading = authored(
  "record_review_reading",
  ITEM_TARGET,
  ACT,
  PARSE.recordReading,
);

export const proposeDrafting: typeof C.proposeDrafting = must(
  declareOp<ArgsOf<typeof C.proposeDrafting>, "one", { readonly proposal: string | null }, string, ProposeNature>({
    ...base("propose_drafting", null),
    classes: LOOKERS,
    nature: "propose",
    parse: parsed(PARSE.proposeDrafting),
    model: modelUse("propose_drafting"),
  }),
  "the op propose_drafting",
) as unknown as typeof C.proposeDrafting;
export const askForDrafting: typeof C.askForDrafting = authored(
  "ask_for_drafting",
  DRAFT_TARGET,
  ACT,
  PARSE.askForDrafting,
);
export const openDraftings: typeof C.openDraftings = look("open_draftings", PARSE.openDraftings, LOOKERS);
export const takeUpDrafting: typeof C.takeUpDrafting = authored("take_up_drafting", null, ACT, PARSE.takeUpDrafting);
export const setDraftingAside: typeof C.setDraftingAside = authored(
  "set_drafting_aside",
  null,
  rung("terminal"),
  PARSE.setDraftingAside,
);
export const expungeFromDraft: typeof C.expungeFromDraft = authored(
  "expunge_from_case_draft",
  DRAFT_TARGET,
  rung("terminal", { neverUndone: true }),
  PARSE.expungeFromDraft,
  SESSION,
  true,
);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const DRAFTING_WORK: WorkKind<C.DraftingAsked, C.Drafting> = must(
  declareWorkKind<C.DraftingAsked, C.Drafting>("case_drafting", proposeDrafting, false),
  "the kind of work a draft is asked for by",
);
