// A question's basis and its versions in its front matter. A list element there holds scalars only, so a basis is flat
// rows: the live legs and grounds, one row a version, and the versions' legs and grounds, each naming its version. A
// leg's row holds its target's fields under the names `LegTarget` gives them, beside the leg's own; the statements
// applied to it are numbered from one, `applied_1_statement` and on. A field that would say nothing is left out.

import type { FrontMatterFields, FrontMatterScalar, FrontMatterValue, Id, Outcome } from "@civicsmith/kernel-grammar";
import type {
  AppliedStatement,
  Author,
  Axis,
  BasisFault,
  BasisFaultCode,
  BasisPlace,
  BasisReading,
  BasisRefused,
  BasisVersion,
  Ground,
  Leg,
  LegRole,
  NeverALeg,
  QuestionBasis,
} from "../contract.ts";
import { onFinding, readTarget, targetFields } from "./targets.ts";
import { AXES, accept, asInstant, asLetter, asRow, asText, field, hasLineBreak, type Row } from "./values.ts";
import { regroups } from "./versions.ts";

const LIVE_LEGS = "basis";
const LIVE_GROUNDS = "grounds";
const VERSIONS = "basis_versions";
const VERSION_LEGS = "basis_version_legs";
const VERSION_GROUNDS = "basis_version_grounds";

export const BASIS_FIELDS: readonly string[] = Object.freeze([
  LIVE_LEGS,
  LIVE_GROUNDS,
  VERSIONS,
  VERSION_LEGS,
  VERSION_GROUNDS,
]);

// A letter with its marks counts as letters do in every alphabet; the length is counted in code points.
const GROUND_LABEL = /^[\p{L}\p{M}\p{Nd} _-]{1,48}$/u;
const VERSION_NAME = /^[\p{L}\p{M}\p{Nd} ._-]{1,64}$/u;
const inForm = (form: RegExp, value: unknown): value is string =>
  typeof value === "string" && form.test(value) && value === value.trim();
// Two spellings of one accented letter look alike, so they are one name.
const nameKey = (name: string): string => name.normalize("NFC");

const LEG_FIELDS: readonly string[] = ["role", "ground", "hunch", "note", "by", "member", "at"];
const GROUND_FIELDS: readonly string[] = ["label", "asserted_by", "at", "statement"];
const VERSION_FIELDS: readonly string[] = [
  "name",
  "description",
  "claim",
  "derived_from",
  "by",
  "member",
  "at",
  "regrouped_by",
  "regrouped_at",
  "regrouped_why",
];
const STATED: ReadonlyMap<string, Axis> = new Map(AXES.map((axis) => [`stated_${axis}`, axis]));
const APPLIED = /^applied_([1-9]\d*)_(statement|did|axis|to)$/;

// ---- reading ----

/** Where faults are gathered: a fault is said of a place, by its code and field. */
type Faults = (
  code: BasisFaultCode,
  at: Partial<BasisPlace>,
  fieldName?: string | null,
  never?: NeverALeg | null,
) => void;

const without = (row: Row, name: string): Row =>
  Object.fromEntries(Object.entries(row).filter(([given]) => given !== name));

function readAuthor(row: Row): Author | string {
  const by = field(row, "by");
  const member = field(row, "member");
  if (by === "machine") return member === null ? { by } : "member";
  if (by !== "member") return "by";
  const handle = asText(member);
  return handle === null ? "member" : { by, member: handle };
}

/** The statements applied, in their order, or the field that is not of its form. A number left out is refused at the
 *  first field missing, since a statement lost would leave a leg reading stronger than it was judged. */
function readApplied(row: Row): readonly AppliedStatement[] | string {
  let count = 0;
  for (const name of Object.keys(row)) {
    const number = APPLIED.exec(name)?.[1];
    if (number !== undefined && field(row, name) !== null) count = Math.max(count, Number(number));
  }
  const applied: AppliedStatement[] = [];
  for (let n = 1; n <= count; n++) {
    const statement = asText(field(row, `applied_${n}_statement`));
    if (statement === null) return `applied_${n}_statement`;
    const did = field(row, `applied_${n}_did`);
    const axis = AXES.find((one) => one === field(row, `applied_${n}_axis`)) ?? null;
    const to = asLetter(field(row, `applied_${n}_to`));
    if (did === "lowered") {
      if (axis === null) return `applied_${n}_axis`;
      if (to === null) return `applied_${n}_to`;
      applied.push({ statement, effect: { did, axis, to } });
    } else if (did === "excluded" || did === "inference_refused") {
      if (field(row, `applied_${n}_axis`) !== null) return `applied_${n}_axis`;
      if (field(row, `applied_${n}_to`) !== null) return `applied_${n}_to`;
      applied.push({ statement, effect: { did } });
    } else return `applied_${n}_did`;
  }
  return applied;
}

