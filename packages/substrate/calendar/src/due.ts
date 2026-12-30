// Due dates: counted by `found/civil-time` on the governing calendar from what they are counted from, with each local
// fact's confirmation read from calendar's own record, and derived on every read, never stored. And the reads over the
// live deadlines their owners register: the local facts due for confirmation, and the rules due for re-reading.
import {
  bounds,
  type DueAnswer,
  due,
  type Jurisdiction,
  type Lead,
  type LevelGiven,
  localDay,
  type Office,
  officeLevels,
  setBy,
  type TimeRule,
  type Undetermined,
  type When,
} from "@civicsmith/found-civil-time";
import { rereadDue } from "@civicsmith/found-jurisdictions";
import type { RelationshipId } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
} from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type CitedPassage, type EntityId, type Page } from "@civicsmith/substrate-entities";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import { DEPTH_DEFAULT, walk } from "@civicsmith/substrate-traverse";
import type {
  DeadlinesRead,
  DueAsk,
  DueDate,
  LiveDeadline,
  LocalFact,
  LocalFactPath,
  OfficeRead,
  OwnDaysAsk,
  RuleDue,
  Venue,
} from "../contract.ts";
import { entityHeld, limitOk } from "./acts.ts";
import { readDate } from "./dates.ts";
import { parsePageArgs, parseProposeDeadline } from "./declare.ts";
import {
  factIn,
  factReader,
  givenBy,
  jurisdictionGoverned,
  localFactOf,
  localToday,
  partsOf,
  pathOf,
  yearDueOn,
  zoneGoverned,
} from "./local-facts.ts";
import { accept, refuse } from "./outcome.ts";
import { asJson, isObject, keysAre, memberText, NAME_MAX, passage } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { eventIdOf } from "./time.ts";

type Loose = { readonly [key: string]: unknown };

/** The rule of that key in the jurisdiction's deadlines, or `null`. */
function ruleOf(state: CalendarState, key: string): Loose | null {
  const deadlines = state.jurisdiction().view.deadlines;
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((d) => isObject(d) && d.rule === key);
  return isObject(rule) ? rule : null;
}

/** The office to read in an office's place, and the profile's entry that one was made from. */
const readAs = (state: CalendarState, ctx: CallContext, office: Id<string>): OfficeRead =>
  state.slots.offices?.(ctx, office as EntityId) ?? { office: office as EntityId, rule: null };

/** The profiles' entry that the office was made from, or `null` where it was made from none that they hold, or from one
 *  they give in several ways. Its name tells nothing: every city has a clerk and a finance department. That of a body it
 *  is part of isn't taken for its own: a body may be part of one at another level. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
function entryOf(state: CalendarState, ctx: CallContext, office: Id<string>): Loose | null {
  const { rule } = readAs(state, ctx, office);
  const parties = state.jurisdiction().view.counterparties;
  const [entry, ...others] = (Array.isArray(parties) ? parties : [])
    .filter(isObject)
    .filter((one) => rule?.entry === `counterparties/${one.role}/${one.body}` && givenBy(one, rule.profile));
  return entry === undefined || others.length > 0 ? null : entry;
}

/** The one level that every value given says, or `unknown`. */
function levelOf(said: readonly unknown[]): LevelGiven {
  const [one, ...others] = [...new Set(said)];
  return (others.length === 0 && officeLevels.find((level) => level === one)) || "unknown";
}

/** The level of the offices that a kind's venue takes from, where it is for those of one level. */
function venueLevel(state: CalendarState, { venue }: Venue): LevelGiven {
  const kinds = state.jurisdiction().view.action_kinds;
  const kind = (Array.isArray(kinds) ? kinds : []).find((one) => isObject(one) && one.kind === venue);
  const bodies = isObject(kind) && isObject(kind.venue) ? kind.venue.bodies : null;
  return Array.isArray(bodies) ? levelOf(bodies) : "unknown";
}

