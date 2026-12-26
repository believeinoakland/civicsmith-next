// What the package declares: itself, the values its contract states, and its ops with the parsers their arguments enter
// by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type OffendingItems,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { fileStated, filingStated } from "./stated.ts";
import { TABLES } from "./tables.ts";
import { bytes, either, must, number, oneOf, orNull, parser, record, said, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-inbox");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-notice",
      "kernel-scheduler",
      "kernel-work",
      "intake-capture",
      "intake-inbox",
      "intake-withholding",
      "slice-docket",
      "slice-public-docket",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const SUBMISSION_BOUNDS: typeof C.SUBMISSION_BOUNDS = Object.freeze({ perSender: 5, inAll: 60, minutes: 60 });
export const SUBMISSION_BYTES_MAX: typeof C.SUBMISSION_BYTES_MAX = 8_388_608;

// ---- the ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
/** What an op's handler answers. */
export type Result<O> = O extends Op<infer _A, infer T, infer K, infer _N> ? Outcome<T, K, OffendingItems> : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

const MEMBER: readonly CallerClass[] = ["interface"];
const ANYONE: readonly CallerClass[] = ["interface", "stranger"];

const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  classes = MEMBER,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes,
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
  admits = MEMBER,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? admits : [...admits, "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const page = { case: text, after: orNull(text), limit: number };
const handed = either(record({ file: bytes, name: orNull(text), mediaType: orNull(text) }), record({ text }));
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  subjectsOf: parser<ArgsOf<typeof C.subjectsOf>>({ case: text, edition: number }),
  standingOf: parser<ArgsOf<typeof C.standingOf>>(page),
  docketDoor: parser<ArgsOf<typeof C.docketDoor>>({ case: text }),
  sendToDocket: parser<ArgsOf<typeof C.sendToDocket>>({
    case: text,
    edition: number,
    as: oneOf(["subject", "holder", "other"] satisfies C.SenderClaims[]),
    name: text,
    handed,
    contact: orNull(text),
  }),
  fileSubmission: parser<ArgsOf<typeof C.fileSubmission>>({ item: text, stated: fileStated, states: filingStated }),
  setClaimAside: parser<ArgsOf<typeof C.setClaimAside>>({
    item: text,
    because: oneOf(["not_from_them", "no_response", "file_stayed", "sent_before"] satisfies C.ClaimSetAsideFor[]),
    reason: text,
  }),
  claimsSetAside: parser<ArgsOf<typeof C.claimsSetAside>>(page),
};

export const subjectsOf: typeof C.subjectsOf = look("subjects_of", PARSE.subjectsOf, {
  purpose:
    "Answers whom an edition of a published case names that a response can be from as its subject, and what whoever gives a response is told first.",
  args: shapes.record("Which edition.", {
    case: said("The published case's id."),
    edition: shapes.whole("The edition's number.", { least: 1 }),
  }),
});
export const standingOf: typeof C.standingOf = look("standing_of", PARSE.standingOf, null);
export const docketDoor: typeof C.docketDoor = look("docket_door", PARSE.docketDoor, null, ANYONE);
export const sendToDocket: typeof C.sendToDocket = act("send_to_docket", PARSE.sendToDocket, "reversible", ANYONE);
export const fileSubmission: typeof C.fileSubmission = act("file_submission", PARSE.fileSubmission, "reasoned");
export const setClaimAside: typeof C.setClaimAside = act("set_claim_aside", PARSE.setClaimAside, "reasoned");
export const claimsSetAside: typeof C.claimsSetAside = look("claims_set_aside", PARSE.claimsSetAside, null);
