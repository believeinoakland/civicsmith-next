// What capture declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { type JsonValue, type Outcome, parseSha256 } from "@civicsmith/kernel-grammar";
import {
  type Applies,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type ItemOutcome,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { CAPTURE_REQUEST_ID, INFORMATION_ID } from "./ids.ts";
import * as uses from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const CAPTURE_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([INFORMATION_ID, CAPTURE_REQUEST_ID]),
  dependsOn: Object.freeze(
    [
      ...[
        "grammar",
        "store",
        "ops",
        "record",
        "provenance",
        "scheduler",
        "credentials",
        "notice",
        "authority",
        "dimension",
      ].map((kernel) => `@civicsmith/kernel-${kernel}`),
      "@civicsmith/intake-fetch",
      "@civicsmith/intake-member-sign-ins",
      "@civicsmith/intake-attestations",
      "@civicsmith/slice-looks",
    ].map(named),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const any: Check = () => true;
const flag: Check = (value) => typeof value === "boolean";
const whole: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
const limit: Check = (value) => typeof value === "number";
const digest: Check = (value) => parseSha256(value).ok;
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const list =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));

/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

/** Whether a value is plain JSON of no great depth. */
const plain =
  (depth: number): Check =>
  (value) =>
    value === null ||
    typeof value === "boolean" ||
    text(value) ||
    (typeof value === "number" && Number.isFinite(value)) ||
    (depth > 0 && Array.isArray(value) && value.every(plain(depth - 1))) ||
    (depth > 0 && isObject(value) && Object.values(value).every(plain(depth - 1)));

const paged = { after: orNull(text), limit };
const pageAs = oneOf("as_served", "as_seen");
const sourcePlace = fields({ site: text, whose: oneOf("own", "team") });
/** How a member's own call is signed in, and how a run's is: neither takes what the other is opened by. */
const signIn = orNull(fields({ place: sourcePlace, secret: text, chargeShown: orNull(text) }));
const runSignIn = orNull(fields({ place: sourcePlace, opening: text }));
const weighing = fields({
  classification: oneOf("fact", "analysis", "judgment"),
  criticality: oneOf("crucial", "supporting"),
});
const purpose = fields({ question: orNull(text), project: orNull(text) });
const archiveSave = oneOf("ask", "declined", "team_setting");
const whose = orNull(oneOf("member", "team"));

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
const leftOut = oneOf("scripts", "field_entries", "hidden", "other_origins_frames", "media", "parts_unread");
const copyStated = fields({
  copy: oneOf("as_sent", "as_shown"),
  takenAt: text,
  left: list(fields({ what: leftOut, count: whole })),
});

const arrival = either(
  fields({
    came: oneOf("given"),
    from: text,
    where: orNull(either(fields({ address: text }), fields({ custody: text }))),
  }),
  fields({
    came: oneOf("own_browser"),
    ticket: text,
    means: oneOf("page", "saved_file", "browser_tool"),
    signedInAs: whose,
  }),
  fields({
    came: oneOf("own_browser"),
    ticket: text,
    means: oneOf("page", "saved_file", "browser_tool"),
    signedInAs: whose,
    copy: orNull(copyStated),
  }),
  fields({ came: oneOf("in_person"), madeAt: text, deviceOrSetting: text, custody: text, attestation: text }),
);

const place = either(
  fields({ at: oneOf("extent"), extent: plain(8) }),
  fields({
    at: oneOf("extent"),
    extent: plain(8),
    chars: (value) => list(whole)(value) && (value as readonly number[]).length === 2,
  }),
  fields({
    at: oneOf("area"),
    page: whole,
    box: (value) =>
      Array.isArray(value) &&
      value.length === 4 &&
      value.every((one) => typeof one === "number" && Number.isFinite(one)),
  }),
  fields({ at: oneOf("page"), page: whole }),
  fields({ at: oneOf("metadata"), field: text }),
);
const removal = fields({
  place,
  class: oneOf(
    "identity",
    "home_address",
    "contact",
    "health",
    "child",
    "financial_account",
    "security",
    "privileged",
    "confidential_source",
    "other",
  ),
  reason: text,
});

const ground = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- weights ----