/** What the active profiles hold of the venue of the action kind named: the venue, only its kind, or neither. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
function venueHeld(state: CalendarState, { venue }: Venue): "venue" | "kind" | "none" {
  const kinds = state.jurisdiction().view.action_kinds;
  const kind = (Array.isArray(kinds) ? kinds : []).find((one) => isObject(one) && one.kind === venue);
  if (!isObject(kind)) return "none";
  return isObject(kind.venue) ? "venue" : "kind";
}

/** The entry of the office whose calendar governs, as of the instant the date counted from begins: the office's own,
 *  where the profiles have one; else that of the nearest office above it that has one on that date, by the governing
 *  lines read through traverse; `undetermined` where two such offices are equally near; `null` where there is none, the
 *  jurisdiction's own calendar then governing. And the lines by which these were found, those of the first way to each.
 *  It goes up level by level, from a part to what it is part of alone: one walk of every level goes down a line too, and
 *  so would come by the body above to an office beside this one. */
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
export function governingOffice(
  state: CalendarState,
  ctx: CallContext,
  office: EntityId,
  at: Instant,
): ({ readonly entry: Loose | null } | { readonly undetermined: readonly Office[] }) & {
  readonly lines: readonly RelationshipId[];
} {
  const own = entryOf(state, ctx, office);
  const kinds = state.slots.lines;
  if (own !== null || kinds === null || kinds.length === 0) return { entry: own, lines: [] };
  const from = readAs(state, ctx, office).office as Id<string>;
  /** Each body reached, with the lines by which it was first. */
  const ways = new Map<Id<string>, readonly RelationshipId[]>([[from, []]]);
  let level: readonly Id<string>[] = [from];
  for (let depth = 0; depth < DEPTH_DEFAULT && level.length > 0; depth++) {
    const above: Id<string>[] = [];
    for (const node of level) {
      const walked = walk(state.traverse, ctx, { from: node, to: null, kinds, at, depth: 1 });
      if (!walked.ok) return { entry: null, lines: [] };
      for (const hop of walked.value.paths.flatMap(({ hops }) => hops)) {
        if (!hop.forward || ways.has(hop.reaches)) continue;
        ways.set(hop.reaches, [...(ways.get(node) ?? []), hop.id]);
        above.push(hop.reaches);
      }
    }
    const nearest = new Map<string, { readonly entry: Loose; readonly lines: readonly RelationshipId[] }>();
    for (const body of above) {
      const entry = entryOf(state, ctx, body);
      const key = entry === null ? null : canonicalJson([entry.role, entry.body] as JsonValue);
      if (entry !== null && key !== null && !nearest.has(key)) nearest.set(key, { entry, lines: ways.get(body) ?? [] });
    }
    const [only, ...others] = nearest.values();
    if (only !== undefined && others.length === 0) return only;
    if (only !== undefined) {
      const entries = [only, ...others].map(({ entry }) => entry);
      const areRolesApart = new Set(entries.map(({ role }) => role)).size === entries.length;
      return {
        undetermined: entries.map(({ role, body }) => (areRolesApart ? String(role) : `${role}, ${body}`)),
        lines: [...new Set([only, ...others].flatMap(({ lines }) => lines))],
      };
    }
    level = above;
  }
  return { entry: null, lines: [] };
}

/** The jurisdiction with no other body's facts under the role of the office given, since the count finds an office's
 *  hours, zone and closures by its role alone. A closure names the roles of its own profile. */
function onlyOf(jurisdiction: Jurisdiction, { role, body, ...entry }: Loose): Jurisdiction {
  const view = jurisdiction.view as unknown as Loose;
  const list = (held: unknown): readonly unknown[] => (Array.isArray(held) ? held : []);
  const giversOf = (held: Loose) => list(held.bases).map((basis) => (isObject(basis) ? basis.profile : null));
  const givers = new Set(giversOf(entry));
  const isAnothers = (held: unknown): boolean =>
    isObject(held) && list(held.offices).includes(role) && !giversOf(held).some((giver) => givers.has(giver));
  const only = {
    ...view,
    counterparties: list(view.counterparties).filter((c) => !isObject(c) || c.role !== role || c.body === body),
    holidays: list(view.holidays).filter((held) => !isAnothers(held)),
  };
  return { ...jurisdiction, view: only as unknown as Jurisdiction["view"] };
}

/** The first instant a date counted from covers, or the present where it has no earliest. */
function instantOf(state: CalendarState, when: When): Instant {
  const span = bounds(when);
  return "refused" in span || span.earliest === null ? state.now() : instantAt(Date.parse(span.earliest), "second");
}

/** An answer undetermined because the office whose calendar governs is not settled on the date counted. */
const officeUndetermined = (offices: readonly Office[], anchor: When, asked: Parameters<typeof setBy>[0]): DueAnswer =>
  ({
    undetermined: true,
    code: "due_undetermined",
    why: {
      code: "office_cannot_read",
      fills: {
        year: (typeof anchor === "string" ? anchor : anchor.value).slice(0, 4),
        offices: offices.map((one) => (typeof one === "string" ? one : one.venue)).join("; "),
      },
    },
    ...setBy(asked),
  }) as DueAnswer;

