// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { type JsonValue, type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { freeWordsOf } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { type Check, either, flag, list, must, number, orNull, parser, record, text, word } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-review");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const REVIEW_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-authority",
      "kernel-credentials",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "intake-captured-files",
      "intake-capture",
      "intake-gathering",
      "intake-fetch",
      "intake-attestations",
      "slice-looks",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
const undoable = { neverUndone: false, effectOutside: false } as const;
/** A reason is asked for, and another act takes the result back or stands over it. */
const REASONED: Weight = { rung: "reasoned", ...undoable };

/** An act of a member's own session. One that can never be undone here asks for no password, since none lets somebody
 *  in, destroys anything or publishes. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
  applies: "one" | "all_or_nothing" = "one",
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one" | "all_or_nothing", T, K, AuthoredNature>({
      ...base,
      applies,
      name,
      classes: ["interface"],
      nature: "authored",
      weight,
      asksPassword: weight.neverUndone ? false : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null = null,
  more: readonly CallerClass[] = [],
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", ...(model === null ? [] : (["assistant"] as const)), ...more];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

/** The most documents one act or one read takes. */
export const DOCUMENTS_MAX = 200;
/** The most questions whose dismissed suggestions one look answers. */
const QUESTIONS_MAX = 200;
/** The most things a suggestion may name as what connects a document and a question. */
const CONNECTS_MAX = 20;
const digest: Check = (value) => parseSha256(value).ok;
const member: Check = (value) => parseActor(value).ok;
const page = { after: orNull(text), limit: number } as const;
const documentAlone = { document: text } as const;
const noneTwice =
  (check: Check, of: (value: never) => unknown): Check =>
  (value) =>
    check(value) && new Set((value as readonly never[]).map(of)).size === (value as readonly never[]).length;
const documents = noneTwice(list(text, 1, DOCUMENTS_MAX), (one: string) => one);

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  heldDocument: parser<ArgsOf<typeof C.heldDocument>>(documentAlone),
  repeatsOf: parser<ArgsOf<typeof C.repeatsOf>>({ document: text, ...page }),
  heldAt: parser<ArgsOf<typeof C.heldAt>>({
    at: either(record({ address: text }), record({ capture: digest })),
    ...page,
  }),
  linksOf: parser<ArgsOf<typeof C.linksOf>>({ document: text, ...page }),
  linkVerdicts: parser<ArgsOf<typeof C.linkVerdicts>>({ document: text, index: number }),
  classifyLink: parser<ArgsOf<typeof C.classifyLink>>({ document: text, index: number, furniture: flag, reason: text }),
  heldCaptures: parser<ArgsOf<typeof C.heldCaptures>>({
    of: orNull(either(record({ member }), record({ project: text }), record({ question: text }))),
    which: word("held", "set_aside"),
    ...page,
  }),
  setAsideDocuments: parser<ArgsOf<typeof C.setAsideDocuments>>({ documents, reason: text }),
  restoreDocuments: parser<ArgsOf<typeof C.restoreDocuments>>({ documents, reason: text }),
  reviewForRelease: parser<ArgsOf<typeof C.reviewForRelease>>(documentAlone),
  releaseDocuments: parser<ArgsOf<typeof C.releaseDocuments>>({
    documents: noneTwice(
      list(record({ document: text, seen: orNull(text) }), 1, DOCUMENTS_MAX),
      (one: { readonly document: string }) => one.document,
    ),
    reason: text,
    alike: orNull(text),
  }),
  retireDocument: parser<ArgsOf<typeof C.retireDocument>>({ document: text, reason: text }),
  documentStanding: parser<ArgsOf<typeof C.documentStanding>>({ documents: list(text, 0, DOCUMENTS_MAX) }),
  suggestHeldCapture: parser<ArgsOf<typeof C.suggestHeldCapture>>({
    document: text,
    question: text,
    reason: text,
    connects: list(text, 0, CONNECTS_MAX),
  }),
  heldSuggestions: parser<ArgsOf<typeof C.heldSuggestions>>({ question: text }),
  dismissedSuggestions: parser<ArgsOf<typeof C.dismissedSuggestions>>({ questions: list(text, 1, QUESTIONS_MAX) }),
  answerSuggestion: parser<ArgsOf<typeof C.answerSuggestion>>({ suggestion: text, taken: flag }),
  wantSuggestions: parser<ArgsOf<typeof C.wantSuggestions>>({ wanted: flag }),
  declareOrigin: parser<ArgsOf<typeof C.declareOrigin>>({ document: text, system: text, reason: text }),
  originsDeclared: parser<ArgsOf<typeof C.originsDeclared>>(documentAlone),
  giveReasonBroughtIn: parser<ArgsOf<typeof C.giveReasonBroughtIn>>({ document: text, reason: text }),
  whyBroughtIn: parser<ArgsOf<typeof C.whyBroughtIn>>({ documents: list(text, 0, DOCUMENTS_MAX) }),
  corroborateCopy: parser<ArgsOf<typeof C.corroborateCopy>>({ held: text, posted: text, reason: text }),
  withdrawMatch: parser<ArgsOf<typeof C.withdrawMatch>>({ held: text, posted: text, reason: text }),
  matchesRecorded: parser<ArgsOf<typeof C.matchesRecorded>>({ document: text, ...page }),
  addCaptureAccount: parser<ArgsOf<typeof C.addCaptureAccount>>({
    document: text,
    words: text,
    signature: text,
    key: text,
  }),
  captureAccounts: parser<ArgsOf<typeof C.captureAccounts>>(documentAlone),
};

