// What registers declares: its package, what its secrets are for, its kind of work, and its ops with the parsers their
// arguments enter by from outside. A parser checks each argument's type and answers it with its own fields alone; what
// each says is judged by the op.

import { declareSecretPurpose, type SecretPurpose } from "@civicsmith/kernel-credentials";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type Ground,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type ProposalHeld,
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { ALERT_ID, IMPORT_ID, NAMED_REGISTER_ID } from "./ids.ts";
import { MODEL_USES } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as shape from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([NAMED_REGISTER_ID, IMPORT_ID, ALERT_ID]),
  dependsOn: Object.freeze(
    [
      "intake-acquisition",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-credentials",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-content",
      "slice-following",
      "slice-looks",
      "slice-standing-acts",
      "substrate-entities",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// canon:7m4571 — An outside alert service is asked only with the team's own free key, and what it says is not evidence
export const ALERT_KEY: SecretPurpose = must(
  declareSecretPurpose(PACKAGE_NAME, "alert_service_key", ["interface", "scheduler"]),
  "what the key of an alert service is for",
);

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parsed<A> = Outcome<A, "arguments_malformed">;

type Refusals<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

/** A reader of one argument: its value, or `undefined` for one that is not of its type. */
type Field<T> = (value: unknown) => T | undefined;

const text: Field<string> = (value) => (typeof value === "string" ? value : undefined);
const number: Field<number> = (value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);
const flag: Field<boolean> = (value) => (typeof value === "boolean" ? value : undefined);
const texts: Field<readonly string[]> = (value) =>
  Array.isArray(value) && value.every((one) => typeof one === "string") ? value : undefined;
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);
const oneOf =
  <T extends string>(...words: readonly T[]): Field<T> =>
  (value) =>
    words.find((word) => word === value);
/** A field whose value another reader checks, `null` standing for one that is not of its type. */
const read =
  <T>(reader: (value: unknown) => T | null): Field<T> =>
  (value) =>
    reader(value) ?? undefined;

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A extends object>(fields: { readonly [K in keyof A]-?: Field<A[K]> }): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input) || !shape.keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of Object.entries<Field<unknown>>(fields)) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

const paged = { after: orNull(text), limit: number };
const identifierIs = oneOf<Args<typeof C.identifierSubject>["is"]>(
  "filer",
  "license",
  "docket",
  "registration",
  "other",
);
const filter = read(shape.rowFilter);
const from = read(shape.importFrom);
const ground = read(shape.expungeGround);
const service = text as Field<C.AlertServiceName>;

// ---- ops ----

/** The kind of object an act on an import or an alert names. */
export const TARGET = "register_standing";
/** A look at a source is an observation, and nothing is undone of it. */
const OBSERVES: Weighed = { rung: null, ground: "observation" };

type Weighed = { readonly rung: Rung } | { readonly rung: null; readonly ground: Ground };
const rung = (of: Rung): Weighed => ({ rung: of });

/** Declares an act of a member's in their own session. `reaches` says that its effect cannot be taken back outside. */
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weighed,
  parse: (input: unknown) => Outcome<A, Codes>,
  more: { readonly on?: typeof TARGET; readonly reaches?: true; readonly asksPassword?: boolean } = {},
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: more.on ?? null,
      dryRun: false,
      nature: "authored",
      weight: { ...weight, neverUndone: weight.rung === "terminal", effectOutside: more.reaches === true },
      asksPassword: more.asksPassword,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, a member's and the assistant's. */
function look<A, T extends JsonValue, Codes extends string>(
  name: keyof typeof MODEL_USES,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  const model: ModelUse = MODEL_USES[name];
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model,
    }),
    `the op ${name}`,
  );
}

/** Declares a look of a member's alone. */
function ownLook<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
    }),
    `the op ${name}`,
  );
}

const ON = { on: TARGET } as const;
/** A parser of an argument that is one value of its own shape. */
const whole =
  <A>(reader: (value: unknown) => A | null) =>
  (input: unknown): Parsed<A> => {
    const value = reader(input);
    return value === null ? refuse("arguments_malformed") : accept(value);
  };

