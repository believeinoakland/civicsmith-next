// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Applies,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type ProposeNature,
  type Rung,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ARRIVAL_ID, CAPTURE_REQUEST_ID, INFORMATION_ID } from "./ids.ts";
import { ON_DOCUMENT, ON_QUESTION, ON_REDACTION, ON_REQUEST, PACKAGE_NAME, packageNamed } from "./names.ts";
import type { AnswerOf, ArgsOf, CodesOf } from "./state.ts";
import { TABLES } from "./tables.ts";
import {
  bytes,
  CAPTURE_PAGE_MAX,
  type Check,
  digest,
  either,
  flag,
  ground,
  instant,
  json,
  list,
  must,
  number,
  oneOf,
  orNull,
  parser,
  purpose,
  SET_MAX,
  setOf,
  shape,
  text,
  weighing,
  whole,
} from "./values.ts";

export const CAPTURE_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([INFORMATION_ID, CAPTURE_REQUEST_ID, ARRIVAL_ID]),
  // Every package whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-provenance",
      "kernel-scheduler",
      "kernel-credentials",
      "kernel-notice",
      "kernel-authority",
      "kernel-dimension",
      "intake-fetch",
      "slice-looks",
    ].map(packageNamed),
  ),
} as const);

// ---- the forms ----

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
type Form = { readonly on?: string | null; readonly set?: "all_or_nothing" | "item_by_item" };
const stated = ({ on = null, set }: Form) =>
  ({ owner: PACKAGE_NAME, applies: (set ?? "one") as Applies, target: on, dryRun: false }) as const;
/** The declaration takes a parser that may answer any of the op's codes; each here answers the one. */
const parsing = <O>(parse: Parser<ArgsOf<O>>) => parse as unknown as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>;

/** An act of a member's own session. One that can never be undone always says whether it asks for the password. */
const act = <O>(
  name: string,
  parse: Parser<ArgsOf<O>>,
  weighs: Rung | Weight,
  more: Form & { readonly asksPassword?: boolean } = {},
) =>
  must(
    declareOp<ArgsOf<O>, Applies, AnswerOf<O> & JsonValue & readonly never[], CodesOf<O> & string, AuthoredNature>({
      ...stated(more),
      name,
      classes: ["interface"],
      nature: "authored",
      weight: typeof weighs === "string" ? { rung: weighs, neverUndone: false, effectOutside: false } : weighs,
      asksPassword: more.asksPassword,
      parse: parsing<O>(parse),
    }),
    `the op ${name}`,
  ) as unknown as O;
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <O>(name: string, parse: Parser<ArgsOf<O>>, model: ModelUse | null, more: Form = {}) => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const spec = { ...stated(more), name, classes, nature: "look", parse: parsing<O>(parse), model: model ?? undefined };
  return must(
    declareOp<ArgsOf<O>, Applies, AnswerOf<O> & JsonValue & readonly never[], CodesOf<O> & string, LookNature>(
      spec as typeof spec & { nature: "look" },
    ),
    `the op ${name}`,
  ) as unknown as O;
};
/** What the assistant puts before the record and decides nothing by. */
const propose = <O>(
  name: string,
  parse: Parser<ArgsOf<O>>,
  classes: readonly CallerClass[],
  model: ModelUse,
  more: Form = {},
) => {
  const spec = { ...stated(more), name, classes, nature: "propose", parse: parsing<O>(parse), model } as const;
  return must(
    declareOp<ArgsOf<O>, Applies, AnswerOf<O> & JsonValue & readonly never[], CodesOf<O> & string, ProposeNature>(spec),
    `the op ${name}`,
  ) as unknown as O;
};

/** A site is asked, which can't be taken back; what comes is held and vouched for by nobody. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
const ASKS_A_SITE: Weight = { rung: "reversible", neverUndone: false, effectOutside: true };
/** A step of an upload, which its last one decides. */
const STEP: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };
/** Done for good, of a rung that doesn't say so itself. */
const FOR_GOOD: Weight = { rung: "reasoned", neverUndone: true, effectOutside: false };
const document = { on: ON_DOCUMENT } as const;
const request = { on: ON_REQUEST } as const;
const allOrNone = { on: ON_DOCUMENT, set: "all_or_nothing" } as const;
const eachByItself = { on: ON_DOCUMENT, set: "item_by_item" } as const;

