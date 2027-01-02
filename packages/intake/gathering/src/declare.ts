// What the package declares of itself, its ops with the parsers their arguments enter by, and the values its contract
// states in full.
import { CAPTURE_PAGE_MAX } from "@civicsmith/intake-capture";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  shapes,
} from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  count,
  digest,
  either,
  file,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  record,
  text,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-gathering");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CAPTURE_REQUEST_ID: IdKind<"CREQ"> = must(
  declareIdKind("CREQ", "opaque", null, false),
  "the id kind of a request",
);

export const GATHERING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([CAPTURE_REQUEST_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-authority",
      "kernel-dimension",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "intake-captured-files",
      "intake-capture",
      "intake-fetch",
      "intake-member-sign-ins",
      "slice-looks",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const UPLOAD_PART_BYTES = 8_388_608;

// ---- the ops ----

/** What an op takes, and what its handler answers. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K> : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false, classes: ["interface"] } as const;

/** An act of a member's own session. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  effectOutside = false,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight: { rung: "reversible", neverUndone: false, effectOutside },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** What an assistant's run asks of the system, told to a model. */
export const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, ProposeNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes: ["assistant"], nature: "propose", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, ProposeNature>(spec), `the op ${name}`);
};
/** A read of a member's own session. One that admits the assistant too says what it is for and what it takes, in words
 *  for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null = null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};
/** What a model is told of the two arguments by which a list is read a page at a time. */
const AFTER = shapes.orNull(
  shapes.text("The position the page before answered as `next`, or null for the first page."),
);
const LIMIT = shapes.whole("How many to answer at most.", { least: 1, most: CAPTURE_PAGE_MAX });

export const WEIGHING: Check = record({
  classification: oneOf("fact", "analysis", "judgment"),
  criticality: oneOf("crucial", "supporting"),
});
export const PURPOSE: Check = record({ question: orNull(text), project: orNull(text) });
/** What a browser states of a copy is held here to its shape alone: a word it doesn't know is judged as what cannot
 *  have happened (`arrivals.ts`). */
const COPY: Check = record({
  copy: text,
  takenAt: text,
  left: listOf(record({ what: text, count: (value) => typeof value === "number" })),
});
const ARRIVAL: Check = either(
  record(
    {
      came: oneOf("given"),
      from: text,
      where: orNull(either(record({ address: text }), record({ custody: text }))),
    },
    { gave: oneOf("office", "person", "no_one") },
  ),
  record(
    {
      came: oneOf("own_browser"),
      ticket: text,
      means: oneOf("page", "saved_file", "browser_tool"),
      signedInAs: orNull(oneOf("member", "team")),
    },
    { copy: orNull(COPY) },
  ),
  record({ came: oneOf("in_person"), madeAt: text, deviceOrSetting: text, custody: text, attestation: text }),
);
const UPLOAD = record({ upload: text });
/** What a member may give or leave out. */
const REASON = { reason: orNull(text) };
const PAGES_AS = ["as_served", "as_seen"] as const satisfies readonly C.PageAs[];
const PAGE_AS: Check = oneOf(...PAGES_AS);
const CAPTURE = {
  address: text,
  page: PAGE_AS,
  weighing: WEIGHING,
  purpose: PURPOSE,
  archiveSave: oneOf("ask", "declined", "team_setting"),
};
const WHOSE = ["own", "team"] as const;
const PLACE: Check = record({ site: text, whose: oneOf(...WHOSE) });
const MEMBER_SIGN_IN: Check = record({ place: PLACE, secret: text, chargeShown: orNull(text) });
const REQUESTED = record({ request: text });
const WHICH = ["open", "refused", "all"] as const;

export const ENTRY_STATES = ["filed", "already_held", "not_filed", "no_file", "waiting"] as const;

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  beginUpload: parser<ArgsOf<typeof C.beginUpload>>(
    record(
      {
        sha256: digest,
        bytes: count,
        name: orNull(text),
        mediaType: orNull(text),
        arrival: ARRIVAL,
        evidence: oneOf("recording", "witness_account", "document"),
        letter: text,
        weighing: WEIGHING,
        purpose: PURPOSE,
        limitedTo: orNull(listOf(text)),
      },
      REASON,
    ),
  ),
  putUploadPart: parser<ArgsOf<typeof C.putUploadPart>>(record({ upload: text, index: count, bytes: file })),
  finishUpload: parser<ArgsOf<typeof C.finishUpload>>(UPLOAD),
  openUploads: parser<ArgsOf<typeof C.openUploads>>(record({})),
  abandonUpload: parser<ArgsOf<typeof C.abandonUpload>>(UPLOAD),
  recordUncaptured: parser<ArgsOf<typeof C.recordUncaptured>>(
    record({
      source: either(record({ address: text }), record({ words: text })),
      why: text,
      weighing: WEIGHING,
      purpose: PURPOSE,
    }),
  ),
  captureAddress: parser<ArgsOf<typeof C.captureAddress>>(
    record({ ...CAPTURE, signIn: orNull(MEMBER_SIGN_IN) }, REASON),
  ),
  askForCapture: parser<ArgsOf<typeof C.askForCapture>>(record(CAPTURE, REASON)),
  requestCapture: parser<ArgsOf<typeof C.requestCapture>>(
    record({
      address: text,
      words: orNull(text),
      page: PAGE_AS,
      signIn: orNull(record({ place: PLACE, opening: text })),
    }),
  ),
  captureRequests: parser<ArgsOf<typeof C.captureRequests>>(
    record({ which: oneOf(...WHICH), after: orNull(text), limit: number }),
  ),
  retryCaptureRequest: parser<ArgsOf<typeof C.retryCaptureRequest>>(
    record({ request: text, signIn: orNull(MEMBER_SIGN_IN) }),
  ),
  withdrawCaptureRequest: parser<ArgsOf<typeof C.withdrawCaptureRequest>>(REQUESTED),
  takeOverCaptureRequest: parser<ArgsOf<typeof C.takeOverCaptureRequest>>(REQUESTED),
  partsOf: parser<ArgsOf<typeof C.partsOf>>(record({ document: text, after: orNull(text), limit: number })),
  fileOnItsOwn: parser<ArgsOf<typeof C.fileOnItsOwn>>(record({ page: text, part: digest, weighing: WEIGHING })),
  archiveEntries: parser<ArgsOf<typeof C.archiveEntries>>(
    record({ document: text, state: orNull(oneOf(...ENTRY_STATES)), after: orNull(text), limit: number }),
  ),
};