/** The role by which the profiles name the office whose calendar governs for the entity given, and the jurisdiction as
 *  it counts for that office alone; the offices where two govern alike. */
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
function countedAt(
  state: CalendarState,
  ctx: CallContext,
  entity: EntityId,
  from: When,
):
  | "entity_unknown"
  | { readonly undetermined: readonly Office[] }
  | { readonly office: Office | null; readonly jurisdiction: Jurisdiction } {
  if (entityHeld(state, ctx, entity) === null) return "entity_unknown";
  const governing = governingOffice(state, ctx, entity, instantOf(state, from));
  if ("undetermined" in governing) return governing;
  const { entry } = governing;
  const jurisdiction = jurisdictionGoverned(state);
  if (entry === null) return { office: null, jurisdiction };
  return { office: String(entry.role), jurisdiction: onlyOf(jurisdiction, entry) };
}

/** An answer undetermined because the date counted from is not held. */
const anchorUndetermined = (basis: "rule" | "dependency"): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_open_end", fills: {} },
    ...setBy({ basis }),
  }) as DueAnswer;

/** Undetermined, since the event counted from was put off: it did not happen on the day it still holds. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
const anchorPostponed = (basis: "rule" | "dependency"): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_postponed", fills: {} },
    ...setBy({ basis }),
  }) as DueAnswer;

/** The event a due date is counted from, as the call may see it: its when; or the answer its status settles by itself,
 *  where it was canceled or put off, or its having no date; or a refusal. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function eventWhen(
  state: CalendarState,
  ctx: CallContext,
  event: EventId,
  basis: "rule" | "dependency",
): { readonly when: When } | { readonly settled: DueDate } | "event_unknown" | "when_stale" {
  const read = eventOf(state.time, ctx, event);
  if (!read.ok) return read.code === "arguments_malformed" ? "event_unknown" : read.code;
  const view = read.value;
  if (view.status === "canceled") return { settled: { nothingOwed: "event_canceled", ...setBy({ basis }) } };
  if (view.putOff) return { settled: anchorPostponed(basis) };
  if (view.when === null) return { settled: anchorUndetermined(basis) };
  return { when: view.when as When };
}

/** Counts a due date from what it is asked from, on the governing calendar, with the calendar facts' confirmation
 *  read from calendar's own record. */
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:vv62cy — A missed dependency date is a dated fact about sequence, never a violation unless a rule also applies
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:9nx9n3 — An office's own rule on when a request is received doesn't move the law's date: both days are shown, the earlier first
export function dueDateRun(
  state: CalendarState,
  ctx: CallContext,
  ask: DueAsk | OwnDaysAsk,
  seen: ((path: LocalFactPath) => void) | null = null,
): Outcome<DueDate, "rule_unknown" | "event_unknown" | "entity_unknown" | "venue_unknown" | "when_stale"> {
  if (ask.basis === "window") return accept(due(ask));
  const factOf = factReader(state, seen);
  // One's own number of days has a passage too, and is counted.
  if ("after" in ask) {
    const { cites, office: entity, ...asked } = ask;
    const at =
      entity === null
        ? { office: null, jurisdiction: jurisdictionGoverned(state) }
        : countedAt(state, ctx, entity, ask.from);
    if (at === "entity_unknown") return refuse(at);
    if ("undetermined" in at) return accept(officeUndetermined(at.undetermined, ask.from, ask));
    return accept(due({ ...asked, ...at, citation: cites as unknown as JsonValue, factOf }));
  }
  // A day stated is counted from nothing, so no rule, calendar or event is read for it.
  if ("cites" in ask) {
    const citation = ask.cites as unknown as JsonValue;
    if (ask.basis === "rule")
      return accept(due({ basis: "rule", statedBy: ask.statedBy, date: ask.anchor.at, citation }));
    const { basis, date } = ask;
    return accept(
      due("statedBy" in ask ? { basis, statedBy: ask.statedBy, date, citation } : { basis, date, citation }),
    );
  }
  let jurisdiction = jurisdictionGoverned(state);
  if (ask.basis === "rule") {
    const rule = ruleOf(state, ask.rule);
    if (rule === null) return refuse("rule_unknown");
    let anchor: When | Undetermined;
    if ("event" in ask.anchor) {
      const held = eventWhen(state, ctx, ask.anchor.event, "rule");
      if (typeof held === "string") return refuse(held);
      if ("settled" in held) return accept(held.settled);
      anchor = held.when;
    } else anchor = ask.anchor.at;
    let office: Office | null = null;
    let level: LevelGiven = "unknown";
    if (ask.office !== null && typeof ask.office === "object") {
      const held = venueHeld(state, ask.office);
      if (held === "none") return refuse("venue_unknown");
      office = { venue: ask.office.venue };
      level = venueLevel(state, office);
      if (held === "kind") return accept(officeUndetermined([office], anchor, ask));
    } else if (ask.office !== null) {
      const at = countedAt(state, ctx, ask.office, anchor);
      if (at === "entity_unknown") return refuse(at);
      if ("undetermined" in at) return accept(officeUndetermined(at.undetermined, anchor, ask));
      ({ office, jurisdiction } = at);
      level = levelOf([entryOf(state, ctx, ask.office)?.level]);
    }
    return accept(due({ basis: "rule", rule: rule as TimeRule, anchor, jurisdiction, level, office, factOf }));
  }
  const held = eventWhen(state, ctx, ask.precedes, "dependency");
  if (typeof held === "string") return refuse(held);
  if ("settled" in held) return accept(held.settled);
  return accept(due({ basis: "dependency", precedes: held.when, lead: ask.lead, why: ask.why, jurisdiction, factOf }));
}

