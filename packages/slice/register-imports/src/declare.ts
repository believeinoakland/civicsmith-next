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
  type ProposeNature,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import type { CorpusScope, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  openProposalsShape,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  type Check,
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
  refuse,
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
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-text",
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
    declareBundleType(
      name as ObjectTypeName,
      kind,
      [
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
      ],
      "own_work",
    ),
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
/** What the assistant, or a member, may send to be held until a member decides. */
const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, ProposeNature> =>
  must(
    declareOp<A, "one", T, K, ProposeNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "propose",
      model,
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

/** What kind of number a register may be asked by (`IdentifierIs`). */
const NUMBERS = ["filer", "license", "docket", "registration", "other"] as const satisfies readonly IdentifierIs[];
const some =
  (check: Check): Check =>
  (value) =>
    listOf(check, 200)(value) && (value as readonly unknown[]).length > 0;
const REGISTERS_NAMED = orNull(some(text));
/** What the assistant is asked for (`RegisterWork`), and what it may propose (`RegisterProposal`). */
const WORK_ASKED_FOR = either(
  fields({ want: oneOf("search"), words: text, registers: REGISTERS_NAMED }),
  fields({ want: oneOf("matches"), registers: REGISTERS_NAMED, project: orNull(text) }),
  fields({ want: oneOf("watches"), project: text }),
);
export const isProposal: Check = either(
  fields({ why: text, propose: oneOf("search"), registers: REGISTERS_NAMED, filter: FILTER }),
  fields({ why: text, propose: oneOf("match"), row: text, heading: text, entity: text }),
  fields({ why: text, propose: oneOf("watch"), register: text, is: oneOf(...NUMBERS), value: text, project: text }),
);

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
  planHeldImport: parser<ArgsOf<typeof C.planHeldImport>>({
    register: text,
    parts: PARTS,
    filter: FILTER,
    document: text,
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
  importHeldRegister: parser<ArgsOf<typeof C.importHeldRegister>>({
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
  readHeldImportAgain: parser<ArgsOf<typeof C.readHeldImportAgain>>({
    import: text,
    document: text,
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
  identifierSubject: parser<ArgsOf<typeof C.identifierSubject>>({
    register: text,
    is: oneOf(...NUMBERS),
    value: text,
  }),
  alertServices: parser<ArgsOf<typeof C.alertServices>>({}),
  connectAlerts: parser<ArgsOf<typeof C.connectAlerts>>({ service: text, key: text }),
  disconnectAlerts: parser<ArgsOf<typeof C.disconnectAlerts>>({ service: text }),
  askForAlert: parser<ArgsOf<typeof C.askForAlert>>({
    service: text,
    identifier: text,
    project: orNull(text),
    until: orNull(text),
  }),
  stopAlert: parser<ArgsOf<typeof C.stopAlert>>({ alert: text }),
  alerts: parser<ArgsOf<typeof C.alerts>>({ project: orNull(text), after: orNull(text), limit: number }),
  askForRegisters: (input: unknown): Outcome<C.RegisterWork, "arguments_malformed"> =>
    WORK_ASKED_FOR(input) ? accept(input as C.RegisterWork) : refuse("arguments_malformed"),
  proposeForRegisters: parseProposed<C.RegisterProposal>,
  openRegisterProposals: parseProposalsAsked,
  acceptForRegisters: parseAcceptance<C.RegisterProposal>,
  declineForRegisters: parseSettingAside,
};

export const prefillFilter: typeof C.prefillFilter = look("prefill_register_filter", PARSE.prefillFilter);
export const planImport: typeof C.planImport = act("plan_register_import", PARSE.planImport, ASKS_OUTSIDE);
// A weight is an op's, whatever its arguments: what asks no site is an op of its own, and its handler (`hereAlone` of
// `plans.ts`) refuses what would have to ask one.
export const planHeldImport: typeof C.planHeldImport = act(
  "plan_held_register_import",
  PARSE.planHeldImport,
  REVERSIBLE,
);
export const readPlan: typeof C.readPlan = look("read_register_plan", PARSE.readPlan);
export const stopCounting: typeof C.stopCounting = act("stop_register_count", PARSE.stopCounting, REVERSIBLE);
export const importRegister: typeof C.importRegister = act("import_register", PARSE.importRegister, ASKS_OUTSIDE);
export const importHeldRegister: typeof C.importHeldRegister = act(
  "import_held_register",
  PARSE.importHeldRegister,
  REVERSIBLE,
);

const said = shapes.text;
const PLACE = shapes.orNull(said("The position the page before answered as `next`, or null for the first page."));
const pageOf = (what: string) => shapes.whole(`How many ${what} to answer at most.`, { least: 1, most: 200 });
export const imports: typeof C.imports = look("register_imports", PARSE.imports, {
  purpose:
    "Lists the imports of public registers: what each asks for, whether it is watched, and its last reading. Where membersOnly is given of a reading, what its file says of itself and the names of its columns are left out, since only members may read them: they are not missing from the file.",
  args: shapes.record("Which imports.", {
    register: shapes.orNull(said("A register's id, or null for any.")),
    project: shapes.orNull(said("A project's id, or null for any.")),
    watched: shapes.flag("Whether to list only those that are watched."),
    after: PLACE,
    limit: pageOf("imports"),
  }),
});
export const importReadings: typeof C.importReadings = look("register_import_readings", PARSE.importReadings, {
  purpose:
    "Lists the readings of one import of a public register, newest first. Where membersOnly is given, what the file says of itself and the names of its columns are left out, since only members may read them: they are not missing from the file.",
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
export const readHeldImportAgain: typeof C.readHeldImportAgain = act(
  "read_held_register_again",
  PARSE.readHeldImportAgain,
  REVERSIBLE,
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

export const identifierSubject: typeof C.identifierSubject = look("register_number_subject", PARSE.identifierSubject);
export const alertServices: typeof C.alertServices = look("register_alert_services", PARSE.alertServices);
export const connectAlerts: typeof C.connectAlerts = act("connect_register_alerts", PARSE.connectAlerts, ASKS_OUTSIDE);
export const disconnectAlerts: typeof C.disconnectAlerts = act(
  "disconnect_register_alerts",
  PARSE.disconnectAlerts,
  REVERSIBLE,
);
export const askForAlert: typeof C.askForAlert = act("ask_for_register_alert", PARSE.askForAlert, ASKS_OUTSIDE);
export const stopAlert: typeof C.stopAlert = act("stop_register_alert", PARSE.stopAlert, REVERSIBLE);
export const alerts: typeof C.alerts = look("register_alerts", PARSE.alerts, {
  purpose: "Lists the alerts asked of outside services about court dockets, and what each service last told of.",
  args: shapes.record("Which alerts.", {
    project: shapes.orNull(said("A project's id, or null for any.")),
    after: PLACE,
    limit: pageOf("alerts"),
  }),
});

const WHY = said("Why it is proposed, in a line or two, resting on no more than you were shown.");
const FILTER_SHAPE = shapes.json(
  "Which rows, as `search_registers` takes its filter: names, organizations, identifiers, amount, days, places and entryKinds, each null where nothing is asked by it.",
);
export const proposeForRegisters: typeof C.proposeForRegisters = propose(
  "propose_for_registers",
  PARSE.proposeForRegisters,
  {
    purpose:
      "Proposes a search of the registers held, whose number a row's is, or a number to watch for a project. Nothing is done until a member takes it up.",
    args: proposedShape(
      shapes.either("One of three.", [
        shapes.record("A search of the rows held.", {
          propose: shapes.word("What is proposed.", ["search"]),
          why: WHY,
          registers: shapes.orNull(
            shapes.list("The registers' ids.", said("A register's id."), { least: 1, most: 200 }),
          ),
          filter: FILTER_SHAPE,
        }),
        shapes.record("That a number standing in a row is a person's or an organization's of the registry.", {
          propose: shapes.word("What is proposed.", ["match"]),
          why: WHY,
          row: said("The row's id."),
          heading: said("The heading of the column that holds the number."),
          entity: said("The id of the person or organization."),
        }),
        shapes.record("One filer, license or docket to watch.", {
          propose: shapes.word("What is proposed.", ["watch"]),
          why: WHY,
          register: said("The register's id."),
          is: shapes.word("What kind of number it is.", NUMBERS),
          value: said("The number, as the register writes it."),
          project: said("The id of the project to watch it for."),
        }),
      ]),
    ),
  },
);
export const REGISTER_WORK: typeof C.REGISTER_WORK = must(
  declareWorkKind<C.RegisterWork, C.RegisterProposal>("register_work", proposeForRegisters, false),
  "the kind of work asked over registers",
);
export const askForRegisters: typeof C.askForRegisters = act("ask_for_registers", PARSE.askForRegisters, REVERSIBLE);
export const openRegisterProposals: typeof C.openRegisterProposals = look(
  "open_register_proposals",
  PARSE.openRegisterProposals,
  { purpose: "Lists the proposals over public registers that no member has decided yet.", args: openProposalsShape },
);
export const acceptForRegisters: typeof C.acceptForRegisters = act(
  "accept_for_registers",
  PARSE.acceptForRegisters,
  REVERSIBLE,
);
export const declineForRegisters: typeof C.declineForRegisters = act(
  "decline_for_registers",
  PARSE.declineForRegisters,
  REVERSIBLE,
);
