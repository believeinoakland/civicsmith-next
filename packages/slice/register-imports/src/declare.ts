// What the package declares: itself, its two id kinds and their bundles, what an alert service's key is sealed for, and
// its ops with the parsers their arguments enter by.
import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { CorpusScope, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  either,
  fields,
  ground,
  having,
  listOf,
  must,
  nameOf,
  number,
  oneOf,
  orNull,
  parser,
  text,
  yesOrNo,
} from "./values.ts";

export const PACKAGE_NAME: PackageName = nameOf("slice-register-imports");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const IMPORT_ID: IdKind<"RIMP"> = must(declareIdKind("RIMP", "opaque", null, false), "an import's id kind");
export const ALERT_ID: IdKind<"RALERT"> = must(declareIdKind("RALERT", "opaque", null, false), "an alert's id kind");

export const REGISTER_IMPORTS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([IMPORT_ID, ALERT_ID]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "found-civil-time",
      "found-register-files",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-interpretation",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-credentials",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-follow-readings",
      "slice-following",
      "slice-looks",
      "slice-operations",
      "slice-register-list",
      "slice-registers",
      "slice-standing-acts",
      "substrate-entities",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

const typeOf = (name: string, kind: IdKind<string>, on: string, off: string): BundleType =>
  must(
    declareBundleType(name as ObjectTypeName, kind, [
      {
        version: 1,
        headings: [],
        machine: {
          states: [off, on],
          legacyStates: [],
          transitions: [
            { from: off, to: on, binds: true },
            { from: on, to: off, binds: false },
          ],
          retired: [],
          lowest: off,
        },
      },
    ]),
    `the bundle type ${name}`,
  );
export const IMPORT_BUNDLE = typeOf("register_import", IMPORT_ID, "watched", "kept");
export const ALERT_BUNDLE = typeOf("register_alert", ALERT_ID, "standing", "stopped");
export const REGISTER_IMPORTS_BUNDLES: typeof C.REGISTER_IMPORTS_BUNDLES = Object.freeze([
  IMPORT_BUNDLE,
  ALERT_BUNDLE,
]) as readonly [BundleType, BundleType];

export const ALERT_KEY: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "alert_key", ["interface", "scheduler"]),
  "the purpose of an alert service's key",
);

// ---- the ops ----

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** An act of a member's own session. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
  asksPassword?: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight,
      ...(asksPassword === undefined ? {} : { asksPassword }),
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read of a member's session, and of the assistant's where it is told what the read is for. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null = null,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: model === null ? ["interface"] : ["interface", "assistant"],
      nature: "look",
      ...(model === null ? {} : { model }),
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** What is asked of a source can't be taken back. */
const ASKS_OUTSIDE: Weight = { ...REVERSIBLE, effectOutside: true };

/** Rung terminal, and by the package's own word never undone. */
const FOR_GOOD: Weight = { rung: "terminal", neverUndone: true, effectOutside: false };

/** A list of a filter longer than any filter's is the filter's own fault, told by `filterFor`; past this it is no
 *  argument. */
const LIST_MOST = 10_000;
const texts = listOf(text, LIST_MOST);
const between = fields({ from: orNull(text), to: orNull(text) });
export const FILTER = fields({
  names: orNull(texts),
  organizations: orNull(texts),
  identifiers: orNull(listOf(fields({ is: text, space: orNull(text), value: text }), LIST_MOST)),
  amount: orNull(between),
  days: orNull(between),
  places: orNull(texts),
  entryKinds: orNull(texts),
});
export const COVERS = either(
  fields({ covers: oneOf("as_it_stands") }),
  fields({ covers: oneOf("period"), period: fields({ unit: text, start: text, end: text }) }),
);
export const FROM = either(fields({ at: oneOf("source") }), fields({ at: oneOf("document"), document: text }));
const FOR = either(oneOf("team"), fields({ project: text }));
const passage = either(
  fields({ in: oneOf("headings", "name", "address") }),
  fields({ in: oneOf("line"), line: (value) => Number.isSafeInteger(value) && (value as number) >= 1 }),
  having({ in: oneOf("document"), document: text, place: (value) => typeof value === "object" && value !== null }),
);
/** What a member says of the file of one part (`PartSettled`). */
export const SETTLED = fields({
  part: text,
  covers: COVERS,
  date: orNull(
    either(
      oneOf("withdrawn"),
      fields({ on: either(text, fields({ value: text, precision: text, zone: text })), reason: text }),
    ),
  ),
  standing: orNull(
    either(
      oneOf("withdrawn"),
      fields({ standing: oneOf("undetermined") }),
      fields({ standing: oneOf("final", "preliminary", "partial", "amended"), words: text, passage }),
    ),
  ),
});
export const SETTLED_LIST = listOf(SETTLED, 200);
export const PARTS = orNull(listOf(text, 200));

