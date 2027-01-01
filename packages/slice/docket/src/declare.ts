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
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { DOCKET_PAGE_MAX } from "./bounds.ts";
import { STANDS_AS } from "./stands.ts";
import { TABLES } from "./tables.ts";
import {
  anyOf,
  type Check,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  PACKAGE_NAME,
  parser,
  record,
  text,
  truth,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);

export { PACKAGE_NAME };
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
      "intake-capture",
      "intake-sources",
      "intake-withholding",
      "slice-docket-documents",
      "slice-public-docket",
      "slice-publication",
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
const whereToGet = anyOf(record({ address: text }), record({ office: text }));
const printed = orNull(
  anyOf(
    record({ is: oneOf("none", "covered", "to_cover", "private_list") }),
    record({ is: oneOf("public"), where: whereToGet, home: orNull(oneOf("none", "covered", "to_cover")) }),
  ),
);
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
type Fields = Parameters<typeof record>[0];
/** What is said of things that a machine found in the document may be left out, and is then said of none. */
const withLooked = (fields: Fields): Check =>
  anyOf(record(fields), record({ ...fields, looked: listOf(record({ key: text, why: text })) }));
/** What a filing states, by its kind: what each field is, and no more. */
export const states = anyOf(
  withLooked({
    ...outside,
    kind: oneOf("response"),
    from: anyOf(from.subject, from.holder, from.other),
    inPlaceOf: orNull(text),
    homeDetails,
  }),
  withLooked({ ...outside, kind: oneOf("statement"), from: anyOf(from.subject, from.holder), homeDetails }),
  record({
    ...outside,
    kind: oneOf("reaction"),
    from: from.other,
    summary: orNull(record({ words: text, drafted })),
  }),
  withLooked({
    ...everyone,
    kind: oneOf("outcome"),
    outcome: oneOf("success", "harm_addressed", "cure"),
    on: text,
    says: text,
    drafted,
    origin: orNull(text),
    printed,
  }),
  withLooked({ ...everyone, kind: oneOf("disclosure"), says: text, drafted, origin: orNull(text), printed }),
);
const came = orNull(anyOf(oneOf("not_told"), record({ of: text, at: text })));

const place = record({ at: oneOf("filing", "pressure"), filing: text });
const ground = anyOf(
  record({ ground: oneOf("unlawful_to_hold", "confidential") }),
  record({ ground: oneOf("court_order"), order: text }),
  record({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
const moving = { filing: text, seen: text };
export const PARSE = {
  arrivalsToName: parser<ArgsOf<typeof C.arrivalsToName>>({ document: text }),
  fileToDocket: parser<ArgsOf<typeof C.fileToDocket>>({ states, rests: orNull(record({ document: text, came })) }),
  filings: parser<ArgsOf<typeof C.filings>>({
    case: orNull(text),
    stands: orNull(oneOf(...STANDS_AS)),
    after: orNull(text),
    limit: number,
  }),
  readFiling: parser<ArgsOf<typeof C.readFiling>>({ filing: text }),
  restateFiling: parser<ArgsOf<typeof C.restateFiling>>({ ...moving, states, why: text, copy: orNull(text) }),
  takeBackFiling: parser<ArgsOf<typeof C.takeBackFiling>>({ ...moving, reason: text }),
  declineFiling: parser<ArgsOf<typeof C.declineFiling>>({
    ...moving,
    because: oneOf("redacted", "nothing_to_disclose", "expunged", "not_listed"),
    reason: text,
  }),
  markPressure: parser<ArgsOf<typeof C.markPressure>>({
    filing: text,
    pressure: orNull(oneOf("legal", "retaliation", "discrediting", "other")),
    note: text,
  }),
  expungeFromDocket: parser<ArgsOf<typeof C.expungeFromDocket>>({ places: listOf(place), ground, reason: text }),
};
export const arrivalsToName: typeof C.arrivalsToName = look("arrivals_to_name", PARSE.arrivalsToName, null);
export const fileToDocket: typeof C.fileToDocket = act("file_to_docket", PARSE.fileToDocket, "reasoned");
const said = shapes.text;
export const filings: typeof C.filings = look("filings", PARSE.filings, {
  purpose:
    "Lists what members filed about published cases, newest first: responses, statements, reactions, outcomes and disclosures, each with how it stands and what keeps it from being published.",
  args: shapes.record("Which filings.", {
    case: shapes.orNull(said("A published case's id, or null for every case.")),
    stands: shapes.orNull(shapes.word("How the filings stand, or null for all.", STANDS_AS)),
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: DOCKET_PAGE_MAX }),
  }),
});
export const readFiling: typeof C.readFiling = look("read_filing", PARSE.readFiling, {
  purpose: "Reads one thing a member filed about a published case, with everything done on it since, oldest first.",
  args: shapes.record("Which filing.", { filing: said("The filing's id.") }),
});
export const restateFiling: typeof C.restateFiling = act("restate_filing", PARSE.restateFiling, "reasoned");
export const takeBackFiling: typeof C.takeBackFiling = act("take_back_filing", PARSE.takeBackFiling, "reasoned");
export const declineFiling: typeof C.declineFiling = act("decline_filing", PARSE.declineFiling, "reasoned");
export const markPressure: typeof C.markPressure = act("mark_pressure", PARSE.markPressure, "reasoned");
export const expungeFromDocket: typeof C.expungeFromDocket = act(
  "expunge_from_docket",
  PARSE.expungeFromDocket,
  "terminal",
  { asksPassword: true },
);