// ---- the parsers ----

const pageAs = oneOf("as_served", "as_seen");
const archiveSave = oneOf("ask", "declined", "team_setting");
const place = shape({ site: text, whose: oneOf("own", "team") });
const memberSignIn = shape({ place, secret: text, chargeShown: orNull(text) });
const runSignIn = shape({ place, opening: text });
const paged = { after: orNull(text), limit: number };
const signedInAs = orNull(oneOf("member", "team"));
const copyStated = shape({
  copy: oneOf("as_sent", "as_shown"),
  takenAt: instant,
  left: list(shape({ what: text, count: whole })),
});
const arrival = either(
  shape({
    came: oneOf("given"),
    from: text,
    where: orNull(either(shape({ address: text }), shape({ custody: text }))),
  }),
  shape(
    { came: oneOf("own_browser"), ticket: text, means: oneOf("page", "saved_file", "browser_tool"), signedInAs },
    { copy: orNull(copyStated) },
  ),
  shape({ came: oneOf("in_person"), madeAt: text, deviceOrSetting: text, custody: text, attestation: text }),
);
const removalClass = oneOf(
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
);
const pair =
  (check: Check, many: number): Check =>
  (value) =>
    list(check, many)(value) && (value as []).length === many;
const removalPlace = either(
  shape({ at: oneOf("extent"), extent: json }, { chars: pair(whole, 2) }),
  shape({ at: oneOf("area"), page: whole, box: pair(number, 4) }),
  shape({ at: oneOf("page"), page: whole }),
  shape({ at: oneOf("metadata"), field: text }),
);
const removals = list(shape({ place: removalPlace, class: removalClass, reason: text }));
/** The documents a set act is on, each once. */
const documents = setOf(text);