function readLeg(
  value: unknown,
  question: Id<"INQ">,
  reading: BasisReading,
  at: BasisPlace,
  fault: Faults,
): Leg | null {
  const row = asRow(value);
  if (row === null) {
    fault("leg_malformed", at);
    return null;
  }
  let sound = true;
  const bad = (code: BasisFaultCode, name: string | null, never: NeverALeg | null = null): void => {
    sound = false;
    fault(code, at, name, never);
  };

  // What is none of the leg's own fields is the target's to read, and to refuse where it knows of none.
  const rest = Object.entries(row).filter(
    ([name]) => !LEG_FIELDS.includes(name) && !STATED.has(name) && !APPLIED.test(name),
  );
  const { target, faults } = readTarget(Object.fromEntries(rest));
  for (const one of faults ?? []) bad(one.code, one.field, one.never);
  // canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
  if (target?.kind === "inquiry" && target.inquiry === question) bad("leg_on_itself", "inquiry");
  if (target?.kind === "published_case" && target.finding === question) bad("leg_on_itself", "finding");

  const role = field(row, "role");
  if (role !== "supports" && role !== "cuts_against") bad("leg_malformed", "role");
  const ground = field(row, "ground");
  if (ground !== null && typeof ground !== "string") bad("leg_malformed", "ground");
  // canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
  if (ground !== null && role === "cuts_against") bad("cutting_leg_in_ground", "ground");
  const hunch = field(row, "hunch") ?? false;
  if (typeof hunch !== "boolean") bad("leg_malformed", "hunch");
  const note = field(row, "note");
  if (note !== null && asText(note) === null) bad("leg_malformed", "note");
  const by = readAuthor(row);
  if (typeof by === "string") bad("leg_malformed", by);
  const instant = asInstant(field(row, "at"));
  if (instant === null) bad("leg_malformed", "at");
  const applied = readApplied(row);
  if (typeof applied === "string") bad("leg_malformed", applied);

  const stated: { -readonly [A in Axis]?: Leg["stated"][A] } = {};
  for (const [name, axis] of STATED) {
    const given = field(row, name);
    if (given === null) continue;
    const letter = asLetter(given);
    if (letter === null) {
      bad("leg_malformed", name);
      continue;
    }
    stated[axis] = letter;
    // canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
    if (hunch === true) bad("hunch_graded", name);
    // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
    if (typeof by !== "string" && by.by === "machine") bad("letter_by_machine", name);
    // A letter with nothing to refer to is on no scale, so it is judged for that alone.
    // canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
    if (axis !== "connection" && target !== null && onFinding(target.kind)) {
      if (reading === "being_written") bad("letter_without_referent", name);
    }
    // canon:6dyrxm — Testimony is the lowest grade and no other
    // canon:8399w9 — Capture grade
    else if (axis === "testimony" ? letter !== "D" : axis === "capture" && letter === "D")
      bad("letter_not_on_axis", name);
  }

  if (!sound) return null;
  return {
    target,
    role: role as LegRole,
    ground,
    stated,
    hunch,
    applied,
    note,
    by,
    at: instant,
  } as Leg;
}

function readGround(value: unknown, at: BasisPlace, fault: Faults): Ground | null {
  const row = asRow(value);
  if (row === null) {
    fault("row_malformed", at);
    return null;
  }
  const label = field(row, "label");
  const assertedBy = asText(field(row, "asserted_by"));
  const instant = asInstant(field(row, "at"));
  const statement = field(row, "statement");
  let sound = true;
  const bad = (code: BasisFaultCode, name: string): void => {
    sound = false;
    fault(code, at, name);
  };
  if (!inForm(GROUND_LABEL, label)) bad("ground_label_refused", "label");
  // canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
  if (assertedBy === null) bad("ground_unasserted", "asserted_by");
  if (instant === null) bad("ground_unasserted", "at");
  if (statement !== null && asText(statement) === null) bad("row_malformed", "statement");
  for (const name of Object.keys(row))
    if (!GROUND_FIELDS.includes(name) && field(row, name) !== null) bad("row_malformed", name);
  return sound ? ({ label, assertedBy, at: instant, statement } as Ground) : null;
}