/** By which lines the office's calendar is found for a due date as the call would count it, as `governingOffice` finds
 *  it: none where the date is counted at no office, or can't be. */
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
export function governingLinesRun(
  state: CalendarState,
  ctx: CallContext,
  ask: DueAsk | OwnDaysAsk,
): readonly RelationshipId[] {
  if (!("after" in ask || "rule" in ask)) return [];
  const { office } = ask;
  if (office === null || typeof office === "object" || entityHeld(state, ctx, office) === null) return [];
  let from: When;
  if ("after" in ask) from = ask.from;
  else if (ruleOf(state, ask.rule) === null) return [];
  else if ("event" in ask.anchor) {
    const held = eventWhen(state, ctx, ask.anchor.event, "rule");
    if (typeof held === "string" || "settled" in held) return [];
    from = held.when;
  } else from = ask.anchor.at;
  return governingOffice(state, ctx, office, instantOf(state, from)).lines;
}

/** A date counted from, from outside: a date-time or an instant. */
function whenOf(state: CalendarState, value: unknown): When | null {
  return readDate(value, zoneGoverned(state));
}

/** A lead from outside: calendar days, or an amount counted as a rule counts. */
function leadOf(value: unknown): Lead | null {
  if (typeof value === "number") return Number.isInteger(value) && value >= 0 ? value : null;
  if (!isObject(value) || !keysAre(value, ["amount"], ["count", "units", "roll", "closures"])) return null;
  const json = asJson(value);
  return json === undefined || typeof value.amount !== "number" ? null : (json as unknown as Lead);
}

/** The office a rule is counted at, from outside: an entity's id, a venue, or `null`; `undefined` where it is none. */
function officeAsked(value: unknown): EntityId | Venue | null | undefined {
  if (value === null || typeof value === "string") return value as EntityId | null;
  if (!isObject(value) || !keysAre(value, ["venue"])) return undefined;
  const venue = memberText(value.venue, NAME_MAX);
  return venue === null ? undefined : { venue };
}

