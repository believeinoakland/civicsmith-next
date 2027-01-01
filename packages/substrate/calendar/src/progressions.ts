// Progressions: the team's declared flows, connection rules among them as two-stage progressions in one table, each an
// append-only line of versions with their basis; the events and documents members place in their stages; and each
// instance's stage readings and grade, derived on every read and never stored.
import { bounds, type DateTime, type Due, evaluateRule, localDay, overdueOn } from "@civicsmith/found-civil-time";
import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
} from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql } from "@civicsmith/kernel-store";
import {
  type CitationRefused,
  type CitedPassage,
  ENTITY_KINDS,
  type EntityId,
  entityOf,
  type Page,
  strongestByDocument,
  type UncheckedBound,
} from "@civicsmith/substrate-entities";
import {
  dateGiven,
  eventForAct,
  eventGrade,
  eventListed,
  eventWithdrawn,
  isDayUnfound,
  noHypothesisCited,
  type TeamTime,
} from "@civicsmith/substrate-time";
import type {
  Decision,
  Definition,
  DefinitionBasis,
  DefinitionRead,
  Instance,
  OverdueDerivation,
  ProgressionKey,
  ProgressionNamed,
  Stage,
  StageReading,
  StageTiming,
  StageUndetermined,
} from "../contract.ts";
import { entityHeld, inTransaction, isMember, limitOk, PAGE_MAX } from "./acts.ts";
import { mayCite, notInUse } from "./citing.ts";
import { order } from "./dates.ts";
import {
  parseDecide,
  parseDeclareProgression,
  parseDischarge,
  parseInstancesFor,
  parsePlace,
  parseProgressions,
  parseReadInstance,
  parseReadProgression,
} from "./declare.ts";
import { tell } from "./feed.ts";
import { factReader, jurisdictionGoverned, zoneGoverned } from "./local-facts.ts";
import { accept, must, refuse } from "./outcome.ts";
import { basisRemoved, itemRemoved, oneEach } from "./removed.ts";
import {
  boundIn,
  heldBound,
  idText,
  isObject,
  json,
  keysAre,
  memberReason,
  memberText,
  NAME_MAX,
  passage,
  text,
  uncheckedAt,
} from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { DECISION, DEFINITION, DISCHARGE, PLACEMENT, TAKEN_OUT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** The most characters a progression's key holds: half of the 2 MB the platform takes in one bound value or one row,
 *  past which a statement throws, so that the rest of a definition has room beside it. */
const KEY_MAX = 1_000_000;
const HOLDS: readonly string[] = ["one", "at_most_one", "any"];
const REQUIRED: readonly string[] = ["always", "usually", "sometimes", "never", "unless_exception"];
const UNITS: readonly string[] = ["days", "business_days", "months"];

// ---- definitions ----

/** Whether a text from outside can be a progression's key: no other is declared, so none is looked for. */
const isKey = (key: string): boolean => key.length <= KEY_MAX && KEY.test(key);

/** One stage from outside, or `null` where it is not of its shape. */
function stageOf(value: unknown): Stage | null {
  if (!isObject(value)) return null;
  if (!keysAre(value, ["key", "name", "after", "holds", "timing", "required"], ["obligation", "relation", "nature"]))
    return null;
  const key = idText(value.key);
  const name = memberText(value.name, NAME_MAX);
  const after = value.after;
  if (key === null || name === null || !Array.isArray(after) || !after.every((a) => typeof a === "string")) return null;
  if (typeof value.holds !== "string" || !HOLDS.includes(value.holds)) return null;
  if (typeof value.required !== "string" || !REQUIRED.includes(value.required)) return null;
  let timing: StageTiming | null = null;
  if (value.timing !== null) {
    const t = value.timing;
    if (!isObject(t)) return null;
    if (keysAre(t, ["due"]) && t.due === "before") timing = { due: "before" };
    else if (keysAre(t, ["due", "amount", "unit"]) && t.due === "after") {
      if (typeof t.amount !== "number" || !Number.isInteger(t.amount) || t.amount < 1 || t.amount > 3650) return null;
      if (typeof t.unit !== "string" || !UNITS.includes(t.unit)) return null;
      timing = { due: "after", amount: t.amount, unit: t.unit as "days" | "business_days" | "months" };
    } else return null;
  }
  const obligation = value.obligation === undefined || value.obligation === null ? null : idText(value.obligation);
  if (value.obligation !== undefined && value.obligation !== null && obligation === null) return null;
  const relation =
    value.relation === undefined || value.relation === null ? null : memberText(value.relation, NAME_MAX);
  if (value.relation !== undefined && value.relation !== null && relation === null) return null;
  const nature = value.nature ?? "referential";
  if (nature !== "referential" && nature !== "temporal") return null;
  return {
    key,
    name,
    after: [...new Set(after as string[])],
    holds: value.holds as Stage["holds"],
    timing,
    required: value.required as Stage["required"],
    obligation: obligation as Id<string> | null,
    relation,
    nature,
  };
}

/** Whether the stages form a flow: keys unique, every stage presupposed named, none presupposing itself, and no cycle
 *  among them. */
function flowOk(stages: readonly Stage[]): boolean {
  const keys = new Set(stages.map((stage) => stage.key));
  if (keys.size !== stages.length) return false;
  if (stages.some((stage) => stage.after.some((a) => a === stage.key || !keys.has(a)))) return false;
  const byKey = new Map(stages.map((stage) => [stage.key, stage]));
  const visiting = new Set<string>();
  const done = new Set<string>();
  const cyclic = (key: string): boolean => {
    if (done.has(key)) return false;
    if (visiting.has(key)) return true;
    visiting.add(key);
    const found = (byKey.get(key)?.after ?? []).some(cyclic);
    visiting.delete(key);
    done.add(key);
    return found;
  };
  return !stages.some((stage) => cyclic(stage.key));
}

/** What stands in place of a basis whose passage nobody can read any more, its statement included. */
export const WITHHELD: DefinitionBasis = { withheld: true };

/** A row's basis; withheld from everybody once what it cites was read in a file that its document has no more. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function basisHeld(state: CalendarState, row: Readonly<Record<string, unknown>>): DefinitionBasis {
  const basis = json<DefinitionBasis>(row.basis);
  const isGone =
    "statement" in basis && "document" in basis.cites && !state.stands(basis.cites, text(row.made_at) as Instant);
  return isGone ? WITHHELD : basis;
}

/** A definition row as the contract's `Definition`. */
function definitionOf(state: CalendarState, row: Readonly<Record<string, unknown>>): Definition {
  return {
    key: text(row.progression) as ProgressionKey,
    name: text(row.name),
    follows: json<string[]>(row.follows),
    stages: json<Stage[]>(row.stages),
    version: Number(row.version),
    basis: basisHeld(state, row),
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
  };
}

/** The version asked of a progression (the current one for `null`), or `null` where none is held, as none is of a text
 *  that is no key. */
export function definition(state: CalendarState, key: string, version: number | null): Definition | null {
  const row = definitionRow(state, key, version);
  return row === null ? null : definitionOf(state, row);
}
function definitionRow(state: CalendarState, key: string, version: number | null): Row | null {
  if (!isKey(key)) return null;
  const [row] =
    version === null
      ? state.rows(sql`SELECT * FROM ${DEFINITION} WHERE progression = ${key} ORDER BY version DESC LIMIT 1`)
      : state.rows(sql`SELECT * FROM ${DEFINITION} WHERE progression = ${key} AND version = ${version}`);
  return row ?? null;
}

/** A basis from outside: `null` for none stated, or a statement and a citation (a passage, or a norm by its id). */
function basisOf(
  state: CalendarState,
  ctx: CallContext,
  value: unknown,
  unchecked: UncheckedBound | null,
): DefinitionBasis | null | "basis_missing" | "text_malformed" | "passage_unknown" {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, [], ["statement", "cites"])) return "basis_missing";
  const statement = memberText(value.statement);
  if (statement === null || value.cites === undefined || value.cites === null) return "basis_missing";
  // The statement is the reason the definition is declared for.
  if (memberReason(statement) === null) return "text_malformed";
  const cites = value.cites;
  if (isObject(cites) && keysAre(cites, ["norm"])) {
    const norm = idText(cites.norm);
    return norm === null ? "basis_missing" : { statement, cites: { norm: norm as Id<string> } };
  }
  const at = passage(cites);
  if (at === null) return "basis_missing";
  if (!state.sees(ctx, at.document)) return "passage_unknown";
  return { statement, cites: at, ...uncheckedAt(unchecked) };
}

