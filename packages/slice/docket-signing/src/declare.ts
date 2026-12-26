// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { anyOf, type Check, exactly, must, ordinal, orNull, parser, shaped, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-signing");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const PLACING_ID: IdKind<"DPLC"> = must(
  declareIdKind("DPLC", "opaque", null, false),
  "the id kind of a placing",
);

export const DOCKET_SIGNING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PLACING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-notice",
      "kernel-record",
      "kernel-scheduler",
      "intake-capture",
      "intake-file-safety",
      "intake-review",
      "intake-withholding",
      "slice-content",
      "slice-contradiction",
      "slice-docket",
      "slice-inquiry",
      "slice-public-docket",
      "slice-publication",
      "slice-renditions",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- what an owner may ask to sign ----

const editions = anyOf(ordinal, shaped({ through: ordinal }));
const printed = orNull(shaped({ is: exactly("none", "covered", "to_cover") }));
const drafted: Check = (value) => parseDraftMark(value).ok;
/** The fields of each thing an owner signs, beside `place`, which names it. */
const ASKED: Readonly<Record<C.EntryAsked["place"], Readonly<Record<string, Check>>>> = {
  filing: { filing: text },
  receipt: { filing: text, reason: text },
  response_withdrawn: { filing: text },
  new_edition: { case: text, newer: ordinal },
  disclosure: {
    case: text,
    edition: ordinal,
    says: text,
    drafted,
    document: orNull(shaped({ document: text, origin: orNull(text), printed })),
    answers: orNull(anyOf(shaped({ finding: text, candidate: orNull(text) }), shaped({ late: text }))),
  },
  standing_granted: { case: text, edition: ordinal, holder: text, reason: text },
  standing_withdrawn: { case: text, grant: ordinal, reason: text },
  take_back: { case: text, entry: ordinal, reason: text },
  withdrawal: { case: text, editions, reason: text },
  deletion: {
    case: text,
    what: anyOf(shaped({ material: text, from: editions }), shaped({ copyOf: ordinal })),
    ground: shaped({ is: exactly("unlawful_to_hold") }),
    reason: text,
  },
};
/** Takes the kinds of thing an op signs, and returns the check of what it is asked. */
export const askedOf = (...places: readonly C.EntryAsked["place"][]): Check =>
  anyOf(...places.map((place) => shaped({ place: exactly(place), ...ASKED[place] })));
export const EVERY_PLACE = Object.keys(ASKED) as readonly C.EntryAsked["place"][];

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** A read, for a member's own session. */
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  prepareEntry: parser<C.EntryAsked>(askedOf(...EVERY_PLACE)),
};

export const prepareEntry: typeof C.prepareEntry = look("prepare_entry", PARSE.prepareEntry);
