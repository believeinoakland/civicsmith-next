// A line as judged, held and read: its kind and ends against the closed lists, its basis and the two parts of its grade,
// earned and never given, its one write site, its withdrawal, and its sight. A member's declared tie is a line whose
// `from` is the member's handle; every read but the tie reads leaves it out.
import { type EndGrades, type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant, type Refused, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { cascade, purgedBundle } from "@civicsmith/kernel-record";
import { type Actor, allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Entity, type EntityId, entityOf, strongestByDocument } from "@civicsmith/substrate-entities";
import { eventDocuments } from "@civicsmith/substrate-time";
import type {
  Attribution,
  Capacity,
  CitationRefused,
  ContactInText,
  Line,
  LineBasis,
  LineId,
  LineKind,
} from "../contract.ts";
import { seesTiesOf } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { contactIn } from "./contacts.ts";
import { CAPACITIES, LINE_ID, LINE_KINDS, LINE_ROLES, oneOf, PROCEEDING_LINKS, ROW_ID } from "./declare.ts";
import { aboutField, must, refuse } from "./outcome.ts";
import { isObject, json, keysAre, memberText, NAME_MAX, passage, text, textOrNull } from "./shapes.ts";
import { type OrgState, runIn, type Standing } from "./state.ts";
import {
  BROUGHT,
  LINE,
  LINE_REMOVED,
  LINE_REMOVED_DOCUMENT,
  LINE_WITHDRAWAL,
  LINES_MARK,
  LINES_WENT,
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  RUN,
  SOURCE_KEY,
  TIE_DISCLOSURE,
  TIES_MARK,
} from "./tables.ts";
import { type HeldValidity, judgeValidity, resolveValidity } from "./validity.ts";

/** Why a line's fields are refused, as `recordLine` refuses them. */
export type LineCode =
  | "text_malformed"
  | ContactInText
  | "vocabulary_unknown"
  | "entity_refused"
  | "line_self"
  | "validity_malformed"
  | "event_unknown"
  | CitationRefused
  | "basis_refused";

/** A refusal of a line's fields, with the field or end it names. */
export type LineRefusal = {
  readonly code: LineCode;
  readonly detail: string | null;
} & OffendingItems;

/** A line's fields as judged, ready to hold. */
export type JudgedLine = {
  readonly kind: LineKind;
  readonly from: EntityId;
  readonly to: EntityId;
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly title: string | null;
  readonly valid: HeldValidity;
  readonly events: readonly string[];
  readonly basis: LineBasis;
  readonly assertion: Grade;
  readonly ends: EndGrades;
};

/** The kinds each end of a kind must be, where the kind fixes them. */
// canon:z996tq — "Seat on" is only for a seat's place within a body; a person's post is a "holds" line
// canon:dq4rvd — A holder is one person entity across every role, never text on an office
// canon:r4ymb1 — An office is an entity distinct from its holder
const END_KINDS: Partial<Record<LineKind, { readonly from?: readonly string[]; readonly to?: readonly string[] }>> = {
  holds: { from: ["person"] },
  post_in: { from: ["office"] },
  seat_on: { from: ["office"], to: ["body"] },
  party_to: { to: ["proceeding"] },
  ...Object.fromEntries(PROCEEDING_LINKS.map((kind) => [kind, { from: ["proceeding"], to: ["proceeding"] }])),
};

/** A grade on the connection scale. */
export const connection = (letter: "A" | "B" | "C" | "D"): Grade => ({ scale: "connection", letter });
/** A member's testimony. */
export const testimony = (author: Actor): Grade => ({ scale: "testimony", letter: "D", author });

/** A line's refusal as an act answers it. */
export const refusalOf = ({ code, detail, ...why }: LineRefusal): Refused<LineCode, OffendingItems> =>
  refuse(code, { ...(detail === null ? {} : aboutField(detail)), ...why });

/** The entity an id from outside names, as the call reads it, or `null`. */
export function entityAt(state: OrgState, ctx: CallContext, id: unknown): Entity | null {
  const found = entityOf(state.entities, ctx, id);
  return found.ok ? found.value : null;
}

/** A basis from outside, read into its form, or `null` where it is none of the four. */
export function readBasis(value: unknown): LineBasis | null {
  if (!isObject(value) || Object.keys(value).length !== 1) return null;
  if ("passage" in value) {
    const at = passage(value.passage);
    return at === null ? null : { passage: at };
  }
  if (isObject(value.rule) && keysAre(value.rule, ["profile", "entry"])) {
    const { profile, entry } = value.rule;
    return typeof profile === "string" && typeof entry === "string" ? { rule: { profile, entry } } : null;
  }
  if (isObject(value.sourceRow) && keysAre(value.sourceRow, ["system", "key", "identifier"])) {
    const { system, key, identifier } = value.sourceRow;
    return typeof system === "string" && typeof key === "string" && typeof identifier === "string"
      ? { sourceRow: { system, key, identifier } }
      : null;
  }
  if (isObject(value.testimony) && keysAre(value.testimony, ["author", "statement"])) {
    const { author, statement } = value.testimony;
    return typeof author === "string" && typeof statement === "string"
      ? { testimony: { author: author as Actor, statement } }
      : null;
  }
  return null;
}

/** Each end's grade where the line cites a passage: the end's strongest resolution in that document, or the
 *  recorder's own word where the document resolves no reference to it. */
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
function resolvedIn(state: OrgState, ctx: CallContext, entity: EntityId, document: string, by: Actor): Grade {
  const read = strongestByDocument(state.entities, ctx, entity, 500);
  const found = read.ok ? read.value.documents.find((one) => one.document === document) : undefined;
  if (found === undefined) return testimony(by);
  const grade = found.strongest.grade;
  return grade.scale === "capture" ? connection(grade.letter ?? "D") : grade;
}

/** Whether an entity holds an identifier in a space, as entities holds it. */
const holdsIn = (entity: Entity, space: string, value: string | null): boolean =>
  entity.identifiers.some((one) => one.space === space && (value === null || one.value === value));

/** What the record answers of the passage a basis cites, or `null` where it cites none. */
export type Cited = Awaited<ReturnType<typeof citePassage>> | null;

/** Asks the record of the passage a basis cites, before the line is judged: the judging does not wait, so nothing is
 *  written between what an act reads and what it holds. */
export const citedBy = async (state: OrgState, ctx: CallContext, basis: LineBasis): Promise<Cited> =>
  "passage" in basis ? await citePassage(state, ctx, basis.passage) : null;

/** Whether what was cited, if anything, was judged by the version its document has now. */
export const isOfNow = (cited: Cited): boolean => cited === null || !cited.ok || cited.value.isOfNow();

/** Whether the document a basis cites, if any, is in use as the line is written, or the refusal. */
export const basisInUse = (state: OrgState, ctx: CallContext, basis: LineBasis) =>
  documentsInUse(state.record, ctx, "passage" in basis ? [basis.passage.document] : []);

/** Takes a line's fields from outside, and judges them, or names why they are refused: the kind, capacity, role and
 *  title against the closed lists; the ends against what the kind takes; the validity in the common form; and the
 *  basis, its passage as the record answered it (`citedBy`). The grade is earned here: who asserts it (a passage or a profile's
 *  rule at C, a source system's own row at B, a member's testimony at D) and how each end resolved, never combined. */
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
// canon:xw2sj3 — Two-part grade
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
export function judgeLine(
  state: OrgState,
  ctx: CallContext,
  given: {
    readonly kind: unknown;
    readonly from: unknown;
    readonly to: unknown;
    readonly role: unknown;
    readonly capacity: unknown;
    readonly title: unknown;
    readonly valid: unknown;
  },
  basis: LineBasis,
  by: Actor,
  cited: Cited = null,
): JudgedLine | LineRefusal {
  const no = (code: LineCode, detail: string | null = null): LineRefusal => ({ code, detail });
  if (!oneOf(LINE_KINDS, given.kind)) return no("vocabulary_unknown", "kind");
  const kind = given.kind;
  const capacity = given.capacity ?? null;
  if (kind === "holds" ? !oneOf(CAPACITIES, capacity) : capacity !== null) return no("vocabulary_unknown", "capacity");
  const role = given.role ?? null;
  if (role !== null && !oneOf(LINE_ROLES[kind] ?? [], role)) return no("vocabulary_unknown", "role");
  let title: string | null = null;
  if (given.title !== null && given.title !== undefined) {
    // A post's title, or a relationship as written, kept exactly as the basis words it.
    if (kind !== "holds" && kind !== "related_to") return no("vocabulary_unknown", "title");
    title = memberText(given.title, NAME_MAX);
    if (title === null) return no("text_malformed", "title");
    const contact = contactIn(state, title);
    if (contact !== null) return no(contact, "title");
  }
  const from = entityAt(state, ctx, given.from);
  if (from === null) return no("entity_refused", "from");
  const to = entityAt(state, ctx, given.to);
  if (to === null) return no("entity_refused", "to");
  const ends = END_KINDS[kind];
  if (ends?.from !== undefined && !ends.from.includes(from.kind)) return no("entity_refused", "from");
  if (ends?.to !== undefined && !ends.to.includes(to.kind)) return no("entity_refused", "to");
  if (from.id === to.id) return no("line_self");
  const valid = judgeValidity(state, ctx, given.valid);
  if (typeof valid === "string") return no(valid);
  // canon:t1a1pt — Line kinds are a closed list, revised only by a deliberate change to the specification
  if (kind === "associate_of" && !("passage" in basis)) return no("basis_refused");
  let assertion: Grade;
  let fromGrade: Grade;
  let toGrade: Grade;
  if ("passage" in basis) {
    if (cited === null) throw new TypeError("organisations: a line's passage was not asked of the record");
    if (!cited.ok) {
      const { ok: _, code, ...why } = cited;
      return { code, detail: null, ...why };
    }
    basis = { passage: cited.value.passage };
    assertion = connection("C");
    fromGrade = resolvedIn(state, ctx, from.id, basis.passage.document, by);
    toGrade = resolvedIn(state, ctx, to.id, basis.passage.document, by);
  } else if ("testimony" in basis) {
    const statement = memberText(basis.testimony.statement);
    if (statement === null) return no("text_malformed", "statement");
    const contact = contactIn(state, statement);
    if (contact !== null) return no(contact, "statement");
    if (basis.testimony.author !== by) return no("basis_refused");
    basis = { testimony: { author: by, statement } };
    assertion = testimony(by);
    fromGrade = testimony(by);
    toGrade = testimony(by);
  } else if ("rule" in basis) {
    assertion = connection("C");
    fromGrade = connection("C");
    toGrade = connection("C");
  } else {
    // A source system's own row: the end holding the identifier resolved at A, and the other at A where it holds an
    // identifier in the same system, else at C, a correspondence.
    const { system, identifier } = basis.sourceRow;
    const value = identifier.trim();
    const backs = (entity: Entity) => holdsIn(entity, system, value);
    if (value.length === 0 || !(backs(from) || backs(to))) return no("basis_refused");
    assertion = connection("B");
    fromGrade = connection(backs(from) || holdsIn(from, system, null) ? "A" : "C");
    toGrade = connection(backs(to) || holdsIn(to, system, null) ? "A" : "C");
  }
  return {
    kind,
    from: from.id,
    to: to.id,
    role: role as string | null,
    capacity: kind === "holds" ? (capacity as Capacity) : null,
    title,
    valid: valid.held,
    events: valid.events,
    basis,
    assertion,
    ends: { from: fromGrade, to: toGrade, weaker: weakerGrade(fromGrade, toGrade) },
  };
}

/** Marks the matching of ties due at once. */
export function markTiesDue(tx: Transaction, at: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${RUN} (name, last_ms, due) VALUES (${"tie-matches"}, ${at}, 1) ON CONFLICT (name) DO UPDATE SET due = 1`,
  );
}

/** Moves the mark of the lines and sectors held, in the transaction that changes one. */
export function moveLinesMark(tx: Transaction): void {
  runIn(
    tx,
    sql`INSERT INTO ${LINES_MARK} (one, moves) VALUES (1, 1) ON CONFLICT (one) DO UPDATE SET moves = moves + 1`,
  );
}

/** The mark of the lines and sectors held. */
export const linesMarkOf = (state: OrgState): string =>
  text(state.rows(sql`SELECT moves FROM ${LINES_MARK}`)[0]?.moves ?? 0);

/** Moves the mark of the ties disclosed to a project, in the transaction that changes one. */
export function moveTiesMark(state: OrgState, tx: Transaction, project: string): void {
  const mark = must(allocateId(tx, ROW_ID, state.year(), null), "a mark of ties");
  runIn(
    tx,
    sql`INSERT INTO ${TIES_MARK} (project, mark) VALUES (${project}, ${mark}) ON CONFLICT (project) DO UPDATE SET mark = excluded.mark`,
  );
}

/** Moves the marks of the projects a tie is disclosed to, in the transaction that withdraws or expunges it, before its
 *  disclosures go. */
export function moveMarksOf(state: OrgState, tx: Transaction, tie: string): void {
  for (const { project } of runIn(tx, sql`SELECT project FROM ${TIE_DISCLOSURE} WHERE tie = ${tie}`))
    moveTiesMark(state, tx, text(project));
}

/** What a line's holding writes beside its fields. */
export type Holding = {
  readonly kind: LineKind;
  readonly from: { readonly entity: EntityId } | { readonly member: Actor };
  readonly to: EntityId;
  readonly role: string | null;
  readonly capacity: Capacity | null;
  readonly title: string | null;
  readonly valid: HeldValidity;
  readonly basis: LineBasis;
  readonly assertion: Grade;
  readonly ends: EndGrades | null;
  readonly attribution: Attribution | null;
  readonly machine: boolean;
};

/** Which of the events that bound a line the line's own document states too, as JSON: whoever saw that document saw them.
 *  `null` where time doesn't tell it of one. */
export function eventsWithin(
  state: OrgState,
  ctx: CallContext,
  document: string,
  events: readonly string[],
): string | null {
  const within: string[] = [];
  for (const event of new Set(events)) {
    const stating = eventDocuments(state.time, ctx, event);
    if (!stating.ok) return null;
    if ((stating.value as readonly string[]).includes(document)) within.push(event);
  }
  return JSON.stringify(within);
}

/** Holds a line, in the transaction given, a member's declared tie among the ties and any other among the lines, and
 *  answers its id; the matching of ties is marked due by a tie, and the mark of the lines moved by any other. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:8wq35e — A line holds no amount; money given is a money fact
export function holdLine(state: OrgState, tx: Transaction, ctx: CallContext, line: Holding, by: Actor): LineId {
  const id = must(allocateId(tx, LINE_ID, state.year(), null), "a line's id") as LineId;
  if ("member" in line.from) {
    runIn(
      tx,
      sql`INSERT INTO ${MEMBER_TIE} (id, kind, from_member, to_entity, capacity, valid, basis, assertion, attribution, author, made_at) VALUES (${id}, ${line.kind}, ${line.from.member}, ${line.to}, ${line.capacity}, ${JSON.stringify(line.valid)}, ${JSON.stringify(line.basis)}, ${JSON.stringify(line.assertion)}, ${line.attribution}, ${by}, ${state.now()})`,
    );
    markTiesDue(tx, state.nowMs());
    return id;
  }
  const bound = (side: HeldValidity["valid"]["from"]) => (isObject(side) ? side.event : null);
  const document = "passage" in line.basis ? line.basis.passage.document : null;
  const sourceKey =
    "sourceRow" in line.basis ? `${line.basis.sourceRow.system}\u0000${line.basis.sourceRow.key}` : null;
  const form = Object.keys(line.basis)[0] ?? "testimony";
  const [from, to] = [bound(line.valid.valid.from), bound(line.valid.valid.to)];
  const events = [from, to].filter((event) => event !== null);
  const within = document === null || events.length === 0 ? null : eventsWithin(state, ctx, document, events);
  runIn(
    tx,
    sql`INSERT INTO ${LINE} (id, kind, from_entity, to_entity, role, capacity, title, valid, from_event, to_event, basis, basis_form, document, source_key, assertion, ends, machine, author, made_at, events_within) VALUES (${id}, ${line.kind}, ${line.from.entity}, ${line.to}, ${line.role}, ${line.capacity}, ${line.title}, ${JSON.stringify(line.valid)}, ${from}, ${to}, ${JSON.stringify(line.basis)}, ${form}, ${document}, ${sourceKey}, ${JSON.stringify(line.assertion)}, ${line.ends === null ? null : JSON.stringify(line.ends)}, ${line.machine ? 1 : 0}, ${by}, ${state.readAt(document)}, ${within})`,
  );
  moveLinesMark(tx);
  return id;
}

/** A line's row by its id from outside, a declared tie's included, whoever may see it, or `null`. */
export function lineRow(state: OrgState, id: unknown): Row | null {
  if (typeof id !== "string") return null;
  return (
    state.rows(sql`SELECT * FROM ${LINE} WHERE id = ${id}`)[0] ??
    state.rows(sql`SELECT * FROM ${MEMBER_TIE} WHERE id = ${id}`)[0] ??
    null
  );
}

/** Whether a line's row is a member's declared tie, whose rows alone hold a member. */
export const isTie = (row: Row): boolean => row.from_member !== undefined;

/** A line's withdrawal, by its row, or `null`. */
export function withdrawalOf(state: OrgState, line: Row): Line["withdrawn"] {
  const table = isTie(line) ? MEMBER_TIE_WITHDRAWAL : LINE_WITHDRAWAL;
  const [row] = state.rows(sql`SELECT * FROM ${table} WHERE line = ${text(line.id)}`);
  if (row === undefined) return null;
  const by = { by: text(row.author) as Actor, at: text(row.made_at) as Instant };
  const replacedBy = textOrNull(row.replaced_by) as LineId | null;
  return replacedBy === null ? { ...by, reason: text(row.reason) } : { ...by, reason: null, replacedBy };
}

/** A line's validity as the call reads it, by its row. */
const validityOf = (state: OrgState, ctx: CallContext, { valid, made_at }: Row) =>
  resolveValidity(state, ctx, json<HeldValidity>(valid), text(made_at) as Instant);

/** A line's withdrawal as the call reads it, naming the line that took its place only where the call may see that one: a
 *  source's row cites no document, so by the events that bound it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function withdrawalSeen(state: OrgState, ctx: CallContext, line: Row): Line["withdrawn"] {
  const withdrawal = withdrawalOf(state, line);
  if (withdrawal?.replacedBy === undefined) return withdrawal;
  const [row] = state.rows(sql`SELECT valid, made_at FROM ${LINE} WHERE id = ${withdrawal.replacedBy}`);
  if (row !== undefined && validityOf(state, ctx, row) !== null) return withdrawal;
  const { replacedBy: _, ...rest } = withdrawal;
  return rest;
}

/** Whether what a line was read from still stands, whoever may see it; a declared tie, and a line that cites no document,
 *  always do. */
export const lineStands = (row: Row, stands: Standing): boolean =>
  isTie(row) || stands(textOrNull(row.document), text(row.made_at) as Instant);

/** A line as the call reads it, or `null` where the call may not see it: a declared tie only to its member and
 *  administrators; any other line only while what it was read from stands, and where the call sees the document its
 *  passage lies in and every event bounding it, which it knew by the id held (`resolveValidity`). A read of many lines gives all of them one `stands`. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function lineView(
  state: OrgState,
  ctx: CallContext,
  row: Row,
  ties: "ties" | "no ties",
  stands: Standing = state.standing(),
): Line | null {
  if (isTie(row)) {
    if (ties === "no ties") return null;
    if (!seesTiesOf(ctx, text(row.from_member))) return null;
  } else if (row.document !== null && !state.sees(ctx, text(row.document))) return null;
  if (!lineStands(row, stands)) return null;
  const valid = validityOf(state, ctx, row);
  if (valid === null) return null;
  const id = text(row.id);
  return {
    id: id as LineId,
    kind: text(row.kind) as LineKind,
    from: isTie(row) ? { member: text(row.from_member) as Actor } : { entity: text(row.from_entity) as EntityId },
    to: { entity: text(row.to_entity) as EntityId },
    role: textOrNull(row.role),
    capacity: textOrNull(row.capacity) as Capacity | null,
    title: textOrNull(row.title),
    valid,
    basis: json<LineBasis>(row.basis),
    assertion: json<Grade>(row.assertion),
    ends: isTie(row) || row.ends === null ? null : json<EndGrades>(row.ends),
    attribution: textOrNull(row.attribution) as Attribution | null,
    machineWritten: Number(row.machine) === 1,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    withdrawn: withdrawalSeen(state, ctx, row),
  } as Line;
}

/** How many rows of an entity's lines are read from storage at a time, so that a page reads little past its end. */
const ROWS_BATCH = 1000;

/** The lines at an entity of the kinds given (never a declared tie), standing or every one, in the order recorded, as
 *  the call sees them: at most `limit`, with whether more were held. */
export function linesAt(
  state: OrgState,
  ctx: CallContext,
  entity: string,
  kinds: readonly LineKind[],
  direction: "from" | "to" | "both",
  withdrawn: boolean,
  limit: number,
  afterSeq = 0,
): { readonly lines: readonly (Line & { readonly seq: number })[]; readonly more: boolean } {
  const out: (Line & { readonly seq: number })[] = [];
  let last = afterSeq;
  const stands = state.standing();
  for (;;) {
    const rows =
      direction === "from"
        ? state.rows(
            sql`SELECT * FROM ${LINE} WHERE from_entity = ${entity} AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
          )
        : direction === "to"
          ? state.rows(
              sql`SELECT * FROM ${LINE} WHERE to_entity = ${entity} AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
            )
          : state.rows(
              sql`SELECT * FROM ${LINE} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND seq > ${last} ORDER BY seq LIMIT ${ROWS_BATCH}`,
            );
    for (const row of rows) {
      last = Number(row.seq);
      if (!(kinds as readonly string[]).includes(text(row.kind))) continue;
      const line = lineView(state, ctx, row, "no ties", stands);
      if (line === null || (!withdrawn && line.withdrawn !== null)) continue;
      if (out.length === limit) return { lines: out, more: true };
      out.push({ ...line, seq: last });
    }
    if (rows.length < ROWS_BATCH) return { lines: out, more: false };
  }
}

/** What a line, held, is seen by: the document its passage lies in, and each event that bounds it. A declared tie names
 *  neither. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenBy(row: Row): {
  readonly documents: readonly Id<string>[];
  readonly events: readonly Id<string>[];
} {
  const named = (...ids: readonly unknown[]) =>
    ids.filter((id) => id !== null && id !== undefined).map((id) => text(id) as Id<string>);
  return { documents: named(row.document), events: named(row.from_event, row.to_event) };
}

/** What it took to see a line that no longer stands, by its row: the same, but for an event that the line's document
 *  stated too, which went with it and hid the line from nobody who saw that. */
export function tookToSee(row: Row): ReturnType<typeof seenBy> {
  const { documents, events } = seenBy(row);
  const within = row.events_within === null ? [] : json<readonly string[]>(row.events_within);
  return { documents, events: events.filter((event) => !within.includes(event)) };
}

/** The secret by which such rows are known, or `null` while none is held: then no line from one was ever expunged. */
const secretHeld = (state: OrgState): string | null => {
  const [row] = state.rows(sql`SELECT secret FROM ${SOURCE_KEY}`);
  return row === undefined ? null : text(row.secret);
};

/** What is kept of a source's row whose line was expunged: a digest of the row's system and key under the secret, since
 *  both are easily guessed. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const sourceDigest = (secret: string, key: string): Sha256Hex => sha256(canonicalJson([secret, key]));

/** The same, the secret drawn at the first of them. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function keptSource(state: OrgState, tx: Transaction, key: string): Sha256Hex {
  const held = secretHeld(state);
  if (held !== null) return sourceDigest(held, key);
  const bytes = new Uint8Array(32);
  state.randomness.fill(bytes);
  const secret = sha256(bytes);
  runIn(tx, sql`INSERT INTO ${SOURCE_KEY} (one, secret) VALUES (1, ${secret})`);
  return sourceDigest(secret, key);
}

/** What is kept of each line from a source's row that was expunged. */
export function removedFrom(state: OrgState, key: string): readonly Row[] {
  const secret = secretHeld(state);
  return secret === null
    ? []
    : state.rows(sql`SELECT * FROM ${LINE_REMOVED} WHERE source = ${sourceDigest(secret, key)}`);
}

/** Keeps beside the tombstone of a line which entity it led from, what it was seen by and a digest of the source's row
 *  it was from, and whether it went along with its document, in the transaction that expunges it; of a declared tie,
 *  nothing. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:ttfbje — A member's ties are seen by that member and by administrators
export function keepRemoved(state: OrgState, tx: Transaction, row: Row, along = false): void {
  if (isTie(row)) return;
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "the id of what is kept");
  // An event that the document stated goes with it, and hid the line from nobody.
  const { documents, events } = along ? tookToSee(row) : seenBy(row);
  const line = text(row.id);
  const kept = {
    id,
    line,
    entity: text(row.from_entity),
    cited: documents.length,
    events: JSON.stringify([...new Set(events)]),
    source: row.source_key === null ? null : keptSource(state, tx, text(row.source_key)),
    along: along ? 1 : null,
  };
  must(append(tx, LINE_REMOVED, kept), "what is kept of a line removed");
  // Of one purged already none is kept, as where the purge comes after, nor of one that a copy put back brought so that
  // nothing tells who could see it (`src/rebuild.ts`).
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  const isUntold = (document: Id<string>): boolean =>
    purgedBundle(state.record, document) ||
    runIn(tx, sql`SELECT 1 AS untold FROM ${BROUGHT} WHERE document = ${document}`).length > 0;
  for (const document of documents.filter((one) => !isUntold(one)))
    must(append(tx, LINE_REMOVED_DOCUMENT, { line, document }), "the document of a line removed");
}

/** Counts at the entity it led from a line that goes with a file, in the transaction that expunges it. Nothing else is
 *  kept, since the act was another document's, and is told to no reader of this one. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function countWent(tx: Transaction, row: Row): void {
  runIn(
    tx,
    sql`INSERT INTO ${LINES_WENT} (entity, went) VALUES (${text(row.from_entity)}, 1) ON CONFLICT (entity) DO UPDATE SET went = went + 1`,
  );
}

/** A line without the position a page reads after. */
export const bare = ({ seq: _seq, ...line }: Line & { readonly seq: number }): Line => line;

/** Withdraws a line, the withdrawal kept with its author, in one transaction; the matching of ties is marked due
 *  by a tie, and the mark of the lines moved by any other. */
export function holdWithdrawal(state: OrgState, tx: Transaction, row: Row, reason: string, by: Actor): void {
  const table = isTie(row) ? MEMBER_TIE_WITHDRAWAL : LINE_WITHDRAWAL;
  must(append(tx, table, { line: text(row.id), reason, author: by, made_at: state.now() }), "a line's withdrawal");
  if (isTie(row)) {
    markTiesDue(tx, state.nowMs());
    moveMarksOf(state, tx, text(row.id));
  } else moveLinesMark(tx);
}

/** Holds a line in the place of the one its source's row stated before, which stays as withdrawn, naming what took its
 *  place; and flags what cites it, whose source has said something new. Answers the new line's id. */
// canon:j2dt1n — A line is an evidentiary claim about the world, dated, cited and given a two-part grade
// canon:tnxf4b — The removal of cited material is never silent
export function correctLine(
  state: OrgState,
  tx: Transaction,
  ctx: CallContext,
  held: Row,
  line: Holding,
  by: Actor,
): LineId {
  const id = holdLine(state, tx, ctx, line, by);
  const before = text(held.id) as LineId;
  must(
    append(tx, LINE_WITHDRAWAL, {
      line: before,
      reason: "",
      author: by,
      made_at: state.now(),
      replaced_by: id,
    }),
    "a corrected line",
  );
  must(cascade(state.record, tx, ctx, { cause: "source_status", source: before }), "the cascade over a corrected line");
  return id;
}
