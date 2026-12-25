// What the package declares of itself, its ops with the parsers their arguments enter by, and the values its contract
// states in full.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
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
/** A read of a member's own session. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  return must(
    declareOp<A, "one", T, K, LookNature>({ ...base, name, nature: "look", parse: parses }),
    `the op ${name}`,
  );
};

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
  record({
    came: oneOf("given"),
    from: text,
    where: orNull(either(record({ address: text }), record({ custody: text }))),
  }),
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

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  beginUpload: parser<ArgsOf<typeof C.beginUpload>>(
    record({
      sha256: digest,
      bytes: (value) => count(value) && value !== 0,
      name: orNull(text),
      mediaType: orNull(text),
      arrival: ARRIVAL,
      evidence: oneOf("recording", "witness_account", "document"),
      letter: text,
      weighing: WEIGHING,
      purpose: PURPOSE,
      limitedTo: orNull(listOf(text)),
    }),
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
};

export const beginUpload: typeof C.beginUpload = act("begin_upload", PARSE.beginUpload);
export const putUploadPart: typeof C.putUploadPart = act("put_upload_part", PARSE.putUploadPart);
export const finishUpload: typeof C.finishUpload = act("finish_upload", PARSE.finishUpload);
export const openUploads: typeof C.openUploads = look("open_uploads", PARSE.openUploads);
export const abandonUpload: typeof C.abandonUpload = act("abandon_upload", PARSE.abandonUpload);
export const recordUncaptured: typeof C.recordUncaptured = act("record_uncaptured", PARSE.recordUncaptured);
