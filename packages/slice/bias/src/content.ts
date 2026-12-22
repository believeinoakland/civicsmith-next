// A set's content as a member gives it, read; and the judgment of its structure, which turns on the content alone, so
// the op that writes it and the record's gate judge by one function.
import { parseId } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { type CitedPassage, ENTITY_ID } from "@civicsmith/substrate-entities";
import type {
  InferenceEffect,
  MachineDraft,
  MeasureAsked,
  PolicySource,
  SetFinding,
  SetFindingCode,
  SetState,
  StatementRef,
} from "../contract.ts";
import {
  CITATIONS_MAX,
  JUSTIFICATION_MAX,
  SECTION_MAX,
  STATEMENT_KINDS,
  STATEMENT_TEXT_MAX,
  STATEMENTS_MAX,
  TITLE_MAX,
} from "./declare.ts";
import {
  characters,
  isObject,
  isText,
  keysAre,
  type Loose,
  passage,
  policySource,
  shows,
  statementRef,
} from "./shapes.ts";

/** A mark as given: a draft's, one naming the proposal a text came from (which only an earlier revision or an
 *  acceptance may have put there), or none. */
export type MarkGiven = MachineDraft | null;

/** A statement as given, read but not judged. `id` and `subject` are what was written, judged apart. */
export type StatementGiven = {
  readonly id: string | null;
  readonly kind: string;
  readonly effect: string | null;
  readonly subject: string;
  readonly text: string | null;
  readonly justification: string;
  readonly citations: readonly CitedPassage[];
  readonly overrides: StatementRef | null;
  /** Whether what it overrides was given and names no statement by its form. */
  readonly overridesMalformed: boolean;
  readonly locked: boolean;
  readonly measure: MeasureAsked | null;
  readonly drafted: { readonly text: MarkGiven; readonly justification: MarkGiven };
};

/** A set's content as given, read: `null` in the place of a statement that is not of its shape. */
export type ContentGiven = {
  readonly title: string;
  readonly opening: string | null;
  readonly statements: readonly (StatementGiven | null)[];
  readonly doesNotEnforce: string | null;
  readonly source: PolicySource | null;
  readonly drafted: {
    readonly title: MarkGiven;
    readonly opening: MarkGiven;
    readonly doesNotEnforce: MarkGiven;
  };
};

const STATEMENT_KEYS = [
  "id",
  "kind",
  "effect",
  "subject",
  "text",
  "justification",
  "citations",
  "overrides",
  "locked",
  "measure",
  "drafted",
];
/** The fields that make a statement a bar whatever its words say. */
// canon:mj223e — A statement carrying a required-strength or bar field is refused
const BAR_KEYS = ["bar", "required_strength", "requiredStrength"];

const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
/** A text as kept: without the space around it, `null` where it shows nothing. */
const kept = (value: string | null): string | null => {
  const trimmed = value === null ? "" : value.trim();
  return shows(trimmed) ? trimmed : null;
};

/** A mark from outside, or `undefined` where it is none. */
function mark(value: unknown): MarkGiven | undefined {
  if (isObject(value) && keysAre(value, ["proposal", "edited"]))
    return typeof value.proposal === "string" && typeof value.edited === "boolean"
      ? (value as MachineDraft)
      : undefined;
  const read = parseDraftMark(value);
  return read.ok ? read.value : undefined;
}

/** Each of an object's marks by the names given, or `null` where one is missing or malformed. */
function marks<K extends string>(value: unknown, names: readonly K[]): Record<K, MarkGiven> | null {
  if (!isObject(value) || !keysAre(value, names)) return null;
  const out = {} as Record<K, MarkGiven>;
  for (const name of names) {
    const read = mark(value[name]);
    if (read === undefined) return null;
    out[name] = read;
  }
  return out;
}

/** A measure as asked, of its shape, or `undefined`. What it asks is its owner's to judge. */
// canon:4th7cr — Measurable form
function measure(value: unknown): MeasureAsked | null | undefined {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["kind", "scope", "since", "asks"])) return undefined;
  const { kind, scope, since, asks } = value;
  if (typeof kind !== "string" || !isTextOrNull(since) || !isObject(asks)) return undefined;
  if (!isObject(scope) || !keysAre(scope, ["entity", "progression"])) return undefined;
  if (!isTextOrNull(scope.entity) || !isTextOrNull(scope.progression)) return undefined;
  const plain = Object.values(asks).every(
    (one) => typeof one === "string" || (typeof one === "number" && Number.isFinite(one)),
  );
  return plain ? (value as unknown as MeasureAsked) : undefined;
}

function statementOf(value: Loose): StatementGiven | null {
  if (!keysAre(value, STATEMENT_KEYS)) return null;
  const { id, kind, effect, subject, text, justification, citations, overrides, locked } = value;
  if (!isTextOrNull(id) || typeof kind !== "string" || !isTextOrNull(effect) || typeof subject !== "string")
    return null;
  if (!isTextOrNull(text) || !isTextOrNull(justification) || typeof locked !== "boolean") return null;
  if (!Array.isArray(citations)) return null;
  // More than a statement may cite are not read: the count alone is told, not each one's faults.
  const passages = citations.length > CITATIONS_MAX ? [] : citations.map(passage);
  if (passages.some((one) => one === null)) return null;
  const asked = measure(value.measure);
  const drafted = marks(value.drafted, ["text", "justification"]);
  if (asked === undefined || drafted === null) return null;
  const named = overrides === null ? null : statementRef(overrides);
  return {
    id,
    kind,
    effect,
    subject: subject.trim(),
    text: kept(text),
    justification: kept(justification) ?? "",
    citations: passages as readonly CitedPassage[],
    overrides: named,
    overridesMalformed: overrides !== null && named === null,
    locked,
    measure: asked,
    drafted,
  };
}