/** What a due date is counted from, from outside, or the code it is refused with. */
export function dueAskOf(
  state: CalendarState,
  ctx: CallContext,
  value: unknown,
): DueAsk | "arguments_malformed" | "date_malformed" {
  if (!isObject(value)) return "arguments_malformed";
  if (value.basis === "rule" && keysAre(value, ["basis", "rule", "anchor", "office"])) {
    const anchor = value.anchor;
    if (typeof value.rule !== "string" || !isObject(anchor)) return "arguments_malformed";
    const office = officeAsked(value.office);
    if (office === undefined) return "arguments_malformed";
    if (keysAre(anchor, ["event"])) {
      const event = eventIdOf(anchor.event);
      return event === null ? "arguments_malformed" : { basis: "rule", rule: value.rule, anchor: { event }, office };
    }
    if (!keysAre(anchor, ["at"])) return "arguments_malformed";
    const at = whenOf(state, anchor.at);
    return at === null ? "date_malformed" : { basis: "rule", rule: value.rule, anchor: { at }, office };
  }
  if (value.basis === "rule" && keysAre(value, ["basis", "statedBy", "anchor", "cites"])) {
    const cites = passage(value.cites) as CitedPassage | null;
    const { statedBy, anchor } = value;
    if (statedBy !== "law" || !isObject(anchor) || !keysAre(anchor, ["at"]) || cites === null)
      return "arguments_malformed";
    const at = whenOf(state, anchor.at);
    return at === null ? "date_malformed" : { basis: "rule", statedBy, anchor: { at }, cites };
  }
  if (value.basis === "commitment" && keysAre(value, ["basis", "date", "cites"], ["statedBy"])) {
    const cites = passage(value.cites) as CitedPassage | null;
    const { basis, statedBy } = value;
    const another = statedBy === "report" || statedBy === "contract";
    if (cites === null || ("statedBy" in value && !another)) return "arguments_malformed";
    const date = whenOf(state, value.date);
    if (date === null) return "date_malformed";
    return another ? { basis, statedBy, date, cites } : { basis, date, cites };
  }
  if (value.basis === "window" && keysAre(value, ["basis", "date"])) {
    const date = whenOf(state, value.date);
    return date === null ? "date_malformed" : { basis: "window", date };
  }
  if (value.basis === "dependency" && keysAre(value, ["basis", "precedes", "lead", "why"])) {
    const precedes = eventIdOf(value.precedes);
    const lead = leadOf(value.lead);
    const why = memberText(value.why);
    return precedes === null || lead === null || why === null
      ? "arguments_malformed"
      : { basis: "dependency", precedes, lead, why };
  }
  return "arguments_malformed";
}

/** What the call is told went from the event that a due date is counted from, or that a lead comes before. */
// canon:tnxf4b — The removal of cited material is never silent
export function eventGone(state: CalendarState, ctx: CallContext, ask: DueAsk): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const event = "precedes" in ask ? ask.precedes : "anchor" in ask && "event" in ask.anchor ? ask.anchor.event : null;
  const read = event === null ? null : eventOf(state.time, ctx, event);
  return read?.ok === true ? read.value.removed : [];
}

/** The due date as a look: proposed from what it is asked from, with what went from its event, written nowhere. */
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
export async function proposeDeadlineRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    JsonValue,
    | "arguments_malformed"
    | "rule_unknown"
    | "event_unknown"
    | "entity_unknown"
    | "venue_unknown"
    | "date_malformed"
    | "when_stale",
    OffendingItems
  >
> {
  const args = parseProposeDeadline(given);
  if (!args.ok) return args;
  const ask = dueAskOf(state, ctx, args.value.ask);
  if (typeof ask === "string") return refuse(ask);
  const answer = dueDateRun(state, ctx, ask);
  if (!answer.ok) return answer;
  return accept(JSON.parse(JSON.stringify({ ...answer.value, removed: eventGone(state, ctx, ask) })) as JsonValue);
}

// ---- reads over the live deadlines ----

/** Every live deadline the registered sources answer, and what the read read them from. */
function liveDeadlines(
  state: CalendarState,
  ctx: CallContext,
): { readonly deadlines: readonly LiveDeadline[]; readonly read: DeadlinesRead } {
  const deadlines: LiveDeadline[] = [];
  const refused: { source: string; code: ForeignCode }[] = [];
  for (const [source, read] of state.slots.deadlines) {
    const answered = read(ctx);
    if (answered.ok) deadlines.push(...answered.value);
    else refused.push({ source, code: answered.code });
  }
  return { deadlines, read: { sources: state.slots.deadlines.size, refused } };
}

/** A page of items ordered by their key, after the position given. */
function pageOf<T>(items: readonly T[], keyOf: (item: T) => string, after: string | null, limit: number): Page<T> {
  const ordered = [...items].sort((a, b) => (keyOf(a) < keyOf(b) ? -1 : keyOf(a) > keyOf(b) ? 1 : 0));
  const rest = after === null ? ordered : ordered.filter((item) => keyOf(item) > after);
  const page = rest.slice(0, limit);
  const last = page[page.length - 1];
  return { items: page, next: rest.length > page.length && last !== undefined ? keyOf(last) : null };
}

