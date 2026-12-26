// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { anyOf, type Check, must, number, oneOf, orNull, parser, record, text, truth } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const FILING_ID: IdKind<"DFIL"> = must(declareIdKind("DFIL", "opaque", null, false), "the id kind of a filing");

export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([FILING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "intake-attestations",
      "intake-capture",
      "intake-file-safety",
      "intake-sources",
      "intake-withholding",
      "slice-public-docket",
      "slice-publication",
      "slice-renditions",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _K, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. `neverUndone` with a rung of `terminal` says whether it asks for the password. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  neverUndone: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: neverUndone !== null, effectOutside: false },
      asksPassword: neverUndone?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = model === null ? ["interface"] : ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, name, classes, nature: "look", parse: parses, model: model ?? undefined } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

// ---- what a filing states, as it enters ----

const drafted: Check = (value) => value !== undefined && parseDraftMark(value).ok;
const from = {
  subject: record({ who: oneOf("subject"), name: text }),
  holder: record({ who: oneOf("holder"), name: text, grant: number }),
  other: record({ who: oneOf("other"), name: text }),
};
const where = anyOf(record({ on: oneOf("record_only", "public") }), record({ on: oneOf("both"), note: text }));
const printed = orNull(record({ is: oneOf("none", "covered", "to_cover") }));
const everyone = { case: text, edition: number, reason: text };
const outside = {
  ...everyone,
  received: text,
  origin: orNull(text),
  contests: truth,
  namesPrivatePerson: truth,
  where,
};
const homeDetails = oneOf("none", "not_to_show");
/** What a filing states, by its kind: what each field is, and no more. */
export const states = anyOf(
  record({
    ...outside,
    kind: oneOf("response"),
    from: anyOf(from.subject, from.holder, from.other),
    inPlaceOf: orNull(text),
    homeDetails,
  }),
  record({ ...outside, kind: oneOf("statement"), from: anyOf(from.subject, from.holder), homeDetails }),
  record({
    ...outside,
    kind: oneOf("reaction"),
    from: from.other,
    summary: orNull(record({ words: text, drafted })),
  }),
  record({
    ...everyone,
    kind: oneOf("outcome"),
    outcome: oneOf("success", "harm_addressed", "cure"),
    on: text,
    says: text,
    drafted,
    origin: orNull(text),
    printed,
  }),
  record({ ...everyone, kind: oneOf("disclosure"), says: text, drafted, origin: orNull(text), printed }),
);
const came = orNull(anyOf(oneOf("not_told"), record({ of: text, at: text })));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  arrivalsToName: parser<ArgsOf<typeof C.arrivalsToName>>({ document: text }),
  fileToDocket: parser<ArgsOf<typeof C.fileToDocket>>({ states, rests: orNull(record({ document: text, came })) }),
};
export const arrivalsToName: typeof C.arrivalsToName = look("arrivals_to_name", PARSE.arrivalsToName, null);
export const fileToDocket: typeof C.fileToDocket = act("file_to_docket", PARSE.fileToDocket, "reasoned");