// ---- registers ----

export const registers: typeof C.registers = look(
  "registers",
  parser<Args<typeof C.registers>>({ which: oneOf("all", "held", "not_held"), ...paged }),
);
export const measureRegister: typeof C.measureRegister = authored(
  "measure_register",
  OBSERVES,
  parser<Args<typeof C.measureRegister>>({ register: text }),
  { reaches: true },
);
export const lookAtRegister: typeof C.lookAtRegister = authored(
  "look_at_register",
  OBSERVES,
  parser<Args<typeof C.lookAtRegister>>({
    file: read(shape.fileLooked),
    inside: orNull(text),
    form: orNull(read(shape.registerForm)),
  }),
  { reaches: true },
);
export const nameRegister: typeof C.nameRegister = authored(
  "name_register",
  rung("reversible"),
  whole(shape.registerStated),
);
export const correctRegister: typeof C.correctRegister = authored(
  "correct_register",
  rung("reversible"),
  parser<Args<typeof C.correctRegister>>({ register: text, stated: read(shape.registerStated) }),
);

// ---- imports ----

export const prefillFilter: typeof C.prefillFilter = ownLook(
  "prefill_register_filter",
  parser<Args<typeof C.prefillFilter>>({ register: text, project: text }),
);
export const planImport: typeof C.planImport = authored(
  "plan_register_import",
  OBSERVES,
  parser<Args<typeof C.planImport>>({
    register: text,
    parts: orNull(texts),
    filter,
    from,
    for: read(shape.importFor),
    by: oneOf("estimate", "count"),
  }),
  { reaches: true },
);
export const readPlan: typeof C.readPlan = ownLook(
  "read_register_plan",
  parser<Args<typeof C.readPlan>>({ plan: text }),
);
export const stopCounting: typeof C.stopCounting = authored(
  "stop_register_count",
  rung("reversible"),
  parser<Args<typeof C.stopCounting>>({ plan: text }),
);
export const importRegister: typeof C.importRegister = authored(
  "import_register",
  rung("reversible"),
  parser<Args<typeof C.importRegister>>({ plan: text }),
);
export const imports: typeof C.imports = look(
  "register_imports",
  parser<Args<typeof C.imports>>({ register: orNull(text), project: orNull(text), watched: flag, ...paged }),
);
export const importReadings: typeof C.importReadings = look(
  "register_import_readings",
  parser<Args<typeof C.importReadings>>({ import: text, ...paged }),
);
export const readImportAgain: typeof C.readImportAgain = authored(
  "read_register_import_again",
  rung("reversible"),
  parser<Args<typeof C.readImportAgain>>({ import: text, from }),
  ON,
);
export const stopReading: typeof C.stopReading = authored(
  "stop_register_reading",
  rung("reversible"),
  parser<Args<typeof C.stopReading>>({ import: text }),
  ON,
);
export const setWatched: typeof C.setWatched = authored(
  "set_register_watched",
  rung("reversible"),
  parser<Args<typeof C.setWatched>>({ import: text, watched: flag }),
  ON,
);
export const setStandingEnd: typeof C.setStandingEnd = authored(
  "set_register_standing_end",
  rung("reversible"),
  parser<Args<typeof C.setStandingEnd>>({ standing: text, until: orNull(text) }),
  ON,
);
export const takeOverStanding: typeof C.takeOverStanding = authored(
  "take_over_register_standing",
  rung("reversible"),
  parser<Args<typeof C.takeOverStanding>>({ standing: text }),
  ON,
);

// ---- rows ----