/** Whether the call may see a norm; `null` while no reader of norms is registered. A read that refuses can't say so, and
 *  counts as one that doesn't see it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function normSeen(state: CalendarState, ctx: CallContext, norm: Id<string>): boolean | null {
  if (state.slots.inForce === null) return null;
  const now = { value: instantAt(state.nowMs(), "second").slice(0, 19), precision: "second", zone: "UTC" } as const;
  const read = state.slots.inForce(ctx, norm, now);
  return read.ok && read.value !== null;
}

/** A definition's row as the call may be shown it: its basis withheld, statement and all, where it cites a document or a
 *  norm that the call may not see, with what the call is told went from it. A norm that the norms' read can't answer for
 *  counts as one not seen. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function definitionShown(state: CalendarState, ctx: CallContext, row: Row): DefinitionRead {
  const held = { ...definitionOf(state, row), removed: basisRemoved(state, ctx, row) };
  if (!("statement" in held.basis)) return held;
  const { cites } = held.basis;
  if ("document" in cites) return state.sees(ctx, cites.document) ? held : { ...held, basis: { withheld: true } };
  return normSeen(state, ctx, cites.norm) === true ? held : { ...held, basis: { withheld: true } };
}

/** Writes the next version of a progression's definition as the member's act; a re-definition that changes nothing
 *  writes nothing. A revision names the version it revises, which must be the current one, and states its basis in
 *  full; a first version may state none. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
// canon:42r0e0 — A first version is not refused for lacking a basis, and an unversioned definition reads as version 1
// canon:eqp3bt — The earlier version stands and reads back, and a re-definition that changes nothing writes nothing
// canon:585v47 — A connection rule is a progression of two stages, in one table
// canon:v82hmg — The kinds of connection to look for are data members can view and edit
export async function declareProgressionRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly definition: DefinitionRead; readonly wrote: boolean },
  | "arguments_malformed"
  | "not_a_member"
  | "stages_malformed"
  | "basis_missing"
  | "text_malformed"
  | "version_not_current"
  | "passage_unknown"
  | CitationRefused
> {
  const args = parseDeclareProgression(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { key, follows, revises } = args.value;
  const stated = args.value.basis;
  const judged = await mayCite(state, ctx, [isObject(stated) ? passage(stated.cites) : null]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return declareProgressionRun(state, ctx, given);
  const name = memberText(args.value.name, NAME_MAX);
  if (!isKey(key) || name === null) return refuse("arguments_malformed");
  if (!follows.every((kind) => (ENTITY_KINDS as readonly string[]).includes(kind)))
    return refuse("arguments_malformed");
  if (args.value.stages.length === 0 || args.value.stages.length > 100) return refuse("stages_malformed");
  const stages: Stage[] = [];
  for (const value of args.value.stages) {
    const stage = stageOf(value);
    if (stage === null) return refuse("stages_malformed");
    stages.push(stage);
  }
  if (!flowOk(stages)) return refuse("stages_malformed");
  const row = definitionRow(state, key, null);
  const current = row === null ? null : definitionShown(state, ctx, row);
  if ((current === null) !== (revises === null) || (current !== null && revises !== current.version))
    return refuse("version_not_current");
  const basis = basisOf(state, ctx, stated, judged.value.bounds[0] ?? null);
  if (typeof basis === "string") return refuse(basis);
  if (current !== null && basis === null) return refuse("basis_missing");
  const followed = [...new Set(follows)];
  if (
    current !== null &&
    // A basis stated where something read in a letter went from it is a later reading of it.
    current.removed.length === 0 &&
    current.name === name &&
    canonicalJson(current.follows as JsonValue) === canonicalJson(followed) &&
    canonicalJson(current.stages as unknown as JsonValue) === canonicalJson(stages as unknown as JsonValue)
  )
    return accept({ definition: current, wrote: false });
  const version = current === null ? 1 : current.version + 1;
  const cites = basis !== null && "statement" in basis ? basis.cites : null;
  const at = state.readAt(...(cites !== null && "document" in cites ? [cites.document] : []));
  const written = inTransaction(state, ctx, (tx) => {
    must(
      append(tx, DEFINITION, {
        progression: key,
        version,
        name,
        follows: canonicalJson(followed),
        stages: canonicalJson(stages as unknown as JsonValue),
        basis: canonicalJson((basis ?? { notStated: true }) as unknown as JsonValue),
        author: ctx.caller,
        made_at: at,
      }),
      "a definition's version",
    );
    tell(tx, at, key, { did: "declared" });
    return accept(true);
  });
  if (!written.ok) return written;
  return accept({ definition: { ...(definition(state, key, version) as Definition), removed: [] }, wrote: true });
}

export async function readProgressionRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<DefinitionRead, "arguments_malformed" | "progression_unknown"> {
  const args = parseReadProgression(given);
  if (!args.ok) return args;
  const found = definitionRow(state, args.value.key, args.value.version);
  return found === null ? refuse("progression_unknown") : accept(definitionShown(state, ctx, found));
}

/** The most progressions one page of their list holds. */
const NAMED_MAX = 200;