export const beginUpload: typeof C.beginUpload = act("begin_upload", PARSE.beginUpload);
export const putUploadPart: typeof C.putUploadPart = act("put_upload_part", PARSE.putUploadPart);
export const finishUpload: typeof C.finishUpload = act("finish_upload", PARSE.finishUpload);
export const openUploads: typeof C.openUploads = look("open_uploads", PARSE.openUploads);
export const abandonUpload: typeof C.abandonUpload = act("abandon_upload", PARSE.abandonUpload);
export const recordUncaptured: typeof C.recordUncaptured = act("record_uncaptured", PARSE.recordUncaptured);
export const archiveEntries: typeof C.archiveEntries = look("archive_entries", PARSE.archiveEntries, {
  purpose:
    "Lists the files of a captured archive, and says which became documents, which could not be cut out, and why.",
  args: shapes.record("Which archive, and which of its files.", {
    document: shapes.text("The archive's document id."),
    state: shapes.orNull(shapes.word("Only the files in this state, or null for all of them.", ENTRY_STATES)),
    after: AFTER,
    limit: LIMIT,
  }),
});

export const partsOf: typeof C.partsOf = look("parts_of", PARSE.partsOf, {
  purpose:
    "Lists the parts of a captured page, such as its pictures, and says which are held and why the others are not.",
  args: shapes.record("Which page.", {
    document: shapes.text("The page's document id."),
    after: AFTER,
    limit: LIMIT,
  }),
});
export const fileOnItsOwn: typeof C.fileOnItsOwn = act("file_on_its_own", PARSE.fileOnItsOwn);

export const captureAddress: typeof C.captureAddress = act("capture_address", PARSE.captureAddress, true);
export const askForCapture: typeof C.askForCapture = act("ask_for_capture", PARSE.askForCapture, true);
export const requestCapture: typeof C.requestCapture = propose("request_capture", PARSE.requestCapture, {
  purpose:
    "Asks the system to capture a public address you found word for word in what was fetched in this run or in a document you read, or one made from such an address by changing only a date or a short number. The system fetches it; read what came of it with capture_requests. Where the team already holds the same data in a later or more final state, nothing is asked for and you are told which document has it: tell your member, who may bring the other in with a reason.",
  args: shapes.record("What to capture.", {
    address: shapes.text("The address, as you found it."),
    words: shapes.orNull(
      shapes.text("The title or the link's words by which you found it, as the source has them, or null for none."),
    ),
    page: shapes.word(
      "as_served for the document as the source sends it, or as_seen for a page as a visitor's browser shows it.",
      PAGES_AS,
    ),
    signIn: shapes.orNull(
      shapes.record("The sign-in your member directed you to use, or null for none.", {
        place: shapes.record("Where it is kept.", {
          site: shapes.text("The site's host."),
          whose: shapes.word("Whose account it is: your member's own, or the team's.", WHOSE),
        }),
        opening: shapes.text("The opening you were given for this run."),
      }),
    ),
  }),
});
export const captureRequests: typeof C.captureRequests = look("capture_requests", PARSE.captureRequests, {
  purpose:
    "Lists the captures this run asked for, newest first, with where each stands and the document it brought in.",
  args: shapes.record("Which requests.", {
    which: shapes.word("open for those still going on, refused for those that brought nothing, or all.", WHICH),
    after: AFTER,
    limit: LIMIT,
  }),
});
export const retryCaptureRequest: typeof C.retryCaptureRequest = act(
  "retry_capture_request",
  PARSE.retryCaptureRequest,
  true,
);
export const withdrawCaptureRequest: typeof C.withdrawCaptureRequest = act(
  "withdraw_capture_request",
  PARSE.withdrawCaptureRequest,
);
export const takeOverCaptureRequest: typeof C.takeOverCaptureRequest = act(
  "take_over_capture_request",
  PARSE.takeOverCaptureRequest,
  true,
);
