// Interest checks: data-defined conditions over the lines, events and money facts the record already holds, run by the
// machine on its own within its budget, fetching nothing; their results held apart and reaching members only as
// "Noticed", only from a version whose gate is recorded, never from members' declared ties or source links.
import { bounds, compare, type DateTime, type When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import { type Entity, type EntityId, entitiesListed, type Page } from "@civicsmith/substrate-entities";
import { factOf, factsOfParty, type MoneyKind } from "@civicsmith/substrate-money";
import { EVENTS_CONCERNING_MAX, type Event, eventOf, eventsConcerning, type Role } from "@civicsmith/substrate-time";
import type {
  CheckCondition,
  CheckCut,
  CheckEnd,
  CheckId,
  CheckNoticed,
  InterestCheck,
  LineKind,
} from "../contract.ts";
import { administers, hypothesisIn, inTransaction, isMember, joined, seesProject } from "./acts.ts";
import {
  CHECK_ID,
  LINE_KINDS,
  oneOf,
  parseCheckGate,
  parseCheckResults,
  parseDefineCheck,
  parseNothing,
  parseSwitchCheck,
  SECTORS,
} from "./declare.ts";
import { standingLine } from "./line-acts.ts";
import { entityAt, linesAt } from "./lines.ts";
import { sectorOf } from "./offices.ts";
import { accept, must, refuse } from "./outcome.ts";
import { periodic, runPass } from "./passes.ts";
import { isObject, json, keysAre, memberText, NAME_MAX, pageLimit, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import {
  CHECK_COUNT,
  CHECK_CUT,
  CHECK_GATE,
  CHECK_RESULT,
  CHECK_SWITCH,
  CHECK_VERSION,
  IDENTITY_CLAIM,
  LINE,
  PERSON_FACTS,
} from "./tables.ts";
import { whenOf } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The kinds a check hops through, at most two hops. */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
const HOP_KINDS: readonly LineKind[] = ["related_to", "associate_of"];

/** Time's roles and money's kinds, as their contracts' types close them: keyed by every member of the type, so a value
 *  added there fails to compile here until it is added, never refused as unknown. */
const ROLE_KEYS: Readonly<Record<Role, true>> = {
  actor: true,
  organizer: true,
  mover: true,
  seconder: true,
  voted: true,
  present: true,
  speaker: true,
  sender: true,
  recipient: true,
  copied: true,
  signatory: true,
  decider: true,
  author: true,
  implementer: true,
  party: true,
  subject: true,
};
const ROLES = Object.keys(ROLE_KEYS) as readonly Role[];

const MONEY_KIND_KEYS: Readonly<Record<MoneyKind, true>> = {
  revenue: true,
  expenditure: true,
  transfer: true,
  allocation: true,
  payment: true,
  contribution: true,
  gift: true,
  income: true,
  behested: true,
  settlement: true,
  debt: true,
  balance: true,
  fee_charged: true,
  other: true,
};
const MONEY_KINDS = Object.keys(MONEY_KIND_KEYS) as readonly MoneyKind[];

/** One end from outside, or why it is refused. */
function readEnd(value: unknown): CheckEnd | "arguments_malformed" | "vocabulary_unknown" {
  if (!isObject(value)) return "arguments_malformed";
  if (keysAre(value, ["line", "sector"])) {
    if (!oneOf(LINE_KINDS, value.line)) return "vocabulary_unknown";
    if (value.sector !== null && !oneOf(SECTORS, value.sector)) return "vocabulary_unknown";
    return { line: value.line, sector: value.sector };
  }
  if (keysAre(value, ["eventRole"]))
    return oneOf(ROLES, value.eventRole) ? { eventRole: value.eventRole } : "vocabulary_unknown";
  if (keysAre(value, ["money", "side"])) {
    if (!oneOf(MONEY_KINDS, value.money) || (value.side !== "payer" && value.side !== "payee"))
      return "vocabulary_unknown";
    return { money: value.money, side: value.side };
  }
  return "arguments_malformed";
}

/** A condition from outside, or why it is refused: of no shape (`arguments_malformed`), naming a kind, sector, role or
 *  money kind off its list (`vocabulary_unknown`), or reaching more than two hops, or an order within days that need
 *  not follow (`condition_refused`). */
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export function readCondition(
  value: unknown,
): CheckCondition | "arguments_malformed" | "vocabulary_unknown" | "condition_refused" {
  if (!isObject(value) || !keysAre(value, ["from", "to", "join", "order", "hops"])) return "arguments_malformed";
  const from = readEnd(value.from);
  if (typeof from === "string") return from;
  const to = readEnd(value.to);
  if (typeof to === "string") return to;
  let join: LineKind[] | null = null;
  if (value.join !== null) {
    if (!Array.isArray(value.join) || value.join.length === 0) return "arguments_malformed";
    if (!value.join.every((kind) => oneOf(LINE_KINDS, kind))) return "vocabulary_unknown";
    join = value.join as LineKind[];
  }
  let order: CheckCondition["order"] = null;
  if (value.order !== null) {
    const o = value.order;
    if (!isObject(o) || !keysAre(o, ["after", "withinDays"]) || typeof o.after !== "boolean")
      return "arguments_malformed";
    if (o.withinDays !== null && !(Number.isInteger(o.withinDays) && Number(o.withinDays) > 0))
      return "arguments_malformed";
    if (!o.after && o.withinDays !== null) return "condition_refused";
    order = { after: o.after, withinDays: o.withinDays as number | null };
  }
  if (typeof value.hops !== "number" || !Number.isInteger(value.hops)) return "arguments_malformed";
  if (value.hops < 0 || value.hops > 2) return "condition_refused";
  return { from, to, join, order, hops: value.hops as 0 | 1 | 2 };
}

/** A check's versions, latest first. */
function versionsOf(state: OrgState, check: string): readonly Row[] {
  return state.rows(sql`SELECT * FROM ${CHECK_VERSION} WHERE check_id = ${check} ORDER BY version DESC`);
}

/** The latest gate of a version, or `null`. */
function gateOf(state: OrgState, check: string, version: number): InterestCheck["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${CHECK_GATE} WHERE check_id = ${check} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: Number(row.rate), by: text(row.author) as Actor };
}

/** A version as held, with its latest gate. */
function checkOf(state: OrgState, row: Row): InterestCheck {
  return {
    id: text(row.check_id) as CheckId,
    version: Number(row.version),
    name: text(row.name),
    condition: json<CheckCondition>(row.condition),
    denominator: text(row.denominator),
    shipped: Number(row.shipped) === 1,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    gate: gateOf(state, text(row.check_id), Number(row.version)),
  };
}

/** Every check's current version. */
function currentChecks(state: OrgState): readonly InterestCheck[] {
  return state
    .rows(
      sql`SELECT v.* FROM ${CHECK_VERSION} v WHERE v.version = (SELECT MAX(w.version) FROM ${CHECK_VERSION} w WHERE w.check_id = v.check_id) ORDER BY v.check_id`,
    )
    .map((row) => checkOf(state, row));
}

/** Defines a check, or its next version, as the caller's act. */
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
// canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
export async function defineCheckRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly version: number },
  | "arguments_malformed"
  | "not_a_member"
  | "text_malformed"
  | "check_unknown"
  | "vocabulary_unknown"
  | "condition_refused"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseDefineCheck(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const name = memberText(args.value.name, NAME_MAX);
  if (name === null) return refuse("text_malformed", { detail: "name" });
  const denominator = memberText(args.value.denominator);
  if (denominator === null) return refuse("text_malformed", { detail: "denominator" });
  const reason = memberText(args.value.reason);
  if (reason === null) return refuse("text_malformed", { detail: "reason" });
  const prior = args.value.check === null ? null : versionsOf(state, args.value.check)[0];
  if (prior === undefined) return refuse("check_unknown");
  const condition = readCondition(args.value.condition);
  if (typeof condition === "string") return refuse(condition);
  const hypothesis = hypothesisIn(state, args.value);
  if (!hypothesis.ok) return hypothesis;
  return inTransaction(state, ctx, (tx) => {
    const check =
      prior === null
        ? (must(allocateId(tx, CHECK_ID, state.year(), null), "a check's id") as CheckId)
        : (text(prior.check_id) as CheckId);
    const version = prior === null ? 1 : Number(prior.version) + 1;
    must(
      append(tx, CHECK_VERSION, {
        check_id: check,
        version,
        name,
        condition: canonicalJson(condition as unknown as JsonValue),
        denominator,
        reason,
        shipped: 0,
        author: ctx.caller,
        made_at: state.now(),
      }),
      "a check's version",
    );
    return accept({ check, version });
  });
}

/** Whether a check is switched on for a project: the latest act governs, and with none it is on. */
// canon:7a88x9 — A member may add checks, switch any off per project, and decides which "Noticed" items to pursue
function switchedOn(state: OrgState, check: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${CHECK_SWITCH} WHERE check_id = ${check} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

/** Switches a check for a project as the act of a joined participant holding contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export async function switchCheckRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly project: Id<string>; readonly on: boolean },
  "arguments_malformed" | "check_unknown" | "not_a_contributor" | "positions_unreadable"
> {
  const args = parseSwitchCheck(given);
  if (!args.ok) return args;
  if (versionsOf(state, args.value.check).length === 0) return refuse("check_unknown");
  const project = args.value.project;
  if (!isMember(ctx)) return refuse("not_a_contributor");
  if (state.slots.position === null) return refuse("positions_unreadable");
  if (!joined(state, ctx, project) || !state.contribute(ctx)) return refuse("not_a_contributor");
  const { check, on } = args.value;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_SWITCH} (check_id, project, switched_on, author, made_at) VALUES (${check}, ${project}, ${on ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
    );
    return accept({ check: check as CheckId, project: project as Id<string>, on });
  });
}

/** Records a version's gate, as an administrator's act; a later measurement governs, the earlier kept. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export async function recordCheckGateRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly check: CheckId; readonly version: number },
  "arguments_malformed" | "not_an_administrator" | "check_unknown" | "gate_malformed"
> {
  const args = parseCheckGate(given);
  if (!args.ok) return args;
  if (!administers(ctx)) return refuse("not_an_administrator");
  const { check, version, falseAlarmRate } = args.value;
  if (!versionsOf(state, check).some((row) => Number(row.version) === version)) return refuse("check_unknown");
  const goldSet = memberText(args.value.goldSet, NAME_MAX);
  if (goldSet === null || falseAlarmRate < 0 || falseAlarmRate > 1) return refuse("gate_malformed");
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_GATE} (check_id, version, gold_set, rate, author, made_at) VALUES (${check}, ${version}, ${goldSet}, ${falseAlarmRate}, ${ctx.caller}, ${state.now()})`,
    );
    return accept({ check: check as CheckId, version });
  });
}

export async function interestChecksRun(
  state: OrgState,
  _ctx: CallContext,
  given: unknown,
): Answer<readonly InterestCheck[], never> {
  const args = parseNothing(given);
  if (!args.ok) return args;
  return accept(currentChecks(state));
}

/** The owner of an input a derivation cites, recorded as the check read it. */
type Owner = "line" | "event" | "money";

/** What an event was read to say, which a reader must see it say too: that the person holds the role in it; that it
 *  names the counterparty; and, where the check asks an order, the moment it is placed at. */
type Shown = {
  readonly event: string;
  readonly person: string;
  readonly role: Role;
  readonly counterparty?: string;
  readonly at?: When | null;
};

/** A result as held: its check and version, each input it cites with its owner, and the documents the sectors it read
 *  rest on; where an input is an event, each way it was found, as what its events say. */
type Held = {
  readonly check: CheckId;
  readonly version: number;
  readonly inputs: readonly { readonly owner: Owner; readonly id: string }[];
  readonly rests: readonly string[];
  readonly ways?: readonly (readonly Shown[])[];
};

/** A fact that puts a person in a check's denominator: its owner, the documents a sector read for it rests on, and, for
 *  an event, that the person holds the role in it. */
type Counted = {
  readonly owner: Owner;
  readonly id: string;
  readonly rests: readonly string[];
  readonly shown?: Shown;
};

/** Whether the call may see an input a derivation cites, asked of its owner. */
function inputSeen(state: OrgState, ctx: CallContext, input: Held["inputs"][number]): boolean {
  if (input.owner === "event") return eventOf(state.time, ctx, input.id).ok;
  if (input.owner === "money") return factOf(state.money, ctx, input.id).ok;
  return standingLine(state, ctx, input.id);
}

/** Whether two ids name one entity to the call: the same id, or the one entities answers both as, after a merge. */
const sameEntity = (state: OrgState, ctx: CallContext, a: string, b: string): boolean =>
  a === b || (entityAt(state, ctx, a)?.id ?? a) === (entityAt(state, ctx, b)?.id ?? b);

/** Whether the person holds the role in the event, as the call sees it. */
const holdsRole = (state: OrgState, ctx: CallContext, event: Event, person: string, role: Role): boolean =>
  event.participants.some((one) => one.role === role && sameEntity(state, ctx, one.entity, person));

/** The entities an event names beside the person: those that take part in it and those it concerns, as the call sees
 *  it. */
function othersIn(state: OrgState, ctx: CallContext, event: Event, person: string): readonly string[] {
  const named = [...event.participants.map((one) => one.entity as string), ...event.concerns];
  return [...new Set(named.flatMap((id) => entityAt(state, ctx, id)?.id ?? []))].filter(
    (id) => !sameEntity(state, ctx, id, person),
  );
}

/** Whether the call sees the event say what it was read to say: a participant, a concern and a date may each rest on an
 *  attestation the event's reader may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
function shownTo(state: OrgState, ctx: CallContext, shown: Shown): boolean {
  const read = eventOf(state.time, ctx, shown.event);
  if (!read.ok || !holdsRole(state, ctx, read.value, shown.person, shown.role)) return false;
  const { counterparty, at } = shown;
  if (
    counterparty !== undefined &&
    !othersIn(state, ctx, read.value, shown.person).some((id) => sameEntity(state, ctx, id, counterparty))
  )
    return false;
  return at === undefined || canonicalJson(whenOf(read.value) as JsonValue) === canonicalJson(at as JsonValue);
}

/** How many people the last completed pass counted in a check version's denominator by a fact the call may see, or
 *  `null` where no pass has counted that version. */
// canon:m3nb22 — A count is a disclosure
// canon:p80hn5 — A fact from a public document follows that document's visibility
function countedFor(state: OrgState, ctx: CallContext, check: string, version: number): number | null {
  const counted = state.rows(
    sql`SELECT facts FROM ${CHECK_COUNT} WHERE check_id = ${check} AND version = ${version} AND facts IS NOT NULL`,
  );
  if (counted.length === 0) return null;
  return counted.filter((row) =>
    json<readonly Counted[]>(row.facts).some(
      (fact) =>
        fact.rests.every((document) => state.sees(ctx, document)) &&
        inputSeen(state, ctx, fact) &&
        (fact.shown === undefined || shownTo(state, ctx, fact.shown)),
    ),
  ).length;
}

/** A page of what the checks switched on for a project noticed: only from a version whose gate is recorded, only where
 *  the call may see every input cited and every document a sector it read rests on; every other result withheld and
 *  not counted. Pages run in the order of the results' keys, so a position tells nothing of those withheld. Beside
 *  them, whose facts the last pass did not read to their end. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function checkResultsRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<CheckNoticed> & { readonly cut: readonly CheckCut[] }, "arguments_malformed" | "position_malformed"> {
  const args = parseCheckResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const after = args.value.after;
  if (after !== null && !isPosition(after)) return refuse("position_malformed");
  const project = args.value.project;
  if (!seesProject(ctx, project) && !ctx.sight.administers) return accept({ items: [], next: null, cut: [] });
  const cut = cutsFor(state, ctx, project);
  const items: CheckNoticed[] = [];
  const counts = new Map<string, number | null>();
  let last = "";
  for (const row of state.rows(
    sql`SELECT * FROM ${CHECK_RESULT} WHERE result_key > ${after ?? ""} ORDER BY result_key`,
  )) {
    const held = json<Held>(row.derivation);
    if (gateOf(state, held.check, held.version) === null || !switchedOn(state, held.check, project)) continue;
    if (!held.inputs.every((input) => inputSeen(state, ctx, input))) continue;
    if (!held.rests.every((document) => state.sees(ctx, document))) continue;
    if (held.ways !== undefined && !held.ways.some((way) => way.every((one) => shownTo(state, ctx, one)))) continue;
    if (items.length === limit) return accept({ items, next: last, cut });
    const [version] = state.rows(
      sql`SELECT denominator FROM ${CHECK_VERSION} WHERE check_id = ${held.check} AND version = ${held.version}`,
    );
    const key = canonicalJson([held.check, held.version]);
    let count = counts.get(key);
    if (count === undefined) {
      count = countedFor(state, ctx, held.check, held.version);
      counts.set(key, count);
    }
    items.push({
      check: held.check,
      version: held.version,
      derivation: held.inputs.map((input) => input.id as Id<string>),
      denominator: text(version?.denominator ?? ""),
      counted: count,
    });
    last = text(row.result_key);
  }
  return accept({ items, next: null, cut });
}

/** Whether a position from outside is of the form a page answers: a result's key, a JSON object. */
function isPosition(value: string): boolean {
  try {
    return isObject(JSON.parse(value));
  } catch {
    return false;
  }
}

// ---- evaluation ----

/** A fact at one end: the row it is and its owner, the documents a sector read for it rests on, its counterparties (one
 *  at most, but for an event), the moments it starts and ends (`null` where not read), and, for an event, that the
 *  person holds the role in it. */
type EndFact = {
  readonly id: string;
  readonly owner: Owner;
  readonly rests: readonly string[];
  readonly counterparties: readonly string[];
  readonly start: When | null;
  readonly end: When | null;
  readonly shown?: Shown;
};

/** A bound's moment from a line's validity as the machine reads it, or `null`. */
function boundMoment(
  valid: {
    readonly valid: {
      readonly from: unknown;
      readonly to: unknown;
      readonly precision?: string;
      readonly zone?: string;
    };
  },
  side: "from" | "to",
): When | null {
  const bound = valid.valid[side];
  const precision = valid.valid.precision ?? "day";
  if (typeof bound === "string")
    return precision === "instant" ? bound : ({ value: bound, precision, zone: valid.valid.zone ?? "UTC" } as DateTime);
  if (isObject(bound) && isObject(bound.at)) return bound.at as unknown as DateTime;
  return null;
}

/** The most facts of one kind a check reads of one entity: lines, events or money. */
const FACTS_READ = 500;

/** One read of an entity's facts: lines of some kinds, events, or money on one side. */
type FactsRead =
  | { readonly lines: readonly LineKind[]; readonly direction: "from" | "both" }
  | { readonly events: true }
  | { readonly money: "payer" | "payee" };

/** A read cut at `FACTS_READ`, with whose facts it read. */
type Cut = { readonly entity: string; readonly read: FactsRead };

/** The reads of one unit that were cut, each once. */
class Cuts {
  readonly held = new Set<string>();

  add(entity: string, read: FactsRead): void {
    const cut: Cut = { entity, read };
    this.held.add(canonicalJson(cut as unknown as JsonValue));
  }

  /** The entity's lines of the kinds, in the order recorded, as far as a check reads them. */
  lines(
    state: OrgState,
    ctx: CallContext,
    entity: string,
    kinds: readonly LineKind[],
    direction: "from" | "both",
  ): ReturnType<typeof linesAt>["lines"] {
    const read = linesAt(state, ctx, entity, kinds, direction, false, FACTS_READ);
    if (read.more) this.add(entity, { lines: kinds, direction });
    return read.lines;
  }
}

/** Whether the read, made by the call, would be cut too: whoever sees no more than was read is not told that there is
 *  more. */
// canon:m3nb22 — A count is a disclosure
function cutFor(state: OrgState, ctx: CallContext, { entity, read }: Cut): boolean {
  if ("lines" in read) return linesAt(state, ctx, entity, read.lines, read.direction, false, FACTS_READ).more;
  if ("events" in read) {
    const events = eventsConcerning(state.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    return events.ok && events.value.truncated;
  }
  const facts = factsOfParty(state.money, ctx, entity as EntityId, read.money, null, FACTS_READ);
  return facts.ok && facts.value.more;
}

/** Whether a unit of the check's pass, walked again as the call sees what it reads, makes the read and finds it cut: an
 *  entity reached only through what the call may not see is not reached. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function leadsTo(state: OrgState, ctx: CallContext, check: InterestCheck, person: string, cut: string): boolean {
  if (entityAt(state, ctx, person) === null) return false;
  const cuts = new Cuts();
  evaluate(state, ctx, check, person, cuts);
  return cuts.held.has(cut);
}

/** The entities some of whose facts the checks shown for the project did not read in the last completed pass, as far as
 *  the call sees that there are more and what led the check to them, each check's in the order of their ids. */
function cutsFor(state: OrgState, ctx: CallContext, project: string): readonly CheckCut[] {
  const answered: CheckCut[] = [];
  const held = state.rows(sql`SELECT DISTINCT check_id, version FROM ${CHECK_CUT} WHERE held = 1 ORDER BY check_id`);
  for (const { check_id, version } of held) {
    const row = versionsOf(state, text(check_id)).find((one) => one.version === version);
    const check = row === undefined ? null : checkOf(state, row);
    if (check === null || check.gate === null || !switchedOn(state, check.id, project)) continue;
    const of = new Set<EntityId>();
    for (const one of state.rows(
      sql`SELECT DISTINCT cut FROM ${CHECK_CUT} WHERE check_id = ${check.id} AND version = ${check.version} AND held = 1 ORDER BY cut`,
    )) {
      const read = text(one.cut);
      const cut = json<Cut>(read);
      // Asked first of the read alone, since what led to it takes a walk for each person who did.
      if (of.has(cut.entity as EntityId) || !cutFor(state, ctx, cut)) continue;
      const led = state.rows(
        sql`SELECT person FROM ${CHECK_CUT} WHERE check_id = ${check.id} AND version = ${check.version} AND cut = ${read} AND held = 1 ORDER BY person`,
      );
      if (led.some(({ person }) => leadsTo(state, ctx, check, text(person), read))) of.add(cut.entity as EntityId);
    }
    if (of.size > 0) answered.push({ check: check.id, version: check.version, of: [...of] });
  }
  return answered;
}

/** The facts at one end for an entity, as the call reads them: the scheduler's, or a reader's whose sight is asked. */
function factsAt(state: OrgState, ctx: CallContext, entity: string, end: CheckEnd, cuts: Cuts): readonly EndFact[] {
  if ("line" in end) {
    const out: EndFact[] = [];
    for (const line of cuts.lines(state, ctx, entity, [end.line], "from")) {
      // The governing sector act is part of what the result rests on: a reader who may not see its document is not
      // shown the result.
      const sector = end.sector === null ? null : sectorOf(state, line.to.entity);
      if (end.sector !== null && sector?.sector !== end.sector) continue;
      if (sector !== null && sector.document !== null && !state.sees(ctx, sector.document)) continue;
      out.push({
        id: line.id,
        owner: "line",
        rests: sector?.document === null || sector === null ? [] : [sector.document],
        counterparties: [line.to.entity],
        start: boundMoment(line.valid, "from"),
        end: boundMoment(line.valid, "to"),
      });
    }
    return out;
  }
  if ("eventRole" in end) {
    // Read synchronously: time's op for the same admits no scheduler.
    const role = end.eventRole;
    const read = eventsConcerning(state.time, ctx, entity, null, EVENTS_CONCERNING_MAX);
    if (!read.ok) return [];
    if (read.value.truncated) cuts.add(entity, { events: true });
    return read.value.events
      .filter((event) => holdsRole(state, ctx, event, entity, role))
      .map((event) => ({
        id: event.id,
        owner: "event" as const,
        rests: [],
        counterparties: othersIn(state, ctx, event, entity),
        start: whenOf(event),
        end: whenOf(event),
        shown: { event: event.id, person: entity, role },
      }));
  }
  const read = factsOfParty(state.money, ctx, entity as EntityId, end.side, null, FACTS_READ);
  if (!read.ok) return [];
  if (read.value.more) cuts.add(entity, { money: end.side });
  return read.value.facts
    .filter((fact) => fact.kind === end.money && fact.withdrawn === null)
    .map((fact) => {
      const other = end.side === "payer" ? fact.payee : fact.payer;
      // A fiscal period not yet determined places the fact at no moment, so no order is read from it.
      const period = fact.period.period as DateTime | null;
      return {
        id: fact.id,
        owner: "money" as const,
        rests: [],
        counterparties: other.stated && other.entity !== null ? [other.entity] : [],
        start: period,
        end: period,
      };
    });
}

/** Whether the second fact follows the first as the order asks: the first's end before the second's start, and
 *  every reading of the gap within the days asked. What civil time does not settle is no match. */
function ordered(first: EndFact, second: EndFact, order: CheckCondition["order"]): boolean {
  if (order === null || !order.after) return true;
  if (first.end === null || second.start === null) return false;
  if (compare(first.end, second.start) !== "before") return false;
  if (order.withinDays === null) return true;
  const a = bounds(first.end);
  const b = bounds(second.start);
  if ("refused" in a || "refused" in b || a.earliest === null || b.latest === null) return false;
  return Date.parse(b.latest) - Date.parse(a.earliest) <= order.withinDays * 86_400_000;
}

/** The lines joining two counterparties: the same one where no kinds are named; else a standing line of the kinds from
 *  the first (or the body it is a post in or part of) to the second. */
function joinOf(
  state: OrgState,
  ctx: CallContext,
  a: string,
  b: string,
  join: readonly LineKind[] | null,
  cuts: Cuts,
): readonly string[] | null {
  if (join === null) return a === b ? [] : null;
  const starts: [string, string[]][] = [[a, []]];
  for (const line of cuts.lines(state, ctx, a, ["post_in", "part_of"], "from"))
    starts.push([line.to.entity, [line.id]]);
  // Each start is read, whichever joins, so that a cut found does not turn on a line some reader may not see.
  const found = starts.flatMap(([start, via]) => {
    const line = cuts.lines(state, ctx, start, join, "from").find((one) => one.to.entity === b);
    return line === undefined ? [] : [[...via, line.id]];
  });
  return found[0] ?? null;
}

/** The people reached from a person through at most `hops` standing "related to" and "associate of" lines, each with
 *  the lines walked. */
function reach(
  state: OrgState,
  ctx: CallContext,
  person: string,
  hops: number,
  cuts: Cuts,
): ReadonlyMap<string, readonly string[]> {
  const seen = new Map<string, readonly string[]>([[person, []]]);
  let frontier = [person];
  for (let hop = 0; hop < hops; hop += 1) {
    const next: string[] = [];
    for (const one of frontier)
      for (const line of cuts.lines(state, ctx, one, HOP_KINDS, "both")) {
        const from = "entity" in line.from ? line.from.entity : null;
        const other = from === one ? line.to.entity : from;
        if (other === null || seen.has(other)) continue;
        seen.set(other, [...(seen.get(one) ?? []), line.id]);
        next.push(other);
      }
    frontier = next;
  }
  return seen;
}

/** The people the record holds facts about: every entity of kind person a line, a person fact or a claim names. */
function people(state: OrgState, ctx: CallContext): readonly string[] {
  const ids = new Set<string>();
  for (const row of state.rows(sql`SELECT from_entity, to_entity FROM ${LINE}`)) {
    ids.add(text(row.from_entity));
    ids.add(text(row.to_entity));
  }
  for (const table of PERSON_FACTS)
    for (const row of state.rows(sql`SELECT person FROM ${table}`)) ids.add(text(row.person));
  for (const row of state.rows(sql`SELECT a, b FROM ${IDENTITY_CLAIM}`)) {
    ids.add(text(row.a));
    ids.add(text(row.b));
  }
  return [...ids].sort().filter((id) => entityAt(state, ctx, id)?.kind === "person");
}

/** The most entities one read of the registry takes. */
const REGISTRY_BATCH = 1000;

/** Every person registered: an event or a money fact may name one that organisations holds nothing of. */
function everyPerson(state: OrgState, ctx: CallContext): readonly string[] {
  const out: string[] = [];
  let after: string | null = null;
  do {
    const page: Page<Entity> = must(
      entitiesListed(state.entities, ctx, after, REGISTRY_BATCH),
      "a read of the registry",
    );
    for (const one of page.items) if (one.kind === "person") out.push(one.id);
    after = page.next;
  } while (after !== null);
  return out;
}

/** A unit of the checks' pass: one check version over one person, keyed so units sort by check, then version. */
const unitKey = (check: InterestCheck, person: string): string =>
  `${check.id}|${String(check.version).padStart(9, "0")}|${person}`;

/** One check over one person, as the call sees what it reads: the facts of its first end, each result found, by its
 *  inputs, with every way its events were found to match, and in `cuts` each read that was cut. */
function evaluate(
  state: OrgState,
  ctx: CallContext,
  check: InterestCheck,
  person: string,
  cuts: Cuts,
): { readonly firsts: readonly EndFact[]; readonly found: ReadonlyMap<string, Held> } {
  const condition = check.condition;
  const firsts = factsAt(state, ctx, person, condition.from, cuts);
  const found = new Map<string, Held>();
  const joins = new Map<string, readonly string[] | null>();
  const joined = (a: string, b: string): readonly string[] | null => {
    const key = `${a} ${b}`;
    const known = joins.get(key);
    if (known !== undefined) return known;
    const read = joinOf(state, ctx, a, b, condition.join, cuts);
    joins.set(key, read);
    return read;
  };
  const saying = (fact: EndFact, counterparty: string, at: When | null): readonly Shown[] =>
    fact.shown === undefined
      ? []
      : [{ ...fact.shown, counterparty, ...(condition.order?.after === true ? { at } : {}) }];
  const line = (id: string) => ({ owner: "line" as const, id });
  if (firsts.length > 0)
    for (const [other, via] of reach(state, ctx, person, condition.hops, cuts)) {
      const seconds = factsAt(state, ctx, other, condition.to, cuts);
      for (const first of firsts)
        for (const second of seconds) {
          if (first.id === second.id || !ordered(first, second, condition.order)) continue;
          for (const a of first.counterparties)
            for (const b of second.counterparties) {
              const joining = joined(a, b);
              if (joining === null) continue;
              const inputs = [
                { owner: first.owner, id: first.id },
                ...via.map(line),
                { owner: second.owner, id: second.id },
                ...joining.map(line),
              ];
              const key = canonicalJson(inputs);
              const way = [...saying(first, a, first.end), ...saying(second, b, second.start)];
              const ways = [...(found.get(key)?.ways ?? []), way];
              found.set(key, {
                check: check.id,
                version: check.version,
                inputs,
                rests: [...new Set([...first.rests, ...second.rests])].sort(),
                ...(way.length === 0 ? {} : { ways }),
              });
            }
        }
    }
  return { firsts, found };
}

/** Evaluates every check's current version over the people the record holds (those organisations holds facts about, or,
 *  where the first end is an event or money, every person registered), one check and person per unit of a
 *  pass, within its budget, resuming where the last firing stopped: each match held once, stamped with the pass, and
 *  each version's denominator counted (the people holding a fact of its first end, each kept with those facts, so that
 *  a reader's count leaves out what they may not see) and kept as the pass ends, when
 *  the results it did not raise again are removed. A read of one entity's facts cut at `FACTS_READ` is kept beside the
 *  results, likewise as the pass ends. Reads only what the record holds, through the owners' reads; never
 *  a declared tie or a source link. Answers whether the pass ended. */
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function runChecks(state: OrgState, ctx: CallContext, began: number): Promise<boolean> {
  const checks = currentChecks(state);
  const fromLine = (check: InterestCheck): boolean => "line" in check.condition.from;
  const named = checks.some(fromLine) ? people(state, ctx) : [];
  const every = checks.every(fromLine) ? [] : everyPerson(state, ctx);
  const byKey = new Map<string, { check: InterestCheck; person: string }>();
  for (const check of checks)
    for (const person of fromLine(check) ? named : every) byKey.set(unitKey(check, person), { check, person });
  return runPass(state, ctx, began, {
    name: "interest-checks",
    units: [...byKey.keys()],
    begin: (tx) => {
      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET found = NULL`);
      runIn(tx, sql`UPDATE ${CHECK_CUT} SET found = 0`);
    },
    unit: async (key, pass) => {
      const { check, person } = byKey.get(key) as { check: InterestCheck; person: string };
      const cuts = new Cuts();
      const { firsts, found } = evaluate(state, ctx, check, person, cuts);
      const at = state.now();
      return (tx) => {
        for (const one of found.values()) {
          const result = canonicalJson(one as unknown as JsonValue);
          runIn(
            tx,
            sql`INSERT INTO ${CHECK_RESULT} (result_key, check_id, version, derivation, made_at, pass) VALUES (${result}, ${one.check}, ${one.version}, ${result}, ${at}, ${pass}) ON CONFLICT (result_key) DO UPDATE SET pass = excluded.pass`,
          );
        }
        for (const cut of cuts.held)
          runIn(
            tx,
            sql`INSERT INTO ${CHECK_CUT} (check_id, version, cut, person, held, found) VALUES (${check.id}, ${check.version}, ${cut}, ${person}, 0, 1) ON CONFLICT (check_id, version, cut, person) DO UPDATE SET found = 1`,
          );
        if (firsts.length === 0) return;
        const facts = canonicalJson(
          firsts.map(({ owner, id, rests, shown }) => ({
            owner,
            id,
            rests,
            ...(shown === undefined ? {} : { shown }),
          })) as unknown as JsonValue,
        );
        runIn(
          tx,
          sql`INSERT INTO ${CHECK_COUNT} (check_id, version, person, facts, found) VALUES (${check.id}, ${check.version}, ${person}, NULL, ${facts}) ON CONFLICT (check_id, version, person) DO UPDATE SET found = excluded.found`,
        );
      };
    },
    end: (tx, pass) => {
      runIn(tx, sql`DELETE FROM ${CHECK_RESULT} WHERE pass < ${pass}`);
      runIn(tx, sql`DELETE FROM ${CHECK_CUT} WHERE found = 0`);
      runIn(tx, sql`UPDATE ${CHECK_CUT} SET held = 1`);
      runIn(tx, sql`DELETE FROM ${CHECK_COUNT} WHERE found IS NULL`);
      runIn(tx, sql`UPDATE ${CHECK_COUNT} SET facts = found`);
    },
  });
}

/** How long the checks wait before running again with nothing marked due: events and money facts change in their own
 *  packages, which tell organisations nothing. */
const CHECKS_EVERY_MS = 60 * 60 * 1000;

/** The consumer `interest-checks`. */
export function checksConsumer(state: OrgState): ConsumerSpec {
  return periodic(
    state,
    "interest-checks",
    60,
    CHECKS_EVERY_MS,
    () => state.rows(sql`SELECT 1 AS c FROM ${CHECK_VERSION} LIMIT 1`).length > 0,
    (ctx, began) => runChecks(state, ctx, began),
  );
}