/** One basis read from its rows: the live one, or one version's, and by whom that version was written. */
type BasisRead = {
  readonly legs: readonly (Leg | null)[];
  readonly grounds: readonly (Ground | null)[];
};

function readBasis(
  question: Id<"INQ">,
  reading: BasisReading,
  version: string | null,
  machine: boolean,
  legRows: readonly unknown[],
  groundRows: readonly unknown[],
  fault: Faults,
): BasisRead {
  const legs = legRows.map((row, leg) => readLeg(row, question, reading, { version, leg, ground: null }, fault));
  const labelOf = (row: unknown): string => {
    const label = asRow(row) === null ? null : field(row as Row, "label");
    return typeof label === "string" ? label : "";
  };
  const grounds = groundRows.map((row) => readGround(row, { version, leg: null, ground: labelOf(row) }, fault));

  const declared = new Set<string>();
  const spelled = new Set<string>();
  for (const row of groundRows) {
    const label = labelOf(row);
    if (label === "") continue;
    if (spelled.has(nameKey(label))) fault("ground_label_refused", { version, ground: label }, "label");
    spelled.add(nameKey(label));
    declared.add(label);
  }

  // Judged from the rows, not from the legs read, so that a leg with a fault of its own is not a second fault of its
  // ground's.
  const held = new Set<string>();
  for (const [leg, value] of legRows.entries()) {
    const row = asRow(value);
    if (row === null) continue;
    // canon:g2e3qw — A machine authors no division, no grouping and no leg role
    if (!machine && field(row, "by") === "machine") fault("leg_by_machine", { version, leg }, "by");
    const ground = field(row, "ground");
    if (typeof ground !== "string") continue;
    if (machine) fault("ground_by_machine", { version, leg }, "ground");
    if (field(row, "role") === "cuts_against") continue;
    held.add(ground);
    if (!machine && !declared.has(ground)) fault("ground_undeclared", { version, leg, ground }, "ground");
  }
  for (const label of declared) {
    // canon:g2e3qw — A machine authors no division, no grouping and no leg role
    if (machine) fault("ground_by_machine", { version, ground: label });
    else if (!held.has(label)) fault("ground_empty", { version, ground: label });
  }
  return { legs, grounds };
}

/** A version's row read by itself. `name` is what its legs and grounds join it by. */
type VersionRead = {
  readonly name: string;
  readonly derivedFrom: string | null;
  readonly by: Author | null;
  readonly regrouped: BasisVersion["regrouped"];
  readonly row: Omit<BasisVersion, "legs" | "grounds"> | null;
};