/** A page of the progressions declared, by key, each as its latest version has it; of a kind, those that follow it, as
 *  `followed` judges an entity. */
export async function progressionsRun(
  state: CalendarState,
  _ctx: CallContext,
  given: unknown,
): Answer<Page<ProgressionNamed>, "arguments_malformed" | "position_malformed"> {
  const args = parseProgressions(given);
  if (!args.ok) return args;
  const { kind, after, limit } = args.value;
  if (!limitOk(limit) || limit > NAMED_MAX) return refuse("arguments_malformed");
  if (kind !== null && !(ENTITY_KINDS as readonly string[]).includes(kind)) return refuse("arguments_malformed");
  if (after !== null && !isKey(after)) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT d.progression, d.name, d.follows, d.version FROM ${DEFINITION} d WHERE d.version = (SELECT max(o.version) FROM ${DEFINITION} o WHERE o.progression = d.progression) AND d.progression > ${after ?? ""} AND (${kind} IS NULL OR json_array_length(d.follows) = 0 OR ${kind} IN (SELECT value FROM json_each(d.follows))) ORDER BY d.progression LIMIT ${limit + 1}`,
  );
  const items = rows.slice(0, limit).map((row) => ({
    key: text(row.progression) as ProgressionKey,
    name: text(row.name),
    follows: json<string[]>(row.follows),
    version: Number(row.version),
  }));
  return accept({ items, next: rows.length > limit ? (items.at(-1)?.key ?? null) : null });
}

// ---- instances ----

/** What an item placed in a stage reads as: an event's when and status, with what the call is told went from it, or a
 *  document, which has no when of its own here. */
type PlacedItem = {
  readonly id: string;
  readonly when: DateTime | null;
  readonly canceled: boolean;
  readonly putOff: boolean;
  readonly grade: Grade;
  readonly removed: readonly RemovedNote[];
};

/** The strongest connection grade of each document that concerns the entity, as the call may see them. */
function documentGrades(state: CalendarState, ctx: CallContext, entity: EntityId): ReadonlyMap<string, Grade> {
  const strongest = strongestByDocument(state.entities, ctx, entity, PAGE_MAX);
  return new Map(strongest.ok ? strongest.value.documents.map((doc) => [doc.document, doc.strongest.grade]) : []);
}

/** An item as the call may see it, an event by the id it stands under; or `null` for an event or a document it may not
 *  see. An event's when is read only where the call may see the governing attestation, and its grade likewise; and a day
 *  that the passage cited for it was found not to give times nothing, so that nobody is overdue by it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function placedItem(
  state: CalendarState,
  ctx: CallContext,
  item: string,
  grades: () => ReadonlyMap<string, Grade>,
): PlacedItem | null {
  if (eventIdOf(item) !== null) {
    const view = eventListed(state.time, ctx, item as Id<string>);
    if (view === null) return null;
    return {
      id: view.id,
      when: isDayUnfound(state.time, ctx, view) ? null : (dateGiven(view) as DateTime | null),
      canceled: view.status === "canceled",
      putOff: view.putOff,
      grade: eventGrade(view),
      removed: view.removed,
    };
  }
  if (!state.sees(ctx, item)) return null;
  const grade = grades().get(item) ?? { scale: "connection", letter: null };
  return { id: item, when: null, canceled: false, putOff: false, grade, removed: [] };
}

/** The id an item stands under now, the event's or the document's, or `null` where the call may not see it: what may be
 *  placed. */
function seenAs(state: CalendarState, ctx: CallContext, item: string): Id<string> | null {
  if (eventIdOf(item) !== null) return eventListed(state.time, ctx, item as Id<string>)?.id ?? null;
  return state.sees(ctx, item) ? (item as Id<string>) : null;
}

/** Whether an item is an event of which what the call saw was withdrawn. */
export const isWithdrawn = (state: CalendarState, ctx: CallContext, item: string): boolean =>
  eventIdOf(item) !== null && eventWithdrawn(state.time, ctx, item).length > 0;

/** The same id, and that of an event of which what the call saw was withdrawn, which was placed all the same: the stage
 *  isn't called empty for that, and a member can take it out. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const standsAs = (state: CalendarState, ctx: CallContext, item: string): Id<string> | null =>
  seenAs(state, ctx, item) ?? (isWithdrawn(state, ctx, item) ? (item as Id<string>) : null);

/** The event an identifier names by an act's old id made its alias, by the id it stands under; or `null`. An id of an
 *  event's own form is answered by time itself. */
export async function eventByAct(state: CalendarState, ctx: CallContext, named: string): Promise<Id<string> | null> {
  if (eventIdOf(named) !== null) return null;
  const found = await call(state.ops, ctx, eventForAct, { act: named });
  return found.ok && found.value.event !== null ? standsAs(state, ctx, found.value.event) : null;
}

/** Whether a document that excuses the stage's absence is recorded. */
// canon:7t12ha — A skipped stage is a finding only without an exception document
export const excused = (state: CalendarState, progression: string, entity: string, stage: string): boolean =>
  state.rows(
    sql`SELECT 1 AS excused FROM ${DISCHARGE} WHERE progression = ${progression} AND entity = ${entity} AND stage = ${stage} LIMIT 1`,
  ).length > 0;

/** The stages that presuppose the stage, directly or not. */
export function later(stages: readonly Stage[], key: string): readonly string[] {
  const found = new Set<string>();
  let frontier = [key];
  while (frontier.length > 0) {
    const next = stages.filter((s) => s.after.some((a) => frontier.includes(a)) && !found.has(s.key)).map((s) => s.key);
    for (const one of next) found.add(one);
    frontier = next;
  }
  return [...found];
}

/** The local day a dated anchor falls on, in the jurisdiction's zone (the anchor's own where none is held), at day
 *  precision; a band is kept as it is. `null` where the engine cannot read it. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
function localDayOf(state: CalendarState, from: DateTime): DateTime | null {
  if (from.precision === "day" || from.precision === "edtf") return from;
  const span = bounds(from);
  if ("refused" in span || span.earliest === null) return null;
  const zone = zoneGoverned(state) ?? from.zone;
  const day = localDay(span.earliest, zone);
  return typeof day === "string" ? { value: day, precision: "day", zone } : null;
}

/** How a stage's due is counted from its anchor's when: the anchor's local day itself, or an interval after it on the
 *  local calendar, as members' corrections and disputes leave it, counted by `found/civil-time`. */
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
// canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
export function stageDue(state: CalendarState, timing: StageTiming, from: DateTime): Due | null {
  if (timing.due === "before") return localDayOf(state, from);
  const rule =
    timing.unit === "months"
      ? { units: "months", amount: timing.amount, direction: "forward" }
      : {
          units: "days",
          amount: timing.amount,
          count: timing.unit === "business_days" ? "business" : "calendar",
          direction: "forward",
        };
  const jurisdiction = jurisdictionGoverned(state);
  const counted = evaluateRule({ rule, anchor: from, jurisdiction, level: "unknown", factOf: factReader(state) });
  return "due" in counted ? counted.due : null;
}

/** The last candidate of a due, the day by which it is past on every reading. */
export const latestOf = (due: Due): DateTime =>
  "candidates" in due ? (due.candidates[due.candidates.length - 1] ?? (due.candidates[0] as DateTime)) : due;

/** Whether the definition's basis names a norm, one that the call may see, that is not answered in force on the date;
 *  with no resolver, it is undetermined; and what the call is told went of what bears on that, whichever it answers. Of
 *  one it may not see nothing is told, so the stage reads as with no norm. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
export function basisForce(
  state: CalendarState,
  ctx: CallContext,
  basis: DefinitionBasis,
  at: DateTime,
): { readonly undetermined: boolean; readonly removed: readonly RemovedNote[] } {
  if (!("statement" in basis) || !("norm" in basis.cites)) return { undetermined: false, removed: [] };
  const resolver = state.slots.inForce;
  if (resolver === null) return { undetermined: true, removed: [] };
  if (normSeen(state, ctx, basis.cites.norm) === false) return { undetermined: false, removed: [] };
  const read = resolver(ctx, basis.cites.norm, at as never);
  if (!read.ok || read.value === null) return { undetermined: true, removed: [] };
  return { undetermined: read.value.inForce !== "in", removed: read.value.removed };
}

/** One stage's reading and, where overdue, how it was derived. */
type Read = { readonly reading: StageReading; readonly derivation: OverdueDerivation | null };

/** Reads every stage of an instance against the definition: present, not yet due, overdue (on the local day, from the
 *  item's own date), missing while a later stage is present, skipped with its exception document whatever is present, or
 *  without one while a later stage is, owed nothing because every event it follows was canceled, or undetermined with
 *  why, as where it would be empty, or overdue, since what the call saw was withdrawn of an event placed there, in a stage
 *  after it, or in one it follows before what it would then be timed from; each with what the call is told went of the events and the norm that it is read by. */
// canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
// canon:xfekpe — A later stage present and an earlier one absent is a finding
// canon:7t12ha — A skipped stage is a finding only without an exception document
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
// canon:wd6bzt — A time limit on an expected document raises a question, never asserts a violation
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:1c53r8 — Absence is never an event
// canon:tnxf4b — The removal of cited material is never silent
function readStages(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  entity: EntityId,
): { readonly reads: readonly Read[]; readonly items: readonly PlacedItem[] } {
  const placed = new Map<string, PlacedItem[]>();
  const inOrder: PlacedItem[] = [];
  /** By stage, what went of an event or a document placed there that the call is answered no more. */
  const gone = new Map<string, readonly RemovedNote[]>();
  /** By stage, before which of those placed there an event stood of which what the call saw was withdrawn. */
  const withdrawn = new Map<string, number>();
  // Read once for the instance, and only where a document is placed in it.
  let held: ReadonlyMap<string, Grade> | null = null;
  const grades = () => {
    held ??= documentGrades(state, ctx, entity);
    return held;
  };
  for (const row of state.rows(
    sql`SELECT stage, item, made_at FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity} ORDER BY seq`,
  )) {
    const item = placedItem(state, ctx, text(row.item), grades);
    if (item === null) {
      const went = itemRemoved(state, ctx, row);
      if (went.length > 0) gone.set(text(row.stage), [...(gone.get(text(row.stage)) ?? []), ...went]);
      if (!withdrawn.has(text(row.stage)) && isWithdrawn(state, ctx, text(row.item)))
        withdrawn.set(text(row.stage), placed.get(text(row.stage))?.length ?? 0);
      continue;
    }
    const list = placed.get(text(row.stage)) ?? [];
    if (list.some((one) => one.id === item.id)) continue;
    list.push(item);
    inOrder.push(item);
    placed.set(text(row.stage), list);
  }
  const discharges = state.rows(
    sql`SELECT stage, document, unchecked, made_at FROM ${DISCHARGE} WHERE progression = ${def.key} AND entity = ${entity} ORDER BY seq`,
  );
  // The latest exception document of a stage the call may see says at which bound its passage went unchecked, while that
  // was read in the file the document has now.
  const exceptionBound = (stage: string): UncheckedBound | null => {
    const seen = discharges.filter((row) => {
      const cited = json<CitedPassage | string>(row.document);
      return row.stage === stage && state.sees(ctx, typeof cited === "string" ? cited : cited.document);
    });
    const last = seen[seen.length - 1];
    const cited = last === undefined ? null : json<CitedPassage | string>(last.document);
    if (last === undefined || cited === null || typeof cited === "string") return null;
    return state.stands(cited, text(last.made_at) as Instant) ? boundIn(last) : null;
  };
  const now = instantAt(state.nowMs(), "second");
  const reads = def.stages.map((stage): Read => {
    const items = placed.get(stage.key) ?? [];
    const base = {
      stage: stage.key,
      placed: items.map((item) => item.id as Id<string>),
      over: stage.holds !== "any" && items.length > 1,
    };
    const anchors = stage.after.flatMap((key) => placed.get(key) ?? []);
    const read = (
      reading: Omit<StageReading, "stage" | "placed" | "over" | "removed">,
      derivation: OverdueDerivation | null = null,
      ofNorm: readonly RemovedNote[] = [],
    ): Read => {
      const removed = oneEach([
        ...[...items, ...anchors].flatMap((item) => item.removed),
        ...[stage.key, ...stage.after].flatMap((key) => gone.get(key) ?? []),
        ...ofNorm,
      ]);
      return { reading: { ...base, ...reading, removed }, derivation };
    };
    if (items.length > 0) {
      // A present stage and the one it presupposes, both dated, whose dates do not settle their order at their
      // precision: the pair reads "order undetermined", never a finding. An item with no date of its own here (a
      // document) orders nothing, and a pair whose dates settle the order is not judged further.
      // canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
      // canon:w3aqjp — A stage observed out of order is not derived
      const unsettled = items.some(
        (item) =>
          item.when !== null &&
          anchors.some((before) => before.when !== null && order(before.when, item.when) === "undetermined"),
      );
      return unsettled
        ? read({ state: "undetermined", due: null, why: "order_undetermined", level: null })
        : read({ state: "present", due: null, why: null, level: null });
    }
    // One meeting canceled says nothing of another held in the same stage, from which the stage is then timed.
    if (anchors.length > 0 && anchors.every((item) => item.canceled))
      return read({ state: "owes_nothing", due: null, why: null, level: null });
    if (discharges.some((row) => row.stage === stage.key))
      return read({
        state: "skipped_with_exception",
        due: null,
        why: null,
        level: null,
        ...uncheckedAt(exceptionBound(stage.key)),
      });
    if (withdrawn.has(stage.key)) return read({ state: "undetermined", due: null, why: "item_withdrawn", level: null });
    if (later(def.stages, stage.key).some((key) => (placed.get(key) ?? []).length > 0))
      return stage.required === "unless_exception"
        ? read({ state: "skipped_without_exception", due: null, why: null, level: "meaning" })
        : read({ state: "missing", due: null, why: null, level: "meaning" });
    const anchor = anchors.find((item) => item.when !== null);
    /** Whether the stage would be timed from something else than it was before something was withdrawn. */
    const isTimedOtherwise = stage.after.some((key) => {
      const at = withdrawn.get(key);
      if (at === undefined) return false;
      const [own, before] = [placed.get(key) ?? [], stage.after.slice(0, stage.after.indexOf(key))];
      const isBefore = [...before.flatMap((one) => placed.get(one) ?? []), ...own.slice(0, at)];
      return anchor === undefined || !isBefore.includes(anchor);
    });
    if (stage.timing === null || (anchors.length === 0 && !isTimedOtherwise))
      return read({ state: "not_yet_due", due: null, why: null, level: null });
    // A meeting put off did not happen on the day it still holds, so nothing is counted from that day.
    // canon:0sqc31 — Nothing is owed for a meeting that did not happen
    if (anchor === undefined || anchor.when === null) {
      const why = anchors.some((item) => item.putOff) ? "anchor_postponed" : "anchor_undated";
      return read({ state: "undetermined", due: null, why: isTimedOtherwise ? "item_withdrawn" : why, level: null });
    }
    const due = stageDue(state, stage.timing, anchor.when);
    if (due === null) return read({ state: "undetermined", due: null, why: "calendar_undetermined", level: null });
    const last = latestOf(due);
    const passed = overdueOn({ due, at: now, side: "body" });
    if (passed === "not_overdue") return read({ state: "not_yet_due", due: last, why: null, level: null });
    if (passed !== "overdue")
      return read({ state: "undetermined", due: last, why: "calendar_undetermined", level: null });
    const { undetermined, removed } = basisForce(state, ctx, def.basis, last);
    if (undetermined) {
      const why: StageUndetermined = "basis_undetermined";
      return read({ state: "undetermined", due: last, why, level: null }, null, removed);
    }
    if (isTimedOtherwise || later(def.stages, stage.key).some((key) => withdrawn.has(key)))
      return read({ state: "undetermined", due: last, why: "item_withdrawn", level: null }, null, removed);
    return read(
      { state: "overdue", due: last, why: null, level: "meaning" },
      { from: anchor.id as Id<string>, fromWhen: anchor.when, timing: stage.timing, due: last },
      removed,
    );
  });
  return { reads, items: inOrder };
}

/** The decisions recorded on the progression's questions, the latest per stage, each saying whether it is about the
 *  current version. */
// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
// canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
function decisionsOf(state: CalendarState, def: Definition): readonly Decision[] {
  const latest = new Map<string, Decision>();
  for (const row of state.rows(sql`SELECT * FROM ${DECISION} WHERE progression = ${def.key} ORDER BY seq`))
    latest.set(text(row.stage), {
      stage: text(row.stage),
      decision: text(row.decision) as Decision["decision"],
      version: Number(row.version),
      current: Number(row.version) === def.version,
      by: text(row.author) as Actor,
      at: text(row.made_at) as Instant,
      reason: text(row.reason),
    });
  return [...latest.values()].sort((a, b) => (a.stage < b.stage ? -1 : 1));
}

/** The instance a progression and an entity make, read against the current version at the moment asked. */
// canon:52k8h8 — Instance
// canon:ywy608 — An instance inherits the weakest connection grade along its chain
// canon:7weyrg — An instance and each finding read from it name the definition's version
export function instanceOf(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  entity: EntityId,
): {
  readonly instance: Instance;
  readonly overdue: readonly { readonly stage: string; readonly derivation: OverdueDerivation }[];
} {
  const { reads, items } = readStages(state, ctx, def, entity);
  // Of two as weak, `weakerGrade` answers the first given, so the item placed first sets the grade.
  const weakest = items.reduce<PlacedItem | null>(
    (held, item) => (held === null || weakerGrade(held.grade, item.grade) !== held.grade ? item : held),
    null,
  );
  return {
    instance: {
      progression: def.key,
      version: def.version,
      entity,
      stages: reads.map((r) => r.reading),
      grade: weakest?.grade ?? null,
      weakest: (weakest?.id ?? null) as Id<string> | null,
      decisions: decisionsOf(state, def),
    },
    overdue: reads.flatMap((r) =>
      r.derivation === null ? [] : [{ stage: r.reading.stage, derivation: r.derivation }],
    ),
  };
}

/** Whether an item is open to the whole team, or was till what was open of it was withdrawn: either way nobody reads the
 *  stage it stands in overdue. */
// canon:m3nb22 — A count is a disclosure
export const isOpen = (team: TeamTime, item: Id<string>): boolean =>
  eventIdOf(item) === null ? team.document(item) !== null : team.event(item) !== null || team.withdrawn(item);

/** The stages of an instance that no call can read overdue, given time as the whole team may see it: whoever sees more
 *  sees at least what holds the stage, or one after it, or the exception document recorded for it. */
// canon:m3nb22 — A count is a disclosure
export function settledStages(
  state: CalendarState,
  team: TeamTime,
  def: Definition,
  entity: EntityId,
): readonly string[] {
  const open = (item: Id<string>) => isOpen(team, item);
  const held = new Set(
    state
      .rows(
        sql`SELECT stage, item FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity} ORDER BY seq`,
      )
      .filter(({ item }) => open(text(item) as Id<string>))
      .map((row) => text(row.stage)),
  );
  const excused = new Set(
    state
      .rows(sql`SELECT stage FROM ${DISCHARGE} WHERE progression = ${def.key} AND entity = ${entity}`)
      .map((row) => text(row.stage)),
  );
  return def.stages
    .map(({ key }) => key)
    .filter((key) => excused.has(key) || held.has(key) || later(def.stages, key).some((one) => held.has(one)));
}

/** Whether the entity is of a kind the definition follows; a definition that names no kind follows any. */
// canon:1t7tht — An instance is assembled by following one entity
export function followed(state: CalendarState, ctx: CallContext, def: Definition, entity: EntityId): boolean {
  if (def.follows.length === 0) return true;
  const found = entityOf(state.entities, ctx, entity);
  return found.ok && def.follows.includes(found.value.kind);
}

/** Places an event or a document in a stage of the instance following the entity, as the member's act; the same item
 *  placed again is answered, not held twice, and an entity of a kind the definition does not follow is refused as an
 *  argument not of its type. The row keeps the item as it was named, and every read takes an event by the id it stands
 *  under. A stage is full of what the call may see, and never for an item it may not. Its number is
 *  the next after every placing made, those taken out again among them, so that the order placed is never lost. */
// canon:1t7tht — An instance is assembled by following one entity
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export async function placeInStageRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Instance,
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "progression_unknown"
  | "entity_unknown"
  | "stage_unknown"
  | "stage_full"
  | "event_unknown"
  | "passage_unknown"
  | "document_not_in_use"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parsePlace(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  if (!followed(state, ctx, def, entity)) return refuse("arguments_malformed");
  const stage = def.stages.find((s) => s.key === args.value.stage);
  if (stage === undefined) return refuse("stage_unknown");
  const item = idText(args.value.item);
  if (item === null) return refuse("arguments_malformed");
  const event = eventIdOf(item);
  const placed = seenAs(state, ctx, item);
  if (placed === null) return refuse(event !== null ? "event_unknown" : "passage_unknown");
  const outOfUse = event === null ? notInUse(state, ctx, [placed]) : null;
  if (outOfUse !== null) return outOfUse;
  const fence = noHypothesisCited(state.time, [entity, item] as readonly string[] as readonly Id<string>[]);
  if (!fence.ok) return fence;
  const held = state
    .rows(
      sql`SELECT item FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity} AND stage = ${stage.key}`,
    )
    .flatMap((row) => seenAs(state, ctx, text(row.item)) ?? []);
  if (!held.includes(placed)) {
    if (stage.holds !== "any" && held.length > 0) return refuse("stage_full");
    const at = state.now();
    const done = inTransaction(state, ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${PLACEMENT} (seq, progression, entity, stage, item, reason, author, made_at) SELECT coalesce(max(seq), 0) + 1, ${def.key}, ${entity}, ${stage.key}, ${item}, ${reason}, ${ctx.caller}, ${at} FROM (SELECT seq FROM ${PLACEMENT} UNION ALL SELECT seq FROM ${TAKEN_OUT})`,
      );
      tell(tx, at, def.key, { did: "placed", entity, stage: stage.key });
      return accept(true);
    });
    if (!done.ok) return done;
    await arm(state.scheduler);
  }
  return accept(instanceOf(state, ctx, def, entity).instance);
}