/** Each op's parser: the door uses it for a request, and the start for a call by another package. */
export const PARSE = {
  captureAddress: parser<ArgsOf<typeof C.captureAddress>>({
    address: text,
    page: pageAs,
    weighing,
    purpose,
    archiveSave,
    signIn: orNull(memberSignIn),
  }),
  askForCapture: parser<ArgsOf<typeof C.askForCapture>>({
    address: text,
    page: pageAs,
    weighing,
    purpose,
    archiveSave,
  }),
  requestCapture: parser<ArgsOf<typeof C.requestCapture>>({ address: text, page: pageAs, signIn: orNull(runSignIn) }),
  captureRequests: parser<ArgsOf<typeof C.captureRequests>>({ which: oneOf("open", "refused", "all"), ...paged }),
  retryCaptureRequest: parser<ArgsOf<typeof C.retryCaptureRequest>>({ request: text, signIn: orNull(memberSignIn) }),
  withdrawCaptureRequest: parser<ArgsOf<typeof C.withdrawCaptureRequest>>({ request: text }),
  takeOverCaptureRequest: parser<ArgsOf<typeof C.takeOverCaptureRequest>>({ request: text }),
  beginUpload: parser<ArgsOf<typeof C.beginUpload>>({
    sha256: digest,
    bytes: whole,
    name: orNull(text),
    mediaType: orNull(text),
    arrival,
    evidence: oneOf("recording", "witness_account", "document"),
    // Any word is let through: one that is no letter a member may write has a code of its own.
    letter: text,
    weighing,
    purpose,
    limitedTo: orNull(list(text)),
  }),
  putUploadPart: parser<ArgsOf<typeof C.putUploadPart>>({ upload: text, index: whole, bytes }),
  finishUpload: parser<ArgsOf<typeof C.finishUpload>>({ upload: text }),
  openUploads: parser<ArgsOf<typeof C.openUploads>>({}),
  abandonUpload: parser<ArgsOf<typeof C.abandonUpload>>({ upload: text }),
  recordUncaptured: parser<ArgsOf<typeof C.recordUncaptured>>({
    source: either(shape({ address: text }), shape({ words: text })),
    why: text,
    weighing,
    purpose,
  }),
  limitedDocuments: parser<ArgsOf<typeof C.limitedDocuments>>(paged),
  openToTeam: parser<ArgsOf<typeof C.openToTeam>>({ documents, reason: text }),
  handOver: parser<ArgsOf<typeof C.handOver>>({ documents, to: text, reason: text }),
  limitToProjects: parser<ArgsOf<typeof C.limitToProjects>>({ documents, projects: list(text), reason: text }),
  heldDocument: parser<ArgsOf<typeof C.heldDocument>>({ document: text }),
  repeatsOf: parser<ArgsOf<typeof C.repeatsOf>>({ document: text, ...paged }),
  weighDocument: parser<ArgsOf<typeof C.weighDocument>>({ document: text, weighing, reason: text }),
  heldAt: parser<ArgsOf<typeof C.heldAt>>({
    at: either(shape({ address: text }), shape({ capture: digest })),
    ...paged,
  }),
  observationsOf: parser<ArgsOf<typeof C.observationsOf>>({ document: text, ...paged }),
  partsOf: parser<ArgsOf<typeof C.partsOf>>({ document: text, ...paged }),
  fileOnItsOwn: parser<ArgsOf<typeof C.fileOnItsOwn>>({ page: text, part: digest, weighing }),
  archiveEntries: parser<ArgsOf<typeof C.archiveEntries>>({
    document: text,
    state: orNull(oneOf("filed", "already_held", "not_filed", "no_file", "waiting")),
    ...paged,
  }),
  linksOf: parser<ArgsOf<typeof C.linksOf>>({ document: text, ...paged }),
  linkVerdicts: parser<ArgsOf<typeof C.linkVerdicts>>({ document: text, index: whole }),
  classifyLink: parser<ArgsOf<typeof C.classifyLink>>({ document: text, index: whole, furniture: flag, reason: text }),
  heldCaptures: parser<ArgsOf<typeof C.heldCaptures>>({
    of: orNull(either(shape({ member: text }), shape({ project: text }), shape({ question: text }))),
    which: oneOf("held", "set_aside"),
    ...paged,
  }),
  setAsideDocuments: parser<ArgsOf<typeof C.setAsideDocuments>>({ documents, reason: text }),
  restoreDocuments: parser<ArgsOf<typeof C.restoreDocuments>>({ documents, reason: text }),
  reviewForRelease: parser<ArgsOf<typeof C.reviewForRelease>>({ document: text }),
  releaseDocuments: parser<ArgsOf<typeof C.releaseDocuments>>({
    documents: (value) =>
      list(shape({ document: text, seen: orNull(text) }))(value) &&
      setOf(text)((value as readonly { readonly document: string }[]).map((one) => one.document)),
    reason: text,
    alike: orNull(text),
  }),
  retireDocument: parser<ArgsOf<typeof C.retireDocument>>({ document: text, reason: text }),
  suggestHeldCapture: parser<ArgsOf<typeof C.suggestHeldCapture>>({
    document: text,
    question: text,
    reason: text,
    connects: list(text),
  }),
  heldSuggestions: parser<ArgsOf<typeof C.heldSuggestions>>({ question: text }),
  answerSuggestion: parser<ArgsOf<typeof C.answerSuggestion>>({ suggestion: text, taken: flag }),
  wantSuggestions: parser<ArgsOf<typeof C.wantSuggestions>>({ wanted: flag }),
  declareOrigin: parser<ArgsOf<typeof C.declareOrigin>>({ document: text, system: text, reason: text }),
  corroborateCopy: parser<ArgsOf<typeof C.corroborateCopy>>({ held: text, posted: text, reason: text }),
  addCaptureAccount: parser<ArgsOf<typeof C.addCaptureAccount>>({
    document: text,
    words: text,
    signature: text,
    key: text,
  }),
  captureAccounts: parser<ArgsOf<typeof C.captureAccounts>>({ document: text }),
  flagForRedaction: parser<ArgsOf<typeof C.flagForRedaction>>({ document: text, removals }),
  redactionsOf: parser<ArgsOf<typeof C.redactionsOf>>({ document: text }),
  passOverCandidates: parser<ArgsOf<typeof C.passOverCandidates>>({ document: text, candidates: list(whole) }),
  redactDocument: parser<ArgsOf<typeof C.redactDocument>>({
    document: text,
    removals,
    copy: either(
      shape({ made: oneOf("here"), shownElsewhere: oneOf("refuse", "allow") }),
      shape({ made: oneOf("by_member"), upload: text }),
    ),
  }),
  approveRedaction: parser<ArgsOf<typeof C.approveRedaction>>({
    redaction: text,
    copyTo: oneOf("team", "as_original"),
    reason: text,
  }),
  expungeDocument: parser<ArgsOf<typeof C.expungeDocument>>({ document: text, ground, reason: text }),
};