function readVersion(value: unknown, fault: Faults): VersionRead {
  const row = asRow(value);
  const written = row === null ? null : field(row, "name");
  const name = typeof written === "string" ? written : "";
  const at = { version: name };
  if (row === null) {
    fault("row_malformed", at);
    return { name, derivedFrom: null, by: null, regrouped: null, row: null };
  }
  let sound = true;
  const bad = (code: BasisFaultCode, fieldName: string): void => {
    sound = false;
    fault(code, at, fieldName);
  };
  if (!inForm(VERSION_NAME, written)) bad("version_name_refused", "name");
  const description = asText(field(row, "description"));
  // canon:p99pbn — Basis version
  if (description === null) bad("version_undescribed", "description");
  const claim = field(row, "claim");
  if (claim !== null && asText(claim) === null) bad("row_malformed", "claim");
  const derivedFrom = field(row, "derived_from");
  if (derivedFrom !== null && typeof derivedFrom !== "string") bad("version_origin_refused", "derived_from");
  const by = readAuthor(row);
  if (typeof by === "string") bad("row_malformed", by);
  const instant = asInstant(field(row, "at"));
  if (instant === null) bad("row_malformed", "at");

  let regrouped: BasisVersion["regrouped"] = null;
  const act = ["regrouped_by", "regrouped_at", "regrouped_why"] as const;
  if (act.some((one) => field(row, one) !== null)) {
    const member = asText(field(row, "regrouped_by"));
    const when = asInstant(field(row, "regrouped_at"));
    const why = asText(field(row, "regrouped_why"));
    if (member === null) bad("regroup_unattributed", "regrouped_by");
    if (when === null) bad("regroup_unattributed", "regrouped_at");
    if (why === null) bad("regroup_unattributed", "regrouped_why");
    if (member !== null && when !== null && why !== null) regrouped = { by: member, at: when, why };
    // canon:g2e3qw — A machine authors no division, no grouping and no leg role
    if (typeof by !== "string" && by.by === "machine") bad("ground_by_machine", "regrouped_by");
  }
  for (const one of Object.keys(row))
    if (!VERSION_FIELDS.includes(one) && field(row, one) !== null) bad("row_malformed", one);
  return {
    name,
    derivedFrom: typeof derivedFrom === "string" ? derivedFrom : null,
    by: typeof by === "string" ? null : by,
    regrouped,
    row: sound ? ({ name, description, claim, derivedFrom, by, at: instant, regrouped } as VersionRead["row"]) : null,
  };
}

// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
export function readQuestionBasis(
  question: Id<"INQ">,
  fields: FrontMatterFields,
  reading: BasisReading,
): Outcome<QuestionBasis, BasisRefused, { readonly faults: readonly BasisFault[] }> {
  const faults: BasisFault[] = [];
  const fault: Faults = (code, at, fieldName = null, never = null) => {
    faults.push({ code, at: { version: null, leg: null, ground: null, ...at }, field: fieldName, never });
  };
  const rowsOf = (name: string): readonly unknown[] => {
    const value = field(fields, name);
    if (value === null) return [];
    if (Array.isArray(value)) return value;
    fault("row_malformed", {}, name);
    return [];
  };

  const live = readBasis(question, reading, null, false, rowsOf(LIVE_LEGS), rowsOf(LIVE_GROUNDS), fault);

  const rows = rowsOf(VERSIONS).map((row) => readVersion(row, fault));
  // The first to carry a name is the one the legs, the grounds and the derivations name.
  const named = new Map<string, VersionRead>();
  const spelled = new Set<string>();
  for (const version of rows) {
    if (version.name === "") continue;
    if (spelled.has(nameKey(version.name))) fault("version_name_refused", { version: version.name }, "name");
    else named.set(version.name, version);
    spelled.add(nameKey(version.name));
  }

  const joined = (name: string): ReadonlyMap<string, unknown[]> => {
    const by = new Map<string, unknown[]>();
    const orphans = new Map<string, number>();
    for (const row of rowsOf(name)) {
      const joins = asRow(row) === null ? null : field(row as Row, "version");
      const version = typeof joins === "string" ? joins : "";
      if (!named.has(version)) {
        const place = orphans.get(version) ?? 0;
        orphans.set(version, place + 1);
        const label = asRow(row) === null ? null : field(row as Row, "label");
        const ground = typeof label === "string" ? label : "";
        fault("row_orphaned", name === VERSION_LEGS ? { version, leg: place } : { version, ground }, "version");
        continue;
      }
      const held = by.get(version) ?? [];
      by.set(version, held);
      held.push(without(row as Row, "version"));
    }
    return by;
  };
  const legRows = joined(VERSION_LEGS);
  const groundRows = joined(VERSION_GROUNDS);
  const bases = new Map<VersionRead, BasisRead>();
  for (const [name, version] of named) {
    const machine = version.by?.by === "machine";
    bases.set(
      version,
      readBasis(question, reading, name, machine, legRows.get(name) ?? [], groundRows.get(name) ?? [], fault),
    );
  }

  for (const version of rows) {
    if (version.derivedFrom === null) continue;
    const { name } = version;
    // One under a name already used is on no path of names, and which legs are its own cannot be told.
    const first = named.get(name) === version;
    const origin = named.get(version.derivedFrom);
    if (origin === undefined || (first && derivesFromItself(name, named))) {
      fault("version_origin_refused", { version: name }, "derived_from");
      continue;
    }
    // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
    if (!first || version.by?.by !== "member" || version.regrouped !== null || version.row === null) continue;
    const before = whole(bases.get(origin)?.legs);
    const after = whole(bases.get(version)?.legs);
    if (before !== null && after !== null && regroups(before, after))
      fault("regroup_unattributed", { version: name }, "regrouped_by");
  }

  if (faults.length > 0) return { ok: false, code: "basis_refused", faults };
  // No fault was found, so every row was read.
  return accept({
    live: live as QuestionBasis["live"],
    versions: rows.map((version) => ({ ...version.row, ...bases.get(version) }) as BasisVersion),
  });
}

