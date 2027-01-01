// The reads of structure as of a date: around an entity, an office's holder, a proceeding's parties and links, a
// person's career, and an organisation's staffing beside its rosters. None reads a member's declared tie, and each read
// cut at the fan-out bound says so.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { AsJson, EntityId, Page, Removed } from "@civicsmith/substrate-entities";
import type { HolderAt, Line, LineKind, ProceedingParties, Staffing, Structure } from "../contract.ts";
import {
  ORGANISATION_KINDS,
  oneOf,
  PROCEEDING_LINKS,
  parseCareerOf,
  parseHolderAt,
  parsePartiesOf,
  parseProceedingLinks,
  parseStaffingAt,
  parseStructureAt,
  STRUCTURE_KINDS,
} from "./declare.ts";
import { bare, entityAt, isTie, lineRow, linesAt, lineView } from "./lines.ts";
import { holderGone, linesGone, linesGoneAt, linksGone, oneEach } from "./notes.ts";
import { aboutField, accept, refuse } from "./outcome.ts";
import { pageLimit } from "./shapes.ts";
import type { OrgState } from "./state.ts";
import { readDate, standsAt, startOf } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most lines a structure read takes before it says it was cut: the exploration's fan-out. */
// canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
export const FANOUT = 1000;

/** The lines given, sorted by how they stand at the date: those that hold, those undetermined with why. */
function sortAt(
  lines: readonly Line[],
  at: AsJson<DateTime>,
): { readonly held: readonly Line[]; readonly undetermined: readonly { readonly line: Line; readonly why: string }[] } {
  const held: Line[] = [];
  const undetermined: { line: Line; why: string }[] = [];
  for (const line of lines) {
    const stands = standsAt(line.valid, at);
    if (stands === "in") held.push(line);
    else if (stands !== "out") undetermined.push({ line, why: stands.undetermined });
  }
  return { held, undetermined };
}

/** The structure around an entity as of a date. */
// canon:2ks885 — The organizations ladder
export async function structureAtRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Structure, "arguments_malformed" | "entity_refused" | "vocabulary_unknown" | "date_malformed"> {
  const args = parseStructureAt(given);
  if (!args.ok) return args;
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_refused");
  const kinds = args.value.kinds ?? STRUCTURE_KINDS;
  if (!kinds.every((kind) => oneOf(STRUCTURE_KINDS, kind))) return refuse("vocabulary_unknown", aboutField("kind"));
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  const read = linesAt(state, ctx, entity.id, kinds as LineKind[], "both", false, FANOUT);
  const sorted = sortAt(read.lines.map(bare), at);
  return accept({
    entity: entity.id,
    at,
    ...sorted,
    truncated: read.more,
    removed: linesGone(state, ctx, entity.id),
  });
}

/** Who held an office on a date, over its `holds` lines alone: the one line that covers the date; or undetermined,
 *  naming every line read, those that cover the date and those that may before the rest, where none covers it, two
 *  cover it, a line may cover it but its validity neither includes nor excludes the date, or the read was cut. Where all
 *  that leaves it open is that lines which began by the date state no end, that is the reason, with those lines whole. */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
// canon:0nexhf — From a name to a holder
// canon:8ghvb1 — Undetermined is a first-class answer
export function holderFor(
  state: OrgState,
  ctx: CallContext,
  office: unknown,
  date: unknown,
): Outcome<HolderAt, "entity_refused" | "date_malformed"> {
  const entity = entityAt(state, ctx, office);
  if (entity === null || entity.kind !== "office") return refuse("entity_refused");
  const at = readDate(state, date);
  if (at === null) return refuse("date_malformed");
  const read = linesAt(state, ctx, entity.id, ["holds"], "to", false, FANOUT);
  const { held, undetermined } = sortAt(read.lines.map(bare), at);
  const covering = [...held, ...undetermined.map((one) => one.line)].map((line) => line.id);
  const named = [...new Set([...covering, ...read.lines.map((line) => line.id)])];
  const [only] = held;
  const removed = holderGone(state, ctx, entity.id, held);
  type Why = Exclude<Extract<HolderAt, { readonly holder: null }>["undetermined"], "end_unstated">;
  const no = (undetermined: Why) => accept({ holder: null, undetermined, lines: named, removed });
  if (read.more) return no("read_truncated");
  if (only !== undefined && held.length === 1 && undetermined.length === 0 && "entity" in only.from)
    return accept({ holder: only.from.entity, line: only, removed });
  if (held.length > 1) return no("lines_overlap");
  // That an end is unstated is the first reason only of a line whose start is stated and lies by the day.
  if (held.length === 0 && undetermined.length > 0 && undetermined.every(({ why }) => why === "end_unstated"))
    return accept({
      holder: null,
      undetermined: "end_unstated",
      begun: undetermined.map(({ line }) => line),
      lines: named,
      removed,
    });
  return no(undetermined.length > 0 ? "line_undetermined" : "no_line_covers");
}