const said = shapes.text;
const paged = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
};

// ---- what the record holds of a document ----

export const heldDocument: typeof C.heldDocument = look("held_document", PARSE.heldDocument, {
  purpose:
    "Reads what the record holds of one captured document: where it came from, its grade, its weighing, whether it is " +
    "released for citing, and what it repeats.",
  args: shapes.record("Which document.", { document: said("The document's id.") }),
});
export const repeatsOf: typeof C.repeatsOf = look("repeats_of", PARSE.repeatsOf, {
  purpose: "Lists the documents that repeat one, differing from it only in what a site rebuilds on every response.",
  args: shapes.record("Which document's repeats.", { document: said("The document's id."), ...paged }),
});
export const heldAt: typeof C.heldAt = look("held_at", PARSE.heldAt, {
  purpose:
    "Lists the versions the record holds of one address, or the documents that hold one file's bytes. It asks the " +
    "source nothing.",
  args: shapes.record("Which address or file.", {
    at: shapes.either("An address, or a file by its fingerprint.", [
      shapes.record("An address.", { address: said("The address.") }),
      shapes.record("A file.", {
        capture: said("The file's SHA-256 digest, as 64 lower-case hexadecimal characters."),
      }),
    ]),
    ...paged,
  }),
});

// ---- the links a page carries ----

export const linksOf: typeof C.linksOf = look(
  "links_of",
  PARSE.linksOf,
  {
    purpose:
      "Lists the links that a captured page carries, which are the source's own words: where each leads, whether the " +
      "record holds a document for it, and whether that is the version the page pointed at.",
    args: shapes.record("Which page's links.", { document: said("The page's document id."), ...paged }),
  },
  ["scheduler"],
);
export const linkVerdicts: typeof C.linkVerdicts = look("link_verdicts", PARSE.linkVerdicts, {
  purpose:
    "Lists every answer given, oldest first, to whether the document held for a page's link is the version the page " +
    "pointed at, with what each rests on.",
  args: shapes.record("Which link.", {
    document: said("The page's document id."),
    index: shapes.whole("The link's place on the page, as `index` of `links_of` gives it.", {
      least: 0,
      most: 1_000_000,
    }),
  }),
});
/** What the system says of the link is kept, and another word of a member's takes this one's place. */
export const classifyLink: typeof C.classifyLink = act("classify_link", PARSE.classifyLink, REASONED);

// ---- captures still held ----

export const heldCaptures: typeof C.heldCaptures = look("held_captures", PARSE.heldCaptures, {
  purpose: "Lists the captured documents that no member has released yet, the longest held first.",
  args: shapes.record("Whose captures, and which.", {
    of: shapes.orNull(
      shapes.either("Whose captures to list; null for everyone's.", [
        shapes.record("A member's.", { member: said("The member's handle.") }),
        shapes.record("Those made for a project.", { project: said("The project's id.") }),
        shapes.record("Those made for a question.", { question: said("The question's id.") }),
      ]),
    ),
    which: shapes.word("Those still held, or those a member set aside.", ["held", "set_aside"]),
    ...paged,
  }),
});
export const setAsideDocuments: typeof C.setAsideDocuments = act(
  "set_aside_documents",
  PARSE.setAsideDocuments,
  REASONED,
  "all_or_nothing",
);
export const restoreDocuments: typeof C.restoreDocuments = act(
  "restore_documents",
  PARSE.restoreDocuments,
  REASONED,
  "all_or_nothing",
);

// ---- releasing a document ----