const whole = (legs: readonly (Leg | null)[] | undefined): readonly Leg[] | null =>
  legs === undefined || legs.includes(null) ? null : (legs as readonly Leg[]);

function derivesFromItself(name: string, named: ReadonlyMap<string, VersionRead>): boolean {
  const passed = new Set<string>();
  let from = named.get(name)?.derivedFrom ?? null;
  while (from !== null && !passed.has(from)) {
    if (from === name) return true;
    passed.add(from);
    from = named.get(from)?.derivedFrom ?? null;
  }
  return false;
}

// ---- writing ----

/** A row as written: what says nothing is left out, and a text the restricted form has no way to carry is a defect. */
function rowOf(entries: Readonly<Record<string, FrontMatterScalar>>): { readonly [key: string]: FrontMatterScalar } {
  const row: Record<string, FrontMatterScalar> = {};
  for (const [name, value] of Object.entries(entries)) {
    if (value === null || value === false) continue;
    if (typeof value === "string" && hasLineBreak(value))
      throw new RangeError("basis: a text written in a question's document holds no line break");
    row[name] = value;
  }
  return row;
}

const authorRow = (by: Author): Record<string, FrontMatterScalar> =>
  by.by === "member" ? { by: "member", member: by.member } : { by: "machine" };

function legRow(leg: Leg, version: string | null): FrontMatterValue & object {
  const applied = leg.applied.flatMap(({ statement, effect }, place) => {
    const key = `applied_${place + 1}`;
    const lowered = effect.did === "lowered" ? effect : { axis: null, to: null };
    return [
      [`${key}_statement`, statement],
      [`${key}_did`, effect.did],
      [`${key}_axis`, lowered.axis],
      [`${key}_to`, lowered.to],
    ];
  });
  return rowOf({
    version,
    ...targetFields(leg.target),
    role: leg.role,
    ground: leg.ground,
    ...Object.fromEntries([...STATED].map(([name, axis]) => [name, leg.stated[axis] ?? null])),
    hunch: leg.hunch,
    ...Object.fromEntries(applied),
    note: leg.note,
    ...authorRow(leg.by),
    at: leg.at,
  });
}

const groundRow = (ground: Ground, version: string | null): { readonly [key: string]: FrontMatterScalar } =>
  rowOf({
    version,
    label: ground.label,
    asserted_by: ground.assertedBy,
    at: ground.at,
    statement: ground.statement,
  });

const versionRow = (version: BasisVersion): { readonly [key: string]: FrontMatterScalar } =>
  rowOf({
    name: version.name,
    description: version.description,
    claim: version.claim,
    derived_from: version.derivedFrom,
    ...authorRow(version.by),
    at: version.at,
    regrouped_by: version.regrouped?.by ?? null,
    regrouped_at: version.regrouped?.at ?? null,
    regrouped_why: version.regrouped?.why ?? null,
  });

export function writeQuestionBasis(basis: QuestionBasis): { readonly [field: string]: FrontMatterValue } {
  const { live, versions } = basis;
  return {
    [LIVE_LEGS]: live.legs.map((leg) => legRow(leg, null)),
    [LIVE_GROUNDS]: live.grounds.map((ground) => groundRow(ground, null)),
    [VERSIONS]: versions.map(versionRow),
    [VERSION_LEGS]: versions.flatMap(({ name, legs }) => legs.map((leg) => legRow(leg, name))),
    [VERSION_GROUNDS]: versions.flatMap(({ name, grounds }) => grounds.map((ground) => groundRow(ground, name))),
  } as { readonly [field: string]: FrontMatterValue };
}