export async function holderAtRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<HolderAt, "arguments_malformed" | "entity_refused" | "date_malformed"> {
  const args = parseHolderAt(given);
  if (!args.ok) return args;
  return holderFor(state, ctx, args.value.office, args.value.at);
}

/** A proceeding's parties on a date, or every party held where no date is given. */
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export function partiesFor(
  state: OrgState,
  ctx: CallContext,
  proceeding: unknown,
  date: unknown,
): Outcome<ProceedingParties, "entity_refused" | "date_malformed"> {
  const entity = entityAt(state, ctx, proceeding);
  if (entity === null || entity.kind !== "proceeding") return refuse("entity_refused");
  const at = date === null ? null : readDate(state, date);
  if (date !== null && at === null) return refuse("date_malformed");
  const read = linesAt(state, ctx, entity.id, ["party_to"], "to", false, FANOUT);
  const lines = read.lines.map(bare);
  const party = (line: Line) => ({
    party: "entity" in line.from ? line.from.entity : (entity.id as EntityId),
    role: line.role,
    line,
  });
  const removed = linesGone(state, ctx, entity.id);
  if (at === null) return accept({ parties: lines.map(party), undetermined: [], truncated: read.more, removed });
  const sorted = sortAt(lines, at);
  return accept({
    parties: sorted.held.map(party),
    undetermined: sorted.undetermined.map(({ line, why }) => ({ party: party(line).party, line, why })),
    truncated: read.more,
    removed,
  });
}

export async function partiesOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<ProceedingParties, "arguments_malformed" | "entity_refused" | "date_malformed"> {
  const args = parsePartiesOf(given);
  if (!args.ok) return args;
  return partiesFor(state, ctx, args.value.proceeding, args.value.at);
}

/** A proceeding's links to other proceedings, each with its kind, direction and line. */
export async function proceedingLinksRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  {
    readonly truncated: boolean;
    readonly links: readonly {
      readonly kind: LineKind;
      readonly direction: "out" | "in";
      readonly other: EntityId;
      readonly line: Line;
    }[];
  } & Removed,
  "arguments_malformed" | "entity_refused"
> {
  const args = parseProceedingLinks(given);
  if (!args.ok) return args;
  const entity = entityAt(state, ctx, args.value.proceeding);
  if (entity === null || entity.kind !== "proceeding") return refuse("entity_refused");
  const read = linesAt(state, ctx, entity.id, PROCEEDING_LINKS, "both", false, FANOUT);
  const links = read.lines.map(bare).map((line) => {
    const out = "entity" in line.from && line.from.entity === entity.id;
    const from = "entity" in line.from ? line.from.entity : entity.id;
    return {
      kind: line.kind,
      direction: out ? ("out" as const) : ("in" as const),
      other: out ? line.to.entity : from,
      line,
    };
  });
  return accept({ truncated: read.more, links, removed: linksGone(state, ctx, entity.id) });
}

/** The kinds a career reads. */
const CAREER_KINDS: readonly LineKind[] = ["holds", "belongs_to", "educated_at", "credentialed_by"];