export const reviewForRelease: typeof C.reviewForRelease = look("review_for_release", PARSE.reviewForRelease);
/** A document released never goes back to being held: it can only be retired. */
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
export const releaseDocuments: typeof C.releaseDocuments = must(
  declareOp({
    ...base,
    applies: "item_by_item",
    name: "release_documents",
    classes: ["interface"],
    nature: "authored",
    weight: { rung: "attested", neverUndone: true, effectOutside: false },
    asksPassword: false,
    parse: PARSE.releaseDocuments,
  }),
  "the op release_documents",
) as unknown as typeof C.releaseDocuments;
/** Retired is the state no act leads out of. */
export const retireDocument: typeof C.retireDocument = act("retire_document", PARSE.retireDocument, {
  rung: "terminal",
  neverUndone: true,
  effectOutside: false,
});
export const documentStanding: typeof C.documentStanding = look("document_standing", PARSE.documentStanding);

// ---- a held capture that may bear on a question ----

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const suggestHeldCapture: typeof C.suggestHeldCapture = must(
  declareOp<
    ArgsOf<typeof C.suggestHeldCapture>,
    "one",
    C.HeldSuggestion & { readonly takenUp: boolean },
    "arguments_malformed",
    ProposeNature
  >({
    ...base,
    name: "suggest_held_capture",
    classes: ["assistant"],
    nature: "propose",
    parse: PARSE.suggestHeldCapture,
    model: {
      purpose:
        "Suggests to the members who work a question that a captured document nobody has released yet may bear on it. " +
        "It links nothing and notifies nobody.",
      args: shapes.record("What to suggest.", {
        document: said("The document's id."),
        question: said("The question's id."),
        reason: said("Why it may bear on the question."),
        connects: shapes.list(
          "What connects the two, each thing by a name that stays the same: once a member has dismissed the " +
            "suggestion, only something not named before lets it be made again.",
          said("One thing that connects them, such as a name or a number both hold."),
          { least: 0, most: CONNECTS_MAX },
        ),
      }),
    },
  }),
  "the op suggest_held_capture",
) as unknown as typeof C.suggestHeldCapture;
export const heldSuggestions: typeof C.heldSuggestions = look("held_suggestions", PARSE.heldSuggestions);
export const dismissedSuggestions: typeof C.dismissedSuggestions = look(
  "dismissed_suggestions",
  PARSE.dismissedSuggestions,
);
/** Where a machine's own words stand in a suggestion: why it is made, and what it names as connecting the two, which are
 *  looked up. */
export const SUGGESTION_FREE_WORDS: typeof C.SUGGESTION_FREE_WORDS = freeWordsOf<ArgsOf<typeof C.suggestHeldCapture>>({
  document: null,
  question: null,
  reason: "beside",
  "connects.*": "beside",
});
/** Nothing in the record changes by it: linking the document stays open to every member. */
export const answerSuggestion: typeof C.answerSuggestion = act("answer_suggestion", PARSE.answerSuggestion, {
  rung: "reversible",
  ...undoable,
});
export const wantSuggestions: typeof C.wantSuggestions = act("want_suggestions", PARSE.wantSuggestions, {
  rung: null,
  ground: "own_settings",
  ...undoable,
});

// ---- what a member says of a document ----

export const declareOrigin: typeof C.declareOrigin = act("declare_origin", PARSE.declareOrigin, REASONED);
export const originsDeclared: typeof C.originsDeclared = look("origins_declared", PARSE.originsDeclared);
/** A later reason stands over an earlier one. */
export const giveReasonBroughtIn: typeof C.giveReasonBroughtIn = act(
  "give_reason_brought_in",
  PARSE.giveReasonBroughtIn,
  REASONED,
);
export const whyBroughtIn: typeof C.whyBroughtIn = look("why_brought_in", PARSE.whyBroughtIn);
export const corroborateCopy: typeof C.corroborateCopy = act("corroborate_copy", PARSE.corroborateCopy, REASONED);
export const withdrawMatch: typeof C.withdrawMatch = act("withdraw_match", PARSE.withdrawMatch, REASONED);
export const matchesRecorded: typeof C.matchesRecorded = look("matches_recorded", PARSE.matchesRecorded);
/** An account stands beside its capture for good. */
export const addCaptureAccount: typeof C.addCaptureAccount = act("add_capture_account", PARSE.addCaptureAccount, {
  rung: "attested",
  neverUndone: true,
  effectOutside: false,
});
export const captureAccounts: typeof C.captureAccounts = look("capture_accounts", PARSE.captureAccounts);
