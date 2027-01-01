// What datasets declares: its package and id kind, its closed lists, and its ops with the parsers their arguments enter
// by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-datasets");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** An id made at random, by which a draw's key can't be worked out by whoever knows what was asked of it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const DRAW_ID: IdKind<"DRW"> = must(declareIdKind("DRW", "opaque", null, false), "the draw id kind");

// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const DATASETS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([DRAW_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-organisations"),
    named("@civicsmith/substrate-obligations"),
    named("@civicsmith/substrate-office-acts"),
    named("@civicsmith/substrate-people"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:6nfen5 — Role, of a column
export const COLUMN_ROLES: readonly C.ColumnRole[] = Object.freeze([
  "amount",
  "payer",
  "payee",
  "fund",
  "account",
  "period",
  "kind",
  "phase",
  "stage",
  "basis",
  "currency",
  "person_key",
  "entity_key",
  "roster_organisation",
  "roster_person",
  "roster_post",
  "roster_period",
  "crosswalk_from",
  "crosswalk_to",
  "standing",
]);

/** The locales a column may state its figures in. */
export const FIGURE_LOCALES: readonly C.FigureLocale[] = Object.freeze(["decimal_point", "decimal_comma"]);

/** The roles whose values name an entity, so their columns say how they resolve. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
export const RESOLVED_ROLES: readonly C.ColumnRole[] = Object.freeze([
  "payer",
  "payee",
  "fund",
  "account",
  "person_key",
  "entity_key",
  "roster_organisation",
  "roster_person",
]);

export const FINDINGS: readonly C.Finding[] = Object.freeze(["yes", "no", "could_not_tell"]);

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, text or `null`, a number, a list of
 *  anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "number" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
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
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored"> ? A : never;

// ---- tables ----

export const parseDeclareTable = parser<Args<typeof C.declareTable>>({
  capture: "text",
  extent: "any",
  columns: "list",
  header: "texts",
  vintage: "any",
  focus: "text?",
  said: "any",
});
export const declareTable: typeof C.declareTable = authoredOp("declare_table", parseDeclareTable, OBSERVATION);

export const parseStateTableData = parser<Args<typeof C.stateTableData>>({
  table: "text",
  capture: "text",
  focus: "text?",
  said: "any",
});
export const stateTableData: typeof C.stateTableData = authoredOp("state_table_data", parseStateTableData, OBSERVATION);

export const parseReadTable = parser<Args<typeof C.readTable>>({ table: "text", after: "text?", limit: "number" });
export const readTable: typeof C.readTable = lookOp("read_table", parseReadTable);

export const parseTablesHeld = parser<Args<typeof C.tablesHeld>>({ after: "text?", limit: "number" });
export const tablesHeld: typeof C.tablesHeld = lookOp("tables_held", parseTablesHeld);

export const parseTablesRemoved = parser<Args<typeof C.tablesRemoved>>({ document: "text" });
export const tablesRemoved: typeof C.tablesRemoved = lookOp("tables_removed", parseTablesRemoved);

export const parseValidOn = parser<Args<typeof C.tableValidOn>>({ vintage: "text", at: "text" });
export const tableValidOn: typeof C.tableValidOn = lookOp("table_valid_on", parseValidOn);

// ---- money from tables ----

export const parseAdoptBinding = parser<Args<typeof C.adoptBinding>>({ table: "text", roles: "any", reason: "text" });
export const adoptBinding: typeof C.adoptBinding = authoredOp("adopt_money_binding", parseAdoptBinding);

const parseWriteFields = parser<{
  readonly binding: string;
  readonly rows: readonly number[] | null;
  readonly reason: string | null;
}>({ binding: "text", rows: "any", reason: "text?" });
export function parseWriteMoney(input: unknown): Outcome<Args<typeof C.writeMoneyFromTable>, C.ArgumentsMalformed> {
  const args = parseWriteFields(input);
  if (!args.ok) return args;
  const rows = args.value.rows;
  if (rows !== null && !(Array.isArray(rows) && rows.every((row) => Number.isInteger(row))))
    return { ok: false, code: "arguments_malformed" };
  return args;
}
export const writeMoneyFromTable: typeof C.writeMoneyFromTable = authoredOp(
  "write_money_from_table_rows",
  parseWriteMoney,
);

export const parseReadIngest = parser<Args<typeof C.readMoneyIngest>>({
  ingest: "text",
  after: "text?",
  limit: "number",
});
export const readMoneyIngest: typeof C.readMoneyIngest = lookOp("read_money_ingest", parseReadIngest);

// ---- frozen sets, draws and visits ----

export const parseFreezeSet = parser<Args<typeof C.freezeSet>>({ query: "text", ids: "texts", focus: "text?" });
export const freezeSet: typeof C.freezeSet = authoredOp("freeze_set", parseFreezeSet, OBSERVATION);

export const parseRecordDraw = parser<Args<typeof C.recordDraw>>({
  set: "text",
  n: "number",
  seed: "text",
  question: "text?",
  focus: "text?",
});
export const recordDraw: typeof C.recordDraw = authoredOp("record_draw", parseRecordDraw, OBSERVATION);

export const parseRecordVisit = parser<Args<typeof C.recordVisit>>({
  draw: "text",
  item: "text",
  testimony: "text",
  finding: "text",
  exhibits: "texts",
  observedAt: "any",
});
export const recordVisit: typeof C.recordVisit = authoredOp("record_visit", parseRecordVisit, OBSERVATION);

export const parseReadDraw = parser<Args<typeof C.readDraw>>({ draw: "text", after: "text?", limit: "number" });
export const readDraw: typeof C.readDraw = lookOp("read_draw", parseReadDraw);

export const parseDrawsFrom = parser<Args<typeof C.drawsFrom>>({ set: "text", after: "text?", limit: "number" });
export const drawsFrom: typeof C.drawsFrom = lookOp("draws_from", parseDrawsFrom);

export const parseDrawsHeld = parser<Args<typeof C.drawsHeld>>({ after: "text?", limit: "number" });
export const drawsHeld: typeof C.drawsHeld = lookOp("draws_held", parseDrawsHeld);

export const parseSpotCheck = parser<Args<typeof C.spotCheck>>({ draw: "text", confidence: "text?" });
export const spotCheck: typeof C.spotCheck = lookOp("spot_check", parseSpotCheck);

export const parseFreezeUses = parser<Args<typeof C.freezeUses>>({
  powers: "any",
  office: "text?",
  from: "text?",
  to: "text?",
  classBy: "any",
  focus: "text?",
});
export const freezeUses: typeof C.freezeUses = authoredOp("freeze_uses", parseFreezeUses, OBSERVATION);

export const parseFreezeOccurrences = parser<Args<typeof C.freezeOccurrences>>({
  obligation: "text",
  asOf: "text",
  from: "text",
  to: "text",
  classBy: "any",
  focus: "text?",
});
export const freezeOccurrences: typeof C.freezeOccurrences = authoredOp(
  "freeze_occurrences",
  parseFreezeOccurrences,
  OBSERVATION,
);

export const parseFrozenStands = parser<Args<typeof C.frozenStands>>({ table: "text" });
export const frozenStands: typeof C.frozenStands = lookOp("frozen_stands", parseFrozenStands);
