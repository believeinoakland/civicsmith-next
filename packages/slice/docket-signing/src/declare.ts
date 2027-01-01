// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { anyOf, type Check, exactly, listOf, must, ordinal, orNull, parser, shaped, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-signing");
/** Whose codes say why a key isn't accepted. */
export const CREDENTIALS = nameOf("kernel-credentials");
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
      "intake-inbox",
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
const whereToGet = anyOf(shaped({ address: text }), shaped({ office: text }));
const printed = orNull(
  anyOf(
    shaped({ is: exactly("none", "covered", "to_cover", "private_list") }),
    shaped({ is: exactly("public"), where: whereToGet, home: orNull(exactly("none", "covered", "to_cover")) }),
  ),
);
const publicBy = orNull(shaped({ member: text, where: whereToGet }));
const ownDocument = { document: text, origin: orNull(text), printed };
const looked = listOf(shaped({ words: text, why: text }));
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
    document: orNull(anyOf(shaped(ownDocument), shaped({ ...ownDocument, looked }))),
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

/** What an owner signs, for their own session: it changes the public docket, so it asks for their password. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const attested = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  neverUndone: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "attested", neverUndone, effectOutside: true },
      asksPassword: true,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** What an owner says of a deletion, or of numbers in a copy put back, for their own session. */
const reasoned = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** What removes words for good, for a member's own session, by their password. */
const terminal = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "terminal", neverUndone: true, effectOutside: false },
      asksPassword: true,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** The check of what an owner signed of the kinds given. */
export const signedOf = (...places: readonly C.EntryAsked["place"][]): Readonly<Record<string, Check>> => ({
  asked: askedOf(...places),
  text,
  signature: text,
});
type Asked<O> = O extends Op<infer A, infer _T, infer _K, infer _N> ? A : never;
/** The last edition, or entry, an owner knows of: its number and its text's digest. */
const numbered = orNull(shaped({ number: ordinal, sha256: text }));
const page = { after: orNull(text), limit: ((value) => Number.isFinite(value)) as Check };
const ground = anyOf(
  shaped({ ground: exactly("unlawful_to_hold", "confidential") }),
  shaped({ ground: exactly("court_order"), order: text }),
  shaped({ ground: exactly("lawful_demand"), demandKind: text, demand: text }),
);
const reasonPlace = anyOf(
  shaped({ at: exactly("let_in"), case: text, entry: ordinal }),
  shaped({ at: exactly("numbers"), said: text }),
);
const LISTED = EVERY_PLACE.filter((place) => place !== "withdrawal" && place !== "deletion");

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  prepareEntry: parser<C.EntryAsked>(askedOf(...EVERY_PLACE)),
  placeEntry: parser<Asked<typeof C.placeEntry>>(
    anyOf(shaped(signedOf(...LISTED)), shaped({ ...signedOf(...LISTED), publicBy })),
  ),
  withdrawEditions: parser<C.Signed<C.WithdrawalAsked>>(shaped(signedOf("withdrawal"))),
  placings: parser<{ readonly case: string; readonly after: string | null; readonly limit: number }>(
    shaped({ case: text, ...page }),
  ),
  docketOwes: parser<{ readonly case: string | null; readonly after: string | null; readonly limit: number }>(
    shaped({ case: orNull(text), ...page }),
  ),
  citationsMoved: parser<{ readonly case: string; readonly after: string | null; readonly limit: number }>(
    shaped({ case: text, ...page }),
  ),
  beforeDeletion: parser<C.DeletionAsked>(askedOf("deletion")),
  settleCaseNumbers: parser<Asked<typeof C.settleCaseNumbers>>(
    shaped({ case: text, project: text, edition: numbered, entry: numbered, why: text }),
  ),
  deleteForCause: parser<Asked<typeof C.deleteForCause>>(shaped({ ...signedOf("deletion"), seen: text })),
  letMaterialIn: parser<Asked<typeof C.letMaterialIn>>(
    shaped({ material: anyOf(shaped({ case: text, entry: ordinal }), shaped({ document: text })), reason: text }),
  ),
  settleFindingNumbers: parser<Asked<typeof C.settleFindingNumbers>>(
    shaped({ finding: text, project: text, later: listOf(shaped({ edition: ordinal, sha256: text })), why: text }),
  ),
  numbersSaid: parser<Asked<typeof C.numbersSaid>>(shaped(page)),
  expungeReasons: parser<Asked<typeof C.expungeReasons>>(
    shaped({ places: listOf(reasonPlace, 1), ground, reason: text }),
  ),
};

export const prepareEntry: typeof C.prepareEntry = look("prepare_entry", PARSE.prepareEntry);
export const placeEntry: typeof C.placeEntry = attested("place_entry", PARSE.placeEntry, false);
export const withdrawEditions: typeof C.withdrawEditions = attested("withdraw_editions", PARSE.withdrawEditions, true);
export const placings: typeof C.placings = look("placings", PARSE.placings);
export const docketOwes: typeof C.docketOwes = look("docket_owes", PARSE.docketOwes);
export const citationsMoved: typeof C.citationsMoved = look("citations_moved", PARSE.citationsMoved);
export const beforeDeletion: typeof C.beforeDeletion = look("before_deletion", PARSE.beforeDeletion);
export const settleCaseNumbers: typeof C.settleCaseNumbers = reasoned("settle_case_numbers", PARSE.settleCaseNumbers);
export const deleteForCause: typeof C.deleteForCause = attested("delete_for_cause", PARSE.deleteForCause, true);
export const letMaterialIn: typeof C.letMaterialIn = reasoned("let_material_in", PARSE.letMaterialIn);
export const settleFindingNumbers: typeof C.settleFindingNumbers = reasoned(
  "settle_finding_numbers",
  PARSE.settleFindingNumbers,
);
export const numbersSaid: typeof C.numbersSaid = look("numbers_said", PARSE.numbersSaid);
export const expungeReasons: typeof C.expungeReasons = terminal("expunge_reasons", PARSE.expungeReasons);