// ---- what a model is told ----

const said = shapes.text;
const DOCUMENT_SAID = said("The document's id, as another read answered it.");
const PAGED_SAID = {
  after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: CAPTURE_PAGE_MAX }),
};
const which = (fields: Parameters<typeof shapes.record>[1]) => shapes.record("What is asked for.", fields);

// ---- the ops: an address ----

export const captureAddress: typeof C.captureAddress = act("capture_address", PARSE.captureAddress, ASKS_A_SITE);
export const askForCapture: typeof C.askForCapture = act("ask_for_capture", PARSE.askForCapture, ASKS_A_SITE);
export const requestCapture: typeof C.requestCapture = propose("request_capture", PARSE.requestCapture, ["assistant"], {
  purpose:
    "Asks the system to capture a public address found while working, or one that differs from it only by a date or a short number. The system captures it, not you; the document is then held for a member's review.",
  args: which({
    address: said("The address, exactly as it stands where it was found."),
    page: shapes.word("How a page is captured: as the source sent it, or as a visitor's browser shows it.", [
      "as_served",
      "as_seen",
    ]),
    signIn: shapes.orNull(
      shapes.json("The sign-in the member directed this run to use, given back unchanged; null for a public capture."),
    ),
  }),
});
export const captureRequests: typeof C.captureRequests = look("capture_requests", PARSE.captureRequests, {
  purpose: "Lists the captures this run asked for, newest first, and where each stands.",
  args: which({
    which: shapes.word("Those still open, those refused, or all.", ["open", "refused", "all"]),
    ...PAGED_SAID,
  }),
});
export const retryCaptureRequest: typeof C.retryCaptureRequest = act(
  "retry_capture_request",
  PARSE.retryCaptureRequest,
  ASKS_A_SITE,
  request,
);
export const withdrawCaptureRequest: typeof C.withdrawCaptureRequest = act(
  "withdraw_capture_request",
  PARSE.withdrawCaptureRequest,
  "reversible",
  request,
);
export const takeOverCaptureRequest: typeof C.takeOverCaptureRequest = act(
  "take_over_capture_request",
  PARSE.takeOverCaptureRequest,
  ASKS_A_SITE,
  request,
);

// ---- the ops: a file ----

export const beginUpload: typeof C.beginUpload = act("begin_upload", PARSE.beginUpload, STEP);
export const putUploadPart: typeof C.putUploadPart = act("put_upload_part", PARSE.putUploadPart, STEP);
export const finishUpload: typeof C.finishUpload = act("finish_upload", PARSE.finishUpload, "reversible");
export const openUploads: typeof C.openUploads = look("open_uploads", PARSE.openUploads, null);
export const abandonUpload: typeof C.abandonUpload = act("abandon_upload", PARSE.abandonUpload, STEP);
export const recordUncaptured: typeof C.recordUncaptured = act("record_uncaptured", PARSE.recordUncaptured, "reasoned");

// ---- the ops: what is limited ----

export const limitedDocuments: typeof C.limitedDocuments = look("limited_documents", PARSE.limitedDocuments, null);
export const openToTeam: typeof C.openToTeam = act("open_to_team", PARSE.openToTeam, FOR_GOOD, {
  ...eachByItself,
  asksPassword: false,
});
export const handOver: typeof C.handOver = act("hand_over_material", PARSE.handOver, "reasoned", eachByItself);
export const limitToProjects: typeof C.limitToProjects = act(
  "limit_to_projects",
  PARSE.limitToProjects,
  "reasoned",
  allOrNone,
);

// ---- the ops: what is held ----