export const searchRegisters: typeof C.searchRegisters = look(
  "search_registers",
  parser<Args<typeof C.searchRegisters>>({
    registers: orNull(texts),
    filter,
    standing: flag,
    order: oneOf("latest", "largest", "as_filed"),
    ...paged,
  }),
);
export const readRow: typeof C.readRow = look(
  "read_register_row",
  parser<Args<typeof C.readRow>>({ row: text, ...paged }),
);
export const readingRows: typeof C.readingRows = look(
  "register_reading_rows",
  parser<Args<typeof C.readingRows>>({
    import: text,
    reading: text,
    which: oneOf("added", "changed", "gone", "not_found"),
    ...paged,
  }),
);
export const citeRow: typeof C.citeRow = authored(
  "cite_register_row",
  rung("reversible"),
  parser<Args<typeof C.citeRow>>({ row: text, document: orNull(text) }),
);
export const matchRow: typeof C.matchRow = authored(
  "match_register_row",
  rung("reversible"),
  parser<Args<typeof C.matchRow>>({ row: text, heading: text, entity: text }),
);
export const removeRow: typeof C.removeRow = authored(
  "remove_register_row",
  rung("terminal"),
  parser<Args<typeof C.removeRow>>({ row: text, ground, reason: text }),
  { asksPassword: true },
);
export const expungeRegisterWords: typeof C.expungeRegisterWords = authored(
  "expunge_register_words",
  rung("terminal"),
  parser<Args<typeof C.expungeRegisterWords>>({ of: read(shape.wordsItem), ground, reason: text }),
  { asksPassword: true },
);
export const identifierSubject: typeof C.identifierSubject = ownLook(
  "register_identifier_subject",
  parser<Args<typeof C.identifierSubject>>({ register: text, is: identifierIs, value: text }),
);

// ---- alerts ----

export const alertServices: typeof C.alertServices = ownLook(
  "alert_services",
  parser<Args<typeof C.alertServices>>({}),
);
export const connectAlerts: typeof C.connectAlerts = authored(
  "connect_alerts",
  rung("reversible"),
  parser<Args<typeof C.connectAlerts>>({ service, key: text }),
);
export const disconnectAlerts: typeof C.disconnectAlerts = authored(
  "disconnect_alerts",
  rung("reversible"),
  parser<Args<typeof C.disconnectAlerts>>({ service }),
);
export const askForAlert: typeof C.askForAlert = authored(
  "ask_for_alert",
  rung("reversible"),
  parser<Args<typeof C.askForAlert>>({ service, identifier: text, project: orNull(text), until: orNull(text) }),
);
export const stopAlert: typeof C.stopAlert = authored(
  "stop_alert",
  rung("reversible"),
  parser<Args<typeof C.stopAlert>>({ alert: text }),
  ON,
);
export const alerts: typeof C.alerts = look(
  "register_alerts",
  parser<Args<typeof C.alerts>>({ project: orNull(text), ...paged }),
);

// ---- the assisted part ----

function parseRegisterProposal(input: unknown): Parsed<Proposed<C.RegisterProposal>> {
  const sent = parseProposed<C.RegisterProposal>(input);
  if (!sent.ok) return sent;
  const proposal = shape.registerProposal(sent.value.proposal);
  return proposal === null ? refuse("arguments_malformed") : accept({ request: sent.value.request, proposal });
}

export const askForRegisters: typeof C.askForRegisters = authored(
  "ask_for_registers",
  rung("reversible"),
  whole(shape.registerWork),
);
export const proposeForRegisters: typeof C.proposeForRegisters = must(
  declareOp<
    Args<typeof C.proposeForRegisters>,
    "one",
    ProposalHeld,
    Refusals<typeof C.proposeForRegisters>,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_for_registers",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseRegisterProposal,
    model: MODEL_USES.propose_for_registers,
  }),
  "the op propose_for_registers",
);
export const openRegisterProposals: typeof C.openRegisterProposals = look(
  "open_register_proposals",
  parseOpenProposalsAsked,
);
export const acceptForRegisters: typeof C.acceptForRegisters = authored(
  "accept_for_registers",
  rung("reversible"),
  parseAcceptance<C.RegisterProposal>,
);
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const declineForRegisters: typeof C.declineForRegisters = authored(
  "decline_for_registers",
  rung("reasoned"),
  parseSettingAside,
);

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const REGISTER_WORK: WorkKind<C.RegisterWork, C.RegisterProposal> = must(
  declareWorkKind<C.RegisterWork, C.RegisterProposal>("registers", proposeForRegisters, false),
  "the kind of work",
);