const WHICH = ["added", "changed", "behind", "gone", "not_found"] as const;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  prefillFilter: parser<ArgsOf<typeof C.prefillFilter>>({ register: text, project: text }),
  planImport: parser<ArgsOf<typeof C.planImport>>({
    register: text,
    parts: PARTS,
    filter: FILTER,
    from: FROM,
    for: FOR,
    stated: SETTLED_LIST,
    by: oneOf("estimate", "count"),
  }),
  readPlan: parser<ArgsOf<typeof C.readPlan>>({ plan: text }),
  stopCounting: parser<ArgsOf<typeof C.stopCounting>>({ plan: text }),
  importRegister: parser<ArgsOf<typeof C.importRegister>>({
    plan: text,
    confirmed: listOf(fields({ part: text, covers: COVERS }), 200),
    reason: orNull(text),
  }),
  imports: parser<ArgsOf<typeof C.imports>>({
    register: orNull(text),
    project: orNull(text),
    watched: yesOrNo,
    after: orNull(text),
    limit: number,
  }),
  importReadings: parser<ArgsOf<typeof C.importReadings>>({ import: text, after: orNull(text), limit: number }),
  readImportAgain: parser<ArgsOf<typeof C.readImportAgain>>({
    import: text,
    from: FROM,
    stated: SETTLED_LIST,
    reason: orNull(text),
  }),
  stopReading: parser<ArgsOf<typeof C.stopReading>>({ import: text }),
  setWatched: parser<ArgsOf<typeof C.setWatched>>({ import: text, watched: yesOrNo }),
  setStandingEnd: parser<ArgsOf<typeof C.setStandingEnd>>({ standing: text, until: orNull(text) }),
  takeOverStanding: parser<ArgsOf<typeof C.takeOverStanding>>({ standing: text }),
  readingRows: parser<ArgsOf<typeof C.readingRows>>({
    import: text,
    reading: text,
    which: oneOf(...WHICH),
    after: orNull(text),
    limit: number,
  }),
  expungeRegisterWords: parser<ArgsOf<typeof C.expungeRegisterWords>>({
    of: fields({ register: text }),
    ground,
    reason: text,
  }),
};

export const prefillFilter: typeof C.prefillFilter = look("prefill_register_filter", PARSE.prefillFilter);
export const planImport: typeof C.planImport = act("plan_register_import", PARSE.planImport, ASKS_OUTSIDE);
export const readPlan: typeof C.readPlan = look("read_register_plan", PARSE.readPlan);
export const stopCounting: typeof C.stopCounting = act("stop_register_count", PARSE.stopCounting, REVERSIBLE);
export const importRegister: typeof C.importRegister = act("import_register", PARSE.importRegister, ASKS_OUTSIDE);

const said = shapes.text;
const PLACE = shapes.orNull(said("The position the page before answered as `next`, or null for the first page."));
const pageOf = (what: string) => shapes.whole(`How many ${what} to answer at most.`, { least: 1, most: 200 });
export const imports: typeof C.imports = look("register_imports", PARSE.imports, {
  purpose: "Lists the imports of public registers: what each asks for, whether it is watched, and its last reading.",
  args: shapes.record("Which imports.", {
    register: shapes.orNull(said("A register's id, or null for any.")),
    project: shapes.orNull(said("A project's id, or null for any.")),
    watched: shapes.flag("Whether to list only those that are watched."),
    after: PLACE,
    limit: pageOf("imports"),
  }),
});
export const importReadings: typeof C.importReadings = look("register_import_readings", PARSE.importReadings, {
  purpose: "Lists the readings of one import of a public register, newest first.",
  args: shapes.record("Which readings.", {
    import: said("The import's id."),
    after: PLACE,
    limit: pageOf("readings"),
  }),
});
export const readImportAgain: typeof C.readImportAgain = act(
  "read_register_import_again",
  PARSE.readImportAgain,
  ASKS_OUTSIDE,
);
export const stopReading: typeof C.stopReading = act("stop_register_reading", PARSE.stopReading, REVERSIBLE);
export const setWatched: typeof C.setWatched = act("set_register_import_watched", PARSE.setWatched, REVERSIBLE);
export const setStandingEnd: typeof C.setStandingEnd = act(
  "set_register_standing_end",
  PARSE.setStandingEnd,
  REVERSIBLE,
);
export const takeOverStanding: typeof C.takeOverStanding = act(
  "take_over_register_standing",
  PARSE.takeOverStanding,
  REVERSIBLE,
);
export const readingRows: typeof C.readingRows = look("register_reading_rows", PARSE.readingRows, {
  purpose: "Lists the rows one reading of a public register added, found otherwise, or no longer found.",
  args: shapes.record("Which rows.", {
    import: said("The import's id."),
    reading: said("The reading's id."),
    which: shapes.word("Which of the reading's rows.", WHICH),
    after: PLACE,
    limit: pageOf("rows"),
  }),
});
export const expungeRegisterWords: typeof C.expungeRegisterWords = act(
  "expunge_register_words",
  PARSE.expungeRegisterWords,
  FOR_GOOD,
  true,
);