export const heldDocument: typeof C.heldDocument = look(
  "held_document",
  PARSE.heldDocument,
  {
    purpose:
      "Reads what the record holds of one document: where it came from, how good the copy is, and whether it may be used.",
    args: which({ document: DOCUMENT_SAID }),
  },
  document,
);
export const repeatsOf: typeof C.repeatsOf = look(
  "repeats_of",
  PARSE.repeatsOf,
  {
    purpose: "Lists the documents that say the same as this earlier one, newest first.",
    args: which({ document: DOCUMENT_SAID, ...PAGED_SAID }),
  },
  document,
);
export const weighDocument: typeof C.weighDocument = act("weigh_document", PARSE.weighDocument, "reasoned", document);
export const heldAt: typeof C.heldAt = look("held_at", PARSE.heldAt, {
  purpose:
    "Lists the documents held of an address, or of a file's digest, the last served first. It asks nothing of the source.",
  args: which({
    at: shapes.either("An address, or a digest.", [
      shapes.record("By address.", { address: said("The address.") }),
      shapes.record("By digest.", {
        capture: said("The file's SHA-256 digest, 64 lower-case hexadecimal characters."),
      }),
    ]),
    ...PAGED_SAID,
  }),
});
export const observationsOf: typeof C.observationsOf = look(
  "observations_of",
  PARSE.observationsOf,
  {
    purpose: "Lists each time the bytes of a document were met again, newest first.",
    args: which({ document: DOCUMENT_SAID, ...PAGED_SAID }),
  },
  document,
);
export const partsOf: typeof C.partsOf = look(
  "parts_of",
  PARSE.partsOf,
  {
    purpose: "Lists the parts of a captured page, such as its images and style sheets, and which are not held.",
    args: which({ document: DOCUMENT_SAID, ...PAGED_SAID }),
  },
  document,
);
export const fileOnItsOwn: typeof C.fileOnItsOwn = act("file_on_its_own", PARSE.fileOnItsOwn, "reversible", document);
export const archiveEntries: typeof C.archiveEntries = look(
  "archive_entries",
  PARSE.archiveEntries,
  {
    purpose: "Lists the files of a captured archive and where each stands.",
    args: which({
      document: DOCUMENT_SAID,
      state: shapes.orNull(
        shapes.word("Only those that stand so, or null for all.", [
          "filed",
          "already_held",
          "not_filed",
          "no_file",
          "waiting",
        ]),
      ),
      ...PAGED_SAID,
    }),
  },
  document,
);
export const linksOf: typeof C.linksOf = look(
  "links_of",
  PARSE.linksOf,
  {
    purpose: "Lists the links a captured page carries, in the page's order, and the document held for each target.",
    args: which({ document: DOCUMENT_SAID, ...PAGED_SAID }),
  },
  document,
);
export const linkVerdicts: typeof C.linkVerdicts = look(
  "link_verdicts",
  PARSE.linkVerdicts,
  {
    purpose: "Lists what was found of whether a link's target is held as it was when the page pointed at it.",
    args: which({
      document: DOCUMENT_SAID,
      index: shapes.whole("The link's place on the page, as `links_of` answered it.", { least: 0 }),
    }),
  },
  document,
);
export const classifyLink: typeof C.classifyLink = act("classify_link", PARSE.classifyLink, "reasoned", document);

// ---- the ops: what a member does with it ----

