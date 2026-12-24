// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PLACING_ID } from "./ids.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  count,
  either,
  exactly,
  flag,
  must,
  number,
  orNull,
  type Parser,
  parserOf,
  some,
  text,
  word,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-signing");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "1.0.0" } as const;

export const DOCKET_SIGNING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PLACING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-capture",
      "intake-file-safety",
      "slice-content",
      "slice-contradiction",
      "slice-docket",
      "slice-inquiry",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parsing<A, K extends string> = (input: unknown) => Outcome<A, K>;

const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as Parsing<A, K>,
    }),
    `the op ${name}`,
  );

type Weight = {
  /** It can never be undone. */
  readonly forGood?: true;
  /** What is public is not unsaid by taking it back. */
  readonly effectOutside?: true;
  /** Stated for every act that can't be undone. */
  readonly asksPassword?: boolean;
};
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  { forGood, effectOutside, asksPassword }: Weight = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: forGood === true, effectOutside: effectOutside === true },
      asksPassword,
      parse: parse as unknown as Parsing<A, K>,
    }),
    `the op ${name}`,
  );

// ---- what arguments are made of ----

const digest: Check = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const draftMark: Check = (value) => parseDraftMark(value).ok;
const editions = either(count, exactly({ through: count }));
const page = { after: orNull(text), limit: number };
const printed = orNull(
  either(exactly({ is: word("none", "covered", "to_cover") }), exactly({ is: word("left_visible"), reason: text })),
);

const orderedPart = either(
  exactly({ part: word("edition") }),
  exactly({ part: word("material"), material: digest }),
  exactly({ part: word("file"), edition: count, path: text }),
  exactly({ part: word("field"), edition: count, at: text }),
  exactly({ part: word("entry"), entry: count }),
);
const courtOrder = either(
  exactly({ effect: word("remove", "redact", "seal", "delete"), parts: some(orderedPart) }),
  exactly({ effect: word("unseal"), order: count, parts: orNull(some(orderedPart)) }),
);
const listing = either(
  exactly({ place: word("filing"), filing: text }),
  exactly({ place: word("receipt"), filing: text, reason: text }),
  exactly({ place: word("new_edition"), case: text, newer: count }),
  exactly({
    place: word("disclosure"),
    case: text,
    edition: count,
    says: text,
    drafted: draftMark,
    document: orNull(exactly({ document: text, origin: orNull(text), printed })),
    answers: orNull(either(exactly({ finding: text, candidate: orNull(text) }), exactly({ late: text }))),
  }),
  exactly({ place: word("standing_granted"), case: text, edition: count, holder: text, reason: text }),
  exactly({ place: word("standing_withdrawn"), case: text, grant: count, reason: text }),
  exactly({ place: word("take_back"), case: text, entry: count, reason: text }),
);
const withdrawal = exactly({ place: word("withdrawal"), case: text, editions, reason: text });
const order = exactly({
  place: word("court_order"),
  case: text,
  editions,
  document: text,
  origin: orNull(text),
  carries: flag,
  printed,
  order: courtOrder,
  says: text,
  drafted: draftMark,
  filing: orNull(text),
});
const deletion = exactly({
  place: word("deletion"),
  case: text,
  what: either(exactly({ edition: count }), exactly({ copyOf: count })),
  ground: either(exactly({ courtOrder: exactly({ case: text, entry: count }) }), exactly({ unlawful: some(digest) })),
  reason: text,
});
const expungeGround = either(
  exactly({ ground: word("unlawful_to_hold", "confidential") }),
  exactly({ ground: word("court_order"), order: text }),
  exactly({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);
const signed = (asked: Check) => ({ asked, text, signature: text });
const args = <O>(fields: Readonly<Record<string, Check>>): Parser<ArgsOf<O>> => parserOf(exactly(fields));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  docketOwes: args<typeof C.docketOwes>({ ...page, case: orNull(text) }),
  prepareEntry: parserOf<C.EntryAsked>(either(listing, withdrawal, order, deletion)),
  placeEntry: args<typeof C.placeEntry>(signed(listing)),
  withdrawEditions: args<typeof C.withdrawEditions>(signed(withdrawal)),
  enterCourtOrder: args<typeof C.enterCourtOrder>(signed(order)),
  placings: args<typeof C.placings>({ ...page, case: text }),
  beforeDeletion: parserOf<C.DeletionAsked>(deletion),
  deleteForCause: args<typeof C.deleteForCause>({ ...signed(deletion), seen: text }),
  letMaterialIn: args<typeof C.letMaterialIn>({
    material: either(exactly({ case: text, entry: count, cause: digest }), exactly({ document: text })),
    reason: text,
  }),
  citationsMoved: args<typeof C.citationsMoved>({ ...page, case: text }),
  expungeReasons: args<typeof C.expungeReasons>({
    places: some(
      either(
        exactly({ at: word("address_left_visible"), placing: text }),
        exactly({ at: word("let_in"), case: text, entry: count, cause: digest }),
      ),
    ),
    ground: expungeGround,
    reason: text,
  }),
};

// ---- the ops ----

export const docketOwes: typeof C.docketOwes = look("docket_owes", PARSE.docketOwes);
export const prepareEntry: typeof C.prepareEntry = look("prepare_entry", PARSE.prepareEntry);
const PUBLIC = { effectOutside: true, asksPassword: true } as const;
const PUBLIC_FOR_GOOD = { ...PUBLIC, forGood: true } as const;
export const placeEntry: typeof C.placeEntry = act("place_entry", PARSE.placeEntry, "attested", PUBLIC);
export const withdrawEditions: typeof C.withdrawEditions = act(
  "withdraw_editions",
  PARSE.withdrawEditions,
  "attested",
  PUBLIC_FOR_GOOD,
);
export const enterCourtOrder: typeof C.enterCourtOrder = act(
  "enter_court_order",
  PARSE.enterCourtOrder,
  "attested",
  PUBLIC_FOR_GOOD,
);
export const placings: typeof C.placings = look("placings", PARSE.placings);
export const beforeDeletion: typeof C.beforeDeletion = look("before_deletion", PARSE.beforeDeletion);
export const deleteForCause: typeof C.deleteForCause = act(
  "delete_for_cause",
  PARSE.deleteForCause,
  "irreversible",
  PUBLIC_FOR_GOOD,
);
export const letMaterialIn: typeof C.letMaterialIn = act("let_material_in", PARSE.letMaterialIn, "reasoned");
export const citationsMoved: typeof C.citationsMoved = look("citations_moved", PARSE.citationsMoved);
export const expungeReasons: typeof C.expungeReasons = act("expunge_reasons", PARSE.expungeReasons, "irreversible", {
  forGood: true,
  asksPassword: true,
});