/** A person's career in the order of its lines' validity, undated ones last, a page at a time. */
// canon:f85s4t — Every fact about a person lives with its one owner
export async function careerOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Line> & Removed, "arguments_malformed" | "entity_refused" | "position_malformed"> {
  const args = parseCareerOf(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const person = entityAt(state, ctx, args.value.person);
  if (person === null || person.kind !== "person") return refuse("entity_refused");
  const after = args.value.after;
  // Ordered by a key of the line itself, its start and then its id, and paged after the last line answered, so a line
  // recorded between pages moves no other. Reading a person's career lines whole is one indexed read of that
  // person's lines, what any order by validity needs.
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  const keyOf = (line: Line): string =>
    `${startOf(line.valid) === null ? "1" : `0${startOf(line.valid)}`}\u0000${line.id}`;
  let from = "";
  if (after !== null) {
    const anchor = lineRow(state, after);
    const seen = anchor === null || isTie(anchor) ? null : lineView(state, ctx, anchor, "no ties");
    if (
      seen === null ||
      !("entity" in seen.from) ||
      seen.from.entity !== person.id ||
      !CAREER_KINDS.includes(seen.kind)
    )
      return refuse("position_malformed");
    from = keyOf(seen);
  }
  const keyed = linesAt(state, ctx, person.id, CAREER_KINDS, "from", false, Number.MAX_SAFE_INTEGER)
    .lines.map(bare)
    .map((line) => ({ line, key: keyOf(line) }))
    .filter((one) => one.key > from)
    .sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  const items = keyed.slice(0, limit).map((one) => one.line);
  const last = items[items.length - 1];
  return accept({
    items,
    next: keyed.length > limit && last !== undefined ? last.id : null,
    removed: after === null ? linesGone(state, ctx, person.id) : [],
  });
}

/** An organisation's staffing as of a date: the `holds` lines to it and to its parts (as `part_of` lines hold then);
 *  among those undetermined, the ones to what may be a part of it, with why that can't be told, where nothing else is;
 *  each roster source's answer beside them with its level, or that the payroll is held as a table and not read. */
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export async function staffingAtRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Staffing, "arguments_malformed" | "entity_refused" | "date_malformed"> {
  const args = parseStaffingAt(given);
  if (!args.ok) return args;
  const organisation = entityAt(state, ctx, args.value.organisation);
  if (organisation === null || !ORGANISATION_KINDS.includes(organisation.kind)) return refuse("entity_refused");
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  // Every line read counts against the fan-out bound, parts and posts alike; past it the read stops and says so.
  // canon:vdchws — Where the documents shown as concerning an office are capped, the truncation is stated
  const units: EntityId[] = [organisation.id];
  // What may be a part, each with why it can't be told.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const mayBe = new Map<EntityId, string>();
  let budget = FANOUT;
  let truncated = false;
  for (let i = 0; i < units.length && !truncated; i += 1) {
    const parts = linesAt(state, ctx, units[i] as EntityId, ["part_of"], "to", false, budget);
    budget -= parts.lines.length;
    truncated ||= parts.more;
    const sorted = sortAt(parts.lines.map(bare), at);
    for (const line of sorted.held)
      if ("entity" in line.from && !units.includes(line.from.entity)) units.push(line.from.entity);
    for (const { line, why } of sorted.undetermined)
      if ("entity" in line.from && !mayBe.has(line.from.entity)) mayBe.set(line.from.entity, why);
  }
  const staff: Line[] = [];
  const undetermined: { line: Line; why: string }[] = [];
  for (const unit of units) {
    if (truncated) break;
    const read = linesAt(state, ctx, unit, ["holds"], "to", false, budget);
    budget -= read.lines.length;
    truncated ||= read.more;
    const sorted = sortAt(read.lines.map(bare), at);
    staff.push(...sorted.held);
    undetermined.push(...sorted.undetermined);
  }
  // A part added to the map as it is walked is reached in its turn.
  for (const [unit, why] of mayBe) {
    if (truncated) break;
    if (units.includes(unit)) continue;
    const read = linesAt(state, ctx, unit, ["holds", "part_of"], "to", false, budget);
    budget -= read.lines.length;
    truncated ||= read.more;
    const sorted = sortAt(read.lines.map(bare), at);
    for (const one of [...sorted.held.map((line) => ({ line, why })), ...sorted.undetermined]) {
      if (one.line.kind === "holds") undetermined.push(one);
      else if ("entity" in one.line.from && !mayBe.has(one.line.from.entity)) mayBe.set(one.line.from.entity, one.why);
    }
  }
  const rosters: Staffing["rosters"][number][] = [];
  const gone: RemovedNote[] = [];
  for (const [source, read] of state.slots.rosters) {
    const answer = read(ctx, { organisation: organisation.id, units, at });
    if (!answer.ok) rosters.push({ source, refused: answer.code as ForeignCode });
    else {
      for (const roster of answer.value.rosters) rosters.push({ source, ...roster });
      gone.push(...answer.value.removed);
    }
  }
  return accept({
    organisation: organisation.id,
    at,
    units,
    staff,
    undetermined,
    rosters,
    rostersRead: state.slots.rosters.size > 0,
    truncated,
    removed: oneEach([...linesGoneAt(state, ctx, units), ...gone]),
  });
}