/** Reads a set's content from outside, and says what is wrong with its shape and its lengths. The content is `null`
 *  where the set itself is not of its shape. */
export function readContent(given: unknown): {
  readonly content: ContentGiven | null;
  readonly findings: readonly SetFinding[];
} {
  const malformed = { content: null, findings: [{ code: "content_malformed", at: null }] } as const;
  if (!isObject(given)) return malformed;
  if (!keysAre(given, ["title", "opening", "statements", "doesNotEnforce", "source", "drafted"])) return malformed;
  const { title, opening, statements, doesNotEnforce } = given;
  if (!isText(title) || !shows(title) || !isTextOrNull(opening) || !isTextOrNull(doesNotEnforce)) return malformed;
  const drafted = marks(given.drafted, ["title", "opening", "doesNotEnforce"]);
  const source = given.source === null ? null : policySource(given.source);
  if (!Array.isArray(statements) || drafted === null || (given.source !== null && source === null)) return malformed;

  const findings: SetFinding[] = [];
  const over = (value: string | null, most: number) => value !== null && characters(value) > most;
  if (
    source === "over" ||
    statements.length > STATEMENTS_MAX ||
    over(title.trim(), TITLE_MAX) ||
    over(kept(opening), SECTION_MAX) ||
    over(kept(doesNotEnforce), SECTION_MAX)
  )
    findings.push({ code: "content_over", at: null });
  const read = statements.slice(0, STATEMENTS_MAX).map((one: unknown, at): StatementGiven | null => {
    const bare = isObject(one)
      ? Object.fromEntries(Object.entries(one).filter(([key]) => !BAR_KEYS.includes(key)))
      : one;
    if (isObject(one) && isObject(bare) && Object.keys(bare).length < Object.keys(one).length)
      findings.push({ code: "bar_carried", at });
    const statement = isObject(bare) ? statementOf(bare) : null;
    if (statement === null) findings.push({ code: "content_malformed", at });
    else if (
      over(statement.text, STATEMENT_TEXT_MAX) ||
      over(statement.justification, JUSTIFICATION_MAX) ||
      (one as { readonly citations: readonly unknown[] }).citations.length > CITATIONS_MAX
    )
      findings.push({ code: "content_over", at });
    return statement;
  });
  return {
    content: {
      title: title.trim(),
      opening: kept(opening),
      statements: read,
      doesNotEnforce: kept(doesNotEnforce),
      source: source === "over" ? null : source,
      drafted,
    },
    findings,
  };
}

/** What the structure of a statement is judged by, as given and as held alike. */
type Judged = Pick<StatementGiven, "kind" | "subject" | "text" | "justification" | "locked"> & {
  readonly effect: string | InferenceEffect | null;
  readonly citations: readonly unknown[];
  readonly overrides: StatementRef | null;
};

/** What is wrong with a set's structure at the state it would stand at, by its content alone, the set's own faults
 *  first and then each statement's, in order. */
// canon:nkvnzq — There are three kinds of statement, a closed set
// canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
// canon:8fbmdz — A statement's subject is a registry entry, never free text
// canon:dnkf6v — Every kind the registry carries is a legal subject
// canon:g5c4mg — A pattern statement cites evidence in the record or stays in draft
// canon:663dzs — An adopted bias set states what it does not enforce
export function structureOf(set: {
  readonly forProject: boolean;
  readonly standsAt: SetState;
  readonly doesNotEnforce: string | null;
  readonly statements: readonly (Judged | null)[];
}): readonly SetFinding[] {
  const findings: SetFinding[] = [];
  if (set.statements.length === 0 && set.standsAt !== "draft") findings.push({ code: "statements_missing", at: null });
  if (set.standsAt === "adopted" && set.doesNotEnforce === null) findings.push({ code: "limits_unstated", at: null });
  set.statements.forEach((one, at) => {
    if (one === null) return;
    const wrong = (code: SetFindingCode) => findings.push({ code, at });
    if (!(STATEMENT_KINDS as readonly string[]).includes(one.kind)) wrong("kind_unknown");
    else if (one.kind === "inference" ? one.effect !== "licenses" && one.effect !== "blocks" : one.effect !== null)
      wrong("effect_refused");
    if (!parseId(ENTITY_ID, one.subject).ok) wrong("subject_malformed");
    if (one.justification === "") wrong("justification_missing");
    if (one.text === null && one.overrides === null) wrong("statement_empty");
    if (one.overrides !== null && !set.forProject) wrong("override_refused");
    if (one.locked && (set.forProject || one.text === null)) wrong("lock_refused");
    if (one.kind === "pattern" && one.citations.length === 0 && set.standsAt !== "draft") wrong("pattern_uncited");
  });
  return findings;
}
