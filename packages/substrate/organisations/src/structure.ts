// The reads of structure as of a date: around an entity, an office's holder, a proceeding's parties and links, a
// person's career, an organisation's staffing beside its rosters, and a person as of a date. None reads a member's
// declared tie, and each read cut at the fan-out bound says so.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { AsJson, EntityId, Page } from "@civicsmith/substrate-entities";
import type {
  Binding,
  HolderAt,
  Line,
  LineKind,
  ObligationsUnread,
  PersonAt,
  PersonFact,
  ProceedingParties,
  Staffing,
  Structure,
} from "../contract.ts";
import {
  oneOf,
  PROCEEDING_LINKS,
  parseCareerOf,
  parseHolderAt,
  parsePartiesOf,
  parsePersonAt,
  parseProceedingLinks,
  parseStaffingAt,
  parseStructureAt,
  STRUCTURE_KINDS,
} from "./declare.ts";
import { bare, entityAt, linesAt } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { factsOfPerson } from "./people.ts";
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
  if (!kinds.every((kind) => oneOf(STRUCTURE_KINDS, kind))) return refuse("vocabulary_unknown", { detail: "kind" });
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  const read = linesAt(state, ctx, entity.id, kinds as LineKind[], "both", false, FANOUT);
  const sorted = sortAt(read.lines.map(bare), at);
  return accept({ entity: entity.id, at, ...sorted, truncated: read.more });
}

/** Who held an office on a date, over its `holds` lines alone: the one line that covers the date; or undetermined
 *  where none covers it (a line whose end is not stated never covers a later date), two may overlap, or the read was
 *  cut, naming the lines read. */
// canon:s2den0 — Who held an office on a date is undetermined when no line covers the date or two overlap
// canon:1vfg70 — Only a "holds" line to an office counts when asking who held it
// canon:0nexhf — From a name to a holder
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
  const named = [...held, ...undetermined.map((one) => one.line)].map((line) => line.id);
  const [only] = held;
  if (read.more) return accept({ holder: null, undetermined: "read_truncated", lines: named });
  if (only !== undefined && held.length === 1 && undetermined.length === 0 && "entity" in only.from)
    return accept({ holder: only.from.entity, line: only });
  if (held.length === 0) return accept({ holder: null, undetermined: "no_line_covers", lines: named });
  return accept({ holder: null, undetermined: "lines_overlap", lines: named });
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
  if (at === null) return accept({ parties: lines.map(party), undetermined: [], truncated: read.more });
  const sorted = sortAt(lines, at);
  return accept({
    parties: sorted.held.map(party),
    undetermined: sorted.undetermined.map(({ line, why }) => ({ party: party(line).party, line, why })),
    truncated: read.more,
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
  },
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
  return accept({ truncated: read.more, links });
}

/** The kinds a career reads. */
const CAREER_KINDS: readonly LineKind[] = ["holds", "belongs_to", "educated_at", "credentialed_by"];

/** A person's career in the order of its lines' validity, undated ones last, a page at a time. */
// canon:f85s4t — Every fact about a person lives with its one owner
export async function careerOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Line>, "arguments_malformed" | "entity_refused" | "position_malformed"> {
  const args = parseCareerOf(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const person = entityAt(state, ctx, args.value.person);
  if (person === null || person.kind !== "person") return refuse("entity_refused");
  const after = args.value.after;
  if (after !== null && !/^\d+$/.test(after)) return refuse("position_malformed");
  const lines = linesAt(state, ctx, person.id, CAREER_KINDS, "from", false, Number.MAX_SAFE_INTEGER).lines.map(bare);
  const keyed = lines.map((line, i) => ({ line, start: startOf(line.valid), i }));
  keyed.sort((x, y) =>
    x.start === null && y.start === null
      ? x.i - y.i
      : x.start === null
        ? 1
        : y.start === null
          ? -1
          : x.start < y.start
            ? -1
            : x.start > y.start
              ? 1
              : x.i - y.i,
  );
  const from = after === null ? 0 : Number(after);
  const items = keyed.slice(from, from + limit).map((one) => one.line);
  return accept({ items, next: from + limit < keyed.length ? String(from + limit) : null });
}

/** An organisation's staffing as of a date: the `holds` lines to it and to its parts (as `part_of` lines hold then),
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
  if (organisation === null) return refuse("entity_refused");
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  const units: EntityId[] = [organisation.id];
  let truncated = false;
  for (let i = 0; i < units.length && units.length <= FANOUT; i += 1) {
    const unit = units[i] as EntityId;
    const parts = linesAt(state, ctx, unit, ["part_of"], "to", false, FANOUT);
    truncated ||= parts.more;
    for (const line of sortAt(parts.lines.map(bare), at).held)
      if ("entity" in line.from && !units.includes(line.from.entity)) units.push(line.from.entity);
  }
  const staff: Line[] = [];
  const undetermined: { line: Line; why: string }[] = [];
  for (const unit of units) {
    const read = linesAt(state, ctx, unit, ["holds"], "to", false, FANOUT);
    truncated ||= read.more;
    const sorted = sortAt(read.lines.map(bare), at);
    staff.push(...sorted.held);
    undetermined.push(...sorted.undetermined);
  }
  const rosters: Staffing["rosters"][number][] = [];
  for (const [source, read] of state.slots.rosters) {
    const answer = read(ctx, { organisation: organisation.id, units, at });
    if (!answer.ok) rosters.push({ source, refused: answer.code as ForeignCode });
    else for (const roster of answer.value) rosters.push({ source, ...roster });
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
  });
}

/** The kinds a person as of a date reads: posts and memberships. */
const POSTS: readonly LineKind[] = ["holds", "belongs_to"];

/** A person as of a date: the posts and memberships that hold then, the person facts valid then (a birth or death on
 *  or before it), and what binds them then as obligations read it, or undetermined with why. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
// canon:f85s4t — Every fact about a person lives with its one owner
export async function personAtRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<PersonAt, "arguments_malformed" | "entity_refused" | "date_malformed"> {
  const args = parsePersonAt(given);
  if (!args.ok) return args;
  const person = entityAt(state, ctx, args.value.person);
  if (person === null || person.kind !== "person") return refuse("entity_refused");
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  const lines = sortAt(linesAt(state, ctx, person.id, POSTS, "from", false, FANOUT).lines.map(bare), at).held;
  const facts = factsOfPerson(state, ctx, person.id).filter((fact) => factValidAt(fact, at));
  const reader = state.slots.bindings;
  let bound: readonly Binding[] | { readonly undetermined: ForeignCode | ObligationsUnread };
  if (reader === null) bound = { undetermined: "obligations_unread" };
  else {
    const read = reader(ctx, person.id, at);
    bound = read.ok ? read.value : { undetermined: read.code as ForeignCode };
  }
  return accept({ person: person.id, at, lines, facts, bound });
}

/** Whether a person fact holds at a date: a birth or a death that began before the date's own span ends; any other
 *  not out at it. */
function factValidAt(fact: PersonFact, at: AsJson<DateTime>): boolean {
  if (fact.withdrawn !== null) return false;
  if (fact.kind === "birth" || fact.kind === "death") {
    const happened = startOf(fact.valid);
    const span = bounds(at as DateTime);
    return happened !== null && !("refused" in span) && span.latest !== null && happened < span.latest;
  }
  return standsAt(fact.valid, at) !== "out";
}