/** Records the exception document that makes skipping a stage lawful, and why. */
// canon:6t0d38 — Exception document
// canon:7t12ha — A skipped stage is a finding only without an exception document
export async function dischargeStageRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Instance,
  | "arguments_malformed"
  | "not_a_member"
  | "progression_unknown"
  | "entity_unknown"
  | "stage_unknown"
  | "passage_unknown"
  | "text_malformed"
  | CitationRefused
> {
  const args = parseDischarge(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const document = typeof args.value.document === "string" ? idText(args.value.document) : passage(args.value.document);
  const judged =
    typeof document === "string" ? await mayCite(state, ctx, [], [document]) : await mayCite(state, ctx, [document]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return dischargeStageRun(state, ctx, given);
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  if (!def.stages.some((s) => s.key === args.value.stage)) return refuse("stage_unknown");
  if (document === null) return refuse("arguments_malformed");
  const cited: CitedPassage | string = document;
  const id = typeof cited === "string" ? cited : cited.document;
  if (!state.sees(ctx, id)) return refuse("passage_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const stage = args.value.stage;
  const at = state.readAt(id);
  const done = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${DISCHARGE} (progression, entity, stage, document, unchecked, reason, author, made_at) VALUES (${def.key}, ${entity}, ${stage}, ${canonicalJson(cited as unknown as JsonValue)}, ${heldBound(judged.value.bounds[0] ?? null)}, ${reason}, ${ctx.caller}, ${at})`,
    );
    tell(tx, at, def.key, { did: "discharged", entity, stage });
    return accept(true);
  });
  return done.ok ? accept(instanceOf(state, ctx, def, entity).instance) : done;
}

/** Records a member's decision on the question gathered for a progression and stage, about the version the member
 *  saw, which must be the current one. */
// canon:drcy2j — Derived questions are gathered one per progression and stage
// canon:p7atyb — A decision records the definition's version the member saw, and is refused if that version is not current
export async function decideQuestionRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Decision,
  | "arguments_malformed"
  | "not_a_member"
  | "progression_unknown"
  | "stage_unknown"
  | "version_not_current"
  | "text_malformed"
> {
  const args = parseDecide(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { decision, version } = args.value;
  if (decision !== "dismissed" && decision !== "kept") return refuse("arguments_malformed");
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  if (!def.stages.some((s) => s.key === args.value.stage)) return refuse("stage_unknown");
  if (version !== def.version) return refuse("version_not_current");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const at = state.now();
  const stage = args.value.stage;
  const done = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${DECISION} (progression, stage, version, decision, reason, author, made_at) VALUES (${def.key}, ${stage}, ${version}, ${decision}, ${reason}, ${ctx.caller}, ${at})`,
    );
    return accept(true);
  });
  if (!done.ok) return done;
  return accept({ stage, decision, version, current: true, by: ctx.caller, at, reason });
}