/** The local facts the live deadlines are counted on that are due for confirmation: every holiday entry a count reads,
 *  from 1 November the same calendar's entry for the coming year, and the zone the jurisdiction counts in, whose
 *  confirmation lapsed or was never made, or which is disputed. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
export async function factsDueRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    Page<LocalFact> & { readonly read: DeadlinesRead },
    "arguments_malformed" | "position_malformed",
    OffendingItems
  >
> {
  const args = parsePageArgs(given);
  if (!args.ok) return args;
  if (!limitOk(args.value.limit)) return refuse("arguments_malformed");
  if (args.value.after !== null && partsOf(args.value.after) === null) return refuse("position_malformed");
  const { deadlines, read } = liveDeadlines(state, ctx);
  const paths = new Set<LocalFactPath>();
  const view = state.jurisdiction().view as unknown as Loose;
  const zone = isObject(view.time_zone) ? view.time_zone : null;
  for (const deadline of deadlines) {
    // A day stated is counted on no fact; so many days after another are.
    if (("cites" in deadline.ask && !("after" in deadline.ask)) || deadline.ask.basis === "window") continue;
    dueDateRun(state, ctx, deadline.ask, (path) => paths.add(path));
    if (zone !== null && typeof zone.profile === "string") paths.add(`${zone.profile}/time_zone` as LocalFactPath);
  }
  // A calendar a live deadline is counted on is due for this year and, from 1 November, the coming year, whether or
  // not a count reaches into them yet; a year not yet due is not listed unless disputed. Without a local day neither
  // is known, so only the years a count reads are listed, none of which can be confirmed without a zone.
  const today = localToday(state);
  if (today !== null) {
    const year = Number(today.slice(0, 4));
    for (const path of [...paths]) {
      const parts = partsOf(path);
      if (parts?.fact === "holidays") for (const y of [year, year + 1]) paths.add(pathOf({ ...parts, year: y }));
    }
  }
  const facts = [...paths].flatMap((path) => {
    const parts = partsOf(path);
    if (parts === null || factIn(view, parts) === null) return [];
    const fact = localFactOf(state, path, parts);
    if (fact.status === "disputed") return [fact];
    if (fact.status !== "unconfirmed") return [];
    return parts.fact === "holidays" && today !== null && !yearDueOn(parts.year, today) ? [] : [fact];
  });
  return accept({ ...pageOf(facts, (fact) => fact.path, args.value.after, args.value.limit), read });
}

/** The time rules due for re-reading that live deadlines rest on, with the deadlines resting on each, for an
 *  administrator. A rule due for re-reading still applies. */
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export async function rulesDueRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    Page<RuleDue> & { readonly read: DeadlinesRead },
    "arguments_malformed" | "not_an_administrator" | "position_malformed",
    OffendingItems
  >
> {
  const args = parsePageArgs(given);
  if (!args.ok) return args;
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  if (!limitOk(args.value.limit)) return refuse("arguments_malformed");
  if (args.value.after !== null && args.value.after.length === 0) return refuse("position_malformed");
  const { deadlines, read } = liveDeadlines(state, ctx);
  const day = localDay(instantAt(state.nowMs(), "second"), zoneGoverned(state) ?? "UTC");
  if (typeof day !== "string") throw new TypeError("calendar: the jurisdiction's zone gives no local day");
  const today = day;
  const byRule = new Map<string, { dueSince: string | null; deadlines: string[] }>();
  for (const deadline of deadlines) {
    if (!("rule" in deadline.ask)) continue;
    const rule = ruleOf(state, deadline.ask.rule);
    if (rule === null) continue;
    const reread = rereadDue(rule as unknown as Parameters<typeof rereadDue>[0]);
    // A rule with no dated reading of its source has been due since no day the record holds.
    if (reread.due === "none" || (reread.due === "on" && reread.date > today)) continue;
    const since = reread.due === "on" ? reread.date : null;
    const held = byRule.get(deadline.ask.rule) ?? { dueSince: since, deadlines: [] };
    held.deadlines.push(deadline.deadline);
    byRule.set(deadline.ask.rule, held);
  }
  const rules: RuleDue[] = [...byRule].map(([rule, held]) => ({
    rule,
    dueSince: held.dueSince,
    deadlines: [...new Set(held.deadlines)].sort(),
  }));
  return accept({ ...pageOf(rules, (rule) => rule.rule, args.value.after, args.value.limit), read });
}