export const heldCaptures: typeof C.heldCaptures = look("held_captures", PARSE.heldCaptures, {
  purpose: "Lists the captures nobody has vouched for yet, the longest held first.",
  args: which({
    of: shapes.orNull(
      shapes.either("Whose captures: a member's, a project's or a question's; null for everyone's.", [
        shapes.record("A member's.", { member: said("The member's handle.") }),
        shapes.record("A project's.", { project: said("The project's id.") }),
        shapes.record("A question's.", { question: said("The question's id.") }),
      ]),
    ),
    which: shapes.word("Those still held, or those set aside.", ["held", "set_aside"]),
    ...PAGED_SAID,
  }),
});
export const setAsideDocuments: typeof C.setAsideDocuments = act(
  "set_aside_documents",
  PARSE.setAsideDocuments,
  "reasoned",
  allOrNone,
);
export const restoreDocuments: typeof C.restoreDocuments = act(
  "restore_documents",
  PARSE.restoreDocuments,
  "reasoned",
  allOrNone,
);
export const reviewForRelease: typeof C.reviewForRelease = look(
  "review_for_release",
  PARSE.reviewForRelease,
  null,
  document,
);
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
export const releaseDocuments: typeof C.releaseDocuments = act(
  "release_documents",
  PARSE.releaseDocuments,
  "attested",
  eachByItself,
);
export const retireDocument: typeof C.retireDocument = act(
  "retire_document",
  PARSE.retireDocument,
  "terminal",
  document,
);
export const suggestHeldCapture: typeof C.suggestHeldCapture = propose(
  "suggest_held_capture",
  PARSE.suggestHeldCapture,
  ["assistant"],
  {
    purpose:
      "Suggests that a document held for review bears on a question. Nothing is linked and nobody is told; a member who works the question may see it there.",
    args: which({
      document: DOCUMENT_SAID,
      question: said("The question's id."),
      reason: said("Why the one bears on the other, in plain words."),
      connects: shapes.list(
        "What connects them, each a name, a date or another thing that stands in both.",
        said("One such thing."),
        { most: SET_MAX },
      ),
    }),
  },
);
export const heldSuggestions: typeof C.heldSuggestions = look("held_suggestions", PARSE.heldSuggestions, null, {
  on: ON_QUESTION,
});
export const answerSuggestion: typeof C.answerSuggestion = act(
  "answer_suggestion",
  PARSE.answerSuggestion,
  "reversible",
);
export const wantSuggestions: typeof C.wantSuggestions = act("want_suggestions", PARSE.wantSuggestions, {
  rung: null,
  ground: "own_settings",
  neverUndone: false,
  effectOutside: false,
});
export const declareOrigin: typeof C.declareOrigin = act("declare_origin", PARSE.declareOrigin, "reasoned", document);
export const corroborateCopy: typeof C.corroborateCopy = act(
  "corroborate_copy",
  PARSE.corroborateCopy,
  "reasoned",
  document,
);
export const addCaptureAccount: typeof C.addCaptureAccount = act(
  "add_capture_account",
  PARSE.addCaptureAccount,
  { rung: "attested", neverUndone: true, effectOutside: false },
  { ...document, asksPassword: false },
);
export const captureAccounts: typeof C.captureAccounts = look(
  "capture_accounts",
  PARSE.captureAccounts,
  null,
  document,
);

// ---- the ops: what is taken away ----

// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const flagForRedaction: typeof C.flagForRedaction = propose(
  "flag_for_redaction",
  PARSE.flagForRedaction,
  ["interface", "assistant"],
  {
    purpose:
      "Flags places in a document that may hold what should be removed before it is shared, for a member to look at. Nothing is removed.",
    args: which({
      document: DOCUMENT_SAID,
      removals: shapes.list(
        "The places.",
        shapes.record("One place.", {
          place: shapes.json(
            'Where it is: {"at":"extent","extent":…} with an extent another read answered, given back unchanged; {"at":"area","page":0,"box":[left,top,right,bottom]}; {"at":"page","page":0}; or {"at":"metadata","field":"…"}. Pages count from zero.',
          ),
          class: shapes.word("What kind of thing stands there.", [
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
          ]),
          reason: said("Why it may need removing. Never repeat what stands there: this is read by others."),
        }),
        { least: 1, most: SET_MAX },
      ),
    }),
  },
  document,
);
export const redactionsOf: typeof C.redactionsOf = look("redactions_of", PARSE.redactionsOf, null, document);
export const passOverCandidates: typeof C.passOverCandidates = act(
  "pass_over_candidates",
  PARSE.passOverCandidates,
  "reversible",
  document,
);
export const redactDocument: typeof C.redactDocument = act(
  "redact_document",
  PARSE.redactDocument,
  "reasoned",
  document,
);
export const approveRedaction: typeof C.approveRedaction = act("approve_redaction", PARSE.approveRedaction, FOR_GOOD, {
  on: ON_REDACTION,
  asksPassword: false,
});
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeDocument: typeof C.expungeDocument = act(
  "expunge_document",
  PARSE.expungeDocument,
  { rung: "irreversible", neverUndone: true, effectOutside: false },
  { ...document, asksPassword: true },
);