const weight = (rung: Exclude<Weight["rung"], null>, neverUndone = false): Weight => ({
  rung,
  neverUndone,
  effectOutside: false,
});
/** An act that keeps what was found, or what a member brings; `effectOutside` where a source, or the public, is told
 *  something nothing here takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const observing = (effectOutside: boolean): Weight => ({
  rung: null,
  ground: "observation",
  neverUndone: false,
  effectOutside,
});
const REVERSIBLE = weight("reversible");
const REASONED = weight("reasoned");
/** The act can never be undone, and neither destroys nor publishes: what it opens to others stays open. */
const REASONED_FOR_GOOD = weight("reasoned", true);
/** The act destroys something for good, and publishes nothing. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
const FOR_GOOD = weight("terminal", true);

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
const DOCUMENT = "document";
const REQUEST = "capture_request";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
  readonly model?: ModelUse;
};

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string, M extends Applies>(
  spec: Spec,
  classes: readonly CallerClass[],
  applies: M,
) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes,
  applies,
  target: spec.on ?? null,
  dryRun: false,
  parse: parser<A>(spec.args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
  model: spec.model,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec,
  classes: readonly CallerClass[] = spec.model === undefined ? SESSION : BOTH,
): Op<A, T, Codes, LookNature> =>
  must(
    declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes, "one">(spec, classes, "one"), nature: "look" }),
    `the op ${spec.name}`,
  );

const proposeOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec,
  classes: readonly CallerClass[],
): Op<A, T, Codes, ProposeNature> =>
  must(
    declareOp<A, "one", T, Codes, ProposeNature>({
      ...common<A, Codes, "one">(spec, classes, "one"),
      nature: "propose",
    }),
    `the op ${spec.name}`,
  );

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & {
    readonly weighs: Weight;
    readonly asksPassword?: boolean;
    readonly applies?: "one" | "all_or_nothing";
  },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one" | "all_or_nothing", T, Codes, AuthoredNature>({
      ...common<A, Codes, "one" | "all_or_nothing">(spec, SESSION, spec.applies ?? "one"),
      nature: "authored",
      weight: spec.weighs,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

/** An act on several things that answers each by itself. */
const authoredEach = <A, T extends readonly ItemOutcome<JsonValue, string>[], Codes extends string>(
  spec: Spec & { readonly weighs: Weight; readonly asksPassword?: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "item_by_item", T, Codes, AuthoredNature>({
      ...common<A, Codes, "item_by_item">(spec, SESSION, "item_by_item"),
      nature: "authored",
      weight: spec.weighs,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

// ---- capturing an address ----

export const captureAddress: typeof C.captureAddress = authoredOp({
  name: "capture_address",
  weighs: observing(true),
  args: { address: any, page: pageAs, weighing, purpose, archiveSave, signIn },
});

export const askForCapture: typeof C.askForCapture = authoredOp({
  name: "ask_for_capture",
  weighs: observing(true),
  args: { address: any, page: pageAs, weighing, purpose, archiveSave },
});

// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
export const requestCapture: typeof C.requestCapture = proposeOp(
  {
    name: "request_capture",
    args: { address: any, page: pageAs, signIn: runSignIn },
    model: uses.REQUEST_CAPTURE_USE,
  },
  ["assistant"],
);

export const captureRequests: typeof C.captureRequests = lookOp({
  name: "capture_requests",
  args: { which: oneOf("open", "refused", "all"), ...paged },
  model: uses.CAPTURE_REQUESTS_USE,
});

export const retryCaptureRequest: typeof C.retryCaptureRequest = authoredOp({
  name: "retry_capture_request",
  weighs: observing(true),
  on: REQUEST,
  args: { request: text, signIn },
});

export const withdrawCaptureRequest: typeof C.withdrawCaptureRequest = authoredOp({
  name: "withdraw_capture_request",
  weighs: REVERSIBLE,
  on: REQUEST,
  args: { request: text },
});

export const takeOverCaptureRequest: typeof C.takeOverCaptureRequest = authoredOp({
  name: "take_over_capture_request",
  weighs: observing(true),
  on: REQUEST,
  args: { request: text },
});

// ---- a file a member brings ----

export const beginUpload: typeof C.beginUpload = authoredOp({
  name: "begin_upload",
  weighs: observing(false),
  args: {
    sha256: digest,
    bytes: whole,
    name: orNull(text),
    mediaType: orNull(text),
    arrival,
    evidence: oneOf("recording", "witness_account", "document"),
    letter: any,
    weighing,
    purpose,
    limitedTo: orNull(list(text)),
  },
});

export const putUploadPart: typeof C.putUploadPart = authoredOp({
  name: "put_upload_part",
  weighs: observing(false),
  args: { upload: text, index: whole, bytes: (value) => value instanceof Uint8Array },
});

export const finishUpload: typeof C.finishUpload = authoredOp({
  name: "finish_upload",
  weighs: observing(false),
  args: { upload: text },
});

export const openUploads: typeof C.openUploads = lookOp({ name: "open_uploads", args: {} });

export const abandonUpload: typeof C.abandonUpload = authoredOp({
  name: "abandon_upload",
  weighs: REVERSIBLE,
  args: { upload: text },
});

export const recordUncaptured: typeof C.recordUncaptured = authoredOp({
  name: "record_uncaptured",
  weighs: observing(false),
  args: { source: either(fields({ address: any }), fields({ words: text })), why: text, weighing, purpose },
});

// ---- what was limited ----

export const limitedDocuments: typeof C.limitedDocuments = lookOp({ name: "limited_documents", args: paged });

export const openToTeam: typeof C.openToTeam = authoredEach({
  name: "open_to_team",
  weighs: REASONED_FOR_GOOD,
  asksPassword: false,
  on: DOCUMENT,
  args: { documents: list(text, 1), reason: text },
});

export const limitToProjects: typeof C.limitToProjects = authoredOp({
  name: "limit_to_projects",
  weighs: REASONED,
  on: DOCUMENT,
  applies: "all_or_nothing",
  args: { documents: list(text, 1), projects: list(text), reason: text },
});

export const handOver: typeof C.handOver = authoredEach({
  name: "hand_over_material",
  weighs: REASONED,
  on: DOCUMENT,
  args: { documents: list(text, 1), to: text, reason: text },
});

// ---- what is held ----

export const heldDocument: typeof C.heldDocument = lookOp({
  name: "held_document",
  args: { document: text },
  model: uses.HELD_DOCUMENT_USE,
});

export const repeatsOf: typeof C.repeatsOf = lookOp({
  name: "repeats_of",
  args: { document: text, ...paged },
  model: uses.REPEATS_OF_USE,
});

export const weighDocument: typeof C.weighDocument = authoredOp({
  name: "weigh_document",
  weighs: REASONED,
  on: DOCUMENT,
  args: { document: text, weighing, reason: text },
});

export const heldAt: typeof C.heldAt = lookOp({
  name: "held_at",
  args: { at: either(fields({ address: text }), fields({ capture: digest })), ...paged },
  model: uses.HELD_AT_USE,
});

export const observationsOf: typeof C.observationsOf = lookOp({
  name: "observations_of",
  args: { document: text, ...paged },
  model: uses.OBSERVATIONS_OF_USE,
});

export const partsOf: typeof C.partsOf = lookOp({
  name: "parts_of",
  args: { document: text, ...paged },
  model: uses.PARTS_OF_USE,
});

export const fileOnItsOwn: typeof C.fileOnItsOwn = authoredOp({
  name: "file_on_its_own",
  weighs: observing(false),
  args: { page: text, part: text, weighing },
});

export const archiveEntries: typeof C.archiveEntries = lookOp({
  name: "archive_entries",
  args: {
    document: text,
    state: orNull(oneOf("filed", "already_held", "not_filed", "no_file", "waiting")),
    ...paged,
  },
  model: uses.ARCHIVE_ENTRIES_USE,
});

export const linksOf: typeof C.linksOf = lookOp({
  name: "links_of",
  args: { document: text, ...paged },
  model: uses.LINKS_OF_USE,
});

export const linkVerdicts: typeof C.linkVerdicts = lookOp({
  name: "link_verdicts",
  args: { document: text, index: whole },
  model: uses.LINK_VERDICTS_USE,
});

export const classifyLink: typeof C.classifyLink = authoredOp({
  name: "classify_link",
  weighs: REASONED,
  args: { document: text, index: whole, furniture: flag, reason: text },
});

// ---- captures still held ----

export const heldCaptures: typeof C.heldCaptures = lookOp({
  name: "held_captures",
  args: {
    of: orNull(either(fields({ member: text }), fields({ project: text }), fields({ question: text }))),
    which: oneOf("held", "set_aside"),
    ...paged,
  },
  model: uses.HELD_CAPTURES_USE,
});

export const setAsideDocuments: typeof C.setAsideDocuments = authoredOp({
  name: "set_aside_documents",
  weighs: REASONED,
  on: DOCUMENT,
  applies: "all_or_nothing",
  args: { documents: list(text, 1), reason: text },
});

export const restoreDocuments: typeof C.restoreDocuments = authoredOp({
  name: "restore_documents",
  weighs: REASONED,
  on: DOCUMENT,
  applies: "all_or_nothing",
  args: { documents: list(text, 1), reason: text },
});

// ---- releasing ----

export const reviewForRelease: typeof C.reviewForRelease = lookOp({
  name: "review_for_release",
  args: { document: text },
});

// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
export const releaseDocuments: typeof C.releaseDocuments = authoredEach({
  name: "release_documents",
  weighs: weight("attested"),
  on: DOCUMENT,
  args: {
    documents: list(fields({ document: text, seen: orNull(text) }), 1),
    reason: text,
    alike: orNull(text),
  },
});

export const retireDocument: typeof C.retireDocument = authoredOp({
  name: "retire_document",
  weighs: weight("terminal"),
  on: DOCUMENT,
  args: { document: text, reason: text },
});

// ---- suggestions ----

export const suggestHeldCapture: typeof C.suggestHeldCapture = proposeOp(
  {
    name: "suggest_held_capture",
    args: { document: text, question: text, reason: text, connects: list(text) },
    model: uses.SUGGEST_HELD_USE,
  },
  ["assistant"],
);

export const heldSuggestions: typeof C.heldSuggestions = lookOp({
  name: "held_suggestions",
  args: { question: text },
});

export const answerSuggestion: typeof C.answerSuggestion = authoredOp({
  name: "answer_suggestion",
  weighs: REVERSIBLE,
  args: { suggestion: text, taken: flag },
});

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const wantSuggestions: typeof C.wantSuggestions = authoredOp({
  name: "want_suggestions",
  weighs: { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false },
  args: { wanted: flag },
});

// ---- what a member says of a document ----

export const declareOrigin: typeof C.declareOrigin = authoredOp({
  name: "declare_origin",
  weighs: REASONED,
  on: DOCUMENT,
  args: { document: text, system: text, reason: text },
});

export const corroborateCopy: typeof C.corroborateCopy = authoredOp({
  name: "corroborate_copy",
  weighs: REASONED,
  args: { held: text, posted: text, reason: text },
});

export const addCaptureAccount: typeof C.addCaptureAccount = authoredOp({
  name: "add_capture_account",
  weighs: weight("attested"),
  on: DOCUMENT,
  args: { document: text, words: text, signature: text, key: text },
});

export const captureAccounts: typeof C.captureAccounts = lookOp({
  name: "capture_accounts",
  args: { document: text },
});

// ---- redaction ----

export const flagForRedaction: typeof C.flagForRedaction = proposeOp(
  {
    name: "flag_for_redaction",
    args: { document: text, removals: list(removal, 1) },
    model: uses.FLAG_FOR_REDACTION_USE,
  },
  BOTH,
);

export const redactionsOf: typeof C.redactionsOf = lookOp({ name: "redactions_of", args: { document: text } });

export const passOverCandidates: typeof C.passOverCandidates = authoredOp({
  name: "pass_over_candidates",
  weighs: REVERSIBLE,
  on: DOCUMENT,
  args: { document: text, candidates: list(whole, 1) },
});

export const redactDocument: typeof C.redactDocument = authoredOp({
  name: "redact_document",
  weighs: REASONED,
  on: DOCUMENT,
  args: {
    document: text,
    removals: list(removal, 1),
    copy: either(
      fields({ made: oneOf("here"), shownElsewhere: oneOf("refuse", "allow") }),
      fields({ made: oneOf("by_member"), upload: text }),
    ),
  },
});

export const approveRedaction: typeof C.approveRedaction = authoredOp({
  name: "approve_redaction",
  weighs: REASONED_FOR_GOOD,
  asksPassword: false,
  args: {
    redaction: text,
    copyTo: oneOf("team", "as_original"),
    reason: text,
  },
});

// ---- expunging ----

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeDocument: typeof C.expungeDocument = authoredOp({
  name: "expunge_document",
  weighs: FOR_GOOD,
  asksPassword: true,
  on: DOCUMENT,
  args: { document: text, ground, reason: text },
});