export async function readInstanceRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<Instance, "arguments_malformed" | "progression_unknown" | "entity_unknown"> {
  const args = parseReadInstance(given);
  if (!args.ok) return args;
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  return accept(instanceOf(state, ctx, def, entity).instance);
}

/** A page of the instances the entities given are followed in, by entity and then progression. One in which nothing the
 *  call may see is placed is as one no item was ever placed in. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function instancesForRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Instance>, "arguments_malformed" | "position_malformed"> {
  const args = parseInstancesFor(given);
  if (!args.ok) return args;
  if (!limitOk(args.value.limit) || args.value.over.length > PAGE_MAX) return refuse("arguments_malformed");
  const after = args.value.after;
  if (after !== null && !/^[^|]+\|[a-z0-9-]+$/.test(after)) return refuse("position_malformed");
  const over = canonicalJson([...new Set(args.value.over)]);
  // A position is compared as the pair it names, as the rows are ordered: as one text, an entity would come after one
  // whose id goes on from its own.
  const [fromEntity, fromProgression] = after === null ? [null, null] : after.split("|");
  const followedIn = new Map<string, { entity: EntityId; progression: string; key: string }>();
  for (const row of state.rows(
    sql`SELECT entity, progression, item FROM ${PLACEMENT} WHERE entity IN (SELECT value FROM json_each(${over})) AND (${after} IS NULL OR (entity, progression) > (${fromEntity}, ${fromProgression})) ORDER BY entity, progression`,
  )) {
    const key = `${text(row.entity)}|${text(row.progression)}`;
    if (followedIn.has(key)) continue;
    if (standsAs(state, ctx, text(row.item)) === null) continue;
    followedIn.set(key, { entity: text(row.entity) as EntityId, progression: text(row.progression), key });
  }
  const pairs = [...followedIn.values()];
  const page = pairs.slice(0, args.value.limit);
  const last = page[page.length - 1];
  return accept({
    items: page.flatMap((pair) => {
      const def = definition(state, pair.progression, null);
      return def === null ? [] : [instanceOf(state, ctx, def, pair.entity).instance];
    }),
    next: pairs.length > page.length && last !== undefined ? last.key : null,
  });
}

/** Every instance any placement makes, for the overdue scan. */
export function everyInstance(
  state: CalendarState,
): readonly { readonly progression: string; readonly entity: EntityId }[] {
  return state
    .rows(sql`SELECT DISTINCT progression, entity FROM ${PLACEMENT} ORDER BY progression, entity`)
    .map((row) => ({ progression: text(row.progression), entity: text(row.entity) as EntityId }));
}
